import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const FEATURE_LABELS = {
  cycle_count: "Cycle Count",
  avg_temp_c: "Avg Temp (°C)",
  max_temp_c: "Max Temp (°C)",
  avg_charge_rate_c: "Charge Rate (C)",
  avg_dod_pct: "Depth of Discharge",
  fast_charge_freq: "Fast Charge Freq.",
  internal_resistance_mohm: "Resistance (mΩ)",
  resting_voltage_v: "Resting Voltage (V)",
};

export default function ShapChart({ factors }) {
  const data = factors.map((f) => ({
    label: FEATURE_LABELS[f.feature] || f.feature,
    value: f.contribution,
    direction: f.direction,
    feature: f.feature,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white text-xs rounded-xl px-3.5 py-2.5 shadow-xl border border-slate-700">
        <p className="font-semibold text-white">{d.label}</p>
        <p className="text-slate-300 mt-1">Contribution: {d.value.toFixed(3)}</p>
        <p className={d.direction === "negative" ? "text-rose-300" : "text-emerald-300"}>{d.direction === "negative" ? "⬇ Degrading" : "⬆ Beneficial"}</p>
      </div>
    );
  };

  return (
    <div className="w-full" style={{ height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
          <XAxis type="number" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="label" tick={{ fontSize: 11, fill: "#475569", fontWeight: 500 }} axisLine={false} tickLine={false} width={125} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#F8FAFC" }} />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={16}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.direction === "negative" ? "#E11D48" : "#059669"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
