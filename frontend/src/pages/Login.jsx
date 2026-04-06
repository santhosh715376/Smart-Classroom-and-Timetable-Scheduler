import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import useAuthStore from "../store/useAuthStore";
import toast from "react-hot-toast";

const ROLE_OPTIONS = [
  { value: "admin", label: "Administrator", short: "Admin" },
  { value: "teacher", label: "Teacher", short: "Teacher" },
  { value: "student", label: "Student", short: "Student" }
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("admin");

  const selectedRoleLabel =
    ROLE_OPTIONS.find((role) => role.value === selectedRole)?.label || "Administrator";

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/login", {
        ...form,
        expectedRole: selectedRole
      });
      login(res.data.data);
      toast.success(`Welcome back, ${res.data.data.user.username || res.data.data.user.email}!`, { icon: '👋' });
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-transparent">
      <div className="relative w-full max-w-sm animate-slide-up z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-[2rem] bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-depth mb-6 animate-float border border-white/40">
            <GraduationCap size={32} className="text-white drop-shadow-md" strokeWidth={2.5} />
          </div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight drop-shadow-sm">SmartScheduler</h1>
          <p className="text-slate-300 font-medium text-sm mt-2 tracking-wide">Sign in to your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="label">Access Level</label>
              <div className="flex p-1 gap-1 bg-black/5 rounded-2xl border border-black/5 shadow-inner-depth">
                {ROLE_OPTIONS.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setSelectedRole(role.value)}
                    className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all duration-300 ${
                      selectedRole === role.value
                        ? "bg-white text-primary-600 shadow-md border border-white/60 scale-100"
                        : "text-slate-400 hover:text-slate-300 scale-95 hover:bg-white/30"
                    }`}
                  >
                    {role.short}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">Email or Username</label>
                <input
                  id="username"
                  className="input"
                  required
                  autoComplete="username"
                  placeholder="name@university.edu"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-4 text-sm tracking-wide">
              {loading ? "Authenticating…" : `Access ${selectedRoleLabel} Portal`}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 font-medium text-[11px] uppercase tracking-widest mt-8 opacity-80">
          Smart Classroom and Timetable Scheduler © 2026
        </p>
      </div>
    </div>
  );
}