import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import PassportCard from "../components/PassportCard";

export default function PassportPage() {
  const { id } = useParams();
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/passport/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.detail) {
          setPassport(null);
        } else {
          setPassport(d);
        }
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <svg className="w-8 h-8 animate-spin mr-3" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading passport...
      </div>
    );
  }

  if (!passport) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.75a6 6 0 0 0-6 6v1.5a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-1.5a6 6 0 0 0-6-6H9.75z" />
          </svg>
        </div>
        <p className="text-slate-700 font-semibold mb-1">Passport not found</p>
        <p className="text-sm text-slate-400 mb-6">No passport exists for this battery yet. Generate one first.</p>
        <Link to="/dashboard" className="text-primary text-sm hover:underline font-medium">← Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4 flex-wrap">
        <Link to="/dashboard" className="btn-ghost text-sm">← Dashboard</Link>
        <div>
          <h2 className="section-title text-xl">Digital Passport</h2>
          <p className="text-xs text-slate-400 mt-0.5 font-mono">#{passport.passport_id}</p>
        </div>
      </div>
      <PassportCard passport={passport} />
      <div className="flex justify-center gap-3 flex-wrap">
        <Link to={`/verify/${passport.passport_id}`} className="btn-primary text-sm">Verify Passport →</Link>
        <Link to={`/battery/${passport.battery_id}`} className="btn-secondary text-sm">Back to Battery</Link>
      </div>
    </div>
  );
}
