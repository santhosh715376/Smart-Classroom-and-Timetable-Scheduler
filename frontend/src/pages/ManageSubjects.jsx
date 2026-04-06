import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";
import api from "../lib/api";
import toast from "react-hot-toast";

const EMPTY = { code: "", name: "", type: "lecture", credits: 3 };
const TYPES = ["lecture", "lab", "seminar", "theory cum lab"];
const typeBadge = { lecture: "badge-blue", lab: "badge-green", seminar: "badge-purple", "theory cum lab": "badge-amber" };

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState("All");
  const [filterCredits, setFilterCredits] = useState("All");

  const load = () => {
    setLoading(true);
    api.get("/subjects").then((r) => setSubjects(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {load();}, []);

  const openCreate = () => {setEditing(null);setForm(EMPTY);setModal(true);};
  const openEdit = (s) => {setEditing(s);setForm({ code: s.code, name: s.name, type: s.type, credits: s.credits });setModal(true);};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      editing ?
      await api.put(`/subjects/${editing.id}`, form) :
      await api.post("/subjects", form);
      toast.success(editing ? "Subject updated" : "Subject created");
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    } finally {setSaving(false);}
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this subject?")) return;
    try {await api.delete(`/subjects/${id}`);toast.success("Deleted");load();}
    catch {toast.error("Delete failed");}
  };

  const availableCredits = [...new Set(subjects.map((s) => s.credits))].sort((a,b) => a-b);

  const filtered = subjects.filter((s) => {
    const matchesSearch = `${s.code} ${s.name}`.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "All" || s.type === filterType;
    const matchesCredits = filterCredits === "All" || s.credits === parseInt(filterCredits);
    return matchesSearch && matchesType && matchesCredits;
  });

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-slide-in">
        <div>
          <h2 className="text-3xl font-bold text-slate-100 drop-shadow-sm tracking-tight">Subjects</h2>
          <p className="text-slate-400 font-medium text-sm mt-1">{subjects.length} subjects in the catalog</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto shadow-depth">
          <Plus size={18} /> <span className="tracking-wide">Add Subject</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-11 h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70" placeholder="Search subjects…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        
        <select
          className="input h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70 w-full sm:w-48 appearance-none cursor-pointer capitalize"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="All">All Types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          className="input h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70 w-full sm:w-32 appearance-none cursor-pointer"
          value={filterCredits}
          onChange={(e) => setFilterCredits(e.target.value)}
        >
          <option value="All">All Credits</option>
          {availableCredits.map((c) => (
            <option key={c} value={c}>{c} Credits</option>
          ))}
        </select>
      </div>

      <div className="card p-0 overflow-hidden shadow-depth animate-slide-up bg-white/40" style={{ animationDelay: '200ms' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/5 backdrop-blur-md">
              <tr>
                {["Code", "Name", "Type", "Credits", "Actions"].map((h) => (
                  <th key={h} className="tbl-head px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-t border-black/5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-5 bg-black/5 rounded-md animate-pulse-soft w-3/4" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                filtered.map((s, index) => (
                  <tr key={s.id} className="tbl-row group hover:bg-white/50 transition-colors animate-slide-up" style={{ animationDelay: `${250 + index * 50}ms` }}>
                    <td className="px-6 py-4 font-mono font-bold text-primary-600 tracking-wide drop-shadow-sm">{s.code}</td>
                    <td className="px-6 py-4 font-bold text-slate-100 drop-shadow-sm text-base">{s.name}</td>
                    <td className="px-6 py-4"><span className={`${typeBadge[s.type]} shadow-sm capitalize`}>{s.type}</span></td>
                    <td className="px-6 py-4 font-semibold text-slate-300">{s.credits} cr</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(s)} className="p-2 rounded-xl text-slate-400 bg-white/30 hover:bg-white hover:text-primary-500 border border-transparent hover:border-white/80 transition-all shadow-sm"><Pencil size={16} strokeWidth={2.5} /></button>
                        <button onClick={() => handleDelete(s.id)} className="p-2 rounded-xl text-slate-400 bg-white/30 hover:bg-rose-500 hover:text-white border border-transparent hover:border-rose-400 transition-all shadow-sm"><Trash2 size={16} strokeWidth={2.5} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && <p className="text-center text-slate-500 font-semibold py-10 text-sm tracking-wide">No subjects found.</p>}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/40 backdrop-blur-md animate-fade-in">
          <div className="card w-full max-w-sm p-0 overflow-hidden animate-slide-up shadow-2xl border-white/60">
            <div className="flex items-center justify-between px-8 py-6 border-b border-black/5 bg-white/20">
              <h3 className="text-xl font-bold text-slate-100 drop-shadow-sm">{editing ? "Edit Subject" : "Add Subject"}</h3>
              <button title="Close" onClick={() => setModal(false)} className="p-2 rounded-xl bg-white/30 hover:bg-white text-slate-500 hover:text-slate-700 transition-all"><X size={18} strokeWidth={2.5} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5 bg-white/10">
              <div>
                <label className="label">Code</label>
                <input className="input shadow-none" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              </div>
              <div>
                <label className="label">Subject Name</label>
                <input className="input shadow-none" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input shadow-none" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {TYPES.map((t) => <option key={t} value={t} className="capitalize border-none shadow-none">{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Credits</label>
                <input type="number" className="input shadow-none" min={1} max={10} value={form.credits} onChange={(e) => setForm({ ...form, credits: +e.target.value })} />
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary shadow-depth">{saving ? "Saving…" : editing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

}