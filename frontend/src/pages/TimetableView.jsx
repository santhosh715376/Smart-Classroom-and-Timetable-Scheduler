import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Search, SlidersHorizontal, RefreshCw, Download } from "lucide-react";
import api from "../lib/api";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import { applyPlugin } from "jspdf-autotable";
applyPlugin(jsPDF);
import CalendarGrid from "../components/CalendarGrid";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const PDF_SUBJECT_COLORS = [
  [96, 165, 250],   // blue
  [167, 139, 250],  // violet
  [52, 211, 153],   // emerald
  [251, 191, 36],   // amber
  [251, 113, 133],  // rose
  [56, 189, 248],   // sky
  [163, 230, 53],   // lime
  [244, 114, 182],  // pink
];
const ROOM_TYPES = ["lecture", "lab", "seminar"];
const OPTIONS_STORAGE_KEY = "timetable_generation_options_v1";

const DEFAULT_OPTIONS = {
  studentGroup: "Group-A",
  groupSize: 30,
  maxSlotsPerSubject: "",
  strictMode: false,
  matchRoomTypeBySubject: true,
  preferredDays: [],
  allowedRoomTypes: [],
  selectedTeacherIds: [],
  selectedSubjectIds: [],
  department: "",
  compact: true,
  maximize: false,
  maxPeriodsPerDay: 2
};

const DEFAULT_FILTERS = {
  query: "",
  teacher: "",
  studentGroup: "",
  department: "",
  classroom: "",
  days: []
};

const parseStoredOptions = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(OPTIONS_STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") return DEFAULT_OPTIONS;
    return {
      ...DEFAULT_OPTIONS,
      ...parsed,
      preferredDays: Array.isArray(parsed.preferredDays) ? parsed.preferredDays : [],
      allowedRoomTypes: Array.isArray(parsed.allowedRoomTypes) ? parsed.allowedRoomTypes : [],
      selectedTeacherIds: Array.isArray(parsed.selectedTeacherIds) ?
      parsed.selectedTeacherIds.map((v) => Number(v)).filter((v) => Number.isFinite(v)) :
      [],
      selectedSubjectIds: Array.isArray(parsed.selectedSubjectIds) ?
      parsed.selectedSubjectIds.map((v) => Number(v)).filter((v) => Number.isFinite(v)) :
      []
    };
  } catch {
    return DEFAULT_OPTIONS;
  }
};

const toggleArrayValue = (list, value) =>
list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];


const filterByQuery = (value, query) =>
String(value || "").toLowerCase().includes(query.toLowerCase());

export default function TimetableView() {
  const [semester, setSemester] = useState("2025-Spring");
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [allTimeSlots, setAllTimeSlots] = useState([]);
  const [options, setOptions] = useState(parseStoredOptions);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const load = useCallback(() => {
    if (!semester) return;
    setLoading(true);
    api.get(`/timetable?semester=${semester}`).
    then((r) => {
      setSlots(r.data.data);
      console.log(`Loaded ${r.data.data.length} slots for semester ${semester}`);
    }).
    catch((err) => {
      console.error("Failed to load timetable:", err);
      setSlots([]);
    }).
    finally(() => setLoading(false));
  }, [semester]);

  useEffect(() => {load();}, [load]);

  useEffect(() => {
    Promise.all([api.get("/teachers"), api.get("/subjects"), api.get("/classrooms"), api.get("/timeslots")]).
    then(([teacherRes, subjectRes, classroomRes, slotRes]) => {
      setTeachers(teacherRes.data?.data || []);
      setSubjects(subjectRes.data?.data || []);
      setClassrooms(classroomRes.data?.data || []);
      setAllTimeSlots(slotRes.data?.data || []);
      // Extract unique departments
      const depts = new Set((teacherRes.data?.data || []).map(t => t.department).filter(Boolean));
      setDepartments([...depts].sort());
    }).
    catch(() => {
      setTeachers([]);
      setSubjects([]);
      setAllTimeSlots([]);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(OPTIONS_STORAGE_KEY, JSON.stringify(options));
  }, [options]);

  useEffect(() => {
    if (!teachers.length && !subjects.length) return;

    setOptions((prev) => ({
      ...prev,
      selectedTeacherIds: prev.selectedTeacherIds.filter((id) => teachers.some((t) => t.id === id)),
      selectedSubjectIds: prev.selectedSubjectIds.filter((id) => subjects.some((s) => s.id === id))
    }));
  }, [teachers, subjects]);

  const filteredSlots = useMemo(() => {
    return slots.filter((slot) => {
      const dayMatch = !filters.days.length || filters.days.includes(slot.day_of_week);
      const queryMatch =
      !filters.query ||
      filterByQuery(slot.subject_code, filters.query) ||
      filterByQuery(slot.subject_name, filters.query) ||
      filterByQuery(slot.room_number, filters.query);
      const teacherMatch = !filters.teacher || filterByQuery(slot.teacher_name, filters.teacher);
      const groupMatch = !filters.studentGroup || filterByQuery(slot.student_group, filters.studentGroup);
      const deptMatch = !filters.department || slot.teacher_department === filters.department;
      const roomMatch = !filters.classroom || slot.room_number === filters.classroom;

      return dayMatch && queryMatch && teacherMatch && groupMatch && deptMatch && roomMatch;
    });
  }, [slots, filters]);

  const resetFilters = () => setFilters(DEFAULT_FILTERS);
 
  const selectedTeacherCount = options.selectedTeacherIds.length;
  const selectedSubjectCount = options.selectedSubjectIds.length;

  const generationPayload = {
    semester,
    studentGroup: options.studentGroup || "Group-A",
    groupSize: Number(options.groupSize) > 0 ? Number(options.groupSize) : undefined,
    maxSlotsPerSubject: Number(options.maxSlotsPerSubject) > 0 ? Number(options.maxSlotsPerSubject) : undefined,
    strictMode: options.strictMode,
    matchRoomTypeBySubject: options.matchRoomTypeBySubject,
    preferredDays: options.preferredDays,
    allowedRoomTypes: options.allowedRoomTypes,
    selectedTeacherIds: options.selectedTeacherIds,
    selectedSubjectIds: options.selectedSubjectIds,
    department: options.department || undefined,
    compact: options.compact,
    maximize: options.maximize
  };

  const generate = async () => {
    setGenerating(true);
    try {
      const res = await api.post("/timetable/generate", generationPayload);
      toast.success(res.data.message || "Timetable generated!");
      const warning = Array.isArray(res.data.warnings) ? res.data.warnings[0] : null;
      if (warning) {
        toast(warning);
      }
      load();
    } catch (err) {
      const firstReason = err.response?.data?.details?.reasons?.[0];
      toast.error(firstReason || err.response?.data?.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const downloadPDF = () => {
    if (!filteredSlots.length) {
      toast.error("No timetable data to download");
      return;
    }

    try {
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();

      // ── Color map for subjects ──
      const subjectColorMap = {};
      let colorIdx = 0;
      filteredSlots.forEach((s) => {
        if (!subjectColorMap[s.subject_code]) {
          subjectColorMap[s.subject_code] = PDF_SUBJECT_COLORS[colorIdx % PDF_SUBJECT_COLORS.length];
          colorIdx++;
        }
      });

      // ── Header ──
      doc.setFillColor(30, 41, 59);
      doc.rect(0, 0, pageWidth, 28, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text("Timetable Schedule", 14, 14);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Semester: ${semester}`, 14, 22);
      doc.text(`Generated: ${new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}`, pageWidth - 14, 22, { align: "right" });

      // ── Active filters line ──
      const activeFilters = [];
      if (filters.teacher) activeFilters.push(`Teacher: ${filters.teacher}`);
      if (filters.studentGroup) activeFilters.push(`Group: ${filters.studentGroup}`);
      if (filters.department) activeFilters.push(`Dept: ${filters.department}`);
      if (filters.classroom) activeFilters.push(`Room: ${filters.classroom}`);
      if (filters.days.length) activeFilters.push(`Days: ${filters.days.map(d => d.slice(0, 3)).join(", ")}`);

      let startY = 34;
      if (activeFilters.length) {
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`Filters: ${activeFilters.join(" | ")}`, 14, startY);
        startY += 6;
      }

      // ── Build table data ──
      const usedDays = [...new Set(filteredSlots.map((s) => s.day_of_week).filter(Boolean))];
      const orderedDays = DAYS.filter((d) => usedDays.includes(d));
      const timeLabels = [...new Set(filteredSlots.map((s) => `${s.start_time?.slice(0, 5)} - ${s.end_time?.slice(0, 5)}`))].sort();

      const grid = {};
      orderedDays.forEach((d) => (grid[d] = {}));
      filteredSlots.forEach((slot) => {
        const timeLabel = `${slot.start_time?.slice(0, 5)} - ${slot.end_time?.slice(0, 5)}`;
        const day = slot.day_of_week;
        if (!grid[day]) return;
        if (!grid[day][timeLabel]) grid[day][timeLabel] = [];
        grid[day][timeLabel].push(slot);
      });

      const head = [["Time", ...orderedDays]];
      const body = timeLabels.map((time) => [
        time,
        ...orderedDays.map((day) => {
          const entries = grid[day]?.[time] || [];
          return entries.map((e) => `${e.subject_code}\n${e.room_number} | ${e.student_group}`).join("\n---\n") || "";
        }),
      ]);

      // ── Draw table ──
      doc.autoTable({
        head,
        body,
        startY,
        theme: "grid",
        styles: {
          fontSize: 7.5,
          cellPadding: 3,
          lineColor: [203, 213, 225],
          lineWidth: 0.3,
          overflow: "linebreak",
          valign: "middle",
        },
        headStyles: {
          fillColor: [30, 41, 59],
          textColor: 255,
          fontStyle: "bold",
          halign: "center",
          fontSize: 8,
        },
        bodyStyles: {
          halign: "center",
        },
        columnStyles: {
          0: { halign: "left", fontStyle: "bold", cellWidth: 28 },
        },
        alternateRowStyles: {
          fillColor: [241, 245, 249],
        },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index > 0 && data.cell.raw) {
            const firstCode = data.cell.raw.split("\n")[0];
            const color = subjectColorMap[firstCode];
            if (color) {
              data.cell.styles.fillColor = [color[0], color[1], color[2]].map((v) =>
                Math.round(255 - (255 - v) * 0.25)
              );
            }
          }
        },
      });

      // ── Subject legend footer ──
      const legendY = doc.lastAutoTable.finalY + 8;
      const codes = Object.keys(subjectColorMap);
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(71, 85, 105);
      doc.text("Subject Legend:", 14, legendY);

      let lx = 44;
      const ly = legendY - 2;
      codes.forEach((code) => {
        const [r, g, b] = subjectColorMap[code];
        doc.setFillColor(r, g, b);
        doc.roundedRect(lx, ly, 4, 4, 1, 1, "F");
        doc.setTextColor(30, 41, 59);
        doc.text(code, lx + 6, legendY);
        lx += doc.getTextWidth(code) + 12;
        if (lx > pageWidth - 30) {
          lx = 14;
        }
      });

      // ── Footer ──
      const bottomY = doc.internal.pageSize.getHeight() - 8;
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text("Smart Classroom & Timetable Scheduler", 14, bottomY);
      doc.text(`Total entries: ${filteredSlots.length}`, pageWidth - 14, bottomY, { align: "right" });

      doc.save(`timetable_${semester}_${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF: " + err.message);
    }
  };

  const resetOptions = () => {
    setOptions(DEFAULT_OPTIONS);
    toast.success("Customization reset to defaults");
  };

  const clearSchedule = async () => {
    if (!window.confirm(`Clear entire timetable for ${semester}?`)) return;
    try {
      await api.delete(`/timetable/${semester}`);
      toast.success("Timetable cleared");
      setSlots([]);
    } catch {
      toast.error("Clear failed");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-slide-in">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 drop-shadow-sm tracking-tight">Timetable View</h2>
          <p className="text-slate-400 font-medium text-sm mt-1">Weekly schedule grid for each batch</p>
        </div>

        {/* Top Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-10 h-12 w-48 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70"
              placeholder="Semester…"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowCustomize((value) => !value)}
            className="btn-ghost flex items-center gap-2 h-12 px-5 text-sm font-bold shadow-sm"
          >
            <SlidersHorizontal size={16} strokeWidth={2.5} />
            Customize
          </button>
          <button onClick={generate} disabled={generating} className="btn-primary flex items-center justify-center gap-2 h-12 px-6 shadow-depth">
            <Plus size={16} strokeWidth={2.5} />
            <span className="tracking-wide font-bold">{generating ? "Generating…" : "Generate"}</span>
          </button>
          <button onClick={clearSchedule} className="btn-danger flex items-center justify-center gap-2 h-12 px-6 shadow-depth">
            <Trash2 size={16} strokeWidth={2.5} />
            <span className="tracking-wide font-bold">Clear</span>
          </button>
          <button
            onClick={downloadPDF}
            disabled={!filteredSlots.length}
            className="btn-ghost flex items-center justify-center gap-2 h-12 px-6 shadow-depth border-emerald-400/50 text-emerald-700 hover:bg-emerald-50/60 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            <Download size={16} strokeWidth={2.5} />
            <span className="tracking-wide font-bold">Download PDF</span>
          </button>
        </div>
      </div>

      {showCustomize && (
        <div className="card p-6 space-y-6 shadow-depth border-white/60 bg-white/40 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between gap-4 border-b border-black/5 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-100 drop-shadow-sm">Generation Customization</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                Tailor constraints before generating a timetable
              </p>
            </div>
            <button type="button" onClick={resetOptions} className="btn-ghost h-10 px-4 text-xs font-bold flex items-center gap-2 shadow-sm rounded-xl hover:bg-white/60">
              <RefreshCw size={14} strokeWidth={2.5} /> Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="label">Student Group Label</label>
              <input
                className="input h-11 text-sm shadow-none"
                value={options.studentGroup}
                onChange={(e) => setOptions((prev) => ({ ...prev, studentGroup: e.target.value }))}
                placeholder="Group-A"
              />
            </div>
            <div>
              <label className="label">Group Size</label>
              <input
                type="number"
                min={1}
                className="input h-11 text-sm shadow-none"
                value={options.groupSize}
                onChange={(e) => setOptions((prev) => ({ ...prev, groupSize: Number(e.target.value) || "" }))}
              />
            </div>
            <div>
              <label className="label">Department Filter (Generation)</label>
              <select 
                className="input h-11 text-sm shadow-none appearance-none cursor-pointer"
                value={options.department || ""}
                onChange={(e) => setOptions((prev) => ({ ...prev, department: e.target.value }))}
              >
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Max Periods Per Subject / Day</label>
              <input
                type="number"
                min={1}
                max={5}
                className="input h-11 text-sm shadow-none"
                value={options.maxPeriodsPerDay}
                onChange={(e) => setOptions((prev) => ({ ...prev, maxPeriodsPerDay: Number(e.target.value) || 1 }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <label className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/30 px-5 py-3 text-sm font-bold text-slate-100 shadow-sm cursor-pointer hover:bg-white/50 transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                checked={options.strictMode}
                onChange={(e) => setOptions((prev) => ({ ...prev, strictMode: e.target.checked }))}
              />
              Strict mode (fail if fully infeasible)
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/30 px-5 py-3 text-sm font-bold text-slate-100 shadow-sm cursor-pointer hover:bg-white/50 transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                checked={options.matchRoomTypeBySubject}
                onChange={(e) => setOptions((prev) => ({ ...prev, matchRoomTypeBySubject: e.target.checked }))}
              />
              Match room type to subject type
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/30 px-5 py-3 text-sm font-bold text-slate-100 shadow-sm cursor-pointer hover:bg-white/50 transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                checked={options.compact}
                onChange={(e) => setOptions((prev) => ({ ...prev, compact: e.target.checked }))}
              />
              Compact schedule (Minimize gaps)
            </label>
            <label className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/30 px-5 py-3 text-sm font-bold text-slate-100 shadow-sm cursor-pointer hover:bg-white/50 transition-colors">
              <input
                type="checkbox"
                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                checked={options.maximize}
                onChange={(e) => setOptions((prev) => ({ ...prev, maximize: e.target.checked }))}
              />
              Fill spare slots (Maximize utilization)
            </label>
          </div>

          <div className="p-5 rounded-2xl bg-black/5 border border-black/5 space-y-5">
            <div className="space-y-3">
              <label className="label mb-0">Preferred Days</label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setOptions((prev) => ({
                      ...prev,
                      preferredDays: toggleArrayValue(prev.preferredDays, day)
                    }))}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                      options.preferredDays.includes(day)
                        ? "bg-primary-500/20 border-primary-500/50 text-primary-700 shadow-inner"
                        : "bg-white/50 border-white/50 text-slate-500 hover:bg-white/80"
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="label mb-0">Allowed Room Types</label>
              <div className="flex flex-wrap gap-2">
                {ROOM_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOptions((prev) => ({
                      ...prev,
                      allowedRoomTypes: toggleArrayValue(prev.allowedRoomTypes, type)
                    }))}
                    className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all shadow-sm ${
                      options.allowedRoomTypes.includes(type)
                        ? "bg-primary-500/20 border-primary-500/50 text-primary-700 shadow-inner"
                        : "bg-white/50 border-white/50 text-slate-500 hover:bg-white/80"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-white/60 bg-white/30 p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 ml-1">
                Teacher Scope {selectedTeacherCount ? <span className="text-primary-600">({selectedTeacherCount} selected)</span> : "(All)"}
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                {teachers.map((teacher) => (
                  <label key={teacher.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/50 cursor-pointer transition-colors text-sm font-bold text-slate-500">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-white/60"
                      checked={options.selectedTeacherIds.includes(teacher.id)}
                      onChange={() => setOptions((prev) => ({
                        ...prev,
                        selectedTeacherIds: toggleArrayValue(prev.selectedTeacherIds, teacher.id)
                      }))}
                    />
                    <span className="drop-shadow-sm">{teacher.first_name} {teacher.last_name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/60 bg-white/30 p-4 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 ml-1">
                Subject Scope {selectedSubjectCount ? <span className="text-primary-600">({selectedSubjectCount} selected)</span> : "(All)"}
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                {subjects.map((subject) => (
                  <label key={subject.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/50 cursor-pointer transition-colors text-sm font-bold text-slate-500">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-white/60"
                      checked={options.selectedSubjectIds.includes(subject.id)}
                      onChange={() => setOptions((prev) => ({
                        ...prev,
                        selectedSubjectIds: toggleArrayValue(prev.selectedSubjectIds, subject.id)
                      }))}
                    />
                    <span className="drop-shadow-sm">{subject.code} - {subject.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card p-6 space-y-5 shadow-depth border-white/60 bg-white/40 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="label">Search Subject or Room</label>
            <input
              className="input h-11 text-sm shadow-none"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="e.g. CS101 or Room 204"
            />
          </div>
          <div>
            <label className="label">Filter by Teacher</label>
            <input
              className="input h-11 text-sm shadow-none"
              value={filters.teacher}
              onChange={(e) => setFilters((prev) => ({ ...prev, teacher: e.target.value }))}
              placeholder="Teacher name"
            />
          </div>
          <div>
            <label className="label">Filter by Group</label>
            <input
              className="input h-11 text-sm shadow-none"
              value={filters.studentGroup}
              onChange={(e) => setFilters((prev) => ({ ...prev, studentGroup: e.target.value }))}
              placeholder="Group label"
            />
          </div>
          <div>
            <label className="label">Filter by Dept</label>
            <select
              className="input h-11 text-sm shadow-none appearance-none cursor-pointer"
              value={filters.department}
              onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value }))}
            >
              <option value="">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Filter by Room</label>
            <select
              className="input h-11 text-sm shadow-none appearance-none cursor-pointer"
              value={filters.classroom}
              onChange={(e) => setFilters((prev) => ({ ...prev, classroom: e.target.value }))}
            >
              <option value="">All Rooms</option>
              {classrooms.map(c => <option key={c.id} value={c.room_number}>{c.room_number}</option>)}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 bg-black/5 p-4 rounded-2xl border border-black/5">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Semester View</span>
              <span className="text-sm font-bold text-slate-600">{semester || "No Semester Selected"}</span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Total Data</span>
              <span className="text-sm font-bold text-slate-600">
                {filteredSlots.length} / {slots.length} entries
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(filters.query || filters.teacher || filters.studentGroup || filters.department || filters.classroom || filters.days.length > 0) && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
              >
                Reset Filters
              </button>
            )}
            <button
              onClick={load}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {DAYS.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => setFilters((prev) => ({
                ...prev,
                days: toggleArrayValue(prev.days, day)
              }))}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${
                filters.days.includes(day)
                  ? "bg-primary-500/20 border-primary-500/50 text-primary-700 shadow-inner"
                  : "bg-white/50 border-white/50 text-slate-400 hover:bg-white/80 hover:text-slate-600"
              }`}
            >
              {day.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      {filteredSlots.length > 0 && (
        <div className="flex flex-wrap gap-3 animate-slide-up" style={{ animationDelay: '300ms' }}>
          {[...new Set(filteredSlots.map((s) => s.subject_code))].map((code) => (
            <div key={code} className="badge-blue shadow-sm border border-blue-500/20 px-3 py-1.5">{code}</div>
          ))}
        </div>
      )}

      <div className="card p-4 shadow-depth bg-white/40 animate-slide-up" style={{ animationDelay: '400ms' }}>
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-12 h-12 border-[5px] border-primary-500/30 border-t-primary-500 rounded-full animate-spin drop-shadow-md" />
          </div>
        ) : (
          <CalendarGrid slots={filteredSlots} masterTimeSlots={allTimeSlots} />
        )}
      </div>
    </div>
  );
}