import torch
from transformers import DistilBertTokenizer
from model import SecretDetector
import os
from flask import Flask, request, jsonify

app = Flask(__name__)

class Predictor:
    def __init__(self, model_path="secret_detector.pth"):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.tokenizer = DistilBertTokenizer.from_pretrained('distilbert-base-uncased')
        self.model = SecretDetector(num_labels=2)
        
        if os.path.exists(model_path):
            self.model.load_state_dict(torch.load(model_path, map_location=self.device))
            self.model.eval()
            self.model.to(self.device)
            self.loaded = True
            print(f"Model loaded from {model_path}")
        else:
            print(f"Model not found at {model_path}. Please train first.")
            self.loaded = False

    def predict(self, text):
        if not self.loaded:
            return {"is_secret": False, "confidence": 0.0}

        encoding = self.tokenizer.encode_plus(
            text,
            add_special_tokens=True,
            max_length=128,
            return_token_type_ids=False,
            padding='max_length',
            truncation=True,
            return_attention_mask=True,
            return_tensors='pt',
        )

        input_ids = encoding['input_ids'].to(self.device)
        attention_mask = encoding['attention_mask'].to(self.device)

        with torch.no_grad():
            outputs = self.model(input_ids, attention_mask)
            probs = torch.nn.functional.softmax(outputs, dim=1)
            confidence, predicted_class = torch.max(probs, dim=1)

        return {
            "is_secret": bool(predicted_class.item() == 1),
            "confidence": float(confidence.item())
        }

# Initialize predictor
predictor = Predictor()

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    text = data.get('text', '')
    if not text:
        return jsonify({"error": "No text provided"}), 400
    
    result = predictor.predict(text)
    return jsonify(result)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "model_loaded": predictor.loaded})

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5001)
