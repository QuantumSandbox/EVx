import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="space-y-6">
      <div className="gradient-hero rounded-[28px] text-white overflow-hidden relative shadow-card">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(circle at 1.5px 1.5px, white 1.5px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
        <div className="relative px-8 py-12 lg:px-12 lg:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur rounded-full px-3.5 py-1.5 text-xs font-semibold text-teal-50 mb-5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              Hackathon 2025 • Live Demo
            </div>
            <h1 className="text-4xl lg:text-[48px] font-bold tracking-tight leading-[0.95] mb-4">
              Explainable EV Battery{" "}
              <span className="bg-gradient-to-r from-teal-200 to-cyan-200 bg-clip-text text-transparent">Health</span>{" "}
              & Digital Passport
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-200/80 mb-8 max-w-[560px] text-balance">
              Estimate state of health, detect safety risk, explain degradation with SHAP, and mint a tamper-proof second-life passport for reuse and recycling.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="bg-white text-teal-800 font-bold py-3.5 px-7 rounded-xl shadow-lg hover:shadow-xl hover:bg-teal-50 transition-all active:scale-[0.98] text-sm inline-flex items-center gap-2"
              >
                Open Dashboard
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              </Link>
              <Link
                to="/upload"
                className="bg-white/10 border border-white/20 text-white font-semibold py-3.5 px-7 rounded-xl hover:bg-white/15 backdrop-blur transition-all text-sm"
              >
                Upload Battery Data
              </Link>
            </div>
            <div className="flex items-center gap-6 mt-8 text-xs text-teal-100/70">
              <span className="inline-flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                NMC / LFP / LTO
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 00-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                SHA-256 verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
                XGBoost + SHAP
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-10">
            {[
              { title: "SoH Estimation", desc: "XGBoost regressor with confidence intervals. Chemistry-aware (NMC/LFP/LTO).", icon: "◐" },
              { title: "Explainability", desc: "SHAP attribution — see exactly what degrades capacity.", icon: "◎" },
              { title: "Digital Passport", desc: "SHA-256 hash + QR. AI-estimated vs Lab-certified clearly labelled.", icon: "⬢" },
            ].map((feat) => (
              <div key={feat.title} className="bg-white/[0.07] border border-white/10 backdrop-blur rounded-2xl p-5 hover:bg-white/[0.09] transition-colors">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white mb-3 text-sm font-bold">
                  {feat.icon}
                </div>
                <p className="font-semibold text-white mb-1 text-sm">{feat.title}</p>
                <p className="text-teal-100/60 text-xs leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m-16.5 0h-1.5m1.5 0v11.25A2.25 2.25 0 006 16.5h2.25m0 0V18m-2.25-1.5h10.5A2.25 2.25 0 0018 14.25V3M8.25 16.5V18m0 0h4.5m-4.5 0a3 3 0 013 3v1.5M12.75 18a3 3 0 013 3v1.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Multi-chemistry</p>
            <p className="text-xs text-slate-500">NMC • LFP • LTO profiles</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Estimation vs Certified</p>
            <p className="text-xs text-slate-500">Clear visual distinction</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-700">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Circular economy</p>
            <p className="text-xs text-slate-500">Reuse → Storage → Recycle</p>
          </div>
        </div>
      </div>
    </div>
  );
}
