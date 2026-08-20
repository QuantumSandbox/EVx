import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DEMO_READINGS = [
  {
    chemistry: "NMC",
    cycle_count: 450,
    avg_temp_c: 38,
    max_temp_c: 52,
    avg_charge_rate_c: 1.2,
    avg_dod_pct: 78,
    fast_charge_freq: 120,
    internal_resistance_mohm: 6.5,
    resting_voltage_v: 3.72,
  },
  {
    chemistry: "LFP",
    cycle_count: 200,
    avg_temp_c: 32,
    max_temp_c: 40,
    avg_charge_rate_c: 0.5,
    avg_dod_pct: 65,
    fast_charge_freq: 40,
    internal_resistance_mohm: 4.2,
    resting_voltage_v: 3.30,
  },
  {
    chemistry: "NMC",
    cycle_count: 2100,
    avg_temp_c: 48,
    max_temp_c: 68,
    avg_charge_rate_c: 2.5,
    avg_dod_pct: 90,
    fast_charge_freq: 800,
    internal_resistance_mohm: 18.0,
    resting_voltage_v: 3.45,
  },
];

const DEMO_BATTERIES = [
  { battery_id: "BAT-NMC-001", chemistry: "NMC", form_factor: "prismatic", rated_capacity_ah: 75, manufacturer: "CATL", manufacture_date: "2022-06-01" },
  { battery_id: "BAT-LFP-001", chemistry: "LFP", form_factor: "prismatic", rated_capacity_ah: 100, manufacturer: "BYD", manufacture_date: "2023-03-15" },
  { battery_id: "BAT-NMC-002", chemistry: "NMC", form_factor: "cylindrical", rated_capacity_ah: 50, manufacturer: "LG Energy", manufacture_date: "2021-11-20" },
];

export default function UploadPage() {
  const navigate = useNavigate();
  const [selectedDemo, setSelectedDemo] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [customBattery, setCustomBattery] = useState({
    battery_id: "", chemistry: "NMC", form_factor: "prismatic", rated_capacity_ah: 75, manufacturer: "", manufacture_date: "2023-01-01",
  });
  const [customFormData, setCustomFormData] = useState("");

  const handleDemo = async (idx) => {
    setSelectedDemo(idx);
    const bat = DEMO_BATTERIES[idx];
    const readings = DEMO_READINGS[idx];
    setRegistering(true);
    try {
      await fetch(`/api/batteries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bat),
      });
      await fetch(`/api/batteries/${bat.battery_id}/readings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...readings, battery_id: bat.battery_id, timestamp: new Date().toISOString() }),
      });
      await fetch(`/api/batteries/${bat.battery_id}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      }).catch(() => null);
    } catch (e) { console.error(e); }
    setRegistering(false);
    navigate(`/battery/${bat.battery_id}`);
  };

  const handleCustomUpload = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      await fetch(`/api/batteries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customBattery),
      });
      if (customFormData.trim()) {
        try {
          const readings = JSON.parse(customFormData);
          if (Array.isArray(readings)) {
            for (const r of readings) {
              await fetch(`/api/batteries/${customBattery.battery_id}/readings`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...r, battery_id: customBattery.battery_id }),
              });
            }
          }
        } catch {}
      }
      await fetch(`/api/batteries/${customBattery.battery_id}/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => null);
      navigate(`/battery/${customBattery.battery_id}`);
    } catch (e) { console.error(e); }
    setUploading(false);
  };

  const updateField = (field, val) => setCustomBattery((p) => ({ ...p, [field]: val }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="section-title text-xl">Upload Battery Data</h2>
        <p className="text-sm text-slate-500 mt-1">Choose a demo dataset or enter your own battery telemetry</p>
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Quick Demo — Select a Sample Battery</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEMO_BATTERIES.map((bat, idx) => (
            <button
              key={bat.battery_id}
              onClick={() => handleDemo(idx)}
              disabled={registering}
              className={`card text-left hover:border-teal-300 hover:shadow-glow transition-all group ${selectedDemo === idx ? "border-teal-600 ring-2 ring-teal-100" : ""}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${bat.chemistry === "NMC" ? "bg-teal-50 text-teal-700 border-teal-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                  {bat.chemistry}
                </span>
                <svg className="w-5 h-5 text-slate-300 group-hover:text-teal-600 transition-colors" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </div>
              <p className="font-mono text-sm font-bold text-slate-900">{bat.battery_id}</p>
              <p className="text-xs text-slate-500 mt-1">{bat.manufacturer} · {bat.form_factor} · {bat.rated_capacity_ah} Ah</p>
              <p className="text-xs text-slate-400 mt-2">Est. ~{DEMO_READINGS[idx].avg_temp_c}°C avg · {DEMO_READINGS[idx].cycle_count} cycles</p>
            </button>
          ))}
        </div>
        {registering && <p className="text-sm text-primary mt-3">Loading demo battery...</p>}
      </div>

      <div className="border border-slate-200 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Custom Battery Entry</h3>
        <form onSubmit={handleCustomUpload} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Battery ID *</label>
              <input type="text" required value={customBattery.battery_id} onChange={(e) => updateField("battery_id", e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all" placeholder="e.g. BAT-001" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Chemistry</label>
              <select value={customBattery.chemistry} onChange={(e) => updateField("chemistry", e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all">
                <option>NMC</option><option>LFP</option><option>LTO</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Form Factor</label>
              <select value={customBattery.form_factor} onChange={(e) => updateField("form_factor", e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all">
                <option>cylindrical</option><option>pouch</option><option>prismatic</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Rated Capacity (Ah)</label>
              <input type="number" value={customBattery.rated_capacity_ah} onChange={(e) => updateField("rated_capacity_ah", Number(e.target.value))} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Manufacturer</label>
              <input type="text" value={customBattery.manufacturer} onChange={(e) => updateField("manufacturer", e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all" placeholder="e.g. CATL, BYD" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Manufacture Date</label>
              <input type="date" value={customBattery.manufacture_date} onChange={(e) => updateField("manufacture_date", e.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Readings (JSON array, optional)
            </label>
            <textarea
              value={customFormData}
              onChange={(e) => setCustomFormData(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-all"
              placeholder='[{"cycle_count": 300, "avg_temp_c": 35, "max_temp_c": 45, "avg_charge_rate_c": 0.8, "avg_dod_pct": 70, "fast_charge_freq": 50, "internal_resistance_mohm": 5.0, "resting_voltage_v": 3.7}]'
            />
            <p className="text-xs text-slate-400 mt-1">Paste a JSON array of reading objects</p>
          </div>
          <button type="submit" disabled={uploading} className="btn-primary">
            {uploading ? "Uploading..." : "Register & Analyze →"}
          </button>
        </form>
      </div>
    </div>
  );
}