import os
import pickle
import numpy as np
from pathlib import Path
from typing import Any
from config import MODEL_DIR, CHEMISTRY_CONFIG

try:
    from xgboost import XGBRegressor
    XGB_AVAILABLE = True
except ImportError:
    from sklearn.ensemble import RandomForestRegressor
    XGB_AVAILABLE = False

from sklearn.model_selection import cross_val_score

FEATURE_COLS = [
    "cycle_count",
    "avg_temp_c",
    "max_temp_c",
    "avg_charge_rate_c",
    "avg_dod_pct",
    "fast_charge_freq",
    "internal_resistance_mohm",
    "resting_voltage_v",
]


def _create_synthetic_training_data() -> tuple[np.ndarray, np.ndarray]:
    rng = np.random.default_rng(42)
    n = 200
    cycle_count = rng.integers(0, 3000, n)
    avg_temp_c = rng.normal(35, 10, n).clip(-10, 70)
    max_temp_c = avg_temp_c + rng.exponential(5, n).clip(0, 30)
    avg_charge_rate_c = rng.uniform(0.1, 3.0, n)
    avg_dod_pct = rng.uniform(20, 90, n)
    fast_charge_freq = rng.poisson(40, n).clip(0, 2000)
    internal_resistance_mohm = rng.normal(5, 2, n).clip(0.5, 30)
    resting_voltage_v = rng.normal(3.7, 0.3, n).clip(2.5, 4.4)

    X = np.column_stack([
        cycle_count, avg_temp_c, max_temp_c,
        avg_charge_rate_c, avg_dod_pct, fast_charge_freq,
        internal_resistance_mohm, resting_voltage_v
    ])

    soh = 100.0 - 0.008 * cycle_count \
          - 0.20 * np.abs(avg_temp_c - 35) \
          - 0.05 * fast_charge_freq / 10 \
          - 0.15 * avg_dod_pct \
          - 0.3 * (internal_resistance_mohm - 5).clip(0, 20) \
          + rng.normal(0, 2, n)

    y = np.clip(soh, 15, 100)
    return X, y


def train_soh_model(chemistry: str = "NMC") -> dict:
    X, y = _create_synthetic_training_data()

    cfg = CHEMISTRY_CONFIG.get(chemistry, CHEMISTRY_CONFIG["NMC"])
    y = y * cfg["degradation_factor"]

    if XGB_AVAILABLE:
        model = XGBRegressor(
            n_estimators=120,
            max_depth=5,
            learning_rate=0.08,
            subsample=0.85,
            colsample_bytree=0.85,
            n_jobs=4,
            random_state=42,
            objective="reg:squarederror",
        )
    else:
        model = RandomForestRegressor(n_estimators=150, max_depth=8, random_state=42, n_jobs=4)

    model.fit(X, y)

    cv_scores = cross_val_score(model, X, y, cv=5, scoring="neg_mean_absolute_error")
    cv_mae = float(-cv_scores.mean())
    cv_std = float(cv_scores.std())

    model_path = Path(MODEL_DIR) / f"soh_{chemistry}.pkl"
    Path(MODEL_DIR).mkdir(parents=True, exist_ok=True)
    with open(model_path, "wb") as f:
        pickle.dump({"model": model, "features": FEATURE_COLS, "cv_mae": cv_mae, "std": cv_std, "chemistry": chemistry}, f)

    return {"model": model, "features": FEATURE_COLS, "cv_mae": cv_mae, "std": cv_std}


def load_soh_model(chemistry: str = "NMC") -> dict:
    model_path = Path(MODEL_DIR) / f"soh_{chemistry}.pkl"
    if model_path.exists():
        with open(model_path, "rb") as f:
            return pickle.load(f)
    return train_soh_model(chemistry)


def predict_soh(readings: list[dict], chemistry: str = "NMC") -> dict:
    bundle = load_soh_model(chemistry)
    model = bundle["model"]

    import pandas as pd
    df = pd.DataFrame(readings)
    X = df[bundle["features"]].values

    preds = model.predict(X)
    soh = float(np.mean(preds))
    soh = float(np.clip(soh, 15, 100))

    mae, std = bundle["cv_mae"], bundle["std"]
    low = max(soh - mae, 15)
    high = min(soh + mae, 100)

    return {
        "soh_pct": round(soh, 2),
        "soh_confidence_low": round(low, 2),
        "soh_confidence_high": round(high, 2),
        "cv_mae": round(mae, 2),
    }