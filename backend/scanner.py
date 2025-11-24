import re
import os
import math
import requests
from typing import List, Dict

# ML Engine URL (from docker-compose)
ML_ENGINE_URL = os.getenv("ML_ENGINE_URL", "http://localhost:5001")

class Scanner:
    def __init__(self):
        self.regex_patterns = {
            "AWS_ACCESS_KEY": r"AKIA[0-9A-Z]{16}",
            "AWS_SECRET_KEY": r"(?<![A-Za-z0-9/+=])[A-Za-z0-9/+=]{40}(?![A-Za-z0-9/+=])",
            "GOOGLE_API_KEY": r"AIza[0-9A-Za-z\\-_]{35}",
            "PRIVATE_KEY": r"-----BEGIN PRIVATE KEY-----",
            "GENERIC_TOKEN": r"(api_key|access_token|secret_key)\s*[:=]\s*['\"]([A-Za-z0-9_\-]{20,})['\"]"
        }

    def calculate_entropy(self, text):
        if not text:
            return 0
        entropy = 0
        for x in range(256):
            p_x = float(text.count(chr(x))) / len(text)
            if p_x > 0:
                entropy += - p_x * math.log(p_x, 2)
        return entropy

    def scan_line_ml(self, line):
        try:
            # In a real microservices setup, we'd call the ML service
            response = requests.post(f"{ML_ENGINE_URL}/predict", json={"text": line}, timeout=2)
            if response.status_code == 200:
                return response.json()
            return {"is_secret": False, "confidence": 0.0} 
        except:
            return {"is_secret": False, "confidence": 0.0}

    def scan_file(self, file_path) -> List[Dict]:
        results = []
        try:
            with open(file_path, 'r', errors='ignore') as f:
                lines = f.readlines()
                
            for i, line in enumerate(lines):
                line = line.strip()
                if not line or len(line) > 500: # Skip empty or super long lines
                    continue
                
                # 1. Regex Check
                for secret_type, pattern in self.regex_patterns.items():
                    if re.search(pattern, line):
                        results.append({
                            "file": os.path.basename(file_path),
                            "line": i + 1,
                            "secret_type": secret_type,
                            "confidence": 1.0,
                            "code_line": line,
                            "recommendation": "Move to environment variables."
                        })
                        continue # Found by regex, skip other checks for this pattern

                # 2. Entropy Check
                # Simple heuristic: high entropy string literals
                # Extract string literals first
                strings = re.findall(r"['\"](.*?)['\"]", line)
                for s in strings:
                    if len(s) > 20 and self.calculate_entropy(s) > 4.5:
                         results.append({
                            "file": os.path.basename(file_path),
                            "line": i + 1,
                            "secret_type": "HIGH_ENTROPY_STRING",
                            "confidence": 0.8,
                            "code_line": line,
                            "recommendation": "Check if this is a secret."
                        })

                # 3. ML Check (Optional/Hybrid)
                ml_result = self.scan_line_ml(line)
                if ml_result['is_secret'] and ml_result['confidence'] > 0.8:
                    results.append({
                        "file": os.path.basename(file_path),
                        "line": i + 1,
                        "secret_type": "ML_DETECTED_SECRET",
                        "confidence": ml_result['confidence'],
                        "code_line": line,
                        "recommendation": "Verify this value."
                    })

        except Exception as e:
            print(f"Error scanning file {file_path}: {e}")
            
        return results

    def scan_directory(self, directory) -> List[Dict]:
        all_results = []
        for root, _, files in os.walk(directory):
            for file in files:
                if file.endswith(('.py', '.js', '.ts', '.java', '.c', '.cpp', '.go', '.rs', '.php', '.env', '.json', '.yaml', '.xml')):
                    file_path = os.path.join(root, file)
                    all_results.extend(self.scan_file(file_path))
        return all_results
