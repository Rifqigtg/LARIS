
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"

INPUT_FILE = DATA_DIR / "umkm_dataset_simulasi.csv"
OUTPUT_FILE = DATA_DIR / "umkm_dataset_clean.csv"


def preprocess_data():
    print("=== LARIS DATA PREPROCESSING ===")

    # Check dataset
    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Dataset not found: {INPUT_FILE}"
        )

    # Load dataset
    df = pd.read_csv(INPUT_FILE)

    print(f"\nDataset loaded: {df.shape[0]} rows")
    print(f"Columns: {df.shape[1]}")

    # Remove duplicate respondents
    df = df.drop_duplicates(
        subset=["respondent_id"]
    )

    # Convert numeric columns
    numeric_columns = [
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

    for col in numeric_columns:
        df[col] = pd.to_numeric(
            df[col],
            errors="coerce"
        )

    # Validate score values
    score_columns = [
        "digital_skill_score_1_5",
        "internet_quality_score_1_5",
        "device_access_score_1_5",
        "management_support_score_1_5",
        "digital_awareness_score_1_5",
        "digital_trust_score_1_5"
    ]

    for col in score_columns:
        df.loc[
            ~df[col].between(1, 5),
            col
        ] = pd.NA

    # Validate binary values
    binary_columns = [
        "uses_pos",
        "uses_qris",
        "uses_social_media_marketing",
        "uses_ecommerce",
        "uses_digital_bookkeeping"
    ]

    for col in binary_columns:
        df.loc[
            ~df[col].isin([0, 1]),
            col
        ] = pd.NA

    # Remove records without barrier labels
    df = df.dropna(
        subset=["main_barrier_demo"]
    )

    # Fill missing numerical values
    for col in numeric_columns:
        median_value = df[col].median()

        if pd.notna(median_value):
            df[col] = df[col].fillna(median_value)

    # Save cleaned dataset
    df.to_csv(
        OUTPUT_FILE,
        index=False,
        encoding="utf-8-sig"
    )

    print("\nPreprocessing completed!")
    print(f"Remaining records: {len(df)}")
    print(f"Saved file: {OUTPUT_FILE}")

    print("\nMain Barrier Distribution:")
    print(df["main_barrier_demo"].value_counts())

    print("\nFirst 5 records:")
    print(df.head().to_string(index=False))


if __name__ == "__main__":
    preprocess_data()
