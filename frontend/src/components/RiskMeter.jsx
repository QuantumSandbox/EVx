const LEVEL_STYLES = {
  LOW: { bg: "bg-emerald-50", bar: "bg-emerald-600", text: "text-emerald-800", border: "border-emerald-200", label: "Low Risk", dot: "bg-emerald-500" },
  MEDIUM: { bg: "bg-amber-50", bar: "bg-amber-500", text: "text-amber-800", border: "border-amber-200", label: "Medium Risk", dot: "bg-amber-500" },
  HIGH: { bg: "bg-rose-50", bar: "bg-rose-600", text: "text-rose-800", border: "border-rose-200", label: "High Risk", dot: "bg-rose-500" },
};

export default function RiskMeter({ level, score }) {
  const style = LEVEL_STYLES[level] || LEVEL_STYLES["LOW"];
  return (
    <div className={`${style.bg} rounded-2xl p-5 border ${style.border}`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${style.text}`}>
          <span className={`w-2 h-2 rounded-full ${style.dot} animate-pulse`} />
          {style.label}
        </span>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${style.bar} text-white shadow-sm`}>{level}</span>
      </div>
      <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-black/5 p-0.5">
        <div className={`h-full rounded-full transition-all duration-700 ${style.bar}`} style={{ width: `${Math.round(score * 100)}%` }} />
      </div>
      <p className="text-xs text-slate-500 mt-2.5 font-medium flex items-center justify-between">
        <span>Risk score: {(score * 100).toFixed(1)}%</span>
        <span className="text-slate-400">{score < 0.35 ? "No action needed" : score < 0.65 ? "Monitor closely" : "Immediate attention"}</span>
      </p>
    </div>
  );
}
