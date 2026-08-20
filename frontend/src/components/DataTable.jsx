import { Link } from "react-router-dom";
import Badge from "./Badge";

export default function DataTable({ batteries, predictions, role = "owner" }) {
  if (!batteries.length) {
    return (
      <div className="text-center py-16">
        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" />
          </svg>
        </div>
        <p className="font-semibold text-slate-700">No batteries found</p>
        <p className="text-sm text-slate-400 mt-1">No batteries in this view</p>
        <Link to="/upload" className="inline-flex mt-4 btn-primary text-sm">Upload a battery</Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto -mx-6 px-6 scroll-thin">
      <table className="w-full text-sm min-w-[980px]">
        <thead>
          <tr className="border-b border-slate-200 text-left">
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Battery</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Category</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Capacity</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Energy</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Voltage</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Cycles</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Charge Time</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">SoH</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Risk</th>
            <th className="pb-3 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
            <th className="pb-3"></th>
          </tr>
        </thead>
        <tbody>
          {batteries.map((b) => {
            const p = predictions[b.battery_id];
            const soh = p?.soh_pct;
            return (
              <tr key={b.battery_id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors group">
                <td className="py-3.5">
                  <p className="font-mono text-xs font-bold text-slate-800">{b.battery_id}</p>
                  <p className="text-[11px] text-slate-400">{b.manufacturer} • {b.dimensions_mm}</p>
                </td>
                <td className="py-3.5">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700">
                    {b.category}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1">{b.size_label} • {b.weight_kg}kg</p>
                </td>
                <td className="py-3.5">
                  <p className="font-semibold text-slate-900">{b.rated_capacity_ah} Ah</p>
                  <p className="text-xs text-slate-500">{b.form_factor}</p>
                </td>
                <td className="py-3.5">
                  <p className="font-semibold text-slate-900">{b.energy_kwh?.toFixed(2)} kWh</p>
                  <p className="text-xs text-slate-500">{b.energy_wh?.toLocaleString()} Wh • {b.nominal_power_kw} kW</p>
                </td>
                <td className="py-3.5">
                  <p className="font-semibold text-slate-700">{b.rated_voltage_v} V</p>
                  <p className="text-xs text-slate-400">{b.chemistry}</p>
                </td>
                <td className="py-3.5">
                  <p className="font-semibold text-slate-800">{b.total_cycles_completed ?? 0} <span className="text-slate-400 font-normal">/ {b.max_cycle_life}</span></p>
                  <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                    <div className="h-full bg-teal-600 rounded-full" style={{ width: `${Math.min(100, ((b.total_cycles_completed || 0) / (b.max_cycle_life || 2000)) * 100)}%` }} />
                  </div>
                </td>
                <td className="py-3.5">
                  <p className="font-semibold text-slate-700">{b.typical_charging_time_h} h</p>
                  <p className="text-xs text-slate-500">{b.max_charging_power_kw} kW max</p>
                </td>
                <td className="py-3.5">
                  {p ? (
                    <span className={`font-bold ${Number(soh) >= 80 ? "text-emerald-600" : Number(soh) >= 60 ? "text-amber-600" : "text-rose-600"}`}>
                      {Number(soh).toFixed(1)}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-full animate-pulse">…</span>
                  )}
                </td>
                <td className="py-3.5">
                  {p ? (
                    <span className={`font-bold text-xs px-2.5 py-1 rounded-full border ${p.risk_level === "LOW" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : p.risk_level === "MEDIUM" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
                      {p.risk_level}
                    </span>
                  ) : (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </td>
                <td className="py-3.5">
                  {p ? (
                    <Badge type={p.data_source_flag} />
                  ) : role === "auditor" ? (
                    <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-full">Pending</span>
                  ) : (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </td>
                <td className="py-3.5">
                  <Link to={`/battery/${b.battery_id}`} className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-800 text-sm font-semibold group-hover:gap-1.5 transition-all">
                    View <span>→</span>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
