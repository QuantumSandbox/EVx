import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/data/app.db")

MODEL_DIR = os.getenv("MODEL_DIR", str(BASE_DIR / "data" / "models"))

os.makedirs(os.path.dirname(DATABASE_URL.replace("sqlite:///", "")), exist_ok=True)
os.makedirs(MODEL_DIR, exist_ok=True)

HASH_ALGORITHM = "sha256"
PASSPORT_SECRET = os.getenv("PASSPORT_SECRET", "soaideathon-secret-2025")

CHEMISTRY_CONFIG = {
    "NMC": {
        "voltage_range": (3.0, 4.2),
        "temp_warn_c": 45,
        "temp_crit_c": 60,
        "soh_good_threshold": 80,
        "degradation_factor": 1.0,
        "description": "Nickel Manganese Cobalt",
    },
    "LFP": {
        "voltage_range": (2.5, 3.65),
        "temp_warn_c": 50,
        "temp_crit_c": 65,
        "soh_good_threshold": 85,
        "degradation_factor": 0.7,
        "description": "Lithium Iron Phosphate",
    },
    "LTO": {
        "voltage_range": (1.5, 2.8),
        "temp_warn_c": 55,
        "temp_crit_c": 70,
        "soh_good_threshold": 90,
        "degradation_factor": 0.5,
        "description": "Lithium Titanium Oxide",
    },
}

SECOND_LIFE_THRESHOLDS = {
    "EV_REUSE": 80,
    "ENERGY_STORAGE": 60,
    "RECYCLE": 0,
}