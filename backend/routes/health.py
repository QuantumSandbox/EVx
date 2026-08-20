from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/health", tags=["health"])
def health_check():
    import os
    from pathlib import Path
    model_dir = Path(__file__).resolve().parent.parent.parent / "data" / "models"
    nmc_model = (model_dir / "soh_NMC.pkl").exists()
    lfp_model = (model_dir / "soh_LFP.pkl").exists()
    lto_model = (model_dir / "soh_LTO.pkl").exists()
    models_loaded = nmc_model or lfp_model or lto_model
    return {
        "status": "healthy",
        "models_loaded": models_loaded,
        "models_available": {
            "NMC": nmc_model,
            "LFP": lfp_model,
            "LTO": lto_model,
        },
        "timestamp": datetime.utcnow().isoformat(),
    }