import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, X, BookOpen, Link } from "lucide-react";
import api from "../lib/api";
import toast from "react-hot-toast";

const EMPTY_FORM = { username: "", password_hash: "", first_name: "", last_name: "", department: "", max_hours_per_week: 40 };

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [saving, setSaving] = useState(false);
  const [filterDept, setFilterDept] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const load = async () => {
    setLoading(true);
    try {
      const [tRes, sRes] = await Promise.all([api.get("/teachers"), api.get("/subjects")]);
      setTeachers(tRes.data.data);
      setAllSubjects(sRes.data.data);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {load();}, []);

  const openCreate = () => {setEditing(null);setForm(EMPTY_FORM);setModal(true);};
  const openEdit = (t) => {
    setEditing(t);
    setForm({ first_name: t.first_name, last_name: t.last_name, department: t.department, max_hours_per_week: t.max_hours_per_week, username: t.username, password_hash: "" });
    setModal(true);
  };

  const openAssign = (t) => {
    setEditing(t);
    setSelectedSubjects(t.subjects.map((s) => s.id));
    setAssignModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/teachers/${editing.id}`, form);
        toast.success("Teacher updated");
      } else {
        await api.post("/teachers", form);
        toast.success("Teacher created");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleAssignSubmit = async () => {
    setSaving(true);
    try {
      await api.put(`/teachers/${editing.id}/subjects`, { subjectIds: selectedSubjects });
      toast.success("Assignments updated");
      setAssignModal(false);
      load();
    } catch {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this teacher?")) return;
    try {
      await api.delete(`/teachers/${id}`);
      toast.success("Teacher deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const departments = [...new Set(teachers.map((t) => t.department))].filter(Boolean);

  const filtered = teachers.filter((t) => {
    const matchesSearch = `${t.first_name} ${t.last_name} ${t.department}`.toLowerCase().includes(search.toLowerCase());
    const matchesDept = filterDept === "All" || t.department === filterDept;
    const isAssigned = t.subjects && t.subjects.length > 0;
    const matchesStatus = filterStatus === "All" || (filterStatus === "Assigned" && isAssigned) || (filterStatus === "Unassigned" && !isAssigned);
    
    return matchesSearch && matchesDept && matchesStatus;
  });

  const toggleSubject = (id) => {
    setSelectedSubjects((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-slide-in">
        <div>
          <h2 className="text-3xl font-bold text-slate-100 drop-shadow-sm tracking-tight">Teachers</h2>
          <p className="text-slate-400 font-medium text-sm mt-1">{teachers.length} registered instructors in the system</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto shadow-depth">
          <Plus size={18} /> <span className="tracking-wide">Add Teacher</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-11 h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70" placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        
        <select
          className="input h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70 w-full md:w-48 appearance-none cursor-pointer"
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          className="input h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70 w-full md:w-48 appearance-none cursor-pointer"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Assignments</option>
          <option value="Assigned">Assigned Only</option>
          <option value="Unassigned">Unassigned Only</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden shadow-depth animate-slide-up bg-white/40" style={{ animationDelay: '200ms' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/5 backdrop-blur-md">
              <tr>
                {["Instructor Profile", "Department", "Subjects Taught", "Actions"].map((h) => (
                  <th key={h} className="tbl-head px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-t border-black/5">
                    {Array.from({ length: 4 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-5 bg-black/5 rounded-md animate-pulse-soft w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                filtered.map((t, index) => (
                  <tr key={t.id} className="tbl-row group hover:bg-white/50 transition-colors animate-slide-up" style={{ animationDelay: `${250 + index * 50}ms` }}>
                    <td className="px-6 py-4">
                      <div className="text-slate-100 font-bold text-base drop-shadow-sm">{t.first_name} {t.last_name}</div>
                      <div className="text-xs text-slate-400 font-medium tracking-wide mt-0.5">{t.username}</div>
                    </td>
                    <td className="px-6 py-4"><span className="badge-purple shadow-sm">{t.department || "General"}</span></td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2 max-w-[350px]">
                        {t.subjects?.length > 0 ? (
                          t.subjects.map((s) => (
                            <span key={s.id} className="px-2.5 py-1 rounded-lg bg-white/60 text-primary-700 text-xs font-semibold border border-white/80 shadow-sm">
                              {s.code}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 italic text-xs font-medium">No subjects assigned</span>
                        )}
                        <button onClick={() => openAssign(t)} className="p-1.5 rounded-lg bg-white/40 hover:bg-white border border-white/50 text-slate-400 hover:text-primary-600 transition-all shadow-sm hover:shadow-depth">
                          <Link size={12} />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(t)} className="p-2 rounded-xl text-slate-400 bg-white/30 hover:bg-white hover:text-primary-500 border border-transparent hover:border-white/80 transition-all shadow-sm"><Pencil size={16} strokeWidth={2.5} /></button>
                        <button onClick={() => handleDelete(t.id)} className="p-2 rounded-xl text-slate-400 bg-white/30 hover:bg-rose-500 hover:text-white border border-transparent hover:border-rose-400 transition-all shadow-sm"><Trash2 size={16} strokeWidth={2.5} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/40 backdrop-blur-md animate-fade-in">
          <div className="card w-full max-w-lg p-0 overflow-hidden animate-slide-up shadow-2xl border-white/60">
            <div className="px-8 py-6 border-b border-black/5 flex justify-between items-center bg-white/20">
              <h3 className="text-xl font-bold text-slate-100 drop-shadow-sm">{editing ? "Edit Profile" : "Create Teacher Account"}</h3>
              <button title="Close" onClick={() => setModal(false)} className="p-2 rounded-xl bg-white/30 hover:bg-white text-slate-500 hover:text-slate-700 transition-all"><X size={18} strokeWidth={2.5} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5 bg-white/10">
              <div className="grid grid-cols-2 gap-5">
                <div><label className="label">First Name</label><input className="input shadow-none" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} /></div>
                <div><label className="label">Last Name</label><input className="input shadow-none" required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} /></div>
              </div>
              {!editing && (
                <div className="grid grid-cols-2 gap-5">
                  <div><label className="label">Email Address</label><input className="input shadow-none text-sm" type="email" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
                  <div><label className="label">Password</label><input type="password" className="input shadow-none" required value={form.password_hash} onChange={(e) => setForm({ ...form, password_hash: e.target.value })} /></div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-5">
                <div><label className="label">Department</label><input className="input shadow-none" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
                <div><label className="label">Max Hrs/Wk</label><input type="number" className="input shadow-none" value={form.max_hours_per_week} onChange={(e) => setForm({ ...form, max_hours_per_week: +e.target.value })} /></div>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary shadow-depth">{saving ? "Saving…" : "Save Account"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/40 backdrop-blur-md animate-fade-in">
          <div className="card w-full max-w-sm p-0 overflow-hidden animate-slide-up shadow-2xl border-white/60">
            <div className="px-6 py-5 border-b border-black/5 flex justify-between items-center bg-white/20">
              <div>
                <h3 className="text-lg font-bold text-slate-100 drop-shadow-sm">Assign Subjects</h3>
                <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-widest mt-1">{editing?.first_name} {editing?.last_name}</p>
              </div>
              <button title="Close" onClick={() => setAssignModal(false)} className="p-2 rounded-xl bg-white/30 hover:bg-white text-slate-500 hover:text-slate-700 transition-all"><X size={18} strokeWidth={2.5} /></button>
            </div>
            <div className="p-5 max-h-[350px] overflow-y-auto space-y-3 bg-white/10">
              {allSubjects.map((s) => (
                <div
                  key={s.id}
                  onClick={() => toggleSubject(s.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between shadow-sm ${
                    selectedSubjects.includes(s.id)
                      ? "bg-white/80 border-primary-500/60 shadow-depth scale-100"
                      : "bg-white/30 border-white/50 grayscale hover:grayscale-0 hover:bg-white/50 hover:scale-[1.02] scale-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${selectedSubjects.includes(s.id) ? 'bg-primary-500/10 text-primary-600' : 'bg-black/5 text-slate-400'}`}>
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${selectedSubjects.includes(s.id) ? 'text-slate-100' : 'text-slate-400'}`}>{s.name}</p>
                      <p className="text-[10px] font-semibold tracking-widest uppercase mt-0.5 text-slate-400">{s.code}</p>
                    </div>
                  </div>
                  {selectedSubjects.includes(s.id) && <div className="w-3 h-3 rounded-full bg-primary-500 shadow-md border border-white/80" />}
                </div>
              ))}
            </div>
            <div className="p-5 bg-black/5 border-t border-black/5 flex justify-between items-center gap-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{selectedSubjects.length} Selected</span>
              <button onClick={handleAssignSubmit} disabled={saving} className="btn-primary text-sm px-6 shadow-depth">
                {saving ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>);

}