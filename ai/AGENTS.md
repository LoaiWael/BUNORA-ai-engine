# AGENTS.md — Bunora AI

## Project Overview
**Bunora AI** is a coffee quality prediction and brewing recommendation service.
- **ML Model**: A scikit-learn `Pipeline` (`backend/models/coffee_model.joblib`) trained on `datasets/merged_data_cleaned.csv` to predict `Total.Cup.Points` from `Species`, `Country.of.Origin`, `Variety`, and `Processing.Method`.
- **Recommendation Engine**: Rule-based Arabic brewing, storage, and coffee education generator (`backend/app/recommendations/engine.py`).

## Repository Structure
- `train.py` — Offline training and 5-fold cross-validation script (saves `coffee_model.joblib`, `evaluation_metrics.json`, `model_comparison.csv`, and `training_metadata.json` into `backend/models/`).
- `backend/app/main.py` — FastAPI application serving the ML model and recommendation engine.
- `backend/app/recommendations/engine.py` — `generate_recommendations(coffee_info)` rule-based recommendation logic.
- `backend/models/` — Trained model artifact (`coffee_model.joblib`) and evaluation/training metadata.
- `datasets/merged_data_cleaned.csv` — Cleaned coffee dataset used for training.
- `requirements.txt` — Python dependencies.
- `Dockerfile` — Container definition for running the FastAPI service on port `8000`.

## Setup & Changes Made
1. **FastAPI Server (`backend/app/main.py`)**: Replaced the duplicate training script in `main.py` with a FastAPI app that loads `backend/models/coffee_model.joblib` on startup and exposes `/`, `/predict`, and `/recommend`.
2. **Containerization (`Dockerfile`)**: Added a `python:3.11-slim` image that installs `requirements.txt`, copies `backend/`, and runs `uvicorn backend.app.main:app --host 0.0.0.0 --port 8000`.
3. **Dependency Compatibility (`requirements.txt`)**: Updated `scikit-learn>=1.6.0`, `numpy>=2.0.0`, `pandas>=2.2.0`, and `joblib>=1.4.0` to match the environment `coffee_model.joblib` was serialized with (avoiding `numpy._core` / `InconsistentVersionWarning` errors).

## Running with Docker
1. Build the image:
   ```bash
   docker build -t bunora-ai .
   ```
   *(If updating `requirements.txt`, use `docker build --no-cache -t bunora-ai .`)*
2. Run via CLI or **Docker Desktop UI** (Images → `bunora-ai` → Run, map host port `8000` to container port `8000`).
3. Open `http://localhost:8000/docs` for the interactive Swagger UI.

## API Endpoints
- `GET /` — Health check (`{"status": "ok", "model_loaded": true, "dataset_loaded": true}`).
- `GET /models` — Full `/models` page payload (`summary`, `models` comparison list, and 12-step `pipeline_steps`).
- `GET /models/metrics` — Active model evaluation metrics and training metadata.
- `GET /models/comparison` — Ranked model comparison results (Baseline + candidate ML models).
- `GET /dataset` — Full `/dataset` explorer payload (`stats`, `excluded_sensory_features`, `top_origins`, `processing_breakdown`).
- `GET /dataset/stats` — Core dataset KPIs (`total_records`, species counts, origins, varieties, score range).
- `GET /dataset/options` — Distinct `species`, `countries`, `varieties`, `processing_methods`, and 6 coffee `presets`.
- `GET /dataset/samples` — Paginated and filterable records from `datasets/merged_data_cleaned.csv`.
- `POST /predict` — Predicts `Total.Cup.Points` along with `tier`, `confidence_margin`, `expected_range`, `percentile`, `dataset_comparison`, counterfactual `breakdown`, and Arabic `recommendations` (accepts both `snake_case` and frontend `camelCase` keys).
  - Body: `{ "species": "Arabica", "country_of_origin": "Ethiopia", "variety": "Heirloom", "processing_method": "Washed / Wet" }`
- `GET /predict/stats` — Dataset score benchmarks (tier & score distributions, SCA thresholds) and live session prediction statistics.
- `GET /predict/options` — Dropdown options and presets for the `/predict` studio form.
- `POST /recommend` — Returns brewing, storage, and education recommendations.
  - Body: `{ "roast_level": "Light", "processing_method": "Natural" }`

## Future Updates (Node.js Backend)
- Keep this Python FastAPI container running as the ML inference microservice.
- A Node.js backend (running either on the host calling `http://localhost:8000` or in its own container via `docker-compose.yml`) can handle auth, database persistence, and business logic while delegating predictions to `/predict`.
