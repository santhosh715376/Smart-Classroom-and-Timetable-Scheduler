const DAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/**
 * High-contrast color palette: rich background + dark text so text is always readable
 * even on the glassmorphism background.
 */
const COLORS = [
  // Blue
  { bg: "bg-blue-400/80",    border: "border-blue-500/60",   code: "text-blue-950",   meta: "text-blue-900",   group: "text-blue-800" },
  // Purple
  { bg: "bg-violet-400/80",  border: "border-violet-500/60", code: "text-violet-950", meta: "text-violet-900", group: "text-violet-800" },
  // Emerald
  { bg: "bg-emerald-400/80", border: "border-emerald-500/60",code: "text-emerald-950",meta: "text-emerald-900",group: "text-emerald-800" },
  // Amber
  { bg: "bg-amber-400/80",   border: "border-amber-500/60",  code: "text-amber-950",  meta: "text-amber-900",  group: "text-amber-800" },
  // Rose
  { bg: "bg-rose-400/80",    border: "border-rose-500/60",   code: "text-rose-950",   meta: "text-rose-900",   group: "text-rose-800" },
  // Sky
  { bg: "bg-sky-400/80",     border: "border-sky-500/60",    code: "text-sky-950",    meta: "text-sky-900",    group: "text-sky-800" },
  // Lime
  { bg: "bg-lime-400/80",    border: "border-lime-500/60",   code: "text-lime-950",   meta: "text-lime-900",   group: "text-lime-800" },
  // Pink
  { bg: "bg-pink-400/80",    border: "border-pink-500/60",   code: "text-pink-950",   meta: "text-pink-900",   group: "text-pink-800" },
];

function buildGrid(slots, days) {
  const grid = {};
  days.forEach((d) => (grid[d] = {}));

  const colorMap = {};
  let colorIdx = 0;

  slots.forEach((slot) => {
    const timeLabel = `${slot.start_time?.slice(0, 5)} – ${slot.end_time?.slice(0, 5)}`;
    const day = slot.day_of_week;
    if (!grid[day]) return;
    if (!grid[day][timeLabel]) grid[day][timeLabel] = [];

    if (!colorMap[slot.subject_code]) {
      colorMap[slot.subject_code] = COLORS[colorIdx % COLORS.length];
      colorIdx++;
    }
    grid[day][timeLabel].push({ ...slot, colors: colorMap[slot.subject_code] });
  });

  return { grid, colorMap };
}

function getVisibleDays(slots) {
  const usedDays = new Set(slots.map((s) => s.day_of_week).filter(Boolean));
  const ordered = DAY_ORDER.filter((d) => usedDays.has(d));
  return ordered.length ? ordered : DAY_ORDER.slice(0, 5);
}

function getUniqueTimeLabels(slots, masterTimeSlots) {
  const labels = new Set();
  if (masterTimeSlots?.length) {
    masterTimeSlots.forEach((s) =>
      labels.add(`${s.start_time?.slice(0, 5)} – ${s.end_time?.slice(0, 5)}`)
    );
  }
  slots.forEach((s) =>
    labels.add(`${s.start_time?.slice(0, 5)} – ${s.end_time?.slice(0, 5)}`)
  );
  return Array.from(labels).sort();
}

export default function CalendarGrid({ slots = [], masterTimeSlots = [] }) {
  const days = getVisibleDays(slots);
  const { grid, colorMap } = buildGrid(slots, days);
  const times = getUniqueTimeLabels(slots, masterTimeSlots);

  // ── Empty state ───────────────────────────────────────────────────────────
  if (!slots.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <div className="w-16 h-16 rounded-2xl bg-white/40 border border-white/60 backdrop-blur-xl flex items-center justify-center mb-4 text-3xl shadow-depth">
          📅
        </div>
        <p className="font-bold text-slate-400 text-base">No timetable generated yet</p>
        <p className="text-sm mt-1 text-slate-400">Use the Generate button to create a schedule.</p>
      </div>
    );
  }

  // ── Subject legend ────────────────────────────────────────────────────────
  const legendEntries = Object.entries(colorMap);

  return (
    <div className="space-y-4">

      {/* Legend */}
      {legendEntries.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-2 border-b border-white/30">
          {legendEntries.map(([code, c]) => (
            <span
              key={code}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${c.bg} ${c.border} ${c.code} backdrop-blur-md shadow-sm`}
            >
              {code}
            </span>
          ))}
        </div>
      )}

      {/* Grid */}
      <div className="overflow-x-auto rounded-2xl">
        <table className="w-full border-separate border-spacing-[5px] min-w-[700px]">
          <thead>
            <tr>
              {/* TIME column header */}
              <th className="w-28 text-left px-3 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]">
                TIME
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  className="text-center px-2 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em]"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {times.map((time) => (
              <tr key={time}>
                {/* Time label */}
                <td className="px-3 py-2 align-middle">
                  <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                    {time}
                  </span>
                </td>

                {/* Day cells */}
                {days.map((day) => {
                  const entries = grid[day]?.[time] || [];
                  return (
                    <td key={day} className="px-0.5 py-0.5 align-top">
                      {entries.length === 0 ? (
                        // Empty cell
                        <div className="h-16 rounded-xl bg-white/15 border border-dashed border-white/30" />
                      ) : (
                        <div className="space-y-1">
                          {entries.map((entry, i) => {
                            const c = entry.colors;
                            return (
                              <div
                                key={i}
                                className={`
                                  relative group overflow-hidden
                                  p-2.5 rounded-xl border
                                  ${c.bg} ${c.border}
                                  backdrop-blur-md shadow-sm
                                  cursor-pointer
                                  hover:-translate-y-0.5 hover:shadow-lg
                                  transition-all duration-200
                                `}
                                title={`${entry.subject_name} | ${entry.teacher_name} | Room ${entry.room_number}`}
                              >
                                {/* Shimmer on hover */}
                                <div className="absolute inset-0 rounded-xl shimmer-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                                {/* Subject code — main label */}
                                <p className={`text-[11px] font-black truncate leading-tight ${c.code}`}>
                                  {entry.subject_code}
                                </p>

                                {/* Room number */}
                                <div className={`flex items-center gap-1 mt-1 ${c.meta}`}>
                                  <span className="text-[9px] font-black uppercase tracking-wide opacity-70">Rm:</span>
                                  <span className="text-[10px] font-bold truncate">{entry.room_number}</span>
                                </div>

                                {/* Student group */}
                                <p className={`text-[9px] font-bold truncate mt-0.5 opacity-80 ${c.group}`}>
                                  {entry.student_group}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}