from pathlib import Path
import json
import pandas as pd

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal

from ml.predict import predict_barrier


app = FastAPI(
    title="LARIS API",
    description="Local Analytics and Readiness Intelligence System",
    version="1.0.0"
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://laris-umkm.netlify.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Business Assessment Input
class BusinessAssessment(BaseModel):

    province: str = Field(min_length=1)
    business_sector: str = Field(min_length=1)
    business_scale: str = Field(min_length=1)

    employee_count: int = Field(gt=0)

    digital_skill_score_1_5: float = Field(ge=1, le=5)
    internet_quality_score_1_5: float = Field(ge=1, le=5)
    device_access_score_1_5: float = Field(ge=1, le=5)
    management_support_score_1_5: float = Field(ge=1, le=5)
    digital_awareness_score_1_5: float = Field(ge=1, le=5)
    digital_trust_score_1_5: float = Field(ge=1, le=5)

    monthly_technology_budget_idr: int = Field(ge=0)

    uses_pos: Literal[0, 1]
    uses_qris: Literal[0, 1]
    uses_social_media_marketing: Literal[0, 1]
    uses_ecommerce: Literal[0, 1]
    uses_digital_bookkeeping: Literal[0, 1]


@app.get("/")
def home():

    return {
        "project": "LARIS",
        "message": "Welcome to LARIS API",
        "status": "Backend is running"
    }


# Health Check
@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": "LARIS Backend"
    }


# Model Information
@app.get("/model-info")
def model_info():

    return {
        "project": "LARIS",
        "model": "Logistic Regression",
        "task": "Main Barrier Detection",
        "dataset": "Synthetic demonstration dataset"
    }


# Main Prediction Endpoint
@app.post("/predict")
def predict_business(assessment: BusinessAssessment):

    try:
        result = predict_barrier(
            assessment.model_dump()
        )

        return {
            "success": True,
            "result": result
        }

    except (ValueError, FileNotFoundError) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.get("/model-performance")
def get_model_performance():
    base_dir = Path(__file__).resolve().parent
    model_dir = base_dir / "models"

    comparison_file = model_dir / "model_comparison.csv"
    metadata_file = model_dir / "model_metadata.json"
    confusion_file = model_dir / "confusion_matrix.csv"

    cv_summary_file = model_dir / "cross_validation_summary.csv"
    cv_folds_file = model_dir / "cross_validation_folds.csv"

    if not comparison_file.exists():
        raise HTTPException(
            status_code=404,
            detail="Model comparison file not found. Run ml/train_model.py first."
        )

    comparison = pd.read_csv(comparison_file)

    required_columns = [
        "Model", "Accuracy", "Precision", "Recall", "F1 Score"
    ]

    missing = [
        column for column in required_columns
        if column not in comparison.columns
    ]

    if missing:
        raise HTTPException(
            status_code=500,
            detail=f"Invalid model comparison file. Missing columns: {missing}"
        )

    models = []

    for _, row in comparison.iterrows():
        models.append({
            "model": str(row["Model"]),
            "accuracy": float(row["Accuracy"]),
            "precision": float(row["Precision"]),
            "recall": float(row["Recall"]),
            "f1_score": float(row["F1 Score"])
        })

    metadata = {}

    if metadata_file.exists():
        with open(metadata_file, "r", encoding="utf-8") as file:
            metadata = json.load(file)

    confusion_matrix_data = None

    if confusion_file.exists():
        matrix_df = pd.read_csv(confusion_file, index_col=0)

        confusion_matrix_data = {
            "labels": [
                str(label) for label in matrix_df.index.tolist()
            ],
            "values": matrix_df.fillna(0).astype(int).values.tolist()
        }

    cv_summary = []

    if cv_summary_file.exists():
        cv_df = pd.read_csv(cv_summary_file)

        for _, row in cv_df.iterrows():
            cv_summary.append({
                "model": str(row["Model"]),
                "k": int(row["K"]),
                "accuracy_mean": float(row["Accuracy Mean"]),
                "accuracy_std": float(row["Accuracy Std"]),
                "precision_macro_mean": float(row["Precision Macro Mean"]),
                "precision_macro_std": float(row["Precision Macro Std"]),
                "recall_macro_mean": float(row["Recall Macro Mean"]),
                "recall_macro_std": float(row["Recall Macro Std"]),
                "f1_macro_mean": float(row["F1 Macro Mean"]),
                "f1_macro_std": float(row["F1 Macro Std"])
            })

    cv_folds = []

    if cv_folds_file.exists():
        folds_df = pd.read_csv(cv_folds_file)

        for _, row in folds_df.iterrows():
            cv_folds.append({
                "model": str(row["Model"]),
                "k": int(row["K"]),
                "fold": int(row["Fold"]),
                "accuracy": float(row["Accuracy"]),
                "precision_macro": float(row["Precision Macro"]),
                "recall_macro": float(row["Recall Macro"]),
                "f1_macro": float(row["F1 Macro"])
            })

    selected_model = metadata.get("model_name")

    selected_row = next(
        (
            model for model in models
            if model["model"] == selected_model
        ),
        None
    )

    if selected_row is None and models:
        selected_row = max(
            models,
            key=lambda item: item["f1_score"]
        )
        selected_model = selected_row["model"]

    return {
        "project": "LARIS",
        "dataset_type": metadata.get("dataset_type", "unknown"),
        "selected_model": selected_model,
        "selection_metric": metadata.get(
            "selection_metric",
            "Macro F1 Score"
        ),

        "metrics": {
            "accuracy": selected_row["accuracy"],
            "precision": selected_row["precision"],
            "recall": selected_row["recall"],
            "f1_score": selected_row["f1_score"]
        } if selected_row else {},

        "models": models,
        "confusion_matrix": confusion_matrix_data,

        "cross_validation": {
            "summary": cv_summary,
            "folds": cv_folds
        }
    }
