"""Seed 10 diverse batteries across categories/sizes with full technical specs."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from database import SessionLocal, init_db
from models.tables import Battery, BatteryReading
from datetime import datetime, timedelta
import random

init_db()
db = SessionLocal()

# clear existing
db.query(BatteryReading).delete()
db.query(Battery).delete()
db.commit()

BATTERIES = [
    {
        "battery_id": "BAT-2W-SCOOT-01",
        "chemistry": "NMC", "form_factor": "cylindrical",
        "rated_capacity_ah": 30, "rated_voltage_v": 72, "energy_wh": 2160, "energy_kwh": 2.16,
        "manufacturer": "Ola Electric", "manufacture_date": "2023-08-12",
        "category": "2W Scooter", "application": "EV 2W", "size_label": "Compact",
        "nominal_power_kw": 3.5, "max_charging_power_kw": 1.2, "typical_charging_time_h": 4.5,
        "weight_kg": 22, "dimensions_mm": "380x180x220", "max_cycle_life": 1500, "warranty_years": 3,
        "reading": {"cycle_count": 420, "avg_temp_c": 36, "max_temp_c": 48, "avg_charge_rate_c": 0.9, "avg_dod_pct": 72, "fast_charge_freq": 80, "internal_resistance_mohm": 5.8, "resting_voltage_v": 3.68},
    },
    {
        "battery_id": "BAT-3W-AUTO-01",
        "chemistry": "NMC", "form_factor": "cylindrical",
        "rated_capacity_ah": 80, "rated_voltage_v": 48, "energy_wh": 3840, "energy_kwh": 3.84,
        "manufacturer": "Mahindra", "manufacture_date": "2022-11-05",
        "category": "3W Auto", "application": "EV 3W", "size_label": "Compact",
        "nominal_power_kw": 4.2, "max_charging_power_kw": 2.0, "typical_charging_time_h": 3.8,
        "weight_kg": 38, "dimensions_mm": "420x220x260", "max_cycle_life": 1800, "warranty_years": 3,
        "reading": {"cycle_count": 890, "avg_temp_c": 39, "max_temp_c": 54, "avg_charge_rate_c": 1.1, "avg_dod_pct": 80, "fast_charge_freq": 210, "internal_resistance_mohm": 7.2, "resting_voltage_v": 3.62},
    },
    {
        "battery_id": "BAT-4W-HATCH-01",
        "chemistry": "NMC", "form_factor": "prismatic",
        "rated_capacity_ah": 75, "rated_voltage_v": 350, "energy_wh": 26250, "energy_kwh": 26.25,
        "manufacturer": "Tata", "manufacture_date": "2023-02-20",
        "category": "4W Hatchback", "application": "EV 4W", "size_label": "Standard",
        "nominal_power_kw": 55, "max_charging_power_kw": 50, "typical_charging_time_h": 1.2,
        "weight_kg": 310, "dimensions_mm": "1600x1200x350", "max_cycle_life": 2000, "warranty_years": 8,
        "reading": {"cycle_count": 450, "avg_temp_c": 34, "max_temp_c": 45, "avg_charge_rate_c": 0.7, "avg_dod_pct": 68, "fast_charge_freq": 95, "internal_resistance_mohm": 4.9, "resting_voltage_v": 3.72},
    },
    {
        "battery_id": "BAT-4W-SUV-01",
        "chemistry": "NMC", "form_factor": "pouch",
        "rated_capacity_ah": 100, "rated_voltage_v": 400, "energy_wh": 40000, "energy_kwh": 40.0,
        "manufacturer": "Hyundai", "manufacture_date": "2023-05-18",
        "category": "4W SUV", "application": "EV 4W", "size_label": "Large",
        "nominal_power_kw": 75, "max_charging_power_kw": 100, "typical_charging_time_h": 0.9,
        "weight_kg": 420, "dimensions_mm": "1800x1400x400", "max_cycle_life": 2000, "warranty_years": 8,
        "reading": {"cycle_count": 310, "avg_temp_c": 33, "max_temp_c": 42, "avg_charge_rate_c": 0.6, "avg_dod_pct": 65, "fast_charge_freq": 60, "internal_resistance_mohm": 4.2, "resting_voltage_v": 3.78},
    },
    {
        "battery_id": "BAT-BUS-01",
        "chemistry": "LTO", "form_factor": "prismatic",
        "rated_capacity_ah": 200, "rated_voltage_v": 600, "energy_wh": 120000, "energy_kwh": 120.0,
        "manufacturer": "Ashok Leyland", "manufacture_date": "2021-09-10",
        "category": "E-Bus", "application": "EV Bus", "size_label": "Large",
        "nominal_power_kw": 180, "max_charging_power_kw": 240, "typical_charging_time_h": 0.6,
        "weight_kg": 1100, "dimensions_mm": "2400x1800x600", "max_cycle_life": 12000, "warranty_years": 10,
        "reading": {"cycle_count": 3200, "avg_temp_c": 42, "max_temp_c": 58, "avg_charge_rate_c": 1.4, "avg_dod_pct": 85, "fast_charge_freq": 600, "internal_resistance_mohm": 3.1, "resting_voltage_v": 2.35},
    },
    {
        "battery_id": "BAT-ESS-HOME-01",
        "chemistry": "LFP", "form_factor": "prismatic",
        "rated_capacity_ah": 280, "rated_voltage_v": 51.2, "energy_wh": 14336, "energy_kwh": 14.34,
        "manufacturer": "BYD", "manufacture_date": "2022-06-22",
        "category": "ESS Home", "application": "ESS Stationary", "size_label": "Large",
        "nominal_power_kw": 5, "max_charging_power_kw": 3.5, "typical_charging_time_h": 5.0,
        "weight_kg": 125, "dimensions_mm": "600x400x800", "max_cycle_life": 6000, "warranty_years": 10,
        "reading": {"cycle_count": 1800, "avg_temp_c": 30, "max_temp_c": 38, "avg_charge_rate_c": 0.3, "avg_dod_pct": 88, "fast_charge_freq": 15, "internal_resistance_mohm": 6.8, "resting_voltage_v": 3.28},
    },
    {
        "battery_id": "BAT-ESS-COMM-01",
        "chemistry": "LFP", "form_factor": "prismatic",
        "rated_capacity_ah": 150, "rated_voltage_v": 51.2, "energy_wh": 7680, "energy_kwh": 7.68,
        "manufacturer": "Luminous", "manufacture_date": "2023-01-14",
        "category": "ESS Commercial", "application": "ESS Stationary", "size_label": "Standard",
        "nominal_power_kw": 3, "max_charging_power_kw": 2.5, "typical_charging_time_h": 4.2,
        "weight_kg": 78, "dimensions_mm": "500x350x600", "max_cycle_life": 5000, "warranty_years": 7,
        "reading": {"cycle_count": 650, "avg_temp_c": 32, "max_temp_c": 41, "avg_charge_rate_c": 0.4, "avg_dod_pct": 75, "fast_charge_freq": 30, "internal_resistance_mohm": 5.1, "resting_voltage_v": 3.32},
    },
    {
        "battery_id": "BAT-ERICKSHAW-01",
        "chemistry": "LFP", "form_factor": "pouch",
        "rated_capacity_ah": 120, "rated_voltage_v": 48, "energy_wh": 5760, "energy_kwh": 5.76,
        "manufacturer": "Kinetic", "manufacture_date": "2023-03-30",
        "category": "E-Rickshaw", "application": "EV 3W", "size_label": "Standard",
        "nominal_power_kw": 2.0, "max_charging_power_kw": 1.5, "typical_charging_time_h": 5.5,
        "weight_kg": 52, "dimensions_mm": "450x250x300", "max_cycle_life": 4000, "warranty_years": 4,
        "reading": {"cycle_count": 1100, "avg_temp_c": 38, "max_temp_c": 52, "avg_charge_rate_c": 0.8, "avg_dod_pct": 90, "fast_charge_freq": 180, "internal_resistance_mohm": 8.5, "resting_voltage_v": 3.18},
    },
    {
        "battery_id": "BAT-BIKE-01",
        "chemistry": "NMC", "form_factor": "pouch",
        "rated_capacity_ah": 40, "rated_voltage_v": 72, "energy_wh": 2880, "energy_kwh": 2.88,
        "manufacturer": "Revolt", "manufacture_date": "2023-09-02",
        "category": "Performance Bike", "application": "EV 2W", "size_label": "Compact",
        "nominal_power_kw": 5.5, "max_charging_power_kw": 2.2, "typical_charging_time_h": 3.2,
        "weight_kg": 26, "dimensions_mm": "400x200x220", "max_cycle_life": 1500, "warranty_years": 3,
        "reading": {"cycle_count": 520, "avg_temp_c": 37, "max_temp_c": 50, "avg_charge_rate_c": 1.3, "avg_dod_pct": 78, "fast_charge_freq": 140, "internal_resistance_mohm": 6.1, "resting_voltage_v": 3.65},
    },
    {
        "battery_id": "BAT-4W-LFP-01",
        "chemistry": "LFP", "form_factor": "prismatic",
        "rated_capacity_ah": 60, "rated_voltage_v": 320, "energy_wh": 19200, "energy_kwh": 19.2,
        "manufacturer": "MG Motor", "manufacture_date": "2022-12-10",
        "category": "4W Compact LFP", "application": "EV 4W", "size_label": "Standard",
        "nominal_power_kw": 45, "max_charging_power_kw": 70, "typical_charging_time_h": 1.0,
        "weight_kg": 285, "dimensions_mm": "1500x1100x300", "max_cycle_life": 3500, "warranty_years": 8,
        "reading": {"cycle_count": 780, "avg_temp_c": 31, "max_temp_c": 40, "avg_charge_rate_c": 0.5, "avg_dod_pct": 62, "fast_charge_freq": 45, "internal_resistance_mohm": 4.5, "resting_voltage_v": 3.30},
    },
]

print(f"Seeding {len(BATTERIES)} batteries...")
for b in BATTERIES:
    reading = b.pop("reading")
    bat = Battery(**b)
    bat.total_cycles_completed = reading["cycle_count"]
    db.add(bat)
    db.commit()
    # add reading
    r = BatteryReading(
        battery_id=b["battery_id"],
        timestamp=datetime.utcnow().isoformat(),
        **reading
    )
    db.add(r)
    db.commit()
    print(f"  + {b['battery_id']} [{b['category']}] {b['rated_capacity_ah']}Ah {b['rated_voltage_v']}V {b['energy_kwh']}kWh")

print("Done. Now triggering predictions...")
from ml.soh_model import train_soh_model
for chem in ["NMC", "LFP", "LTO"]:
    try:
        train_soh_model(chem)
        print(f"Model trained for {chem}")
    except Exception as e:
        print(f"Model {chem} err {e}")

db.close()
