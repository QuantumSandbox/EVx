import Badge from "./Badge";

export default function PassportCard({ passport }) {
  const secondLifeLabels = {
    EV_REUSE: "EV Reuse",
    ENERGY_STORAGE: "Energy Storage",
    RECYCLE: "Recycle",
  };

  const slConfig = {
    EV_REUSE: { label: "EV Reuse", cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
    ENERGY_STORAGE: { label: "Energy Storage", cls: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
    RECYCLE: { label: "Recycle", cls: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  };
  const sl = slConfig[passport.second_life_use] || slConfig.RECYCLE;

  return (
    <div className="max-w-[420px] mx-auto">
      <div className="bg-white rounded-[24px] shadow-card border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-br from-[#0B1220] via-teal-800 to-teal-700 px-6 py-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
          <div className="relative flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-[15px] font-bold tracking-tight">Digital Passport</h2>
            </div>
            <span className={`inline-flex items-center gap-1.5 border text-xs font-bold px-2.5 py-1 rounded-full bg-white shadow-sm ${sl.cls}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${sl.dot}`} />
              {sl.label}
            </span>
          </div>
          <p className="relative text-teal-100/70 text-xs font-mono tracking-wide">#{passport.passport_id}</p>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="muted-label">Battery ID</p>
              <p className="text-sm font-semibold text-slate-900 font-mono">{passport.battery_id}</p>
            </div>
            <div className="text-right">
              <p className="muted-label">Chemistry / Form</p>
              <p className="text-sm font-semibold text-slate-900">
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border mr-1.5 ${passport.chemistry === "NMC" ? "bg-teal-50 text-teal-700 border-teal-200" : passport.chemistry === "LFP" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-violet-50 text-violet-700 border-violet-200"}`}>
                  {passport.chemistry}
                </span>
                {passport.form_factor}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <p className="muted-label">State of Health</p>
              <p className="text-2xl font-bold tracking-tight text-slate-900 mt-1">{Number(passport.soh_pct).toFixed(1)}%</p>
              <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${Number(passport.soh_pct) >= 80 ? "bg-emerald-500" : Number(passport.soh_pct) >= 60 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${Math.min(Number(passport.soh_pct), 100)}%` }} />
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <p className="muted-label">Risk Level</p>
              <p className={`text-2xl font-bold tracking-tight mt-1 ${passport.risk_level === "LOW" ? "text-emerald-600" : passport.risk_level === "MEDIUM" ? "text-amber-600" : "text-rose-600"}`}>{String(passport.risk_level)}</p>
              <p className="text-xs text-slate-500 mt-1">{passport.risk_score ? `${(Number(passport.risk_score) * 100).toFixed(1)}% score` : ""}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="muted-label">Verification</span>
              <Badge type={String(passport.verification_type)} />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3">
              {String(passport.verification_type) === "LAB_CERTIFIED"
                ? "Data verified by authorized technician through physical laboratory testing."
                : "AI-estimated — not a substitute for certified lab testing. Use for informational purposes only."}
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="muted-label mb-2">Hash Signature (SHA-256)</p>
            <p className="font-mono text-[11px] text-slate-600 bg-slate-50 p-3 rounded-xl break-all leading-relaxed border border-slate-200">
              {String(passport.hash_signature)}
            </p>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="muted-label mb-3">QR Code — Scan to Verify</p>
            <div className="flex justify-center">
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200">
                <img src={String(passport.qr_code_data_uri)} alt="Passport QR" className="w-32 h-32 rounded-xl" />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center pt-1 font-medium">
            Created: {String(passport.created_at).slice(0, 10)}
            {passport.expires_at ? `  •  Expires: ${String(passport.expires_at).slice(0, 10)}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
