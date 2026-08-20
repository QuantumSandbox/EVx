export default function RecList({ recommendations }) {
  const priorityStyles = {
    HIGH: "border-danger/30 bg-danger-light/50",
    MEDIUM: "border-warning/30 bg-warning-light/50",
    LOW: "border-secondary/30 bg-secondary-light/50",
  };
  const priorityBadge = {
    HIGH: "bg-danger text-white",
    MEDIUM: "bg-warning text-white",
    LOW: "bg-secondary text-white",
  };

  if (!recommendations?.length) {
    return (
      <div className="text-center py-8 text-slate-400">
        <svg className="w-10 h-10 mx-auto mb-3 opacity-50" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="m9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <p className="text-sm font-medium">No recommendations available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec, i) => (
        <div key={i} className={`card-flat border-l-4 ${priorityStyles[rec.priority] || priorityStyles["LOW"]}`}>
          <div className="flex items-start gap-3">
            <span className={`text-xs font-bold px-2 py-0.5 rounded whitespace-nowrap ${priorityBadge[rec.priority]}`}>
              {rec.priority}
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{rec.title}</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{rec.description}</p>
              <span className="text-xs text-slate-400 mt-1.5 inline-block capitalize bg-slate-100 px-2 py-0.5 rounded">{rec.category}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}