import os
import numpy as np
import pandas as pd
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
from pydantic import BaseModel
from sklearn.ensemble import IsolationForest
import uuid
import io
from datetime import datetime
import logging
import joblib
import json

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Anomaly Detection API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Constants
VALID_PRODUCTS = ['Q112', 'Q126', 'Q430', 'Q870']
MODELS: Dict[str, IsolationForest] = {}
MODEL_DIR = "models"
TRAINING_DATA_DIR = "training_data"

# Required columns for prediction
REQUIRED_COLUMNS = [
    "Tên BTP",
    "Tỷ trọng g/cm3",
    "Mooney",
    "Rheometer (ML)",
    "Rheometer (MH)",
    "Rheometer (Tc30, s)",
    "Rheometer (Tc60, s)",
    "Scorch (phút)",
    "Độ cứng (shore A)",
    "Phân tán (than đen)"
]

# Create necessary directories
os.makedirs(MODEL_DIR, exist_ok=True)
os.makedirs(TRAINING_DATA_DIR, exist_ok=True)

def generate_sequential_id(product: str, index: int) -> str:
    """Generate a sequential ID for each row based on product and index"""
    return f"{product}_{datetime.now().strftime('%Y%m%d')}_{index:04d}"

def train_model(product: str, data: pd.DataFrame) -> IsolationForest:
    """Train model for a specific product"""
    if len(data) < 10:
        logger.warning(f"Not enough data to train model for {product}")
        return None

    # Prepare features
    X = data[REQUIRED_COLUMNS[1:]].copy()  # Exclude 'Tên BTP'
    X = X.fillna(X.mean())
    
    # Train model
    model = IsolationForest(
        n_estimators=500,
        contamination=0.01,
        max_samples=0.6,
        random_state=42
    )
    model.fit(X)
    
    # Save model
    model_path = os.path.join(MODEL_DIR, f"{product}_model.joblib")
    joblib.dump(model, model_path)
    MODELS[product] = model
    
    logger.info(f"Successfully trained model for {product}")
    return model

def load_models():
    """Load all trained models"""
    for product in VALID_PRODUCTS:
        model_path = os.path.join(MODEL_DIR, f"{product}_model.joblib")
        if os.path.exists(model_path):
            MODELS[product] = joblib.load(model_path)
            logger.info(f"Loaded model for {product}")

# Load models on startup
load_models()

class MaterialData(BaseModel):
    id: str
    tenBTP: str
    tyTrong: float
    mooney: float
    rheometerML: float
    rheometerMH: float
    rheometerTc30: int
    rheometerTc60: int
    scorchPhut: int
    doCung: int
    phanTan: float
    ketLuan: str
    created_at: str

class AnomalyResult(BaseModel):
    id: str
    filename: str
    total_rows: int
    anomaly_count: int
    created_at: str
    product_stats: dict
    data: List[MaterialData]

@app.post("/upload", response_model=AnomalyResult)
async def upload_file(file: UploadFile = File(...)):
    """
    Upload an Excel file and predict anomalies using pre-trained models.
    """
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Only Excel files (.xlsx, .xls) are supported")
    
    try:
        # Read the Excel file
        contents = await file.read()
        df = pd.read_excel(io.BytesIO(contents))
        
        # Verify required columns
        if not all(col in df.columns for col in REQUIRED_COLUMNS):
            raise HTTPException(
                status_code=400, 
                detail=f"Missing required columns. Required: {', '.join(REQUIRED_COLUMNS)}"
            )
        
        # Filter and process valid products
        df['Tên BTP'] = df['Tên BTP'].str.upper()
        df = df[df['Tên BTP'].isin(VALID_PRODUCTS)]
        
        if len(df) == 0:
            raise HTTPException(status_code=400, detail="No valid product codes found in file")
        
        product_stats = {}
        processed_data = []
        total_anomalies = 0
        current_time = datetime.now().isoformat()
        
        # Process each product
        for product in VALID_PRODUCTS:
            product_df = df[df['Tên BTP'] == product]
            if len(product_df) > 0:
                # Train or load model
                if product not in MODELS or len(product_df) >= 10000:
                    model = train_model(product, product_df)
                else:
                    model = MODELS[product]

                if model is None:
                    continue
                
                # Prepare features for prediction
                X = product_df[REQUIRED_COLUMNS[1:]].copy()
                X = X.fillna(X.mean())
                
                # Predict anomalies
                anomaly_predictions = model.predict(X)
                anomaly_count = (anomaly_predictions == -1).sum()
                
                # Process each row
                for idx, (_, row) in enumerate(product_df.iterrows()):
                    material_data = MaterialData(
                        id=generate_sequential_id(product, idx),
                        tenBTP=product,
                        tyTrong=float(row['Tỷ trọng g/cm3']),
                        mooney=float(row['Mooney']),
                        rheometerML=float(row['Rheometer (ML)']),
                        rheometerMH=float(row['Rheometer (MH)']),
                        rheometerTc30=int(row['Rheometer (Tc30, s)']),
                        rheometerTc60=int(row['Rheometer (Tc60, s)']),
                        scorchPhut=int(row['Scorch (phút)']),
                        doCung=int(row['Độ cứng (shore A)']),
                        phanTan=float(row['Phân tán (than đen)']),
                        ketLuan="Bất thường" if anomaly_predictions[idx] == -1 else "Bình thường",
                        created_at=current_time
                    )
                    processed_data.append(material_data)
                
                # Update statistics
                product_stats[product] = {
                    'total_samples': len(product_df),
                    'anomaly_count': int(anomaly_count),
                    'anomaly_rate': float(anomaly_count / len(product_df))
                }
                
                total_anomalies += anomaly_count
        
        analysis_id = str(uuid.uuid4())
        
        result = AnomalyResult(
            id=analysis_id,
            filename=file.filename,
            total_rows=len(df),
            anomaly_count=int(total_anomalies),
            created_at=current_time,
            product_stats=product_stats,
            data=processed_data
        )
        
        return result
        
    except Exception as e:
        logger.error(f"Error processing file: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

@app.get("/models/status")
async def get_models_status():
    """Get status of trained models"""
    status = {}
    for product in VALID_PRODUCTS:
        model_path = os.path.join(MODEL_DIR, f"{product}_model.joblib")
        training_file = os.path.join(TRAINING_DATA_DIR, f"{product}_data.xlsx")
        status[product] = {
            "model_exists": os.path.exists(model_path),
            "training_data_exists": os.path.exists(training_file),
            "last_trained": os.path.getmtime(model_path) if os.path.exists(model_path) else None
        }
    return status

@app.post("/models/train")
async def retrain_models():
    """Retrain all models using training data"""
    for product in VALID_PRODUCTS:
        training_file = os.path.join(TRAINING_DATA_DIR, f"{product}_data.xlsx")
        if os.path.exists(training_file):
            df = pd.read_excel(training_file)
            train_model(product, df)
    return {"message": "Models retrained successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)