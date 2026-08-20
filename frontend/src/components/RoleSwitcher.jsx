import { useRole } from "../context/RoleContext";

export default function RoleSwitcher({ value, onChange }) {
  const ctx = useRole();
  // if parent passes value/onChange, use those; otherwise use context
  const current = value ?? ctx.role;
  const handle = onChange ?? ctx.setRole;

  const roles = [
    { key: "owner", label: "Owner" },
    { key: "oem", label: "OEM" },
    { key: "recycler", label: "Recycler" },
    { key: "auditor", label: "Auditor" },
  ];
  return (
    <div className="flex items-center gap-1 bg-white rounded-xl border border-slate-200 px-1 py-1 shadow-sm">
      {roles.map((r) => (
        <button
          key={r.key}
          onClick={() => handle(r.key)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
            current === r.key ? "bg-teal-700 text-white shadow-sm" : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
