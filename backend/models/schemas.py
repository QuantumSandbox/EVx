from __future__ import annotations
from typing import Literal, Optional
from pydantic import BaseModel, Field


class BatteryCreate(BaseModel):
    battery_id: str
    chemistry: Literal["NMC", "LFP", "LTO"]
    form_factor: Literal["cylindrical", "pouch", "prismatic"]
    rated_capacity_ah: float = Field(gt=0)
    manufacturer: str
    manufacture_date: str
    # extended specs — all optional with sensible defaults so old clients still work
    category: str = "4W Hatchback"
    application: str = "EV"
    size_label: str = "Standard"
    rated_voltage_v: float = 72.0
    energy_wh: Optional[float] = None
    energy_kwh: Optional[float] = None
    nominal_power_kw: float = 3.0
    max_charging_power_kw: float = 6.6
    typical_charging_time_h: float = 4.0
    weight_kg: float = 45.0
    dimensions_mm: str = "400x300x200"
    total_cycles_completed: int = 0
    max_cycle_life: int = 2000
    warranty_years: int = 5

    def compute_energy(self):
        if self.energy_wh is None:
            return self.rated_capacity_ah * self.rated_voltage_v
        return self.energy_wh


class BatteryOut(BaseModel):
    battery_id: str
    chemistry: str
    form_factor: str
    rated_capacity_ah: float
    manufacturer: str
    manufacture_date: str
    category: str
    application: str
    size_label: str
    rated_voltage_v: float
    energy_wh: float
    energy_kwh: float
    nominal_power_kw: float
    max_charging_power_kw: float
    typical_charging_time_h: float
    weight_kg: float
    dimensions_mm: str
    total_cycles_completed: int
    max_cycle_life: int
    warranty_years: int

    class Config:
        from_attributes = True


class BatteryReadingIn(BaseModel):
    battery_id: str
    timestamp: str
    cycle_count: int = Field(ge=0)
    avg_temp_c: float = Field(ge=-40, le=100)
    max_temp_c: float = Field(ge=-40, le=150)
    avg_charge_rate_c: float = Field(ge=0, le=10)
    avg_dod_pct: float = Field(ge=0, le=100)
    fast_charge_freq: int = Field(ge=0, le=10000)
    internal_resistance_mohm: float = Field(ge=0)
    resting_voltage_v: float = Field(ge=0, le=10)


class BatteryReadingOut(BatteryReadingIn):
    reading_id: str

    class Config:
        from_attributes = True


class PredictRequest(BaseModel):
    readings: list[BatteryReadingIn]


class PredictResponse(BaseModel):
    prediction_id: str
    battery_id: str
    soh_pct: float
    soh_confidence_low: float
    soh_confidence_high: float
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]
    risk_score: float
    risk_factors: list[str]
    data_source_flag: Literal["AI_ESTIMATED", "LAB_CERTIFIED"]
    model_version: str
    predicted_at: str


class SHAPFactorOut(BaseModel):
    feature: str
    contribution: float
    direction: str
    readable: str


class ExplanationResponse(BaseModel):
    prediction_id: str
    battery_id: str
    top_factors: list[SHAPFactorOut]
    summary: str


class RecommendationOut(BaseModel):
    recommendation_id: str
    priority: Literal["HIGH", "MEDIUM", "LOW"]
    category: Literal["charging", "thermal", "usage", "maintenance"]
    title: str
    description: str
    linked_shap_factor: Optional[str] = None


class PassportResponse(BaseModel):
    passport_id: str
    battery_id: str
    chemistry: str
    form_factor: str
    soh_pct: float
    risk_level: str
    risk_score: float
    degradation_history: list[dict]
    second_life_use: Literal["EV_REUSE", "ENERGY_STORAGE", "RECYCLE"]
    verification_type: Literal["AI_ESTIMATED", "LAB_CERTIFIED"]
    data_source_flag: Literal["AI_ESTIMATED", "LAB_CERTIFIED"]
    hash_signature: str
    qr_code_data_uri: str
    created_at: str
    expires_at: str


class VerifyResponse(BaseModel):
    valid: bool
    passport: Optional[PassportResponse] = None
    message: str


class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    timestamp: str
