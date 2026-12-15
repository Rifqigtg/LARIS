
from pathlib import Path
import math
import joblib
import pandas as pd


# ==========================================
# 1. PROJECT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_FILE = (
    BASE_DIR
    / "models"
    / "barrier_detection_model.joblib"
)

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

SCORE_COLUMNS = [
    "digital_skill_score_1_5",
    "internet_quality_score_1_5",
    "device_access_score_1_5",
    "management_support_score_1_5",
    "digital_awareness_score_1_5",
    "digital_trust_score_1_5"
]

BINARY_COLUMNS = [
    "uses_pos",
    "uses_qris",
    "uses_social_media_marketing",
    "uses_ecommerce",
    "uses_digital_bookkeeping"
]


# ==========================================
# 2. LOAD TRAINED MODEL
# ==========================================

def load_model():

    if not MODEL_FILE.exists():
        raise FileNotFoundError(
            "Trained model not found. "
            "Run train_model.py first."
        )

    model = joblib.load(MODEL_FILE)

    return model


# ==========================================
# 3. VALIDATE BUSINESS INPUT
# ==========================================

def validate_input(data):

    missing_fields = [
        field for field in FEATURES
        if field not in data
    ]

    if missing_fields:
        raise ValueError(
            f"Missing fields: {missing_fields}"
        )

    for field in [
        "province",
        "business_sector",
        "business_scale"
    ]:
        if not isinstance(data[field], str) or not data[field].strip():
            raise ValueError(
                f"{field} must be a non-empty string."
            )

    if data["employee_count"] < 1:
        raise ValueError(
            "Employee count must be at least 1."
        )

    if data["monthly_technology_budget_idr"] < 0:
        raise ValueError(
            "Technology budget cannot be negative."
        )

    for field in SCORE_COLUMNS:
        value = data[field]

        if not isinstance(value, (int, float)) or isinstance(value, bool):
            raise ValueError(
                f"{field} must be a number."
            )

        if not 1 <= value <= 5:
            raise ValueError(
                f"{field} must be between 1 and 5."
            )

    for field in BINARY_COLUMNS:
        if data[field] not in (0, 1):
            raise ValueError(
                f"{field} must be 0 or 1."
            )


# ==========================================
# 4. CALCULATE DIGITAL READINESS SCORE
# ==========================================

def calculate_readiness_score(data):

    # Convert technology budget into a 1-5 score.
    budget_score = round(
        math.log1p(
            data["monthly_technology_budget_idr"]
        )
        / math.log1p(5_000_000)
        * 5
    )

    budget_score = max(
        1,
        min(5, budget_score)
    )

    weighted_score = (
        data["digital_skill_score_1_5"] * 0.25
        + data["internet_quality_score_1_5"] * 0.20
        + data["device_access_score_1_5"] * 0.15
        + data["management_support_score_1_5"] * 0.15
        + data["digital_awareness_score_1_5"] * 0.15
        + budget_score * 0.10
    )

    readiness_score = round(
        weighted_score / 5 * 100,
        1
    )

    # Initial project categories.
    if readiness_score < 26:
        category = "Beginner"

    elif readiness_score < 51:
        category = "Developing"

    elif readiness_score < 76:
        category = "Intermediate"

    else:
        category = "Advanced"

    return {
        "readiness_score": readiness_score,
        "readiness_category": category,
        "budget_score": budget_score
    }


# ==========================================
# 5. PREDICT MAIN BARRIER
# ==========================================

def predict_barrier(data):

    validate_input(data)

    model = load_model()

    input_data = pd.DataFrame(
        [data],
        columns=FEATURES
    )

    prediction = model.predict(input_data)[0]

    probabilities = model.predict_proba(input_data)[0]

    classifier = model.named_steps["classifier"]

    classes = classifier.classes_

    sorted_indices = probabilities.argsort()[::-1]

    top_predictions = []

    for index in sorted_indices[:3]:

        top_predictions.append({
            "barrier": str(classes[index]),
            "probability": round(
                float(probabilities[index]) * 100,
                2
            )
        })

    readiness = calculate_readiness_score(data)

    return {
        "project": "LARIS",
        "prediction_type": "synthetic_demo",
        "digital_readiness": readiness,
        "main_barrier": str(prediction),
        "model_probability": round(
            float(probabilities[
                list(classes).index(prediction)
            ]) * 100,
            2
        ),
        "top_barriers": top_predictions
    }


# ==========================================
# 6. TEST PREDICTION
# ==========================================

def main():

    print("\n================================")
    print("LARIS PREDICTION SYSTEM")
    print("================================")

    sample_business = {
        "province": "Jawa Barat",
        "business_sector": "Kuliner",
        "business_scale": "Mikro",
        "employee_count": 4,
        "digital_skill_score_1_5": 2,
        "internet_quality_score_1_5": 3,
        "device_access_score_1_5": 2,
        "management_support_score_1_5": 3,
        "digital_awareness_score_1_5": 2,
        "digital_trust_score_1_5": 3,
        "monthly_technology_budget_idr": 500000,
        "uses_pos": 0,
        "uses_qris": 1,
        "uses_social_media_marketing": 1,
        "uses_ecommerce": 0,
        "uses_digital_bookkeeping": 0
    }

    result = predict_barrier(sample_business)

    print("\nPREDICTION RESULT")

    print("\nDigital Readiness:")
    print(
        result["digital_readiness"]
    )

    print("\nMain Barrier:")
    print(
        result["main_barrier"]
    )

    print("\nModel Probability:")
    print(
        result["model_probability"], "%"
    )

    print("\nTop 3 Barriers:")

    for item in result["top_barriers"]:
        print(
            item["barrier"],
            "-",
            item["probability"],
            "%"
        )

    print("\nPrediction completed successfully!")


if __name__ == "__main__":
    main()
