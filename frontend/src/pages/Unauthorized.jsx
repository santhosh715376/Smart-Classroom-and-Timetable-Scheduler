import { ShieldOff, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";

export default function Unauthorized() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const roleLabel = {
    admin: "Administrator",
    teacher: "Teacher",
    student: "Student",
  }[user?.role] || user?.role || "User";

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="relative z-10 text-center max-w-md animate-scale-in">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative w-24 h-24 flex items-center justify-center rounded-3xl bg-rose-500/15 border-2 border-rose-500/30 shadow-depth">
            <ShieldOff size={42} className="text-rose-400 drop-shadow-md" strokeWidth={1.5} />
            <span className="absolute inset-0 rounded-3xl border border-rose-400/20 animate-ping-soft pointer-events-none" />
          </div>
        </div>

        {/* Card */}
        <div className="card text-center space-y-4 border-rose-500/20 bg-white/55">
          <div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tight">Access Denied</h1>
            <p className="text-sm font-medium text-slate-400 mt-2 leading-relaxed">
              Your account role (<span className="font-bold text-primary-600">{roleLabel}</span>) does not have
              permission to access this page.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => navigate(-1)}
              className="btn-ghost flex items-center justify-center gap-2 flex-1"
            >
              <ArrowLeft size={15} />
              Go Back
            </button>
            <button
              onClick={() => navigate("/")}
              className="btn-primary flex items-center justify-center gap-2 flex-1"
            >
              Dashboard →
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-6">
          Contact your administrator for access
        </p>
      </div>
    </div>
  );
}
