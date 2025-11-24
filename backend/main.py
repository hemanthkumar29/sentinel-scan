from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import shutil
import os
import uuid
from scanner import Scanner
from utils import extract_files

app = FastAPI(title="SentinelScan API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global store for scan results (in memory for simplicity, use DB in prod)
SCAN_RESULTS = {}

class ScanResult(BaseModel):
    file: str
    line: int
    secret_type: str
    confidence: float
    code_line: str
    recommendation: str

class ScanResponse(BaseModel):
    scan_id: str
    status: str
    results: Optional[List[ScanResult]] = None

@app.post("/scan/file", response_model=ScanResponse)
async def scan_file(file: UploadFile = File(...)):
    scan_id = str(uuid.uuid4())
    temp_dir = f"temp/{scan_id}"
    os.makedirs(temp_dir, exist_ok=True)
    
    file_path = os.path.join(temp_dir, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    scanner = Scanner()
    results = scanner.scan_file(file_path)
    
    SCAN_RESULTS[scan_id] = results
    
    # Cleanup
    shutil.rmtree(temp_dir)
    
    return {"scan_id": scan_id, "status": "completed", "results": results}

@app.post("/scan/project", response_model=ScanResponse)
async def scan_project(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    scan_id = str(uuid.uuid4())
    temp_dir = f"temp/{scan_id}"
    os.makedirs(temp_dir, exist_ok=True)
    
    zip_path = os.path.join(temp_dir, "project.zip")
    with open(zip_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    SCAN_RESULTS[scan_id] = {"status": "processing", "results": []} # Initialize
    
    background_tasks.add_task(process_project_scan, scan_id, zip_path, temp_dir)
    
    return {"scan_id": scan_id, "status": "processing", "results": []}
def process_project_scan(scan_id, zip_path, temp_dir):
    try:
        extract_dir = os.path.join(temp_dir, "extracted")
        extract_files(zip_path, extract_dir)
        
        scanner = Scanner()
        results = scanner.scan_directory(extract_dir)
        SCAN_RESULTS[scan_id] = {"status": "completed", "results": results}
    except Exception as e:
        print(f"Error scanning project {scan_id}: {e}")
    finally:
        # Cleanup
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir)

@app.get("/results/{scan_id}", response_model=ScanResponse)
async def get_results(scan_id: str):
    if scan_id not in SCAN_RESULTS:
        raise HTTPException(status_code=404, detail="Scan ID not found")
    
    scan_data = SCAN_RESULTS[scan_id]
    
    # Handle both format (file scan vs project scan)
    if isinstance(scan_data, list):
        # Legacy/File scan format (immediate return)
        return {"scan_id": scan_id, "status": "completed", "results": scan_data}
    else:
        # Project scan format (dict with status)
        return {"scan_id": scan_id, "status": scan_data["status"], "results": scan_data["results"]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
