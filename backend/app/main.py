import os
from pathlib import Path
from typing import Optional

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

from backend.app.recommendations.engine import (
    generate_prediction_guidance,
    generate_recommendations,
)
from backend.app.services.analytics import AnalyticsService

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "coffee_model.joblib"

app = FastAPI(
    title="Bunora AI API",
    description="Coffee quality prediction, model benchmarks, dataset analytics, and brewing recommendation API",
    version="2.0.0",
)

cors_origins_env = os.getenv("CORS_ORIGINS", "*")
allow_origins = (
    ["*"]
    if cors_origins_env.strip() == "*"
    else [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=allow_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = None
analytics = AnalyticsService()


@app.on_event("startup")
def startup_event():
    global model
    if not MODEL_PATH.exists():
        raise RuntimeError(f"Model file not found at {MODEL_PATH}")
    model = joblib.load(MODEL_PATH)
    analytics.load()


class CoffeePredictionInput(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    species: str = Field(
        ...,
        example="Arabica",
        description="Coffee species (e.g., Arabica, Robusta)",
    )
    country_of_origin: str = Field(
        ...,
        alias="countryOfOrigin",
        example="Ethiopia",
        description="Country of origin",
    )
    variety: Optional[str] = Field(
        "Unknown",
        example="Heirloom",
        description="Coffee variety",
    )
    processing_method: Optional[str] = Field(
        "Washed / Wet",
        alias="processingMethod",
        example="Washed / Wet",
        description="Processing method",
    )
    altitude: Optional[float] = Field(
        None,
        ge=0,
        le=4000,
        example=1950,
        description="Optional elevation in meters (used for contextual display)",
    )
    moisture: Optional[float] = Field(
        None,
        ge=0,
        le=30,
        example=10.4,
        description="Optional moisture percentage (used for storage recommendations)",
    )
    category_one_defects: int = Field(
        0,
        alias="category1Defects",
        ge=0,
        le=100,
        example=0,
        description="Optional primary defects count",
    )
    category_two_defects: int = Field(
        0,
        alias="category2Defects",
        ge=0,
        le=100,
        example=1,
        description="Optional secondary defects count",
    )


class CoffeeRecommendationInput(BaseModel):
    roast_level: str = Field(
        "Medium",
        example="Light",
        description="Roast level: Light, Medium, or Dark",
    )
    processing_method: str = Field(
        "Washed",
        example="Natural",
        description="Processing method: Washed or Natural",
    )


# ------------------------------------------------------------------
# Health
# ------------------------------------------------------------------
@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "dataset_loaded": analytics.df is not None,
    }


# ------------------------------------------------------------------
# /models — Model Benchmarks & Pipeline
# ------------------------------------------------------------------
@app.get("/models", tags=["Models"])
def get_models_overview():
    """Return full model benchmark summary, comparison table, and 12-step pipeline."""
    return analytics.get_models_overview()


@app.get("/models/metrics", tags=["Models"])
def get_model_metrics():
    """Return evaluation metrics and training metadata for the active model."""
    return analytics.get_models_summary()


@app.get("/models/comparison", tags=["Models"])
def get_model_comparison():
    """Return ranked comparison results across the baseline and candidate ML models."""
    return {"models": analytics.get_models_comparison()}


# ------------------------------------------------------------------
# /dataset — Dataset Explorer & Options
# ------------------------------------------------------------------
@app.get("/dataset", tags=["Dataset"])
def get_dataset_overview(
    top_origins_limit: int = Query(
        8,
        ge=1,
        le=36,
        description="Maximum number of top producing countries to return",
    ),
):
    """Return full dataset analytics for the /dataset explorer page."""
    try:
        return analytics.get_dataset_overview(top_origins_limit=top_origins_limit)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@app.get("/dataset/stats", tags=["Dataset"])
def get_dataset_stats():
    """Return core dataset summary KPIs."""
    try:
        return analytics.get_dataset_stats()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@app.get("/dataset/options", tags=["Dataset"])
def get_dataset_options():
    """Return distinct categorical options and coffee presets for forms."""
    try:
        return analytics.get_dataset_options()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@app.get("/dataset/samples", tags=["Dataset"])
def get_dataset_samples(
    limit: int = Query(20, ge=1, le=100, description="Number of rows to return"),
    offset: int = Query(0, ge=0, description="Number of rows to skip"),
    species: Optional[str] = Query(None, description="Filter by species (e.g., Arabica)"),
    country: Optional[str] = Query(None, description="Filter by Country.of.Origin"),
    processing_method: Optional[str] = Query(
        None, description="Filter by Processing.Method"
    ),
):
    """Return paginated and filterable records from the CQI coffee dataset."""
    try:
        return analytics.get_dataset_samples(
            limit=limit,
            offset=offset,
            species=species,
            country=country,
            processing_method=processing_method,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


# ------------------------------------------------------------------
# /predict — Coffee Quality Prediction & Statistics
# ------------------------------------------------------------------
@app.post("/predict", tags=["Prediction"])
def predict_quality(data: CoffeePredictionInput):
    """Predict Total.Cup.Points with tier, confidence interval, breakdown, and guidance."""
    if model is None:
        raise HTTPException(status_code=503, detail="Model is not loaded")

    input_row = {
        "Species": data.species,
        "Country.of.Origin": data.country_of_origin,
        "Variety": data.variety or "Unknown",
        "Processing.Method": data.processing_method or "Unknown",
    }
    input_df = pd.DataFrame([input_row])

    raw_prediction = float(model.predict(input_df)[0])
    predicted_score = round(raw_prediction, 2)

    context = analytics.get_prediction_context(
        predicted_score=predicted_score,
        country_of_origin=data.country_of_origin,
    )
    breakdown = analytics.compute_feature_breakdown(
        model=model,
        input_row=input_row,
        predicted_score=predicted_score,
        category_one_defects=data.category_one_defects,
        category_two_defects=data.category_two_defects,
    )
    guidance = generate_prediction_guidance(
        species=data.species,
        processing_method=data.processing_method or "Washed / Wet",
        tier=context["tier"],
        moisture=data.moisture,
    )

    input_dump = data.model_dump()
    analytics.record_prediction(
        input_data=input_dump,
        predicted_score=predicted_score,
        tier=context["tier"],
    )

    return {
        "predicted_total_cup_points": predicted_score,
        "model_name": context["model_name"],
        "tier": context["tier"],
        "confidence_margin": context["confidence_margin"],
        "expected_range": context["expected_range"],
        "percentile": context["percentile"],
        "dataset_comparison": context["dataset_comparison"],
        "breakdown": breakdown,
        "recommendations": guidance,
        "input": input_dump,
    }


@app.get("/predict/stats", tags=["Prediction"])
def get_prediction_stats():
    """Return dataset score benchmarks, SCA thresholds, and live prediction statistics."""
    return analytics.get_prediction_stats()


@app.get("/predict/options", tags=["Prediction"])
def get_prediction_options():
    """Return dropdown options and presets for the /predict studio form."""
    try:
        return analytics.get_dataset_options()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


# ------------------------------------------------------------------
# /recommend — Brewing & Storage Recommendations
# ------------------------------------------------------------------
@app.post("/recommend", tags=["Recommendations"])
def recommend_brewing(data: CoffeeRecommendationInput):
    return generate_recommendations(data)
