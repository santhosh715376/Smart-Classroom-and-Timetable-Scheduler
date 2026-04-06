import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Search, X, DoorOpen } from "lucide-react";
import api from "../lib/api";
import toast from "react-hot-toast";

const EMPTY_FORM = { room_number: "", capacity: 30, type: "lecture" };

export default function ManageClassrooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState("All");
  const [filterCapacity, setFilterCapacity] = useState("All");

  const ROOM_TYPES = ["lecture", "lab", "seminar", "theory cum lab"];
  const typeBadge = { 
    lecture: "badge-blue", 
    lab: "badge-amber", 
    seminar: "badge-purple", 
    "theory cum lab": "badge-green" 
  };

  const load = () => {
    setLoading(true);
    api.get("/classrooms").then((r) => setRooms(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {load();}, []);

  const openCreate = () => {setEditing(null);setForm(EMPTY_FORM);setModal(true);};
  const openEdit = (r) => {
    setEditing(r);
    setForm({ room_number: r.room_number, capacity: r.capacity, type: r.type });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/classrooms/${editing.id}`, form);
        toast.success("Room updated");
      } else {
        await api.post("/classrooms", form);
        toast.success("Room created");
      }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this classroom?")) return;
    try {
      await api.delete(`/classrooms/${id}`);
      toast.success("Room deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const filtered = rooms.filter((r) => {
    const matchesSearch = `${r.room_number} ${r.type}`.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "All" || r.type === filterType;
    let matchesCapacity = true;
    if (filterCapacity === "Small") matchesCapacity = r.capacity < 30;
    else if (filterCapacity === "Medium") matchesCapacity = r.capacity >= 30 && r.capacity <= 60;
    else if (filterCapacity === "Large") matchesCapacity = r.capacity > 60;
    
    return matchesSearch && matchesType && matchesCapacity;
  });

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-slide-in">
        <div>
          <h2 className="text-3xl font-bold text-slate-100 drop-shadow-sm tracking-tight">Classrooms</h2>
          <p className="text-slate-400 font-medium text-sm mt-1">{rooms.length} physical locations available</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto shadow-depth">
          <Plus size={18} /> <span className="tracking-wide">Add Room</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-11 h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70" placeholder="Search rooms..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <select
          className="input h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70 w-full sm:w-48 appearance-none cursor-pointer capitalize"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="All">All Types</option>
          {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <select
          className="input h-12 text-sm shadow-inner-depth bg-white/50 focus:bg-white/70 w-full sm:w-48 appearance-none cursor-pointer"
          value={filterCapacity}
          onChange={(e) => setFilterCapacity(e.target.value)}
        >
          <option value="All">Any Capacity</option>
          <option value="Small">Small (&lt;30)</option>
          <option value="Medium">Medium (30-60)</option>
          <option value="Large">Large (&gt;60)</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden shadow-depth animate-slide-up bg-white/40" style={{ animationDelay: '200ms' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/5 backdrop-blur-md">
              <tr>
                {["Room Info", "Capacity", "Type", "Status", "Actions"].map((h) => (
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
                filtered.map((r, index) => (
                  <tr key={r.id} className="tbl-row group hover:bg-white/50 transition-colors animate-slide-up" style={{ animationDelay: `${250 + index * 50}ms` }}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400/20 to-primary-600/20 flex items-center justify-center text-primary-600 shadow-inner border border-primary-500/20">
                          <DoorOpen size={20} />
                        </div>
                        <span className="font-bold text-slate-100 drop-shadow-sm text-base">{r.room_number}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-300">{r.capacity} Seats</td>
                    <td className="px-6 py-4">
                      <span className={`${typeBadge[r.type]} capitalize shadow-sm`}>{r.type}</span>
                    </td>
                    <td className="px-6 py-4">
                      {r.is_occupied ? (
                        <div className="flex items-center gap-2 font-semibold text-xs text-rose-500 tracking-wide uppercase px-3 py-1 bg-rose-500/10 w-fit rounded-lg border border-rose-500/20">
                          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-glow" />
                          Occupied
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 font-semibold text-xs text-emerald-500 tracking-wide uppercase px-3 py-1 bg-emerald-500/10 w-fit rounded-lg border border-emerald-500/20">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow" />
                          Available
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(r)} className="p-2 rounded-xl text-slate-400 bg-white/30 hover:bg-white hover:text-primary-500 border border-transparent hover:border-white/80 transition-all shadow-sm"><Pencil size={16} strokeWidth={2.5} /></button>
                        <button onClick={() => handleDelete(r.id)} className="p-2 rounded-xl text-slate-400 bg-white/30 hover:bg-rose-500 hover:text-white border border-transparent hover:border-rose-400 transition-all shadow-sm"><Trash2 size={16} strokeWidth={2.5} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && filtered.length === 0 && <p className="text-center text-slate-500 font-semibold py-10 text-sm tracking-wide">No classrooms found matching your search.</p>}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/40 backdrop-blur-md animate-fade-in">
          <div className="card w-full max-w-sm p-0 overflow-hidden animate-slide-up shadow-2xl border-white/60">
            <div className="flex items-center justify-between px-8 py-6 border-b border-black/5 bg-white/20">
              <h3 className="text-xl font-bold text-slate-100 drop-shadow-sm">{editing ? "Edit Room" : "Add New Room"}</h3>
              <button title="Close" onClick={() => setModal(false)} className="p-2 rounded-xl bg-white/30 hover:bg-white text-slate-500 hover:text-slate-700 transition-all"><X size={18} strokeWidth={2.5} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5 bg-white/10">
              <div>
                <label className="label">Room Number / Name</label>
                <input className="input shadow-none" required placeholder="e.g. L-104 or Lab-01" value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} />
              </div>
              <div>
                <label className="label">Maximum Capacity</label>
                <input type="number" className="input shadow-none" required min={5} value={form. capacity} onChange={(e) => setForm({ ...form, capacity: +e.target.value })} />
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-1.5 ml-1">Used by AI to prevent student group overflow.</p>
              </div>
              <div>
                <label className="label">Room Type</label>
                <select className="input shadow-none" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {ROOM_TYPES.map(t => <option key={t} value={t} className="capitalize border-none shadow-none">{t}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary shadow-depth">
                  {saving ? "Saving…" : editing ? "Update Room" : "Save Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

}