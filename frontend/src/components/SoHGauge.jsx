export default function SoHGauge({ value }) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75;
  const gap = circumference * 0.25;
  const offset = arc - (value / 100) * arc;
  const color = value >= 80 ? "#059669" : value >= 60 ? "#D97706" : "#E11D48";
  const track = "#E2E8F0";

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 168, height: 168 }}>
        <svg viewBox="0 0 160 160" className="transform -rotate-[135deg] w-full h-full">
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={track}
            strokeWidth="12"
            strokeDasharray={`${arc} ${gap}`}
            strokeLinecap="round"
            className="opacity-80"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeDasharray={`${arc} ${gap}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.4,0,0.2,1), stroke 300ms" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[32px] font-bold tracking-tight text-slate-900 leading-none">{value.toFixed(1)}%</span>
          <span className="text-[11px] font-semibold tracking-widest text-slate-400 mt-1 uppercase">SoH</span>
          <span className={`mt-2 text-xs font-semibold px-2.5 py-1 rounded-full border ${value >= 80 ? "bg-emerald-50 text-emerald-700 border-emerald-200" : value >= 60 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
            {value >= 80 ? "Healthy" : value >= 60 ? "Fair" : "Critical"}
          </span>
        </div>
      </div>
    </div>
  );
}
