export default function StatCard({ icon: _Icon, label, value, trend, color = "blue" }) {
  const colors = {
    blue: "bg-blue-500/10 text-blue-500 ring-blue-500/30 shadow-inner-depth",
    purple: "bg-purple-500/10 text-purple-500 ring-purple-500/30 shadow-inner-depth",
    green: "bg-emerald-500/10 text-emerald-500 ring-emerald-500/30 shadow-inner-depth",
    amber: "bg-amber-500/10 text-amber-500 ring-amber-500/30 shadow-inner-depth"
  };

  return (
    <div className="card group hover:border-white/80 transition-all duration-300 h-full flex flex-col justify-center bg-white/40 shadow-depth animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-semibold uppercase tracking-widest">{label}</p>
          <p className="mt-2 text-4xl font-bold text-slate-100 drop-shadow-sm tracking-tighter">{value}</p>
          {trend && (
            <p className="mt-2 text-[11px] font-semibold text-slate-500 uppercase tracking-widest">{trend}</p>
          )}
        </div>
        <div className={`p-4 rounded-2xl ring-1 transition-transform group-hover:scale-110 duration-300 ${colors[color]}`}>
          <_Icon size={24} className="drop-shadow-md" strokeWidth={2.5} />
        </div>
      </div>
    </div>
  );
}