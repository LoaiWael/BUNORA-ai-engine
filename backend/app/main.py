from pathlib import Path
from typing import Optional
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from backend.app.recommendations.engine import generate_recommendations

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "coffee_model.joblib"

app = FastAPI(
    title="Bunora AI API",
    description="Coffee quality prediction and brewing recommendation API",
    version="1.0.0",
)

model = None


@app.on_event("startup")
def load_model():
    global model
    if not MODEL_PATH.exists():
        raise RuntimeError(f"Model file not found at {MODEL_PATH}")
    model = joblib.load(MODEL_PATH)


class CoffeePredictionInput(BaseModel):
    species: str = Field(..., example="Arabica", description="Coffee species (e.g., Arabica, Robusta)")
    country_of_origin: str = Field(..., example="Ethiopia", description="Country of origin")
    variety: Optional[str] = Field("Unknown", example="Heirloom", description="Coffee variety")
    processing_method: Optional[str] = Field("Washed / Wet", example="Washed / Wet", description="Processing method")


class CoffeeRecommendationInput(BaseModel):
    roast_level: str = Field("Medium", example="Light", description="Roast level: Light, Medium, or Dark")
    processing_method: str = Field("Washed", example="Natural", description="Processing method: Washed or Natural")


@app.get("/")
def health_check():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/predict")
def predict_quality(data: CoffeePredictionInput):
    if model is None:
        raise HTTPException(status_code=503, detail="Model is not loaded")

    input_df = pd.DataFrame([{
        "Species": data.species,
        "Country.of.Origin": data.country_of_origin,
        "Variety": data.variety or "Unknown",
        "Processing.Method": data.processing_method or "Unknown",
    }])

    prediction = model.predict(input_df)[0]
    return {
        "predicted_total_cup_points": round(float(prediction), 2),
        "input": data.model_dump(),
    }


@app.post("/recommend")
def recommend_brewing(data: CoffeeRecommendationInput):
    return generate_recommendations(data)
