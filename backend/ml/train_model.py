from pathlib import Path
import json
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split, StratifiedKFold, cross_validate
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer

from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)


# ==========================================
# 1. PROJECT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_FILE = BASE_DIR / "data" / "umkm_dataset_clean.csv"
MODEL_DIR = BASE_DIR / "models"

TARGET = "main_barrier_demo"
RANDOM_STATE = 42
TEST_SIZE = 0.20
CV_FOLDS = (5, 10)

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

SCORING = {
    "accuracy": "accuracy",
    "precision_macro": "precision_macro",
    "recall_macro": "recall_macro",
    "f1_macro": "f1_macro",
}


# ==========================================
# 2. LOAD DATASET
# ==========================================

def load_data():
    print("Loading dataset...")

    if not DATA_FILE.exists():
        raise FileNotFoundError(f"Dataset not found: {DATA_FILE}")

    df = pd.read_csv(DATA_FILE)
    required_columns = FEATURES + [TARGET]
    missing = [column for column in required_columns if column not in df.columns]

    if missing:
        raise ValueError(f"Missing columns in dataset: {missing}")

    df = df.dropna(subset=[TARGET]).copy()
    print(f"Dataset loaded: {len(df)} records")
    print("Target distribution:")
    print(df[TARGET].value_counts().to_string())

    return df


# ==========================================
# 3. DATA PREPARATION AND PREPROCESSING
# ==========================================

def create_preprocessor():
    # Imputers/scaler/encoder live inside the Pipeline.
    # They are fitted only on each training fold during cross-validation.
    numeric_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore")),
    ])

    return ColumnTransformer([
        ("numeric", numeric_pipeline, NUMERIC_FEATURES),
        ("categorical", categorical_pipeline, CATEGORICAL_FEATURES),
    ])


def prepare_data(df):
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

    print(f"Training records: {len(X_train)}")
    print(f"Testing records: {len(X_test)}")

    return X_train, X_test, y_train, y_test


# ==========================================
# 4. CREATE MODELS
# ==========================================

def create_models():
    return {
        "Random Forest": RandomForestClassifier(
            n_estimators=300,
            random_state=RANDOM_STATE,
            class_weight="balanced",
        ),
        "Decision Tree": DecisionTreeClassifier(
            random_state=RANDOM_STATE,
            class_weight="balanced",
        ),
        "Logistic Regression": LogisticRegression(
            max_iter=2000,
            class_weight="balanced",
            random_state=RANDOM_STATE,
        ),
    }


def create_pipeline(algorithm):
    return Pipeline([
        ("preprocessor", create_preprocessor()),
        ("classifier", algorithm),
    ])


# ==========================================
# 5. STRATIFIED K-FOLD CROSS VALIDATION
# ==========================================

def run_cross_validation(models, X_train, y_train):
    print("\n========================================")
    print("STRATIFIED K-FOLD CROSS VALIDATION")
    print("========================================")

    smallest_class = int(y_train.value_counts().min())
    largest_k = max(CV_FOLDS)

    if smallest_class < largest_k:
        raise ValueError(
            f"10-fold CV needs at least 10 training records in every class. "
            f"The smallest class currently has {smallest_class} records. "
            "Check the target distribution before running CV."
        )

    fold_rows = []

    for k in CV_FOLDS:
        print(f"\nRunning {k}-Fold Cross Validation...")
        splitter = StratifiedKFold(
            n_splits=k,
            shuffle=True,
            random_state=RANDOM_STATE,
        )

        for model_name, algorithm in models.items():
            pipeline = create_pipeline(algorithm)

            scores = cross_validate(
                pipeline,
                X_train,
                y_train,
                cv=splitter,
                scoring=SCORING,
                return_train_score=False,
                n_jobs=1,
                error_score="raise",
            )

            for fold_index in range(k):
                fold_rows.append({
                    "Model": model_name,
                    "K": k,
                    "Fold": fold_index + 1,
                    "Accuracy": scores["test_accuracy"][fold_index],
                    "Precision Macro": scores["test_precision_macro"][fold_index],
                    "Recall Macro": scores["test_recall_macro"][fold_index],
                    "F1 Macro": scores["test_f1_macro"][fold_index],
                })

            print(
                f"{model_name}: "
                f"Accuracy={scores['test_accuracy'].mean():.4f}, "
                f"Precision={scores['test_precision_macro'].mean():.4f}, "
                f"Recall={scores['test_recall_macro'].mean():.4f}, "
                f"F1={scores['test_f1_macro'].mean():.4f}"
            )

    fold_results = pd.DataFrame(fold_rows)

    summary = (
        fold_results
        .groupby(["Model", "K"])
        .agg(
            **{
                "Accuracy Mean": ("Accuracy", "mean"),
                "Accuracy Std": ("Accuracy", "std"),
                "Precision Macro Mean": ("Precision Macro", "mean"),
                "Precision Macro Std": ("Precision Macro", "std"),
                "Recall Macro Mean": ("Recall Macro", "mean"),
                "Recall Macro Std": ("Recall Macro", "std"),
                "F1 Macro Mean": ("F1 Macro", "mean"),
                "F1 Macro Std": ("F1 Macro", "std"),
            }
        )
        .reset_index()
    )

    # Model selection uses cross-validation results from training data only.
    # Each model's K=5 and K=10 mean macro-F1 are averaged for selection.
    selection_scores = (
        summary.groupby("Model")["F1 Macro Mean"]
        .mean()
        .sort_values(ascending=False)
    )
    best_model_name = selection_scores.index[0]

    print("\nCROSS-VALIDATION SUMMARY")
    print(summary.round(4).to_string(index=False))
    print(f"\nSelected model based on average CV Macro F1: {best_model_name}")

    return summary, fold_results, best_model_name


# ==========================================
# 6. TRAIN AND EVALUATE ON HELD-OUT TEST SET
# ==========================================

def train_models(models, X_train, X_test, y_train, y_test):
    results = []
    trained_models = {}

    for name, algorithm in models.items():
        print(f"\nTraining final {name} on the full training split...")
        pipeline = create_pipeline(algorithm)
        pipeline.fit(X_train, y_train)
        predictions = pipeline.predict(X_test)

        accuracy = accuracy_score(y_test, predictions)
        precision = precision_score(
            y_test, predictions, average="macro", zero_division=0
        )
        recall = recall_score(
            y_test, predictions, average="macro", zero_division=0
        )
        f1 = f1_score(
            y_test, predictions, average="macro", zero_division=0
        )

        results.append({
            "Model": name,
            "Accuracy": accuracy,
            "Precision": precision,
            "Recall": recall,
            "F1 Score": f1,
        })
        trained_models[name] = pipeline

        print(
            f"Test results - Accuracy: {accuracy:.4f}, "
            f"Precision: {precision:.4f}, Recall: {recall:.4f}, F1: {f1:.4f}"
        )

    return pd.DataFrame(results), trained_models


# ==========================================
# 7. SAVE MODEL AND EVALUATION RESULTS
# ==========================================

def save_results(
    results,
    trained_models,
    X_test,
    y_test,
    best_model_name,
    cv_summary,
    cv_fold_results,
    all_labels,
):
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    best_model = trained_models[best_model_name]
    best_result = results.loc[results["Model"] == best_model_name].iloc[0]
    model_path = MODEL_DIR / "barrier_detection_model_cv_candidate.joblib"

    joblib.dump(best_model, model_path)

    # Keep the existing file and column names for backend compatibility.
    results.to_csv(MODEL_DIR / "model_comparison_cv_candidate.csv", index=False)
    cv_summary.to_csv(
        MODEL_DIR / "cross_validation_summary.csv", index=False
    )
    cv_fold_results.to_csv(
        MODEL_DIR / "cross_validation_folds.csv", index=False
    )

    predictions = best_model.predict(X_test)

    report = classification_report(
        y_test,
        predictions,
        labels=all_labels,
        zero_division=0,
    )
    (MODEL_DIR / "classification_report_cv_candidate.txt").write_text(
        report, encoding="utf-8"
    )

    matrix = confusion_matrix(
        y_test,
        predictions,
        labels=all_labels,
    )
    matrix_df = pd.DataFrame(
        matrix,
        index=all_labels,
        columns=all_labels,
    )
    matrix_df.to_csv(MODEL_DIR / "confusion_matrix_cv_candidate.csv")

    selected_cv_f1 = float(
        cv_summary.loc[
            cv_summary["Model"] == best_model_name,
            "F1 Macro Mean",
        ].mean()
    )

    metadata = {
        "project": "LARIS",
        "model_name": best_model_name,
        "target": TARGET,
        "features": FEATURES,
        "dataset_type": "synthetic_demo",
        "selection_metric": "Average Stratified K-Fold Macro F1 (K=5 and K=10)",
        "metrics": {
            "accuracy": float(best_result["Accuracy"]),
            "precision": float(best_result["Precision"]),
            "recall": float(best_result["Recall"]),
            "f1_score": float(best_result["F1 Score"]),
        },
        "cross_validation": {
            "method": "StratifiedKFold",
            "k_values": list(CV_FOLDS),
            "selected_model_average_macro_f1": selected_cv_f1,
            "summary_file": "cross_validation_summary.csv",
            "fold_results_file": "cross_validation_folds.csv",
        },
    }

    with open(
        MODEL_DIR / "model_metadata_cv_candidate.json", "w", encoding="utf-8"
    ) as file:
        json.dump(metadata, file, indent=4)

    print("\n========================================")
    print("BEST MODEL:", best_model_name)
    print("========================================")
    print("Candidate model saved (production model unchanged):", model_path)
    print("CV summary saved:", MODEL_DIR / "cross_validation_summary.csv")
    print("CV fold results saved:", MODEL_DIR / "cross_validation_folds.csv")


# ==========================================
# 8. MAIN PROGRAM
# ==========================================

def main():
    print("\n========================================")
    print("LARIS MACHINE LEARNING TRAINING + CV")
    print("========================================")

    df = load_data()
    X_train, X_test, y_train, y_test = prepare_data(df)
    models = create_models()

    # Run CV only on the training split. The held-out test split stays untouched
    # until final evaluation.
    cv_summary, cv_fold_results, best_model_name = run_cross_validation(
        models, X_train, y_train
    )

    test_results, trained_models = train_models(
        models, X_train, X_test, y_train, y_test
    )

    print("\nHELD-OUT TEST SET MODEL COMPARISON")
    print(test_results.round(4).to_string(index=False))

    save_results(
        test_results,
        trained_models,
        X_test,
        y_test,
        best_model_name,
        cv_summary,
        cv_fold_results,
        sorted(y_train.unique()),
    )

    print("\nTraining and cross-validation completed successfully!")


if __name__ == "__main__":
    main()
