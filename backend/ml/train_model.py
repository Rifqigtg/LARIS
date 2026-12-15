
from pathlib import Path
import json
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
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
    confusion_matrix
)


# ==========================================
# 1. PROJECT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]

DATA_FILE = BASE_DIR / "data" / "umkm_dataset_clean.csv"
MODEL_DIR = BASE_DIR / "models"

TARGET = "main_barrier_demo"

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
    "uses_digital_bookkeeping"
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
    "uses_digital_bookkeeping"
]

CATEGORICAL_FEATURES = [
    "province",
    "business_sector",
    "business_scale"
]


# ==========================================
# 2. LOAD DATASET
# ==========================================

def load_data():

    print("Loading dataset...")

    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {DATA_FILE}"
        )

    df = pd.read_csv(DATA_FILE)

    required_columns = FEATURES + [TARGET]

    missing = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing columns: {missing}"
        )

    df = df.dropna(subset=[TARGET])

    print(f"Dataset loaded: {len(df)} records")

    return df


# ==========================================
# 3. PREPARE DATA
# ==========================================

def prepare_data(df):

    X = df[FEATURES].copy()
    y = df[TARGET].astype(str)

    if y.nunique() < 2:
        raise ValueError(
            "The target must contain at least two classes."
        )

    class_counts = y.value_counts()

    if class_counts.min() < 2:
        raise ValueError(
            "Each target class needs at least two records."
        )

    numeric_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler())
    ])

    categorical_pipeline = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ])

    preprocessor = ColumnTransformer([
        ("numeric", numeric_pipeline, NUMERIC_FEATURES),
        ("categorical", categorical_pipeline, CATEGORICAL_FEATURES)
    ])

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    print(f"Training records: {len(X_train)}")
    print(f"Testing records: {len(X_test)}")

    return X_train, X_test, y_train, y_test, preprocessor


# ==========================================
# 4. CREATE MODELS
# ==========================================

def create_models():

    models = {
        "Random Forest": RandomForestClassifier(
            n_estimators=300,
            random_state=42,
            class_weight="balanced"
        ),

        "Decision Tree": DecisionTreeClassifier(
            random_state=42,
            class_weight="balanced"
        ),

        "Logistic Regression": LogisticRegression(
            max_iter=2000,
            class_weight="balanced"
        )
    }

    return models


# ==========================================
# 5. TRAIN AND EVALUATE
# ==========================================

def train_models(
    models,
    preprocessor,
    X_train,
    X_test,
    y_train,
    y_test
):

    results = []
    trained_models = {}

    for name, algorithm in models.items():

        print(f"\nTraining {name}...")

        pipeline = Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", algorithm)
        ])

        pipeline.fit(X_train, y_train)

        predictions = pipeline.predict(X_test)

        accuracy = accuracy_score(y_test, predictions)

        precision = precision_score(
            y_test,
            predictions,
            average="macro",
            zero_division=0
        )

        recall = recall_score(
            y_test,
            predictions,
            average="macro",
            zero_division=0
        )

        f1 = f1_score(
            y_test,
            predictions,
            average="macro",
            zero_division=0
        )

        results.append({
            "Model": name,
            "Accuracy": accuracy,
            "Precision": precision,
            "Recall": recall,
            "F1 Score": f1
        })

        trained_models[name] = pipeline

        print(f"Accuracy: {accuracy:.4f}")
        print(f"Precision: {precision:.4f}")
        print(f"Recall: {recall:.4f}")
        print(f"F1 Score: {f1:.4f}")

    return pd.DataFrame(results), trained_models


# ==========================================
# 6. SAVE BEST MODEL
# ==========================================

def save_results(
    results,
    trained_models,
    X_test,
    y_test
):

    MODEL_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    best_result = results.loc[
        results["F1 Score"].idxmax()
    ]

    best_name = best_result["Model"]
    best_model = trained_models[best_name]

    model_path = MODEL_DIR / "barrier_detection_model.joblib"

    joblib.dump(best_model, model_path)

    results.to_csv(
        MODEL_DIR / "model_comparison.csv",
        index=False
    )

    predictions = best_model.predict(X_test)

    report = classification_report(
        y_test,
        predictions,
        zero_division=0
    )

    (MODEL_DIR / "classification_report.txt").write_text(
        report,
        encoding="utf-8"
    )

    labels = sorted(y_test.unique())

    matrix = confusion_matrix(
        y_test,
        predictions,
        labels=labels
    )

    matrix_df = pd.DataFrame(
        matrix,
        index=labels,
        columns=labels
    )

    matrix_df.to_csv(
        MODEL_DIR / "confusion_matrix.csv"
    )

    metadata = {
        "project": "LARIS",
        "model_name": best_name,
        "target": TARGET,
        "features": FEATURES,
        "dataset_type": "synthetic_demo",
        "selection_metric": "Macro F1 Score",
        "metrics": {
            "accuracy": float(best_result["Accuracy"]),
            "precision": float(best_result["Precision"]),
            "recall": float(best_result["Recall"]),
            "f1_score": float(best_result["F1 Score"])
        }
    }

    with open(
        MODEL_DIR / "model_metadata.json",
        "w",
        encoding="utf-8"
    ) as file:
        json.dump(metadata, file, indent=4)

    print("\n================================")
    print("BEST MODEL:", best_name)
    print("================================")

    print("\nModel saved successfully!")
    print(model_path)


# ==========================================
# 7. MAIN PROGRAM
# ==========================================

def main():

    print("\n================================")
    print("LARIS MACHINE LEARNING TRAINING")
    print("================================")

    df = load_data()

    X_train, X_test, y_train, y_test, preprocessor = (
        prepare_data(df)
    )

    models = create_models()

    results, trained_models = train_models(
        models,
        preprocessor,
        X_train,
        X_test,
        y_train,
        y_test
    )

    print("\nMODEL COMPARISON")
    print(results.to_string(index=False))

    save_results(
        results,
        trained_models,
        X_test,
        y_test
    )

    print("\nTraining completed successfully!")


if __name__ == "__main__":
    main()
