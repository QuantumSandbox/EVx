import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, Text, ForeignKey
from sqlalchemy.dialects.sqlite import JSON
from sqlalchemy.orm import relationship
from database import Base


class Battery(Base):
    __tablename__ = "batteries"

    battery_id = Column(String, primary_key=True)
    chemistry = Column(String, nullable=False)
    form_factor = Column(String, nullable=False)
    rated_capacity_ah = Column(Float, nullable=False)
    manufacturer = Column(String, nullable=False)
    manufacture_date = Column(String, nullable=False)
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    # --- Extended technical specs ---
    category = Column(String, default="4W Hatchback")  # e.g. 2W Scooter / 4W SUV / E-Bus / ESS
    application = Column(String, default="EV")  # EV / ESS / E-Rickshaw
    size_label = Column(String, default="Standard")  # Compact / Standard / Large
    rated_voltage_v = Column(Float, default=72.0)
    energy_wh = Column(Float, default=0.0)  # Wh = Ah * V
    energy_kwh = Column(Float, default=0.0)
    nominal_power_kw = Column(Float, default=3.0)
    max_charging_power_kw = Column(Float, default=6.6)
    typical_charging_time_h = Column(Float, default=4.0)
    weight_kg = Column(Float, default=45.0)
    dimensions_mm = Column(String, default="400x300x200")
    total_cycles_completed = Column(Integer, default=0)
    max_cycle_life = Column(Integer, default=2000)
    warranty_years = Column(Integer, default=5)

    readings = relationship("BatteryReading", back_populates="battery", order_by="BatteryReading.timestamp")
    predictions = relationship("PredictionResult", back_populates="battery")
    passports = relationship("DigitalPassport", back_populates="battery")


class BatteryReading(Base):
    __tablename__ = "battery_readings"

    reading_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    battery_id = Column(String, ForeignKey("batteries.battery_id"), nullable=False)
    timestamp = Column(String, nullable=False)
    cycle_count = Column(Integer, nullable=False)
    avg_temp_c = Column(Float, nullable=False)
    max_temp_c = Column(Float, nullable=False)
    avg_charge_rate_c = Column(Float, nullable=False)
    avg_dod_pct = Column(Float, nullable=False)
    fast_charge_freq = Column(Integer, nullable=False)
    internal_resistance_mohm = Column(Float, nullable=False)
    resting_voltage_v = Column(Float, nullable=False)

    battery = relationship("Battery", back_populates="readings")


class PredictionResult(Base):
    __tablename__ = "prediction_results"

    prediction_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    battery_id = Column(String, ForeignKey("batteries.battery_id"), nullable=False)
    soh_pct = Column(Float, nullable=False)
    soh_confidence_low = Column(Float, nullable=False)
    soh_confidence_high = Column(Float, nullable=False)
    risk_level = Column(String, nullable=False)
    risk_score = Column(Float, nullable=False)
    risk_factors = Column(JSON, default=list)
    data_source_flag = Column(String, default="AI_ESTIMATED")
    model_version = Column(String, default="v1.0")
    predicted_at = Column(String, default=lambda: datetime.utcnow().isoformat())

    battery = relationship("Battery", back_populates="predictions")
    shap_explanations = relationship("SHAPExplanation", back_populates="prediction")
    recommendations = relationship("Recommendation", back_populates="prediction")


class SHAPExplanation(Base):
    __tablename__ = "shap_explanations"

    explanation_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    prediction_id = Column(String, ForeignKey("prediction_results.prediction_id"), nullable=False)
    top_factors = Column(JSON, default=list)
    raw_shap_values = Column(JSON, default=list)
    summary = Column(Text, default="")

    prediction = relationship("PredictionResult", back_populates="shap_explanations")


class Recommendation(Base):
    __tablename__ = "recommendations"

    recommendation_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    prediction_id = Column(String, ForeignKey("prediction_results.prediction_id"), nullable=False)
    battery_id = Column(String, nullable=False)
    priority = Column(String, nullable=False)
    category = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    linked_shap_factor = Column(String, nullable=True)

    prediction = relationship("PredictionResult", back_populates="recommendations")


class DigitalPassport(Base):
    __tablename__ = "digital_passports"

    passport_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    battery_id = Column(String, ForeignKey("batteries.battery_id"), nullable=False)
    chemistry = Column(String, nullable=False)
    form_factor = Column(String, nullable=False)
    soh_pct = Column(Float, nullable=False)
    risk_level = Column(String, nullable=False)
    risk_score = Column(Float, nullable=False)
    degradation_history = Column(JSON, default=list)
    second_life_use = Column(String, nullable=False)
    verification_type = Column(String, default="AI_ESTIMATED")
    data_source_flag = Column(String, default="AI_ESTIMATED")
    hash_signature = Column(String, nullable=False)
    qr_code_data_uri = Column(Text, default="")
    created_at = Column(String, default=lambda: datetime.utcnow().isoformat())
    expires_at = Column(String, nullable=True)

    battery = relationship("Battery", back_populates="passports")
