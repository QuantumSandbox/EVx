import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useRole } from "../context/RoleContext";

const NAV_ITEMS = [
  { path: "/", label: "Home", icon: "Home" },
  { path: "/dashboard", label: "Dashboard", icon: "Chart" },
  { path: "/upload", label: "Upload", icon: "Upload" },
];

export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const { role, setRole } = useRole();
  const location = useLocation();

  const iconMap = {
    Home: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
    Chart: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
      </svg>
    ),
    Upload: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
      </svg>
    ),
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside
        className={`${collapsed ? "w-16" : "w-[252px]"} bg-[#0B1220] text-slate-300 flex flex-col transition-all duration-300 fixed h-full z-50 shadow-[4px_0_24px_rgba(0,0,0,0.25)] border-r border-slate-800`}
      >
        <div className="px-4 py-5 flex items-center gap-3 border-b border-slate-800">
          <div className="w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-glow">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 3L4 14h7l-2 7 9-11h-7l2-7z" />
            </svg>
          </div>
          {!collapsed && (
            <div>
              <span className="text-white font-bold text-[15px] tracking-tight">EVx</span>
              <p className="text-slate-500 text-[11px] leading-none mt-0.5 font-medium tracking-wide uppercase">Battery Passport</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto w-7 h-7 rounded-lg bg-slate-800/60 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors border border-slate-700/50"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d={collapsed ? "M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" : "M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"} />
            </svg>
          </button>
        </div>

        <nav className="flex-1 py-5 px-2.5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  active
                    ? "bg-teal-500/10 text-white border-teal-500/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "text-slate-400 border-transparent hover:text-white hover:bg-white/[0.06] hover:border-white/5"
                }`}
              >
                <span className={active ? "text-teal-400" : "text-slate-500"}>{iconMap[item.icon]}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2.5 bg-slate-900/30">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            title="Switch role"
            className="w-full bg-slate-800/80 text-slate-200 text-xs rounded-xl px-3 py-2.5 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
          >
            <option value="owner">Owner</option>
            <option value="oem">OEM / Fleet</option>
            <option value="recycler">Recycler</option>
            <option value="auditor">Auditor</option>
          </select>
          {!collapsed && (
            <p className="text-center text-slate-500 text-[11px] font-medium">
              Role: <span className="text-teal-300 capitalize">{role === "owner" ? "Owner" : role === "oem" ? "OEM" : role}</span>
            </p>
          )}
        </div>
      </aside>

      <main className={`flex-1 transition-all duration-300 ${collapsed ? "ml-16" : "ml-[252px]"}`}>
        <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 px-6 lg:px-8 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[15px] font-bold text-slate-900 tracking-tight">
                {location.pathname === "/" && "Welcome"}
                {location.pathname === "/dashboard" && "Battery Dashboard"}
                {location.pathname === "/upload" && "Upload Battery Data"}
                {location.pathname.startsWith("/battery/") && "Battery Analysis"}
                {location.pathname.startsWith("/passport/") && "Digital Passport"}
                {location.pathname.startsWith("/verify/") && "Verify Passport"}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">
                {location.pathname === "/dashboard" && "Monitor health, risk & second-life readiness"}
                {location.pathname === "/" && "Explainable health • Safety risk • Second-life passport"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-pulse" /> Live
              </span>
              <span className="badge-ai">Demo</span>
              <div className="w-8 h-8 bg-gradient-to-br from-teal-600 to-teal-700 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm ring-2 ring-teal-100">
                U
              </div>
            </div>
          </div>
        </header>
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
