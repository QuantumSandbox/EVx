import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import DataTable from "../components/DataTable";
import RoleSwitcher from "../components/RoleSwitcher";
import { useRole, ROLE_META } from "../context/RoleContext";

export default function DashboardPage() {
  const { role } = useRole();
  const [batteries, setBatteries] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [loadingBatteries, setLoadingBatteries] = useState(true);
  const [loadingPredictions, setLoadingPredictions] = useState(false);
  const [filterCat, setFilterCat] = useState("All");

  // Fetch batteries instantly, then predictions in parallel without blocking UI
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      setLoadingBatteries(true);
      try {
        const res = await fetch(`/api/batteries`, { signal: controller.signal });
        const data = await res.json();
        if (cancelled) return;
        setBatteries(data);
        setLoadingBatteries(false);

        // predictions in parallel, incremental UI update
        if (data.length === 0) return;
        setLoadingPredictions(true);
        // fire all predicts concurrently
        const promises = data.map(async (b) => {
          try {
            const r = await fetch(`/api/batteries/${b.battery_id}/predict`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: "{}",
            });
            if (r.ok) {
              const p = await r.json();
              if (!cancelled) setPredictions((prev) => ({ ...prev, [b.battery_id]: p }));
              return p;
            }
          } catch {}
          return null;
        });
        await Promise.allSettled(promises);
        if (!cancelled) setLoadingPredictions(false);
      } catch (e) {
        if (e.name !== "AbortError") console.error(e);
        if (!cancelled) {
          setLoadingBatteries(false);
          setLoadingPredictions(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const categories = useMemo(() => ["All", ...new Set(batteries.map((b) => b.category))], [batteries]);

  const filtered = useMemo(() => {
    if (filterCat === "All") return batteries;
    return batteries.filter((b) => b.category === filterCat);
  }, [batteries, filterCat]);

  const avgSoH = useMemo(() => {
    const vals = Object.values(predictions);
    if (!vals.length) return 0;
    return vals.reduce((s, p) => s + p.soh_pct, 0) / vals.length;
  }, [predictions]);

  const highRisk = useMemo(() => Object.values(predictions).filter((p) => p.risk_level === "HIGH").length, [predictions]);
  const totalEnergy = useMemo(() => batteries.reduce((s, b) => s + (b.energy_kwh || 0), 0), [batteries]);

  // second-life counts (recycler)
  const slCounts = useMemo(() => {
    const counts = { EV_REUSE: 0, ENERGY_STORAGE: 0, RECYCLE: 0 };
    Object.values(predictions).forEach((p) => {
      if (p.soh_pct >= 80 && p.risk_level !== "HIGH") counts.EV_REUSE++;
      else if (p.soh_pct >= 60 && p.risk_level !== "HIGH") counts.ENERGY_STORAGE++;
      else counts.RECYCLE++;
    });
    return counts;
  }, [predictions]);

  const certifiedCount = useMemo(() => Object.values(predictions).filter((p) => p.data_source_flag === "LAB_CERTIFIED").length, [predictions]);

  const roleHeader = {
    owner: { title: "My Batteries", subtitle: "Your personal EV batteries — health, range & care tips" },
    oem: { title: "Fleet Overview", subtitle: `Managing ${batteries.length} batteries • ${totalEnergy.toFixed(1)} kWh total energy` },
    recycler: { title: "Second-Life Inventory", subtitle: "Passport-verified batteries ready for reuse, storage or recycling" },
    auditor: { title: "Audit & Verification", subtitle: "Compliance check — AI-estimated vs Lab-certified traceability" },
  }[role];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">{roleHeader.title}</h2>
          <p className="text-sm text-slate-500 mt-1">{roleHeader.subtitle}</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <RoleSwitcher />
          <Link to="/upload" className="btn-primary text-sm inline-flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Battery
          </Link>
        </div>
      </div>

      {/* Role banner */}
      <div className={`rounded-2xl border p-4 flex items-center gap-3 ${role === "owner" ? "bg-teal-50 border-teal-200" : role === "oem" ? "bg-indigo-50 border-indigo-200" : role === "recycler" ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-200"}`}>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold ${role === "owner" ? "bg-teal-600" : role === "oem" ? "bg-indigo-600" : role === "recycler" ? "bg-amber-600" : "bg-slate-700"}`}>
          {role === "owner" ? "O" : role === "oem" ? "F" : role === "recycler" ? "R" : "A"}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">{ROLE_META[role].label} view</p>
          <p className="text-xs text-slate-500">{ROLE_META[role].desc}</p>
        </div>
        <span className="ml-auto hidden sm:inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-full">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
          Live
        </span>
      </div>

      {/* Stats — role aware */}
      {role === "recycler" ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" /></svg>
            </div>
            <div><p className="muted-label">Total</p><p className="text-2xl font-bold text-slate-900">{batteries.length}</p></div>
          </div>
          <div className="card border-emerald-200 bg-emerald-50/40"><p className="muted-label">EV Reuse</p><p className="text-2xl font-bold text-emerald-700">{slCounts.EV_REUSE}</p><p className="text-xs text-emerald-600">SoH ≥80% & low risk</p></div>
          <div className="card border-amber-200 bg-amber-50/40"><p className="muted-label">Energy Storage</p><p className="text-2xl font-bold text-amber-700">{slCounts.ENERGY_STORAGE}</p><p className="text-xs text-amber-600">60-80% SoH</p></div>
          <div className="card border-rose-200 bg-rose-50/40"><p className="muted-label">Recycle</p><p className="text-2xl font-bold text-rose-700">{slCounts.RECYCLE}</p><p className="text-xs text-rose-600">&lt;60% or high risk</p></div>
        </div>
      ) : role === "auditor" ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="card"><p className="muted-label">Total Batteries</p><p className="text-2xl font-bold text-slate-900">{batteries.length}</p></div>
          <div className="card border-emerald-200"><p className="muted-label">Lab Certified</p><p className="text-2xl font-bold text-emerald-700">{certifiedCount}</p><p className="text-xs text-slate-500">{batteries.length ? ((certifiedCount / Math.max(1, batteries.length)) * 100).toFixed(0) : 0}% of fleet</p></div>
          <div className="card border-amber-200"><p className="muted-label">AI Estimated</p><p className="text-2xl font-bold text-amber-700">{batteries.length - certifiedCount}</p><p className="text-xs text-slate-500">Needs lab check</p></div>
          <div className="card"><p className="muted-label">Avg SoH</p><p className={`text-2xl font-bold ${avgSoH >= 80 ? "text-emerald-600" : avgSoH >= 60 ? "text-amber-600" : "text-rose-600"}`}>{Object.keys(predictions).length ? `${avgSoH.toFixed(1)}%` : "—"}</p></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" /></svg>
            </div>
            <div><p className="muted-label">Total Batteries</p><p className="text-2xl font-bold text-slate-900">{batteries.length}</p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-700">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div><p className="muted-label">Total Energy</p><p className="text-2xl font-bold text-slate-900">{totalEnergy.toFixed(1)}<span className="text-sm font-medium text-slate-500"> kWh</span></p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div><p className="muted-label">Avg SoH</p><p className={`text-2xl font-bold ${avgSoH >= 80 ? "text-emerald-600" : avgSoH >= 60 ? "text-amber-600" : avgSoH ? "text-rose-600" : "text-slate-900"}`}>{Object.keys(predictions).length ? `${avgSoH.toFixed(1)}%` : "—"}</p></div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-700">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
            </div>
            <div><p className="muted-label">High Risk</p><p className="text-2xl font-bold text-rose-600">{highRisk}</p></div>
          </div>
        </div>
      )}

      {/* Category filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">Filter:</span>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${filterCat === cat ? "bg-teal-700 text-white border-teal-700 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}
          >
            {cat}
          </button>
        ))}
        {loadingPredictions && <span className="text-xs text-slate-400 ml-2 inline-flex items-center gap-1.5"><svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Updating predictions…</span>}
      </div>

      {/* OEM fleet heatmap */}
      {role === "oem" && (
        <div className="card">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Fleet Health Map</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {filtered.map((b) => {
              const p = predictions[b.battery_id];
              const soh = p?.soh_pct;
              const bg = !p ? "bg-slate-100 border-slate-200" : soh >= 80 ? "bg-emerald-50 border-emerald-200" : soh >= 60 ? "bg-amber-50 border-amber-200" : "bg-rose-50 border-rose-200";
              return (
                <div key={b.battery_id} className={`rounded-xl border p-3 ${bg}`}>
                  <p className="font-mono text-xs font-bold text-slate-700 truncate">{b.battery_id}</p>
                  <p className="text-[11px] text-slate-500">{b.category} • {b.chemistry}</p>
                  <p className={`text-lg font-bold mt-1 ${!p ? "text-slate-400" : soh >= 80 ? "text-emerald-700" : soh >= 60 ? "text-amber-700" : "text-rose-700"}`}>{p ? `${soh.toFixed(0)}%` : "…"}</p>
                  <p className="text-[11px] text-slate-500">{b.energy_kwh}kWh • {b.rated_voltage_v}V</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold tracking-tight text-slate-900">
            {role === "recycler" ? "Second-Life Queue" : role === "auditor" ? "Verification Ledger" : "All Batteries"}
            <span className="ml-2 text-xs font-medium text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">{filtered.length}</span>
          </h3>
          <span className="text-xs text-slate-400">Shows capacity, energy, cycles & SoH</span>
        </div>

        {loadingBatteries ? (
          <div className="space-y-3 py-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-50 rounded-xl animate-pulse" />
            ))}
            <p className="text-xs text-slate-400 text-center">Loading batteries…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="font-medium">No batteries in this category</p>
            <button onClick={() => setFilterCat("All")} className="text-teal-700 text-sm mt-2 hover:underline">Show all</button>
          </div>
        ) : (
          <DataTable batteries={filtered} predictions={predictions} role={role} />
        )}
      </div>

      {/* Role-specific footer cards */}
      {role === "owner" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card border-teal-200 bg-teal-50/30">
            <h4 className="text-sm font-bold text-teal-900">Your charging tip</h4>
            <p className="text-sm text-slate-600 mt-1">Keep SoC between 20–80%, avoid fast charging above 80%, and park in shade to reduce calendar aging.</p>
            <Link to="/upload" className="text-teal-700 text-sm font-semibold mt-2 inline-block hover:underline">Add a new battery →</Link>
          </div>
          <div className="card">
            <h4 className="text-sm font-bold text-slate-900">Passport quick access</h4>
            <p className="text-sm text-slate-500 mt-1">Generate a QR passport for resale or service. One tap per battery.</p>
            <p className="text-xs text-slate-400 mt-2">Open any battery → Generate Passport</p>
          </div>
        </div>
      )}
    </div>
  );
}
