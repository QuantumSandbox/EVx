from typing import Any
import numpy as np
from config import CHEMISTRY_CONFIG, SECOND_LIFE_THRESHOLDS

_OVERRIDE_RULES = [
    {
        "condition": lambda r: r.get("max_temp_c", 0) > 60,
        "risk_level": "HIGH",
        "risk_score_add": 0.35,
        "factor": "Critical temperature excursion detected (max > 60°C)"
    },
    {
        "condition": lambda r: r.get("resting_voltage_v", 999) < 2.5,
        "risk_level": "HIGH",
        "risk_score_add": 0.40,
        "factor": "Abnormally low resting voltage (< 2.5 V)"
    },
    {
        "condition": lambda r: r.get("internal_resistance_mohm", 0) > 20,
        "risk_level": "HIGH",
        "risk_score_add": 0.25,
        "factor": "Elevated internal resistance (> 20 mΩ)"
    },
]


def _ml_risk_score(readings: list[dict], soh_pct: float) -> tuple[float, list[str]]:
    if not readings:
        return 0.3, ["Insufficient data for risk assessment"]

    import numpy as np
    recents = readings[-10:] if len(readings) > 10 else readings
    avg = lambda key: float(np.mean([r[key] for r in recents]))
    factors, score = [], 0.0

    cfg_key = readings[0].get("chemistry", "NMC")
    cfg = CHEMISTRY_CONFIG.get(cfg_key, CHEMISTRY_CONFIG["NMC"])
    mt = avg("avg_temp_c")

    if mt > cfg["temp_warn_c"]:
        score += 0.25
        factors.append(f"Elevated average temperature ({mt:.0f}°C vs {cfg['temp_warn_c']}°C threshold)")
    if avg("max_temp_c") > cfg["temp_crit_c"]:
        score += 0.30
        factors.append(f"Temperature critical threshold exceeded")
    if avg("fast_charge_freq") > 300:
        score += 0.15
        factors.append("High-frequency fast charging usage (>300 cycles)")
    if avg("avg_dod_pct") > 85:
        score += 0.10
        factors.append("Deep discharge usage (>85% DoD average)")
    if avg("internal_resistance_mohm") > 12:
        score += 0.15
        factors.append("Elevated internal resistance detected")
    if soh_pct < 50:
        score += 0.30
        factors.append("State of Health critically low (< 50%)")
    elif soh_pct < 70:
        score += 0.15
        factors.append("State of Health below recommended threshold")

    score += 0.05 * np.log1p(avg("avg_charge_rate_c"))

    if not factors:
        factors.append("No significant risk indicators found")
    score = min(score, 1.0)
    return score, factors


def predict_risk(readings: list[dict], soh_pct: float) -> dict:
    score, factors = _ml_risk_score(readings, soh_pct)
    risk_level = "LOW" if score < 0.35 else ("MEDIUM" if score < 0.65 else "HIGH")

    for rule in _OVERRIDE_RULES:
        recent = readings[-1] if readings else {}
        if rule["condition"](recent):
            risk_level = "HIGH"
            score = min(score + rule["risk_score_add"], 1.0)
            if rule["factor"] not in factors:
                factors.append(rule["factor"])

    return {
        "risk_score": round(float(score), 4),
        "risk_level": risk_level,
        "risk_factors": factors,
    }


def second_life_use(soh_pct: float, risk_level: str) -> str:
    if risk_level == "HIGH":
        return "RECYCLE"
    if soh_pct >= SECOND_LIFE_THRESHOLDS["EV_REUSE"]:
        return "EV_REUSE"
    if soh_pct >= SECOND_LIFE_THRESHOLDS["ENERGY_STORAGE"]:
        return "ENERGY_STORAGE"
    return "RECYCLE"