"""LARIS hyperparameter tuning experiment.

Runs GridSearchCV (5-fold Stratified CV) on the training split only,
then evaluates baseline and tuned estimators once on the held-out test split.
All outputs are saved as separate candidate artifacts; production files are untouched.
"""

from pathlib import Path
import json

import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier


# -------------------------------------------------------------------
# 1. PROJECT CONFIGURATION
# -------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parents[1]
DATA_FILE = BASE_DIR / "data" / "umkm_dataset_clean.csv"
MODEL_DIR = BASE_DIR / "models"

TARGET = "main_barrier_demo"
RANDOM_STATE = 42
TEST_SIZE = 0.20
TUNING_FOLDS = 5

FEATURES = [
    "province",
    "business_sector",
    "business_scale",
    "employee_count",
    "digital_skill_score_1_5",
    "internet_quality_score_1_5",
    "device_access_score_1_5",
    "management_support_score_1_5",
    "digital_awareness_score_1_5",
    "digital_trust_score_1_5",
    "monthly_technology_budget_idr",
    "uses_pos",
    "uses_qris",
    "uses_social_media_marketing",
    "uses_ecommerce",
    "uses_digital_bookkeeping",
]

NUMERIC_FEATURES = [
    "employee_count",
    "digital_skill_score_1_5",
    "internet_quality_score_1_5",
    "device_access_score_1_5",
    "management_support_score_1_5",
    "digital_awareness_score_1_5",
    "digital_trust_score_1_5",
    "monthly_technology_budget_idr",
    "uses_pos",
    "uses_qris",
    "uses_social_media_marketing",
    "uses_ecommerce",
    "uses_digital_bookkeeping",
]

CATEGORICAL_FEATURES = [
    "province",
    "business_sector",
    "business_scale",
]


# -------------------------------------------------------------------
# 2. LOAD DATA
# -------------------------------------------------------------------
def load_data():
    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATA_FILE}. Run preprocessing.py first."
        )

    df = pd.read_csv(DATA_FILE)
    required_columns = FEATURES + [TARGET]
    missing_columns = [column for column in required_columns if column not in df.columns]

    if missing_columns:
        raise ValueError(f"Dataset is missing required columns: {missing_columns}")

    df = df.dropna(subset=[TARGET]).copy()
    X = df[FEATURES].copy()
    y = df[TARGET].astype(str)

    if y.nunique() < 2:
        raise ValueError("The target must contain at least two classes.")

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y,
    )

    if y_train.value_counts().min() < TUNING_FOLDS:
        raise ValueError(
            f"Each class needs at least {TUNING_FOLDS} training rows for "
            f"{TUNING_FOLDS}-fold Stratified CV. Counts: {y_train.value_counts().to_dict()}"
        )

    print(f"Dataset rows: {len(df)}")
    print(f"Training rows: {len(X_train)}")
    print(f"Held-out test rows: {len(X_test)}")
    print("Target distribution:")
    print(y.value_counts().to_string())

    return X_train, X_test, y_train, y_test


# -------------------------------------------------------------------
# 3. PREPROCESSING PIPELINE
# -------------------------------------------------------------------
def build_preprocessor():
    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )

    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("numeric", numeric_pipeline, NUMERIC_FEATURES),
            ("categorical", categorical_pipeline, CATEGORICAL_FEATURES),
        ]
    )


def build_pipeline(classifier):
    return Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            ("classifier", classifier),
        ]
    )


# -------------------------------------------------------------------
# 4. BASELINE MODELS AND HYPERPARAMETER GRIDS
# -------------------------------------------------------------------
def get_model_configurations():
    """Returns the existing baseline settings and modest search grids."""
    configurations = {
        "Logistic Regression": {
            "baseline": LogisticRegression(
                max_iter=2000,
                class_weight="balanced",
                random_state=RANDOM_STATE,
            ),
            "estimator": LogisticRegression(
                max_iter=3000,
                random_state=RANDOM_STATE,
            ),
            "param_grid": {
            "classifier__alpha": [100.0, 10.0, 1.0, 0.1, 0.01],
            "classifier__class_weight": [None, "balanced"],
            },
        },
        "Random Forest": {
            "baseline": RandomForestClassifier(
                n_estimators=300,
                random_state=RANDOM_STATE,
                class_weight="balanced",
                n_jobs=1,
            ),
            "estimator": RandomForestClassifier(
                random_state=RANDOM_STATE,
                n_jobs=1,
            ),
            "param_grid": {
                "classifier__n_estimators": [100, 200],
                "classifier__max_depth": [None, 10, 20],
                "classifier__min_samples_split": [2, 5],
                "classifier__min_samples_leaf": [1, 2],
                "classifier__class_weight": [None, "balanced"],
            },
        },
        "Decision Tree": {
            "baseline": DecisionTreeClassifier(
                random_state=RANDOM_STATE,
                class_weight="balanced",
            ),
            "estimator": DecisionTreeClassifier(
                random_state=RANDOM_STATE,
            ),
            "param_grid": {
                "classifier__criterion": ["gini", "entropy"],
                "classifier__max_depth": [None, 5, 10],
                "classifier__min_samples_split": [2, 5],
                "classifier__min_samples_leaf": [1, 2],
                "classifier__class_weight": [None, "balanced"],
            },
        },
    }
    return configurations


# -------------------------------------------------------------------
# 5. METRICS
# -------------------------------------------------------------------
def calculate_metrics(y_true, y_pred):
    return {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision_macro": float(
            precision_score(y_true, y_pred, average="macro", zero_division=0)
        ),
        "recall_macro": float(
            recall_score(y_true, y_pred, average="macro", zero_division=0)
        ),
        "f1_macro": float(
            f1_score(y_true, y_pred, average="macro", zero_division=0)
        ),
    }


def json_safe(value):
    """Convert NumPy/scikit-learn parameter values to JSON-safe values."""
    if hasattr(value, "item"):
        return value.item()
    if isinstance(value, dict):
        return {str(key): json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [json_safe(item) for item in value]
    return value


# -------------------------------------------------------------------
# 6. RUN TUNING AND HELD-OUT EVALUATION
# -------------------------------------------------------------------
def run_tuning(X_train, X_test, y_train, y_test):
    cv_strategy = StratifiedKFold(
        n_splits=TUNING_FOLDS,
        shuffle=True,
        random_state=RANDOM_STATE,
    )

    configurations = get_model_configurations()
    results = []
    best_estimators = {}
    best_parameters = {}
    best_cv_scores = {}

    for model_name, config in configurations.items():
        print("\n" + "=" * 68)
        print(f"TUNING: {model_name}")
        print("=" * 68)

        # Baseline model: existing hyperparameters, same training/test split.
        baseline_pipeline = build_pipeline(config["baseline"])
        baseline_pipeline.fit(X_train, y_train)
        baseline_predictions = baseline_pipeline.predict(X_test)
        baseline_metrics = calculate_metrics(y_test, baseline_predictions)

        results.append(
            {
                "model": model_name,
                "version": "Baseline",
                "cv_macro_f1": None,
                "best_parameters": "Existing project settings",
                **baseline_metrics,
            }
        )

        # GridSearchCV fits preprocessing separately inside each CV fold.
        search = GridSearchCV(
            estimator=build_pipeline(config["estimator"]),
            param_grid=config["param_grid"],
            scoring="f1_macro",
            cv=cv_strategy,
            refit=True,
            n_jobs=-1,
            return_train_score=False,
            error_score="raise",
            verbose=0,
        )

        combination_count = 1
        for values in config["param_grid"].values():
            combination_count *= len(values)
        print(f"Parameter combinations: {combination_count}")
        print(f"Running {TUNING_FOLDS}-fold GridSearchCV using Macro F1...")

        search.fit(X_train, y_train)
        tuned_model = search.best_estimator_
        tuned_predictions = tuned_model.predict(X_test)
        tuned_metrics = calculate_metrics(y_test, tuned_predictions)

        best_estimators[model_name] = tuned_model
        best_parameters[model_name] = json_safe(search.best_params_)
        best_cv_scores[model_name] = float(search.best_score_)

        results.append(
            {
                "model": model_name,
                "version": "Tuned",
                "cv_macro_f1": float(search.best_score_),
                "best_parameters": json.dumps(
                    json_safe(search.best_params_), ensure_ascii=False
                ),
                **tuned_metrics,
            }
        )

        print(f"Best CV Macro F1: {search.best_score_:.4f}")
        print("Best parameters:")
        print(json.dumps(json_safe(search.best_params_), indent=4))
        print("Held-out test metrics:")
        for metric_name, metric_value in tuned_metrics.items():
            print(f"  {metric_name}: {metric_value:.4f}")

    # Select the overall tuned candidate using training-only CV scores,
    # never by looking at held-out test scores.
    selected_model_name = max(best_cv_scores, key=best_cv_scores.get)
    selected_model = best_estimators[selected_model_name]

    return (
        pd.DataFrame(results),
        best_estimators,
        best_parameters,
        best_cv_scores,
        selected_model_name,
        selected_model,
    )


# -------------------------------------------------------------------
# 7. SAVE EXPERIMENT OUTPUTS (NO PRODUCTION FILES OVERWRITTEN)
# -------------------------------------------------------------------
def save_outputs(
    results,
    best_estimators,
    best_parameters,
    best_cv_scores,
    selected_model_name,
    selected_model,
):
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    results_path = MODEL_DIR / "hyperparameter_tuning_results.csv"
    parameters_path = MODEL_DIR / "hyperparameter_tuning_best_params.json"
    candidates_path = MODEL_DIR / "tuned_model_candidates.joblib"
    selected_path = MODEL_DIR / "barrier_detection_model_tuned_candidate.joblib"
    metadata_path = MODEL_DIR / "hyperparameter_tuning_metadata.json"

    results.to_csv(results_path, index=False)
    joblib.dump(best_estimators, candidates_path)
    joblib.dump(selected_model, selected_path)

    parameters_payload = {
        "project": "LARIS",
        "dataset_type": "synthetic_demo",
        "optimization_metric": "Macro F1 Score",
        "cross_validation": f"Stratified {TUNING_FOLDS}-Fold",
        "best_parameters_by_model": best_parameters,
        "best_cv_macro_f1_by_model": best_cv_scores,
        "selected_model_by_cv_macro_f1": selected_model_name,
    }

    with open(parameters_path, "w", encoding="utf-8") as file:
        json.dump(parameters_payload, file, indent=4, ensure_ascii=False)

    metadata = {
        "project": "LARIS",
        "dataset_type": "synthetic_demo",
        "training_rows": 400,
        "held_out_test_rows": 100,
        "tuning_method": "GridSearchCV",
        "cv_strategy": "StratifiedKFold",
        "cv_folds": TUNING_FOLDS,
        "selection_metric": "f1_macro",
        "selected_model_by_cv_macro_f1": selected_model_name,
        "selected_model_best_cv_macro_f1": best_cv_scores[selected_model_name],
        "production_model_overwritten": False,
        "warning": (
            "The dataset and target labels are synthetic demonstration data. "
            "Results do not establish real-world SME prediction performance."
        ),
    }

    with open(metadata_path, "w", encoding="utf-8") as file:
        json.dump(metadata, file, indent=4, ensure_ascii=False)

    print("\n" + "=" * 68)
    print("HYPERPARAMETER TUNING SUMMARY")
    print("=" * 68)
    print(results.to_string(index=False))
    print(f"\nSelected tuned candidate by CV Macro F1: {selected_model_name}")
    print(f"Best CV Macro F1: {best_cv_scores[selected_model_name]:.4f}")
    print("\nFiles saved:")
    for path in [results_path, parameters_path, candidates_path, selected_path, metadata_path]:
        print(path)
    print("\nProduction model was NOT modified.")


# -------------------------------------------------------------------
# 8. MAIN
# -------------------------------------------------------------------
def main():
    print("\n" + "=" * 68)
    print("LARIS HYPERPARAMETER TUNING EXPERIMENT")
    print("=" * 68)
    print(f"Optimization metric: Macro F1")
    print(f"Search method: GridSearchCV ({TUNING_FOLDS}-Fold Stratified CV)")
    print("Held-out test data is reserved for final evaluation only.\n")

    X_train, X_test, y_train, y_test = load_data()

    (
        results,
        best_estimators,
        best_parameters,
        best_cv_scores,
        selected_model_name,
        selected_model,
    ) = run_tuning(X_train, X_test, y_train, y_test)

    save_outputs(
        results,
        best_estimators,
        best_parameters,
        best_cv_scores,
        selected_model_name,
        selected_model,
    )

    print("\nHyperparameter tuning completed successfully!")


if __name__ == "__main__":
    main()
