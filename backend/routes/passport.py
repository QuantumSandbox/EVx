import hashlib
import json
import qrcode
import io
import base64
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from ml.risk_model import predict_risk, second_life_use
from ml.explainer import get_shap_explanation
from ml.recommender import generate_recommendations
from models.schemas import (
    BatteryCreate, BatteryOut, BatteryReadingOut, BatteryReadingIn,
    PredictResponse, ExplanationResponse, RecommendationOut, PassportResponse,
    VerifyResponse
)
from models.tables import (
    Battery, BatteryReading, PredictionResult, SHAPExplanation,
    Recommendation, DigitalPassport
)

router = APIRouter(prefix="/api", tags=["passport"])


def compute_hash(passport_data: dict) -> str:
    payload = json.dumps(passport_data, sort_keys=True, default=str)
    raw = passport_data.get("passport_id", "") + payload
    return hashlib.sha256(raw.encode()).hexdigest()


def generate_qr_code(data_uri: str) -> str:
    qr = qrcode.QRCode(
        version=3,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=4,
        border=2,
    )
    qr.add_data(data_uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0f172a", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}"


def prediction_to_response(pr: PredictionResult) -> PredictResponse:
    return PredictResponse(
        prediction_id=pr.prediction_id,
        battery_id=pr.battery_id,
        soh_pct=pr.soh_pct,
        soh_confidence_low=pr.soh_confidence_low,
        soh_confidence_high=pr.soh_confidence_high,
        risk_level=pr.risk_level,
        risk_score=pr.risk_score,
        risk_factors=pr.risk_factors,
        data_source_flag=pr.data_source_flag,
        model_version=pr.model_version,
        predicted_at=pr.predicted_at,
    )


def _build_passport(battery: Battery, prediction: PredictionResult, db: Session) -> DigitalPassport:
    verify_link = f"/api/passport/verify/"
    passport_data = {
        "passport_id": "",
        "battery_id": battery.battery_id,
        "chemistry": battery.chemistry,
        "form_factor": battery.form_factor,
        "soh_pct": prediction.soh_pct,
        "risk_level": prediction.risk_level,
        "risk_score": prediction.risk_score,
        "data_source_flag": prediction.data_source_flag,
        "verification_type": prediction.data_source_flag,
        "created_at": datetime.utcnow().isoformat(),
    }
    passport_id = __import__("uuid").uuid4().hex[:12]
    passport_data["passport_id"] = passport_id
    signature = compute_hash(passport_data)

    qr_uri = f"http://localhost:3013/#/verify/{passport_id}"
    qr_b64 = generate_qr_code(qr_uri)

    sl_use = second_life_use(prediction.soh_pct, prediction.risk_level)

    readings = db.query(BatteryReading).filter(BatteryReading.battery_id == battery.battery_id).all()
    history = []
    if readings:
        for r in readings[:: max(1, len(readings) // 5)][:5]:
            history.append({
                "timestamp": r.timestamp,
                "approx_soh": round(prediction.soh_pct * (0.95 if int(r.timestamp[:4]) < 2023 else 1.0), 1),
            })

    dp = DigitalPassport(
        passport_id=passport_id,
        battery_id=battery.battery_id,
        chemistry=battery.chemistry,
        form_factor=battery.form_factor,
        soh_pct=prediction.soh_pct,
        risk_level=prediction.risk_level,
        risk_score=prediction.risk_score,
        degradation_history=history,
        second_life_use=sl_use,
        verification_type=prediction.data_source_flag,
        data_source_flag=prediction.data_source_flag,
        hash_signature=signature,
        qr_code_data_uri=qr_b64,
        created_at=datetime.utcnow().isoformat(),
        expires_at=(datetime.utcnow() + timedelta(days=365)).isoformat(),
    )
    return dp


def passport_to_response(dp: DigitalPassport) -> PassportResponse:
    return PassportResponse(
        passport_id=dp.passport_id,
        battery_id=dp.battery_id,
        chemistry=dp.chemistry,
        form_factor=dp.form_factor,
        soh_pct=dp.soh_pct,
        risk_level=dp.risk_level,
        risk_score=dp.risk_score,
        degradation_history=dp.degradation_history,
        second_life_use=dp.second_life_use,
        verification_type=dp.verification_type,
        data_source_flag=dp.data_source_flag,
        hash_signature=dp.hash_signature,
        qr_code_data_uri=dp.qr_code_data_uri,
        created_at=dp.created_at,
        expires_at=dp.expires_at or "",
    )


@router.get("/batteries", response_model=list[BatteryOut])
def list_batteries(db: Session = Depends(get_db)):
    return db.query(Battery).all()


@router.post("/batteries", response_model=BatteryOut)
def create_battery(b: BatteryCreate, db: Session = Depends(get_db)):
    existing = db.query(Battery).filter(Battery.battery_id == b.battery_id).first()
    if existing:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Battery already registered")
    energy_wh = b.energy_wh if b.energy_wh is not None else b.rated_capacity_ah * b.rated_voltage_v
    energy_kwh = b.energy_kwh if b.energy_kwh is not None else energy_wh / 1000.0
    battery = Battery(
        battery_id=b.battery_id,
        chemistry=b.chemistry,
        form_factor=b.form_factor,
        rated_capacity_ah=b.rated_capacity_ah,
        manufacturer=b.manufacturer,
        manufacture_date=b.manufacture_date,
        category=b.category,
        application=b.application,
        size_label=b.size_label,
        rated_voltage_v=b.rated_voltage_v,
        energy_wh=energy_wh,
        energy_kwh=energy_kwh,
        nominal_power_kw=b.nominal_power_kw,
        max_charging_power_kw=b.max_charging_power_kw,
        typical_charging_time_h=b.typical_charging_time_h,
        weight_kg=b.weight_kg,
        dimensions_mm=b.dimensions_mm,
        total_cycles_completed=b.total_cycles_completed,
        max_cycle_life=b.max_cycle_life,
        warranty_years=b.warranty_years,
    )
    db.add(battery)
    db.commit()
    db.refresh(battery)
    return battery


@router.get("/batteries/{battery_id}", response_model=BatteryOut)
def get_battery(battery_id: str, db: Session = Depends(get_db)):
    battery = db.query(Battery).filter(Battery.battery_id == battery_id).first()
    if not battery:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Battery not found")
    return battery


@router.post("/batteries/{battery_id}/readings", response_model=BatteryReadingOut)
def add_reading(battery_id: str, reading: BatteryReadingIn, db: Session = Depends(get_db)):
    battery = db.query(Battery).filter(Battery.battery_id == battery_id).first()
    if not battery:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Battery not found")
    r = BatteryReading(
        battery_id=battery_id,
        timestamp=reading.timestamp,
        cycle_count=reading.cycle_count,
        avg_temp_c=reading.avg_temp_c,
        max_temp_c=reading.max_temp_c,
        avg_charge_rate_c=reading.avg_charge_rate_c,
        avg_dod_pct=reading.avg_dod_pct,
        fast_charge_freq=reading.fast_charge_freq,
        internal_resistance_mohm=reading.internal_resistance_mohm,
        resting_voltage_v=reading.resting_voltage_v,
    )
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


@router.post("/batteries/{battery_id}/predict", response_model=PredictResponse)
def predict_battery(battery_id: str, db: Session = Depends(get_db)):
    battery = db.query(Battery).filter(Battery.battery_id == battery_id).first()
    if not battery:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Battery not found")

    readings = db.query(BatteryReading).filter(BatteryReading.battery_id == battery_id).all()
    if not readings:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="No readings available. Please upload data first.")

    from ml.soh_model import predict_soh
    from ml.risk_model import predict_risk

    reading_dicts = [
        {
            "cycle_count": r.cycle_count,
            "avg_temp_c": r.avg_temp_c,
            "max_temp_c": r.max_temp_c,
            "avg_charge_rate_c": r.avg_charge_rate_c,
            "avg_dod_pct": r.avg_dod_pct,
            "fast_charge_freq": r.fast_charge_freq,
            "internal_resistance_mohm": r.internal_resistance_mohm,
            "resting_voltage_v": r.resting_voltage_v,
            "chemistry": battery.chemistry,
        }
        for r in readings
    ]
    last_reading = reading_dicts[-1]

    soh_res = predict_soh(reading_dicts, battery.chemistry)
    risk_res = predict_risk(reading_dicts, soh_res["soh_pct"])

    pr = PredictionResult(
        battery_id=battery_id,
        soh_pct=soh_res["soh_pct"],
        soh_confidence_low=soh_res["soh_confidence_low"],
        soh_confidence_high=soh_res["soh_confidence_high"],
        risk_level=risk_res["risk_level"],
        risk_score=risk_res["risk_score"],
        risk_factors=risk_res["risk_factors"],
        data_source_flag="AI_ESTIMATED",
        model_version="v1.0",
    )
    db.add(pr)
    db.commit()
    db.refresh(pr)

    shap_res = get_shap_explanation(reading_dicts, battery.chemistry)
    shap_db = SHAPExplanation(
        prediction_id=pr.prediction_id,
        top_factors=shap_res["top_factors"],
        raw_shap_values=[],
        summary=shap_res["summary"],
    )
    db.add(shap_db)
    db.commit()

    recs = generate_recommendations(reading_dicts, soh_res["soh_pct"], risk_res["risk_factors"], shap_res["top_factors"])
    for rec_data in recs:
        rec = Recommendation(
            prediction_id=pr.prediction_id,
            battery_id=battery_id,
            priority=rec_data["priority"],
            category=rec_data["category"],
            title=rec_data["title"],
            description=rec_data["description"],
            linked_shap_factor=rec_data.get("linked_shap_factor"),
        )
        db.add(rec)
    db.commit()

    return prediction_to_response(pr)


@router.get("/batteries/{battery_id}/explanation", response_model=ExplanationResponse)
def get_explanation(battery_id: str, db: Session = Depends(get_db)):
    pred = (
        db.query(PredictionResult)
        .filter(PredictionResult.battery_id == battery_id)
        .order_by(PredictionResult.predicted_at.desc())
        .first()
    )
    if not pred:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="No prediction found. Run prediction first.")
    shap = (
        db.query(SHAPExplanation)
        .filter(SHAPExplanation.prediction_id == pred.prediction_id)
        .first()
    )
    if not shap:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="No explanation found.")
    return ExplanationResponse(
        prediction_id=pred.prediction_id,
        battery_id=battery_id,
        top_factors=shap.top_factors,
        summary=shap.summary or "",
    )


@router.get("/batteries/{battery_id}/recommendations", response_model=list[RecommendationOut])
def get_recommendations(battery_id: str, db: Session = Depends(get_db)):
    preds = (
        db.query(PredictionResult)
        .filter(PredictionResult.battery_id == battery_id)
        .order_by(PredictionResult.predicted_at.desc())
        .first()
    )
    if not preds:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="No prediction found.")
    recs = (
        db.query(Recommendation)
        .filter(Recommendation.prediction_id == preds.prediction_id)
        .order_by(Recommendation.priority)
        .all()
    )
    return [
        RecommendationOut(
            recommendation_id=r.recommendation_id,
            priority=r.priority,
            category=r.category,
            title=r.title,
            description=r.description,
            linked_shap_factor=r.linked_shap_factor,
        )
        for r in recs
    ]


@router.post("/batteries/{battery_id}/passport", response_model=PassportResponse)
def generate_passport(battery_id: str, db: Session = Depends(get_db)):
    battery = db.query(Battery).filter(Battery.battery_id == battery_id).first()
    if not battery:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Battery not found")

    pred = (
        db.query(PredictionResult)
        .filter(PredictionResult.battery_id == battery_id)
        .order_by(PredictionResult.predicted_at.desc())
        .first()
    )
    if not pred:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="No prediction found. Run prediction first.")

    existing = db.query(DigitalPassport).filter(DigitalPassport.battery_id == battery_id).first()
    if existing:
        db.delete(existing)
        db.commit()

    dp = _build_passport(battery, pred, db)
    db.add(dp)
    db.commit()
    db.refresh(dp)
    return passport_to_response(dp)


@router.get("/passport/{passport_id}", response_model=PassportResponse)
def get_passport(passport_id: str, db: Session = Depends(get_db)):
    dp = db.query(DigitalPassport).filter(DigitalPassport.passport_id == passport_id).first()
    if not dp:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Passport not found")
    return passport_to_response(dp)


@router.get("/passport/{passport_id}/qr")
def get_passport_qr(passport_id: str, db: Session = Depends(get_db)):
    dp = db.query(DigitalPassport).filter(DigitalPassport.passport_id == passport_id).first()
    if not dp:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Passport not found")
    from fastapi.responses import Response
    b64 = dp.qr_code_data_uri.replace("data:image/png;base64,", "")
    return Response(content=__import__("base64").b64decode(b64), media_type="image/png")


@router.put("/passport/{passport_id}/certify")
def certify_passport(passport_id: str, db: Session = Depends(get_db)):
    dp = db.query(DigitalPassport).filter(DigitalPassport.passport_id == passport_id).first()
    if not dp:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Passport not found")
    dp.verification_type = "LAB_CERTIFIED"
    dp.data_source_flag = "LAB_CERTIFIED"

    pass_data = {
        "passport_id": dp.passport_id,
        "battery_id": dp.battery_id,
        "soh_pct": dp.soh_pct,
        "risk_level": dp.risk_level,
        "data_source_flag": "LAB_CERTIFIED",
        "created_at": datetime.utcnow().isoformat(),
    }
    dp.hash_signature = compute_hash(pass_data)
    db.commit()
    db.refresh(dp)
    return {"message": "Passport certified", "passport": passport_to_response(dp)}


@router.get("/passport/verify/{passport_id}", response_model=VerifyResponse)
def verify_passport(passport_id: str, db: Session = Depends(get_db)):
    dp = db.query(DigitalPassport).filter(DigitalPassport.passport_id == passport_id).first()
    if not dp:
        return VerifyResponse(
            valid=False,
            passport=None,
            message="Passport not found in the verification ledger.",
        )
    msg = (
        "Lab-certified battery passport — verified by authorized technician."
        if dp.verification_type == "LAB_CERTIFIED"
        else
        "AI-estimated battery passport — not certified by physical laboratory testing. Use for informational purposes only."
    )
    return VerifyResponse(valid=True, passport=passport_to_response(dp), message=msg)