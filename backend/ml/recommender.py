from typing import Any


def generate_recommendations(
    readings: list[dict],
    soh_pct: float,
    risk_factors: list[str],
    shap_factors: list[dict],
) -> list[dict]:
    recs: list[dict] = []

    shap_map = {f["feature"]: f for f in shap_factors}

    if shap_map.get("fast_charge_freq", {}).get("direction") == "negative":
        recs.append({
            "priority": "HIGH",
            "category": "charging",
            "title": "Reduce Fast Charging Frequency",
            "description": (
                "Fast charging contributes significantly to capacity loss. "
                "Aim for standard charging (0.5C or below) on daily commutes "
                "and reserve fast charging for long trips only."
            ),
            "linked_shap_factor": "fast_charge_freq",
        })

    if shap_map.get("avg_temp_c", {}).get("direction") == "negative":
        recs.append({
            "priority": "MEDIUM",
            "category": "thermal",
            "title": "Improve Thermal Management",
            "description": (
                "Elevated average temperatures accelerate degradation. "
                "Park in shade or a garage, avoid charging in direct sunlight, "
                "and ensure the battery cooling system is functioning properly."
            ),
            "linked_shap_factor": "avg_temp_c",
        })
    if shap_map.get("max_temp_c", {}).get("direction") == "negative":
        recs.append({
            "priority": "HIGH",
            "category": "thermal",
            "title": "Avoid High-Temperature Charging",
            "description": (
                "Critical temperature excursions were detected. "
                "Never charge the battery when it is already hot. "
                "Use preconditioning if your EV supports it on hot days."
            ),
            "linked_shap_factor": "max_temp_c",
        })

    if shap_map.get("avg_dod_pct", {}).get("direction") == "negative":
        recs.append({
            "priority": "MEDIUM",
            "category": "usage",
            "title": "Limit Depth of Discharge to 80%",
            "description": (
                "Frequent deep discharges below 20% SoC accelerate aging. "
                "Charge to 80% and maintain SOC between 20-80% for daily use."
            ),
            "linked_shap_factor": "avg_dod_pct",
        })

    if shap_map.get("avg_charge_rate_c", {}).get("direction") == "negative":
        recs.append({
            "priority": "LOW",
            "category": "charging",
            "title": "Optimize Charge Rate",
            "description": (
                "High charge rates can stress the battery. "
                "Use level-2 AC charging when time allows. "
                "Only use DC fast charging when necessary."
            ),
            "linked_shap_factor": "avg_charge_rate_c",
        })

    if shap_map.get("internal_resistance_mohm", {}).get("direction") == "negative":
        recs.append({
            "priority": "MEDIUM",
            "category": "maintenance",
            "title": "Schedule Battery Health Inspection",
            "description": (
                "Elevated internal resistance suggests cell degradation. "
                "Have a technician run a full BMS diagnostic to assess "
                "cell balance and determine if any cells need replacement."
            ),
            "linked_shap_factor": "internal_resistance_mohm",
        })

    for factor in risk_factors:
        if risk_factors.count(factor) > 1:
            continue
        if "voltage" in factor.lower() and not any(
            r["linked_shap_factor"] == "resting_voltage_v" for r in recs
        ):
            recs.append({
                "priority": "HIGH",
                "category": "maintenance",
                "title": "Investigate Voltage Irregularity",
                "description": (
                    "Abnormally low resting voltage may indicate a weak cell. "
                    "Avoid further charging until a technician inspects the pack."
                ),
                "linked_shap_factor": "resting_voltage_v",
            })

    if soh_pct < 60:
        recs.append({
            "priority": "HIGH",
            "category": "maintenance",
            "title": "Plan for Battery Replacement or Recycling",
            "description": (
                f"Current SoH is at {soh_pct:.1f}%, which is well below the "
                "recommended threshold for safe EV operation. "
                "Consider scheduling replacement or exploring second-life applications."
            ),
            "linked_shap_factor": None,
        })
    elif soh_pct >= 80:
        recs.append({
            "priority": "LOW",
            "category": "maintenance",
            "title": "Battery is in Good Health — Keep It Up",
            "description": (
                f"SoH is at {soh_pct:.1f}%, well above the replacement threshold. "
                "Continue following recommended charging practices and run a BMS check annually."
            ),
            "linked_shap_factor": None,
        })

    prio_order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    recs.sort(key=lambda r: prio_order.get(r["priority"], 99))
    return recs