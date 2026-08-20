import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import SoHGauge from "../components/SoHGauge";
import RiskMeter from "../components/RiskMeter";
import ShapChart from "../components/ShapChart";
import Badge from "../components/Badge";
import RecList from "../components/RecList";
import PassportCard from "../components/PassportCard";

export default function BatteryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [battery, setBattery] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(null);
  const [genPassLoading, setGenPassLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/batteries/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setBattery(d))
      .catch(() => {});
    // try auto-load latest prediction if exists
    fetch(`/api/batteries/${id}/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.soh_pct) {
          setPrediction(d);
          fetch(`/api/batteries/${id}/explanation`).then((r) => r.ok && r.json().then(setExplanation)).catch(() => {});
          fetch(`/api/batteries/${id}/recommendations`).then((r) => r.ok && r.json().then(setRecommendations)).catch(() => {});
        }
      })
      .catch(() => {});
  }, [id]);

  const runPrediction = async () => {
    setLoading("predict");
    try {
      const res = await fetch(`/api/batteries/${id}/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await res.json();
      setPrediction(data);
      setTimeout(fetchExplanation, 300);
      setTimeout(fetchRecommendations, 300);
    } catch (e) {
      console.error(e);
    }
    setLoading(null);
  };

  const fetchExplanation = async () => {
    try {
      const res = await fetch(`/api/batteries/${id}/explanation`);
      if (res.ok) {
        const d = await res.json();
        setExplanation(d);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await fetch(`/api/batteries/${id}/recommendations`);
      if (res.ok) setRecommendations(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  const generatePassport = async () => {
    setGenPassLoading(true);
    try {
      const res = await fetch(`/api/batteries/${id}/passport`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const data = await res.json();
      setPassport(data);
    } catch (e) {
      console.error(e);
    }
    setGenPassLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <button onClick={() => navigate("/dashboard")} className="btn-ghost text-sm">
          ← Dashboard
        </button>
        <div>
          <h2 className="section-title text-xl">Battery: {id}</h2>
          {battery && <p className="text-xs text-slate-500 mt-0.5">{battery.category} • {battery.manufacturer} • {battery.chemistry} {battery.form_factor}</p>}
        </div>
      </div>

      {/* Technical Specifications — always visible */}
      {battery && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Technical Specifications</h3>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${battery.chemistry === "NMC" ? "bg-teal-50 text-teal-700 border-teal-200" : battery.chemistry === "LFP" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-violet-50 text-violet-700 border-violet-200"}`}>
              {battery.chemistry} • {battery.form_factor}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Capacity</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.rated_capacity_ah} Ah</p>
              <p className="text-xs text-slate-500">{battery.size_label} • {battery.weight_kg} kg</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Energy</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.energy_kwh?.toFixed(2)} kWh</p>
              <p className="text-xs text-slate-500">{battery.energy_wh?.toLocaleString()} Wh • {battery.nominal_power_kw} kW</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Voltage</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.rated_voltage_v} V</p>
              <p className="text-xs text-slate-500">{battery.dimensions_mm} mm</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Category</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{battery.category}</p>
              <p className="text-xs text-slate-500">{battery.application}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Charging Time</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.typical_charging_time_h} h</p>
              <p className="text-xs text-slate-500">{battery.max_charging_power_kw} kW max</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Cycles Completed</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.total_cycles_completed} <span className="text-sm font-medium text-slate-400">/ {battery.max_cycle_life}</span></p>
              <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-teal-600 rounded-full" style={{ width: `${Math.min(100, (battery.total_cycles_completed / battery.max_cycle_life) * 100)}%` }} />
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Warranty</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.warranty_years} yrs</p>
              <p className="text-xs text-slate-500">Mfg {battery.manufacture_date}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <p className="muted-label">Power</p>
              <p className="text-lg font-bold text-slate-900 mt-1">{battery.nominal_power_kw} kW</p>
              <p className="text-xs text-slate-500">{battery.rated_capacity_ah * battery.rated_voltage_v} Wh total</p>
            </div>
          </div>
        </div>
      )}

      {!prediction ? (
        <div className="card text-center py-10">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">No analysis yet</h3>
          <p className="text-sm text-slate-500 mb-5">Run prediction to get SoH, risk & recommendations.</p>
          <button onClick={runPrediction} disabled={!!loading} className="btn-primary">
            {loading === "predict" ? (
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                Running…
              </span>
            ) : "Run Analysis →"}
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card flex flex-col items-center">
              <p className="muted-label mb-4">State of Health</p>
              <SoHGauge value={prediction.soh_pct} />
              <div className="mt-4 text-center">
                <p className="text-xs text-slate-500">CI: {prediction.soh_confidence_low}% — {prediction.soh_confidence_high}%</p>
                <p className="text-xs text-slate-400 mt-0.5">95% confidence interval</p>
              </div>
            </div>

            <div className="card">
              <p className="muted-label mb-4">Safety Risk Assessment</p>
              <RiskMeter level={prediction.risk_level} score={prediction.risk_score} />
              <div className="mt-5 space-y-2.5">
                {prediction.risk_factors?.map((f, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm">
                    <svg className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                    </svg>
                    <span className="text-slate-600 leading-snug">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <p className="muted-label mb-4">Data Source</p>
              <div className="flex items-center gap-3 mb-4">
                <Badge type={prediction.data_source_flag} />
                <span className="text-xs text-slate-400">v{prediction.model_version}</span>
              </div>
              {explanation ? (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <p className="text-xs font-medium text-slate-600 leading-relaxed italic">"{explanation.summary}"</p>
                </div>
              ) : (
                <p className="text-sm text-slate-400">Generating explanation…</p>
              )}
              <p className="text-xs text-slate-400 mt-4 leading-relaxed">AI-estimated — not a substitute for certified lab testing.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <p className="muted-label mb-4">Degradation Factors (SHAP)</p>
              {explanation ? <ShapChart factors={explanation.top_factors} /> : <div className="h-[300px] flex items-center justify-center text-slate-400 text-sm">Loading…</div>}
            </div>
            <div className="card">
              <p className="muted-label mb-4">Charging & Life Recommendations</p>
              {recommendations.length > 0 ? <RecList recommendations={recommendations} /> : <div className="h-[200px] flex items-center justify-center text-slate-400 text-sm">Loading…</div>}
            </div>
          </div>

          <div className="card-flat border-teal-200 bg-teal-50/50">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="section-title text-base">Digital Passport</h3>
                <p className="text-xs text-slate-500 mt-1">Tamper-proof QR + hash for second-life tracking</p>
              </div>
              <button onClick={generatePassport} disabled={genPassLoading} className="btn-primary text-sm">
                {genPassLoading ? "Generating…" : passport ? "Regenerate Passport" : "Generate Passport"}
              </button>
            </div>
            {passport && (
              <div className="mt-6 pt-6 border-t border-teal-200/60">
                <PassportCard passport={passport} />
                <div className="flex justify-center mt-6">
                  <button onClick={() => navigate(`/passport/${passport.passport_id}`)} className="btn-secondary text-sm">
                    View Full Passport →
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
