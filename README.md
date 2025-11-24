<<<<<<< HEAD
#  SentinelScan - AI-Powered Secret Detection System

SentinelScan is a production-grade **Credential & Secret Leakage Detection System** designed to identify hardcoded secrets, API keys, and credentials in source code. Unlike traditional regex-based scanners, SentinelScan utilizes a **hybrid detection engine** combining:

1.  **Machine Learning (DistilBERT):** Understands semantic context to reduce false positives.
2.  **Regex Patterns:** Identifies known secret formats (AWS keys, generic tokens).
3.  **Entropy Analysis:** Detects high-entropy strings typical of random cryptographic keys.

---

##  Features

-   **Hybrid Detection Engine:** Combines ML, Regex, and Entropy for high accuracy.
-   **Project-Wide Scanning:** Upload entire project ZIPs or scan individual files.
-   **Real-Time Dashboard:** Interactive React UI to visualize vulnerabilities.
-   **Severity Scoring:** Classifies findings as **CRITICAL** or **WARNING** based on confidence.
-   **Detailed Insights:** Provides file location, line number, code snippet, and remediation advice.
-   **Report Export:** Download scan results as JSON for audit trails.
-   **Containerized:** Fully dockerized for easy deployment.

---

##  Tech Stack

### **Frontend**
-   **Framework:** React 18 (Vite)
-   **Language:** TypeScript
-   **Styling:** Tailwind CSS
-   **Icons:** Lucide React

### **Backend**
-   **Framework:** FastAPI
-   **Language:** Python 3.9+
-   **Tasks:** Background tasks for large project scans

### **ML Engine**
-   **Framework:** Flask (Microservice)
-   **Model:** DistilBERT (Hugging Face Transformers)
-   **Libraries:** PyTorch, Scikit-learn, Pandas, Numpy

---

##  Prerequisites

Ensure you have the following installed:
-   **Docker** & **Docker Compose** (Recommended for easiest setup)
-   **Node.js** (v18+) & **npm** (For local frontend dev)
-   **Python** (v3.9+) (For local backend/ML dev)

---

##  Quick Start (Docker)

The easiest way to run SentinelScan is using Docker Compose.

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/sentinel-scan.git
    cd sentinel-scan
    ```

2.  **Start the services:**
    ```bash
    docker-compose up --build
    ```

3.  **Access the application:**
    -   **Frontend (Dashboard):** [http://localhost:3000](http://localhost:3000)
    -   **Backend API:** [http://localhost:8000/docs](http://localhost:8000/docs)
    -   **ML Engine:** [http://localhost:5001](http://localhost:5001)

---

##  Local Development Setup

If you prefer to run services individually without Docker:

### 1. ML Engine Setup
The ML Engine must be running first as the Backend depends on it.

```bash
cd ml_engine
pip install -r requirements.txt
python predictor.py
```
*Runs on port 5001*

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python main.py
```
*Runs on port 8000*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Runs on port 5173 (default Vite port) or 3000*

> **Note:** If running locally, ensure `REACT_APP_API_URL` in the frontend points to your local backend (default is configured for Docker).

---

##  API Documentation

The Backend provides a Swagger UI at `http://localhost:8000/docs`.

### Key Endpoints

-   **`POST /scan/file`**
    -   Upload a single file for immediate scanning.
    -   **Returns:** JSON object with scan results.

-   **`POST /scan/project`**
    -   Upload a `.zip` file containing a project.
    -   **Returns:** A `scan_id` to poll for results.

-   **`GET /results/{scan_id}`**
    -   Retrieve results for a specific project scan.

---

## 🧠 How It Works

1.  **Input:** User uploads a file or project zip via the Frontend.
2.  **Preprocessing:** Backend extracts files and iterates through lines of code.
3.  **Hybrid Analysis:**
    -   **Regex:** Checks against a database of known patterns.
    -   **Entropy:** Calculates Shannon entropy to find random strings.
    -   **ML Model:** Sends candidate strings to the ML Engine (DistilBERT) for context analysis.
4.  **Aggregation:** Results are compiled, scored for confidence, and returned to the UI.
5.  **Visualization:** Dashboard displays findings with severity levels and recommendations.

---

## 📂 Project Structure

```
sentinel-scan/
├── backend/                 # FastAPI Backend
│   ├── main.py              # API Entry point
│   ├── scanner.py           # Core scanning logic
│   ├── utils.py             # Helper functions
│   └── requirements.txt     # Backend dependencies
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/      # UI Components (Dashboard, etc.)
│   │   └── App.tsx          # Main App component
│   ├── package.json         # Frontend dependencies
│   └── vite.config.ts       # Vite configuration
├── ml_engine/               # ML Microservice
│   ├── predictor.py         # Flask inference service
│   ├── model.py             # PyTorch model definition
│   ├── train.py             # Training script
│   └── requirements.txt     # ML dependencies
├── docker-compose.yml       # Docker orchestration
└── README.md                # Project documentation
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
=======
# sentinel-scan
>>>>>>> e6612ae4014b6b62bc4b89c8d85d2e108706abd9
