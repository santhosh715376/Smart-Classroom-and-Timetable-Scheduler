/* eslint-disable no-unused-vars */
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  DoorOpen,
  Clock,
  CalendarDays,
  LogOut,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import useAuthStore from "../store/useAuthStore";

const nav = [
  { to: "/",           icon: LayoutDashboard, label: "Dashboard",  color: "text-blue-500",   allowedRoles: ["admin", "teacher", "student"] },
  { to: "/timetable",  icon: CalendarDays,    label: "Timetable",  color: "text-primary-500",allowedRoles: ["admin", "teacher", "student"] },
  { to: "/classrooms", icon: DoorOpen,        label: "Classrooms", color: "text-amber-500",  allowedRoles: ["admin", "teacher"] },
  { to: "/subjects",   icon: BookOpen,        label: "Subjects",   color: "text-emerald-500",allowedRoles: ["admin", "teacher"] },
  { to: "/teachers",   icon: Users,           label: "Teachers",   color: "text-purple-500", allowedRoles: ["admin"] },
  { to: "/timeslots",  icon: Clock,           label: "Time Slots", color: "text-rose-400",   allowedRoles: ["admin"] },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const displayName = user?.username || user?.name || user?.email?.split("@")[0] || "Guest";
  const initials = displayName !== "Guest" ? displayName.slice(0, 2).toUpperCase() : "??";
  const role = user?.role || "student";

  // Filter nav items to only those the current role can access
  const visibleNav = nav.filter((item) => item.allowedRoles.includes(role));

  const ROLE_BADGE = {
    admin:   { label: "Administrator", cls: "bg-amber-500/20 text-amber-700 border-amber-500/30" },
    teacher: { label: "Teacher",       cls: "bg-purple-500/20 text-purple-700 border-purple-500/30" },
    student: { label: "Student",       cls: "bg-blue-500/20 text-blue-700 border-blue-500/30" },
  };
  const badge = ROLE_BADGE[role] || ROLE_BADGE.student;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex flex-col w-64 backdrop-blur-[40px] border-r border-white/50 shadow-depth animate-slide-in overflow-hidden"
      style={{ background: "rgba(255,255,255,0.45)" }}
    >
      {/* ── Artwork background inside sidebar ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="orb orb-primary w-40 h-40 -top-10 -left-10 opacity-50" />
        <div className="orb orb-blue w-32 h-32 bottom-20 -right-10 opacity-30" />
        {/* Animated spin ring */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 opacity-[0.05]">
          <div className="w-full h-full rounded-full border-[3px] border-dashed border-primary-500 animate-spin-slow" />
        </div>
      </div>

      {/* ── Brand ── */}
      <div className="relative z-10 flex items-center gap-3 px-5 py-5 border-b border-white/30">
        <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 shadow-depth border border-white/50 animate-glow-pulse">
          <GraduationCap size={22} className="text-white drop-shadow-md" />
          {/* Ping ring */}
          <span className="absolute inset-0 rounded-2xl border border-primary-400/50 animate-ping-soft pointer-events-none" />
        </div>
        <div>
          <p className="font-black text-sm text-slate-100 tracking-tight drop-shadow-sm">
            Smart<span className="text-gradient">Scheduler</span>
          </p>
          <p className="text-[10px] font-bold tracking-widest text-primary-600 uppercase flex items-center gap-1">
            <Sparkles size={9} className="animate-bounce-gentle" />
            Timetable System
          </p>
        </div>
      </div>

      {/* ── Nav (role-filtered) ── */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleNav.map(({ to, icon: Icon, label, color }, i) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `nav-link group animate-slide-in ${isActive ? "active" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className={`transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${color}`}>
              <Icon size={18} strokeWidth={2.2} />
            </span>
            <span className="font-semibold tracking-wide">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── User Footer ── */}
      <div className="relative z-10 px-4 py-5 border-t border-white/30">
        <div className="flex items-center justify-between px-3 py-3 rounded-2xl bg-white/50 border border-white/60 shadow-inner-depth hover:shadow-depth hover:bg-white/65 transition-all duration-300 group">
          <div className="flex items-center gap-3 min-w-0">
            {/* Avatar with gradient ring */}
            <div className="relative flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-xs font-black text-white shadow-glow-sm border-2 border-white/60">
              {initials}
              <span className="absolute inset-0 rounded-full border border-primary-400/40 animate-ping-soft pointer-events-none" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-100 truncate drop-shadow-sm">{displayName}</p>
              {/* Role badge */}
              <span className={`inline-block text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-widest mt-0.5 ${badge.cls}`}>
                {badge.label}
              </span>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 hover:shadow-inner-depth transition-all duration-300 hover:scale-110"
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}