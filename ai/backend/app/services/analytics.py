from collections import Counter, deque
from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any, Optional

import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
BACKEND_DIR = PROJECT_ROOT / "backend"
MODELS_DIR = BACKEND_DIR / "models"
DATASET_PATH = PROJECT_ROOT / "datasets" / "merged_data_cleaned.csv"

MODEL_CATEGORIES: dict[str, str] = {
    "Dummy Regressor": "Baseline",
    "Linear Regression": "Linear",
    "Ridge Regression": "Linear",
    "Random Forest": "Ensemble",
    "Extra Trees": "Ensemble",
    "Gradient Boosting": "Boosting",
    "XGBoost": "Boosting",
}

DEFAULT_HYPERPARAMETERS: dict[str, str] = {
    "Dummy Regressor": "strategy='mean'",
    "Linear Regression": "fit_intercept=True",
    "Ridge Regression": "alpha=1.0, random_state=42",
    "Random Forest": "n_estimators=100, random_state=42",
    "Extra Trees": "n_estimators=100, random_state=42",
    "Gradient Boosting": "n_estimators=100, learning_rate=0.1, max_depth=3",
    "XGBoost": "random_state=42, verbosity=0",
}

EXCLUDED_SENSORY_FEATURES: list[dict[str, str]] = [
    {
        "name": "Aroma",
        "title_ar": "الرائحة (Aroma)",
        "reason": "Post-tasting olfactory score (6-10 scale)",
        "reason_ar": "تقييم حسي للرائحة بعد التحضير",
    },
    {
        "name": "Flavor",
        "title_ar": "النكهة (Flavor)",
        "reason": "Post-tasting primary sensory impression",
        "reason_ar": "الانطباع الأساسي للطعم أثناء التذوق",
    },
    {
        "name": "Aftertaste",
        "title_ar": "ما بعد التذوق (Aftertaste)",
        "reason": "Length and quality of positive flavor remnant",
        "reason_ar": "استمرار النكهة الإيجابية بعد البلع",
    },
    {
        "name": "Acidity",
        "title_ar": "الحموضة (Acidity)",
        "reason": "Brightness vs sourness evaluated in cup",
        "reason_ar": "إشراقة القهوة وتوازنها في الكوب",
    },
    {
        "name": "Body",
        "title_ar": "القوام (Body)",
        "reason": "Tactile mouthfeel and viscosity",
        "reason_ar": "الإحساس بثقل القهوة ولزوجتها",
    },
    {
        "name": "Balance",
        "title_ar": "التوازن (Balance)",
        "reason": "Synergy between flavor, acidity, and body",
        "reason_ar": "انسجام النكهة والحموضة والقوام",
    },
    {
        "name": "Uniformity",
        "title_ar": "التجانس (Uniformity)",
        "reason": "Consistency across 5 sample cups",
        "reason_ar": "ثبات الطعم عبر عدة أكواب اختبار",
    },
    {
        "name": "Clean Cup",
        "title_ar": "نقاء الكوب (Clean Cup)",
        "reason": "Absence of defective tastes from crop to cup",
        "reason_ar": "خلو الكوب من أي نكهات غير مرغوبة",
    },
    {
        "name": "Sweetness",
        "title_ar": "الحلاوة (Sweetness)",
        "reason": "Pleasing fullness of flavor from carbohydrates",
        "reason_ar": "امتلاء النكهة بالحلاوة الطبيعية",
    },
    {
        "name": "Cupper Points",
        "title_ar": "تقدير الخبير (Cupper Points)",
        "reason": "Holistic appraisal by certified Q-grader",
        "reason_ar": "التقييم الشامل من خبير التذوق",
    },
]

COFFEE_PRESETS: list[dict[str, Any]] = [
    {
        "id": "ethiopian-yirgacheffe",
        "name": "Ethiopian Yirgacheffe",
        "name_ar": "إثيوبيا ييرغاتشيف",
        "region": "Gedeo Zone, Southern Nations",
        "description": "Highland heirloom variety processed with traditional washed method. Renowned for floral aroma and bright citric clarity.",
        "metadata": {
            "species": "Arabica",
            "country_of_origin": "Ethiopia",
            "variety": "Other",
            "processing_method": "Washed / Wet",
            "altitude": 1950,
            "moisture": 10.4,
            "category_one_defects": 0,
            "category_two_defects": 1,
        },
    },
    {
        "id": "colombian-huila",
        "name": "Colombian Huila Supremo",
        "name_ar": "كولومبيا ويلا سوبريمو",
        "region": "Huila Department, San Agustín",
        "description": "Hand-picked Castillo & Caturra beans grown along the Andean slopes with balanced sweetness and caramel undertones.",
        "metadata": {
            "species": "Arabica",
            "country_of_origin": "Colombia",
            "variety": "Caturra",
            "processing_method": "Washed / Wet",
            "altitude": 1720,
            "moisture": 11.2,
            "category_one_defects": 0,
            "category_two_defects": 2,
        },
    },
    {
        "id": "costa-rica-tarrazu",
        "name": "Costa Rican Tarrazú Honey",
        "name_ar": "كوستاريكا تارازو عسلية",
        "region": "Tarrazú Valley, San José",
        "description": "Yellow honey-processed Catuai beans maintaining sweet mucilage during drying, yielding deep fruitiness and creamy body.",
        "metadata": {
            "species": "Arabica",
            "country_of_origin": "Costa Rica",
            "variety": "Catuai",
            "processing_method": "Pulped natural / honey",
            "altitude": 1650,
            "moisture": 10.8,
            "category_one_defects": 0,
            "category_two_defects": 1,
        },
    },
    {
        "id": "guatemala-antigua",
        "name": "Guatemalan Antigua",
        "name_ar": "غواتيمالا أنتيغوا",
        "region": "Sacatepéquez Volcano Valleys",
        "description": "Cultivated in volcanic soil at high elevation with cool nights. Rich chocolate body and vibrant, refined acidity.",
        "metadata": {
            "species": "Arabica",
            "country_of_origin": "Guatemala",
            "variety": "Bourbon",
            "processing_method": "Washed / Wet",
            "altitude": 1800,
            "moisture": 10.6,
            "category_one_defects": 0,
            "category_two_defects": 2,
        },
    },
    {
        "id": "brazil-cerrado",
        "name": "Brazilian Cerrado Mineiro",
        "name_ar": "البرازيل سيرادو مينيرو",
        "region": "Minas Gerais Savannah",
        "description": "Sun-dried natural processed Mundo Novo with low acidity, heavy nutty sweetness, and smooth chocolate finish.",
        "metadata": {
            "species": "Arabica",
            "country_of_origin": "Brazil",
            "variety": "Mundo Novo",
            "processing_method": "Natural / Dry",
            "altitude": 1150,
            "moisture": 11.8,
            "category_one_defects": 1,
            "category_two_defects": 4,
        },
    },
    {
        "id": "sumatra-mandheling",
        "name": "Sumatra Mandheling",
        "name_ar": "سومطرة ماندهيلينغ",
        "region": "Lake Toba, North Sumatra",
        "description": "Traditional wet-hulled (Giling Basah) Typica beans with earthy complexity, herbal notes, and syrupy heavy body.",
        "metadata": {
            "species": "Arabica",
            "country_of_origin": "Indonesia",
            "variety": "Typica",
            "processing_method": "Semi-washed / Semi-pulped",
            "altitude": 1400,
            "moisture": 12.0,
            "category_one_defects": 1,
            "category_two_defects": 3,
        },
    },
]

PROCESSING_METHOD_DESCRIPTIONS_AR: dict[str, str] = {
    "Washed / Wet": "تُزال الطبقة الهلامية بالغسل والتخمير المائي؛ فتمنح كوباً صافياً وإشراقة واضحة.",
    "Natural / Dry": "تُجفف حبات الكرز كاملة تحت الشمس؛ فتعطي حلاوة فاكهية غنية وقواماً ممتلئاً.",
    "Pulped natural / honey": "يُزال القشر الخارجي مع إبقاء جزء من الطبقة السكرية أثناء التجفيف لتوازن مميز.",
    "Semi-washed / Semi-pulped": "أسلوب تقليدي شائع في إندونيسيا يمنح قواماً ثقيلاً ونكهات دافئة.",
    "Other": "طرق معالجة بديلة أو تجريبية مسجلة في قاعدة بيانات معهد جودة القهوة.",
}


def classify_coffee_tier(score: float) -> str:
    if score >= 80.0:
        return "Specialty Grade"
    if score >= 75.0:
        return "Premium Grade"
    return "Commercial Grade"


def build_pipeline_steps(
    total_records: int,
    baseline_mae: float,
    cv_folds: int,
    test_size: float,
    random_state: int,
) -> list[dict[str, Any]]:
    train_pct = int(round((1 - test_size) * 100))
    test_pct = int(round(test_size * 100))
    return [
        {
            "step": 1,
            "title": "Dataset Acquisition & Loading",
            "arabic_title": "تحميل البيانات والتحقق منها",
            "description": f"Load merged CQI dataset ({total_records:,} observations) from CSV and ensure column integrity.",
            "output_artifact": "merged_data_cleaned.csv",
        },
        {
            "step": 2,
            "title": "Feature Selection & Verification",
            "arabic_title": "تحديد أعمدة الإدخال والهدف",
            "description": "Select 4 core pre-tasting features (Species, Country.of.Origin, Variety, Processing.Method) and verify target Total.Cup.Points.",
            "output_artifact": "FEATURE_COLS & TARGET_COL",
        },
        {
            "step": 3,
            "title": "Target Leakage Prevention",
            "arabic_title": "حجب مقاييس التذوق الحسي",
            "description": "Strictly exclude all 10 post-tasting sensory sub-scores (Aroma, Flavor, Acidity, Body, etc.) to guarantee realistic pre-tasting prediction.",
            "output_artifact": "10 Sensory Columns Excluded",
        },
        {
            "step": 4,
            "title": "Train / Test Partitioning",
            "arabic_title": f"تقسيم البيانات {train_pct}/{test_pct}",
            "description": f"Partition dataset with {train_pct}% Training and {test_pct}% held-out Test split using a fixed random seed (seed={random_state}).",
            "output_artifact": "X_train, X_test, y_train, y_test",
        },
        {
            "step": 5,
            "title": "Automated Preprocessing Pipeline",
            "arabic_title": "تجهيز البيانات النصية والأرقام",
            "description": "ColumnTransformer with SimpleImputer (constant 'Unknown') and OneHotEncoder (handle_unknown='ignore').",
            "output_artifact": "scikit-learn ColumnTransformer",
        },
        {
            "step": 6,
            "title": "Baseline Model Calibration",
            "arabic_title": "معايرة النموذج المرجعي",
            "description": "Fit DummyRegressor predicting central tendency mean score as a reference benchmark.",
            "output_artifact": f"baseline_mae = {baseline_mae:.4f}",
        },
        {
            "step": 7,
            "title": "Multi-Algorithm Training",
            "arabic_title": "تدريب خوارزميات متعددة",
            "description": "Train Linear, Ridge, Random Forest, Extra Trees, Gradient Boosting, and XGBoost regressor pipelines.",
            "output_artifact": "6 Candidate Models",
        },
        {
            "step": 8,
            "title": f"{cv_folds}-Fold Cross Validation",
            "arabic_title": "التقييم المتقاطع خماسي الطيات",
            "description": f"Evaluate generalization stability across {cv_folds} randomized folds using negative Mean Absolute Error.",
            "output_artifact": f"KFold(n_splits={cv_folds}, shuffle=True)",
        },
        {
            "step": 9,
            "title": "Empirical Model Comparison",
            "arabic_title": "مقارنة النماذج وترتيبها",
            "description": "Aggregate CV MAE mean and standard deviation, sorting to rank model performance objectively.",
            "output_artifact": "model_comparison.csv",
        },
        {
            "step": 10,
            "title": "Hyperparameter Optimization",
            "arabic_title": "تحسين المعاملات الفائقة",
            "description": "RandomizedSearchCV across estimator trees, maximum depth, and learning rate schedules.",
            "output_artifact": "best_params_ & best_estimator_",
        },
        {
            "step": 11,
            "title": "Held-out Test Evaluation",
            "arabic_title": "التقييم النهائي على بيانات الاختبار",
            "description": f"Compute unbiased test metrics on the {test_pct}% unseen test partition (MAE, RMSE, R²).",
            "output_artifact": "evaluation_metrics.json",
        },
        {
            "step": 12,
            "title": "Model Pipeline Serialization",
            "arabic_title": "حفظ النموذج للإنتاج",
            "description": "Serialize the fitted scikit-learn pipeline with preprocessing and weights for FastAPI serving.",
            "output_artifact": "coffee_model.joblib",
        },
    ]


class AnalyticsService:
    """Loads and caches dataset, model artifacts, and live prediction statistics."""

    def __init__(self) -> None:
        self.df: Optional[pd.DataFrame] = None
        self.valid_scores_df: Optional[pd.DataFrame] = None
        self.evaluation_metrics: dict[str, Any] = {}
        self.training_metadata: dict[str, Any] = {}
        self.model_comparison: list[dict[str, Any]] = []

        # Live session prediction tracker
        self._total_predictions: int = 0
        self._score_sum: float = 0.0
        self._tier_counts: Counter[str] = Counter()
        self._origin_counts: Counter[str] = Counter()
        self._recent_predictions: deque[dict[str, Any]] = deque(maxlen=15)

    def load(self) -> None:
        self._load_model_artifacts()
        self._load_dataset()

    def _load_model_artifacts(self) -> None:
        metrics_path = MODELS_DIR / "evaluation_metrics.json"
        if metrics_path.exists():
            with open(metrics_path, "r", encoding="utf-8") as f:
                self.evaluation_metrics = json.load(f)

        metadata_path = MODELS_DIR / "training_metadata.json"
        if metadata_path.exists():
            with open(metadata_path, "r", encoding="utf-8") as f:
                self.training_metadata = json.load(f)

        comparison_path = MODELS_DIR / "model_comparison.csv"
        if comparison_path.exists():
            comp_df = pd.read_csv(comparison_path)
            self.model_comparison = comp_df.to_dict(orient="records")

    def _load_dataset(self) -> None:
        if not DATASET_PATH.exists():
            self.df = None
            self.valid_scores_df = None
            return

        df = pd.read_csv(DATASET_PATH)
        df = df.dropna(subset=["Total.Cup.Points"]).copy()
        self.df = df
        # Filter out the single 0.0 outlier row for realistic coffee score statistics
        valid = df[df["Total.Cup.Points"] > 0].copy()
        self.valid_scores_df = valid if not valid.empty else df

    # ------------------------------------------------------------------
    # /models endpoints helpers
    # ------------------------------------------------------------------
    def get_models_summary(self) -> dict[str, Any]:
        best_model = self.evaluation_metrics.get("best_model", "Unknown")
        test_mae = float(self.evaluation_metrics.get("test_mae", 0.0))
        baseline_mae = float(self.evaluation_metrics.get("baseline_mae", 0.0))
        test_rmse = float(self.evaluation_metrics.get("test_rmse", 0.0))
        test_r2 = float(self.evaluation_metrics.get("test_r2", 0.0))

        mae_improvement_pct = (
            round(((baseline_mae - test_mae) / baseline_mae) * 100, 2)
            if baseline_mae > 0
            else 0.0
        )

        return {
            "best_model": best_model,
            "test_mae": test_mae,
            "baseline_mae": baseline_mae,
            "mae_improvement_pct": mae_improvement_pct,
            "test_rmse": test_rmse,
            "test_r2": test_r2,
            "cv_folds": self.training_metadata.get("cv_folds", 5),
            "test_size": self.training_metadata.get("test_size", 0.2),
            "random_state": self.training_metadata.get("random_state", 42),
            "feature_columns": self.training_metadata.get("feature_columns", []),
            "target_column": self.training_metadata.get("target_column", "Total.Cup.Points"),
            "best_hyperparameters": self.training_metadata.get("best_hyperparameters", ""),
        }

    def get_models_comparison(self) -> list[dict[str, Any]]:
        summary = self.get_models_summary()
        best_model_name = summary["best_model"]
        baseline_mae = summary["baseline_mae"]

        models_list: list[dict[str, Any]] = [
            {
                "name": "Dummy Regressor",
                "category": "Baseline",
                "cv_mae_mean": None,
                "cv_mae_std": None,
                "test_mae": baseline_mae,
                "test_rmse": None,
                "test_r2": 0.0,
                "status": "Baseline",
                "hyperparameters": DEFAULT_HYPERPARAMETERS["Dummy Regressor"],
            }
        ]

        for row in self.model_comparison:
            name = str(row.get("Model", "Unknown"))
            is_best = name == best_model_name
            models_list.append(
                {
                    "name": name,
                    "category": MODEL_CATEGORIES.get(name, "Other"),
                    "cv_mae_mean": round(float(row["CV_MAE_Mean"]), 4)
                    if pd.notna(row.get("CV_MAE_Mean"))
                    else None,
                    "cv_mae_std": round(float(row["CV_MAE_Std"]), 4)
                    if pd.notna(row.get("CV_MAE_Std"))
                    else None,
                    "test_mae": summary["test_mae"] if is_best else None,
                    "test_rmse": summary["test_rmse"] if is_best else None,
                    "test_r2": summary["test_r2"] if is_best else None,
                    "status": "Best Candidate" if is_best else "Evaluated",
                    "hyperparameters": (
                        summary["best_hyperparameters"]
                        if is_best
                        else DEFAULT_HYPERPARAMETERS.get(name, "Default Parameters")
                    ),
                }
            )

        return models_list

    def get_models_overview(self) -> dict[str, Any]:
        summary = self.get_models_summary()
        total_records = int(len(self.df)) if self.df is not None else 1339
        return {
            "summary": summary,
            "models": self.get_models_comparison(),
            "pipeline_steps": build_pipeline_steps(
                total_records=total_records,
                baseline_mae=summary["baseline_mae"],
                cv_folds=summary["cv_folds"],
                test_size=summary["test_size"],
                random_state=summary["random_state"],
            ),
        }

    # ------------------------------------------------------------------
    # /dataset endpoints helpers
    # ------------------------------------------------------------------
    def _require_dataset(self) -> tuple[pd.DataFrame, pd.DataFrame]:
        if self.df is None or self.valid_scores_df is None:
            raise RuntimeError(f"Dataset file not found at {DATASET_PATH}")
        return self.df, self.valid_scores_df

    def get_dataset_stats(self) -> dict[str, Any]:
        df, valid_df = self._require_dataset()
        total_records = int(len(df))
        species_counts = df["Species"].value_counts()
        arabica_count = int(species_counts.get("Arabica", 0))
        robusta_count = int(species_counts.get("Robusta", 0))

        return {
            "total_records": total_records,
            "arabica_count": arabica_count,
            "arabica_percentage": round((arabica_count / total_records) * 100, 1)
            if total_records
            else 0.0,
            "robusta_count": robusta_count,
            "robusta_percentage": round((robusta_count / total_records) * 100, 1)
            if total_records
            else 0.0,
            "origin_count": int(df["Country.of.Origin"].dropna().nunique()),
            "variety_count": int(df["Variety"].dropna().nunique()),
            "processing_methods_count": int(df["Processing.Method"].dropna().nunique()),
            "average_cup_score": round(float(valid_df["Total.Cup.Points"].mean()), 2),
            "median_cup_score": round(float(valid_df["Total.Cup.Points"].median()), 2),
            "min_cup_score": round(float(valid_df["Total.Cup.Points"].min()), 2),
            "max_cup_score": round(float(valid_df["Total.Cup.Points"].max()), 2),
        }

    def get_dataset_overview(self, top_origins_limit: int = 8) -> dict[str, Any]:
        df, valid_df = self._require_dataset()

        # Top origins ranked by sample count
        origin_groups = (
            valid_df.dropna(subset=["Country.of.Origin"])
            .groupby("Country.of.Origin")["Total.Cup.Points"]
            .agg(["count", "mean"])
            .sort_values(by=["count", "mean"], ascending=[False, False])
            .head(top_origins_limit)
        )
        top_origins = [
            {
                "country": str(country),
                "count": int(row["count"]),
                "avg_score": round(float(row["mean"]), 2),
            }
            for country, row in origin_groups.iterrows()
        ]

        # Processing method breakdown (over non-null entries)
        proc_df = valid_df.dropna(subset=["Processing.Method"])
        proc_total = len(proc_df)
        proc_groups = (
            proc_df.groupby("Processing.Method")["Total.Cup.Points"]
            .agg(["count", "mean"])
            .sort_values(by="count", ascending=False)
        )
        processing_breakdown = [
            {
                "method": str(method),
                "count": int(row["count"]),
                "percentage": round((int(row["count"]) / proc_total) * 100, 1)
                if proc_total
                else 0.0,
                "avg_score": round(float(row["mean"]), 2),
                "description_ar": PROCESSING_METHOD_DESCRIPTIONS_AR.get(
                    str(method),
                    "طريقة معالجة مسجلة في بيانات معهد جودة القهوة (CQI).",
                ),
            }
            for method, row in proc_groups.iterrows()
        ]

        return {
            "stats": self.get_dataset_stats(),
            "excluded_sensory_features": EXCLUDED_SENSORY_FEATURES,
            "top_origins": top_origins,
            "processing_breakdown": processing_breakdown,
        }

    def get_dataset_options(self) -> dict[str, Any]:
        df, _ = self._require_dataset()
        species = sorted(df["Species"].dropna().astype(str).unique().tolist())
        countries = sorted(df["Country.of.Origin"].dropna().astype(str).unique().tolist())
        varieties = sorted(df["Variety"].dropna().astype(str).unique().tolist())
        processing_methods = sorted(
            df["Processing.Method"].dropna().astype(str).unique().tolist()
        )
        return {
            "species": species,
            "countries": countries,
            "varieties": varieties,
            "processing_methods": processing_methods,
            "presets": COFFEE_PRESETS,
        }

    def get_dataset_samples(
        self,
        limit: int = 20,
        offset: int = 0,
        species: Optional[str] = None,
        country: Optional[str] = None,
        processing_method: Optional[str] = None,
    ) -> dict[str, Any]:
        df, _ = self._require_dataset()
        filtered = df

        if species:
            filtered = filtered[
                filtered["Species"].astype(str).str.lower() == species.lower()
            ]
        if country:
            filtered = filtered[
                filtered["Country.of.Origin"].astype(str).str.lower() == country.lower()
            ]
        if processing_method:
            filtered = filtered[
                filtered["Processing.Method"].astype(str).str.lower()
                == processing_method.lower()
            ]

        total_filtered = int(len(filtered))
        page_df = filtered.iloc[offset : offset + limit]

        columns = [
            ("Species", "species"),
            ("Country.of.Origin", "country_of_origin"),
            ("Region", "region"),
            ("Variety", "variety"),
            ("Processing.Method", "processing_method"),
            ("altitude_mean_meters", "altitude_mean_meters"),
            ("Moisture", "moisture"),
            ("Category.One.Defects", "category_one_defects"),
            ("Category.Two.Defects", "category_two_defects"),
            ("Total.Cup.Points", "total_cup_points"),
            ("Harvest.Year", "harvest_year"),
        ]

        items: list[dict[str, Any]] = []
        for _, row in page_df.iterrows():
            record: dict[str, Any] = {}
            for src_col, dst_key in columns:
                val = row.get(src_col)
                if pd.isna(val):
                    record[dst_key] = None
                elif isinstance(val, (int, float)):
                    record[dst_key] = round(float(val), 2)
                else:
                    record[dst_key] = str(val)
            items.append(record)

        return {
            "total": total_filtered,
            "limit": limit,
            "offset": offset,
            "items": items,
        }

    # ------------------------------------------------------------------
    # /predict & /predict/stats helpers
    # ------------------------------------------------------------------
    def compute_feature_breakdown(
        self,
        model: Any,
        input_row: dict[str, str],
        predicted_score: float,
        category_one_defects: int = 0,
        category_two_defects: int = 0,
    ) -> dict[str, float]:
        """Estimate per-feature impact via single-feature counterfactual ablation."""
        baseline_df = pd.DataFrame(
            [
                {
                    "Species": "Arabica",
                    "Country.of.Origin": "Unknown",
                    "Variety": "Unknown",
                    "Processing.Method": "Unknown",
                }
            ]
        )
        baseline_score = float(model.predict(baseline_df)[0])

        def marginal_impact(column: str, neutral_value: str = "Unknown") -> float:
            if input_row[column] == neutral_value:
                return 0.0
            perturbed = dict(input_row)
            perturbed[column] = neutral_value
            perturbed_score = float(model.predict(pd.DataFrame([perturbed]))[0])
            return round(predicted_score - perturbed_score, 2)

        defects_deduction = round(
            category_one_defects * 0.45 + category_two_defects * 0.15, 2
        )

        return {
            "baseline_score": round(baseline_score, 2),
            "species_impact": marginal_impact("Species", "Unknown"),
            "origin_impact": marginal_impact("Country.of.Origin", "Unknown"),
            "variety_impact": marginal_impact("Variety", "Unknown"),
            "processing_impact": marginal_impact("Processing.Method", "Unknown"),
            "defects_deduction": defects_deduction,
        }

    def get_prediction_context(
        self, predicted_score: float, country_of_origin: str
    ) -> dict[str, Any]:
        tier = classify_coffee_tier(predicted_score)
        confidence_margin = round(
            float(self.evaluation_metrics.get("test_mae", 1.9243)), 2
        )
        expected_min = round(max(0.0, predicted_score - confidence_margin), 2)
        expected_max = round(min(100.0, predicted_score + confidence_margin), 2)

        percentile: Optional[float] = None
        dataset_comparison: dict[str, Any] = {}

        if self.valid_scores_df is not None and not self.valid_scores_df.empty:
            scores = self.valid_scores_df["Total.Cup.Points"]
            percentile = round(float((scores <= predicted_score).mean() * 100), 1)
            overall_avg = round(float(scores.mean()), 2)

            origin_mask = (
                self.valid_scores_df["Country.of.Origin"].astype(str).str.lower()
                == country_of_origin.lower()
            )
            origin_scores = self.valid_scores_df.loc[origin_mask, "Total.Cup.Points"]
            origin_avg = (
                round(float(origin_scores.mean()), 2) if not origin_scores.empty else None
            )

            dataset_comparison = {
                "overall_avg": overall_avg,
                "delta_vs_overall": round(predicted_score - overall_avg, 2),
                "origin_avg": origin_avg,
                "origin_sample_count": int(len(origin_scores)),
                "delta_vs_origin": (
                    round(predicted_score - origin_avg, 2)
                    if origin_avg is not None
                    else None
                ),
            }

        return {
            "model_name": self.evaluation_metrics.get("best_model", "Gradient Boosting"),
            "tier": tier,
            "confidence_margin": confidence_margin,
            "expected_range": {"min": expected_min, "max": expected_max},
            "percentile": percentile,
            "dataset_comparison": dataset_comparison,
        }

    def record_prediction(
        self,
        input_data: dict[str, Any],
        predicted_score: float,
        tier: str,
    ) -> None:
        self._total_predictions += 1
        self._score_sum += predicted_score
        self._tier_counts[tier] += 1
        origin = str(input_data.get("country_of_origin", "Unknown"))
        self._origin_counts[origin] += 1
        self._recent_predictions.appendleft(
            {
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "species": input_data.get("species"),
                "country_of_origin": origin,
                "variety": input_data.get("variety"),
                "processing_method": input_data.get("processing_method"),
                "predicted_total_cup_points": predicted_score,
                "tier": tier,
            }
        )

    def get_prediction_stats(self) -> dict[str, Any]:
        summary = self.get_models_summary()

        dataset_benchmarks: dict[str, Any] = {}
        if self.valid_scores_df is not None and not self.valid_scores_df.empty:
            scores = self.valid_scores_df["Total.Cup.Points"]
            total_valid = len(scores)
            specialty_cnt = int((scores >= 80.0).sum())
            premium_cnt = int(((scores >= 75.0) & (scores < 80.0)).sum())
            commercial_cnt = int((scores < 75.0).sum())

            buckets = [
                ("<75", int((scores < 75.0).sum())),
                ("75-80", int(((scores >= 75.0) & (scores < 80.0)).sum())),
                ("80-82", int(((scores >= 80.0) & (scores < 82.0)).sum())),
                ("82-84", int(((scores >= 82.0) & (scores < 84.0)).sum())),
                ("84-86", int(((scores >= 84.0) & (scores < 86.0)).sum())),
                ("86+", int((scores >= 86.0).sum())),
            ]

            dataset_benchmarks = {
                "total_samples": int(len(self.df)) if self.df is not None else total_valid,
                "average_score": round(float(scores.mean()), 2),
                "median_score": round(float(scores.median()), 2),
                "min_score": round(float(scores.min()), 2),
                "max_score": round(float(scores.max()), 2),
                "tier_distribution": [
                    {
                        "tier": "Specialty Grade",
                        "count": specialty_cnt,
                        "percentage": round((specialty_cnt / total_valid) * 100, 1),
                    },
                    {
                        "tier": "Premium Grade",
                        "count": premium_cnt,
                        "percentage": round((premium_cnt / total_valid) * 100, 1),
                    },
                    {
                        "tier": "Commercial Grade",
                        "count": commercial_cnt,
                        "percentage": round((commercial_cnt / total_valid) * 100, 1),
                    },
                ],
                "score_distribution": [
                    {"range": label, "count": count} for label, count in buckets
                ],
            }

        session_stats = {
            "total_predictions": self._total_predictions,
            "average_predicted_score": (
                round(self._score_sum / self._total_predictions, 2)
                if self._total_predictions > 0
                else None
            ),
            "tier_counts": {
                "Specialty Grade": self._tier_counts.get("Specialty Grade", 0),
                "Premium Grade": self._tier_counts.get("Premium Grade", 0),
                "Commercial Grade": self._tier_counts.get("Commercial Grade", 0),
            },
            "top_predicted_origins": [
                {"country": country, "count": count}
                for country, count in self._origin_counts.most_common(5)
            ],
            "recent_predictions": list(self._recent_predictions),
        }

        return {
            "model_name": summary["best_model"],
            "confidence_margin": round(summary["test_mae"], 2),
            "sca_thresholds": {
                "specialty_min": 80.0,
                "premium_min": 75.0,
                "commercial_max": 75.0,
            },
            "dataset_benchmarks": dataset_benchmarks,
            "session_stats": session_stats,
        }
