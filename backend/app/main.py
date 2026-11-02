import os
import json
import warnings
from pathlib import Path
import pandas as pd
import numpy as np

from sklearn.model_selection import (
    train_test_split,
    KFold,
    cross_val_score,
    RandomizedSearchCV
)
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import (
    RandomForestRegressor,
    ExtraTreesRegressor,
    GradientBoostingRegressor
)
from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)
import joblib

# التثبت من وجود مكتبة XGBoost بشكل اختياري
try:
    from xgboost import XGBRegressor
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False

warnings.filterwarnings("ignore")

# ==========================================
# 1. CONFIGURATION
# ==========================================
RANDOM_STATE = 42
TEST_SIZE = 0.20
CV_FOLDS = 5

# تحديد مسار المجلد الرئيسي تلقائيًا بناءً على موقع ملف train.py
PROJECT_ROOT = Path(__file__).resolve().parent
DATASET_PATH = PROJECT_ROOT / "datasets" / "merged_data_cleaned.csv"
MODEL_DIR = PROJECT_ROOT / "backend" / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

FEATURE_COLS = [
    "Species",
    "Country.of.Origin",
    "Variety",
    "Processing.Method"
]
TARGET_COL = "Total.Cup.Points"

# ==========================================
# 2. LOAD AND VALIDATE DATA
# ==========================================
def load_dataset(path: Path) -> pd.DataFrame:
    print("\n[1] Loading dataset...")
    if not path.exists():
        raise FileNotFoundError(
            f"Dataset not found at: {path}\n"
            "يرجى التأكد من وجود ملف merged_data_cleaned.csv داخل مجلد datasets."
        )
    
    df = pd.read_csv(path)
    required_columns = FEATURE_COLS + [TARGET_COL]
    missing_columns = [col for col in required_columns if col not in df.columns]
    
    if missing_columns:
        raise ValueError(f"الملف ينقصه الأعمدة التالية: {missing_columns}")
        
    # استبعاد الصفوف التي لا تحتوي على قياس للهدف
    df = df.dropna(subset=[TARGET_COL])
    print(f"تم تحميل البيانات بنجاح. أبعاد البيانات: {df.shape}")
    return df

# ==========================================
# 3. BUILD PREPROCESSING PIPELINE
# ==========================================
def get_preprocessor() -> ColumnTransformer:
    categorical_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='constant', fill_value='Unknown')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', categorical_transformer, FEATURE_COLS)
        ]
    )
    return preprocessor

# ==========================================
# 4. MAIN TRAINING & EVALUATION PIPELINE
# ==========================================
def train():
    df = load_dataset(DATASET_PATH)
    
    X = df[FEATURE_COLS]
    y = df[TARGET_COL]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE
    )
    
    print(f"عينات التدريب (Train): {len(X_train)} | عينات الاختيار (Test): {len(X_test)}")
    
    # تعريف 5 نماذج للتنافس
    models = {
        "Linear Regression": LinearRegression(),
        "Ridge Regression": Ridge(random_state=RANDOM_STATE),
        "Random Forest": RandomForestRegressor(random_state=RANDOM_STATE),
        "Extra Trees": ExtraTreesRegressor(random_state=RANDOM_STATE),
        "Gradient Boosting": GradientBoostingRegressor(random_state=RANDOM_STATE)
    }
    
    if HAS_XGBOOST:
        models["XGBoost"] = XGBRegressor(random_state=RANDOM_STATE, verbosity=0)

    print("\n[2] Evaluating models using Cross Validation (K-Fold)...")
    kf = KFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE)
    
    comparison_results = []
    
    for name, model in models.items():
        pipeline = Pipeline(steps=[
            ('preprocessor', get_preprocessor()),
            ('regressor', model)
        ])
        
        # حساب MAE عبر طيات Cross Validation
        cv_scores = cross_val_score(
            pipeline, X_train, y_train, 
            cv=kf, scoring='neg_mean_absolute_error'
        )
        mean_mae = -cv_scores.mean()
        std_mae = cv_scores.std()
        
        comparison_results.append({
            "Model": name,
            "CV_MAE_Mean": round(float(mean_mae), 4),
            "CV_MAE_Std": round(float(std_mae), 4)
        })
        print(f" -> {name}: CV MAE = {mean_mae:.4f} (+/- {std_mae:.4f})")
        
    # حفظ نتائج المقارنة وتحديد النموذج الأفضل
    comp_df = pd.DataFrame(comparison_results).sort_values(by="CV_MAE_Mean")
    comp_df.to_csv(MODEL_DIR / "model_comparison.csv", index=False)
    
    best_model_name = comp_df.iloc[0]["Model"]
    print(f"\nالنموذج الأفضل بناءً على Cross Validation هو: {best_model_name}")
    
    # ==========================================
    # 5. HYPERPARAMETER TUNING
    # ==========================================
    print("\n[3] Running Hyperparameter Tuning on best model...")
    
    base_pipeline = Pipeline(steps=[
        ('preprocessor', get_preprocessor()),
        ('regressor', models[best_model_name])
    ])
    
    param_distributions = {}
    if best_model_name in ["Random Forest", "Extra Trees"]:
        param_distributions = {
            'regressor__n_estimators': [50, 100, 200],
            'regressor__max_depth': [None, 10, 20],
            'regressor__min_samples_split': [2, 5, 10]
        }
    elif best_model_name == "Gradient Boosting":
        param_distributions = {
            'regressor__n_estimators': [50, 100, 200],
            'regressor__learning_rate': [0.01, 0.05, 0.1],
            'regressor__max_depth': [3, 5, 7]
        }
    elif best_model_name == "Ridge Regression":
        param_distributions = {
            'regressor__alpha': [0.1, 1.0, 10.0, 100.0]
        }
    elif best_model_name == "XGBoost":
        param_distributions = {
            'regressor__n_estimators': [50, 100, 200],
            'regressor__learning_rate': [0.01, 0.05, 0.1],
            'regressor__max_depth': [3, 5, 7]
        }

    if param_distributions:
        search = RandomizedSearchCV(
            base_pipeline,
            param_distributions=param_distributions,
            n_iter=10,
            cv=kf,
            scoring='neg_mean_absolute_error',
            random_state=RANDOM_STATE,
            n_jobs=-1
        )
        search.fit(X_train, y_train)
        final_model = search.best_estimator_
        best_params = search.best_params_
    else:
        final_model = base_pipeline
        final_model.fit(X_train, y_train)
        best_params = "Default Parameters"

    # ==========================================
    # 6. EVALUATION ON TEST SET
    # ==========================================
    print("\n[4] Evaluating final model on Holdout Test Set...")
    y_pred = final_model.predict(X_test)
    
    mae = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2 = r2_score(y_test, y_pred)
    
    print("=" * 45)
    print(f"Final Trained Model: {best_model_name}")
    print(f"Test MAE  : {mae:.4f}")
    print(f"Test RMSE : {rmse:.4f}")
    print(f"Test R²   : {r2:.4f}")
    print("=" * 45)

    # ==========================================
    # 7. SAVE ALL ARTIFACTS
    # ==========================================
    print("\n[5] Saving model and training metadata...")
    
    # 1. حفظ النموذج المكتمل مع Pipeline
    joblib.dump(final_model, MODEL_DIR / "coffee_model.joblib")
    
    # 2. حفظ مقاييس التقييم
    metrics_data = {
        "best_model": best_model_name,
        "test_mae": round(float(mae), 4),
        "test_rmse": round(float(rmse), 4),
        "test_r2": round(float(r2), 4)
    }
    with open(MODEL_DIR / "evaluation_metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics_data, f, indent=4, ensure_ascii=False)
        
    # 3. حفظ بيانات التدريب المرجعية (Metadata)
    metadata = {
        "feature_columns": FEATURE_COLS,
        "target_column": TARGET_COL,
        "test_size": TEST_SIZE,
        "cv_folds": CV_FOLDS,
        "random_state": RANDOM_STATE,
        "best_hyperparameters": str(best_params)
    }
    with open(MODEL_DIR / "training_metadata.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=4, ensure_ascii=False)

    print(f"تم حفظ جميع الملفات بنجاح في: {MODEL_DIR}")

if __name__ == "__main__":
    train()