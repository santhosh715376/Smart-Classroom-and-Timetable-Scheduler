import { useEffect, useState } from "react";
import { Users, BookOpen, DoorOpen, CalendarDays, Sparkles, TrendingUp, Zap, ShieldCheck } from "lucide-react";
import api from "../lib/api";
import useAuthStore from "../store/useAuthStore";

const COLORS = {
  blue:   { icon: "bg-blue-500/15 text-blue-500 ring-blue-500/30",   orb: "bg-blue-400/20",   glow: "glow-blue"   },
  purple: { icon: "bg-purple-500/15 text-purple-500 ring-purple-500/30", orb: "bg-purple-400/20", glow: "glow-purple" },
  green:  { icon: "bg-emerald-500/15 text-emerald-500 ring-emerald-500/30", orb: "bg-emerald-400/15", glow: "glow-emerald" },
  amber:  { icon: "bg-amber-500/15 text-amber-500 ring-amber-500/30",  orb: "bg-amber-400/15",  glow: "glow-primary" },
};

// eslint-disable-next-line no-unused-vars
function StatCard({ icon: Icon, label, value, trend, color = "blue", index }) {
  const c = COLORS[color];
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (value === 0) return;
    let start = 0;
    const step = Math.ceil(value / 25);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplayed(value); clearInterval(timer); }
      else setDisplayed(start);
    }, 32);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div
      className="card group hover-lift relative overflow-hidden cursor-default animate-scale-in"
      style={{ animationDelay: `${index * 90}ms` }}
    >
      {/* Decorative orb art inside card */}
      <div className={`orb ${c.orb} w-28 h-28 -top-10 -right-10 opacity-60 group-hover:opacity-90 transition-opacity duration-500`} />
      <div className={`orb bg-white/40 w-16 h-16 -bottom-6 -left-6 opacity-50`} />

      <div className="relative z-10 flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
          <p className="mt-2 text-5xl font-black text-slate-100 drop-shadow-sm tracking-tighter stat-number">
            {displayed}
          </p>
          {trend && (
            <div className="mt-3 flex items-center gap-1.5">
              <TrendingUp size={10} className="text-primary-500" />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{trend}</p>
            </div>
          )}
        </div>
        <div className={`icon-badge p-4 rounded-2xl ring-1 ${c.icon} transition-transform group-hover:scale-110 group-hover:rotate-3 duration-300`}>
          <Icon size={24} className="drop-shadow-md" strokeWidth={2} />
        </div>
      </div>

      {/* Shimmer sweep on hover */}
      <div className="absolute inset-0 rounded-3xl shimmer-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const role = user?.role || "student";
  const [stats, setStats] = useState({ teachers: 0, subjects: 0, classrooms: 0, slots: 0 });
  const [loading, setLoading] = useState(true);

  const ROLE_META = {
    admin:   { greeting: "Administrator Dashboard", sub: "Full system access — manage all resources and generate timetables.", badge: "bg-amber-500/20 text-amber-700 border-amber-500/30",   icon: ShieldCheck },
    teacher: { greeting: "Teacher Portal",          sub: "View your schedule, classrooms, and the subjects you teach.",       badge: "bg-purple-500/20 text-purple-700 border-purple-500/30", icon: Users },
    student: { greeting: "Student Portal",          sub: "View the timetable and your class schedule for this semester.",      badge: "bg-blue-500/20 text-blue-700 border-blue-500/30",     icon: CalendarDays },
  };
  const meta = ROLE_META[role] || ROLE_META.student;
  const MetaIcon = meta.icon;

  useEffect(() => {
    const requests = [];
    // Admin / teacher can fetch all resources
    if (role !== "student") {
      requests.push(api.get("/teachers"), api.get("/subjects"), api.get("/classrooms"), api.get("/timeslots"));
      Promise.all(requests).then(([t, s, c, ts]) => {
        setStats({ teachers: t.data.count, subjects: s.data.count, classrooms: c.data.count, slots: ts.data.count });
      }).catch(console.error).finally(() => setLoading(false));
    } else {
      // Students can only access timetable endpoint
      api.get("/classrooms").then((c) => {
        setStats((prev) => ({ ...prev, classrooms: c.data.count }));
      }).catch(() => {}).finally(() => setLoading(false));
    }
  }, [role]);

  // Show different stat cards based on role
  const allCards = [
    { label: "Total Teachers",  value: stats.teachers,   icon: Users,        color: "blue",   trend: "Active instructors",     roles: ["admin", "teacher"] },
    { label: "Total Subjects",  value: stats.subjects,   icon: BookOpen,     color: "purple", trend: "Across all semesters",   roles: ["admin", "teacher"] },
    { label: "Classrooms",      value: stats.classrooms, icon: DoorOpen,     color: "green",  trend: "Lecture halls & Labs",    roles: ["admin", "teacher", "student"] },
    { label: "Time Slots",      value: stats.slots,      icon: CalendarDays, color: "amber",  trend: "Weekly schedule blocks",  roles: ["admin"] },
  ];
  const cards = allCards.filter((c) => c.roles.includes(role));

  return (
    <div className="space-y-8 pb-10">

      {/* ── Hero Header ── */}
      <div className="relative card mesh-gradient border-white/70 overflow-hidden animate-slide-in">
        {/* Artwork orbs inside hero */}
        <div className="orb orb-primary w-64 h-64 -top-20 -right-20 opacity-50" />
        <div className="orb orb-blue w-40 h-40 bottom-0 left-20 opacity-30" />
        <div className="absolute top-4 right-4 w-24 h-24 opacity-10">
          <div className="w-full h-full rounded-full border-4 border-dashed border-primary-500 animate-spin-slow" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${meta.badge}`}>
              <MetaIcon size={10} strokeWidth={2.5} />
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </span>
          </div>
          <h2 className="text-4xl font-black tracking-tight">
            <span className="text-gradient">{meta.greeting.split(" ")[0]} </span>
            <span className="text-slate-100">{meta.greeting.split(" ").slice(1).join(" ")}</span>
          </h2>
          <p className="text-slate-400 font-medium text-sm mt-2 max-w-lg">
            {meta.sub}
          </p>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-skeleton h-36" style={{ animationDelay: `${i * 80}ms` }} />
            ))
          : cards.map((c, i) => <StatCard key={c.label} {...c} index={i} />)}
      </div>

      {/* ── CTA Banner — admin only ── */}
      {role === "admin" && (
        <div className="card relative overflow-hidden border-white/70 animate-slide-up" style={{ animationDelay: "400ms" }}>
          <div className="absolute inset-0 mesh-gradient opacity-80 pointer-events-none rounded-3xl" />
          <div className="orb orb-primary w-56 h-56 -bottom-16 -right-16 opacity-40" />
          <div className="orb bg-amber-400/15 w-32 h-32 top-0 left-1/3 opacity-30 animate-float-fast" />
          <div className="absolute bottom-4 right-32 w-16 h-16 opacity-20">
            <div className="w-full h-full rounded-full border-2 border-primary-500 animate-ping-soft" />
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap size={14} className="text-primary-500 animate-bounce-gentle" />
                <span className="text-[10px] font-bold text-primary-600 uppercase tracking-widest">AI Constraint Solver</span>
              </div>
              <h3 className="font-black text-slate-100 text-2xl drop-shadow-sm">Generate This Semester's Timetable</h3>
              <p className="text-slate-400 font-medium text-sm mt-2 max-w-xl leading-relaxed">
                Ensure all teachers, subjects, and rooms are properly configured. Our advanced AI will automatically balance the workload and prevent conflicts.
              </p>
            </div>
            <a href="/timetable" className="btn-primary whitespace-nowrap self-start sm:self-auto">Open Timetable Hub →</a>
          </div>
        </div>
      )}

      {/* ── Quick link for teacher/student ── */}
      {role !== "admin" && (
        <div className="card relative overflow-hidden border-white/70 animate-slide-up" style={{ animationDelay: "400ms" }}>
          <div className="orb orb-blue w-48 h-48 -bottom-12 -right-12 opacity-30" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={14} className="text-primary-500 animate-bounce-gentle" />
                <span className="text-[10px] font-bold text-primary-600 uppercase tracking-widest">Your Schedule</span>
              </div>
              <h3 className="font-black text-slate-100 text-2xl drop-shadow-sm">View Current Timetable</h3>
              <p className="text-slate-400 font-medium text-sm mt-2 max-w-xl leading-relaxed">
                Browse your weekly class schedule, filter by group or teacher, and see which rooms are allocated.
              </p>
            </div>
            <a href="/timetable" className="btn-primary whitespace-nowrap self-start sm:self-auto">Open Timetable →</a>
          </div>
        </div>
      )}
    </div>
  );
}