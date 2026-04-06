import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Clock, X, CalendarCheck, Copy, Check } from "lucide-react";
import api from "../lib/api";
import toast from "react-hot-toast";

const EMPTY_FORM = { day_of_week: "Monday", start_time: "09:00", end_time: "10:00" };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function ManageTimeSlots() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [copyingFrom, setCopyingFrom] = useState(null);
  const [targetDays, setTargetDays] = useState([]);

  const load = () => {
    setLoading(true);
    api.get("/timeslots").then((r) => setSlots(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => {load();}, []);

  const openCreate = () => {setEditing(null);setForm(EMPTY_FORM);setModal(true);};
  const openEdit = (s) => {
    setEditing(s);
    setForm({ day_of_week: s.day_of_week, start_time: s.start_time.slice(0, 5), end_time: s.end_time.slice(0, 5) });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/timeslots/${editing.id}`, form);
        toast.success("Slot updated");
      } else {
        await api.post("/timeslots", form);
        toast.success("Slot created");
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
    if (!window.confirm("Delete this time slot?")) return;
    try {
      await api.delete(`/timeslots/${id}`);
      toast.success("Slot deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const startCopy = (day) => {
    setCopyingFrom(day);
    setTargetDays(DAYS.filter(d => d !== day));
  };

  const handleCopySubmit = async () => {
    if (targetDays.length === 0) return toast.error("Select at least one day");
    const sourceSlots = grouped[copyingFrom];
    if (sourceSlots.length === 0) return toast.error("No slots to copy");

    setSaving(true);
    try {
      const payload = [];
      targetDays.forEach(day => {
        sourceSlots.forEach(s => {
          payload.push({
            day_of_week: day,
            start_time: s.start_time.slice(0, 5),
            end_time: s.end_time.slice(0, 5)
          });
        });
      });

      await api.post("/timeslots/bulk", { slots: payload });
      toast.success(`Copied to ${targetDays.length} days`);
      setCopyingFrom(null);
      load();
    } catch (_err) {
      toast.error("Copy failed");
    } finally {
      setSaving(false);
    }
  };

  const toggleTargetDay = (day) => {
    setTargetDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };


  const grouped = DAYS.reduce((acc, day) => {
    acc[day] = slots.filter((s) => s.day_of_week === day).sort((a, b) => a.start_time.localeCompare(b.start_time));
    return acc;
  }, {});

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-slide-in">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-100 drop-shadow-sm tracking-tight">Time Slots</h2>
          <p className="text-slate-400 font-medium text-sm mt-1">{slots.length} available blocks for scheduling</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto shadow-depth">
          <Plus size={18} /> <span className="tracking-wide">Define Slot</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {DAYS.map((day, index) => (
          <div key={day} className="card p-0 flex flex-col group transition-all duration-300 shadow-depth animate-slide-up bg-white/40 hover:-translate-y-1 hover:border-white/80 border border-white/50" style={{ animationDelay: `${100 + index * 50}ms` }}>
            <div className="px-6 py-5 border-b border-black/5 flex items-center justify-between bg-white/20 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-100 text-lg drop-shadow-sm">{day}</span>
                {grouped[day].length > 0 && (
                  <button 
                    onClick={() => startCopy(day)}
                    title="Copy these slots to other days"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-white/50 transition-all"
                  >
                    <Copy size={14} />
                  </button>
                )}
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-primary-100/40 text-primary-700 font-bold tracking-wide uppercase shadow-sm border border-primary-500/10">
                {grouped[day].length} Blocks
              </span>
            </div>
            <div className="flex-1 p-4 space-y-3 min-h-[140px] bg-black/5">
              {grouped[day].map((s) => (
                <div key={s.id} className="group/item flex items-center justify-between p-4 rounded-2xl bg-white/50 border border-white/60 hover:border-primary-500/40 hover:bg-white/80 transition-all shadow-sm hover:shadow-depth">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary-500/10 text-primary-600">
                      <Clock size={16} strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-100 drop-shadow-sm tracking-wide">
                        {s.start_time.slice(0, 5)} — {s.end_time.slice(0, 5)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(s)} className="p-2 rounded-xl text-slate-400 bg-white/50 hover:bg-white border border-transparent hover:border-white/80 hover:text-primary-500 transition-all shadow-sm"><Pencil size={14} strokeWidth={2.5} /></button>
                    <button onClick={() => handleDelete(s.id)} className="p-2 rounded-xl text-slate-400 bg-white/50 hover:bg-rose-500 border border-transparent hover:border-rose-400 hover:text-white transition-all shadow-sm"><Trash2 size={14} strokeWidth={2.5} /></button>
                  </div>
                </div>
              ))}
              {!loading && grouped[day].length === 0 && (
                <div className="h-full flex flex-col items-center justify-center opacity-40 py-10">
                  <CalendarCheck size={32} className="mb-3 text-slate-600 drop-shadow-sm" strokeWidth={1.5} />
                  <p className="text-xs text-center px-4 uppercase tracking-widest text-slate-500 font-bold">No slots set</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/40 backdrop-blur-md animate-fade-in">
          <div className="card w-full max-w-sm p-0 overflow-hidden animate-slide-up shadow-2xl border-white/60">
            <div className="flex items-center justify-between px-8 py-6 border-b border-black/5 bg-white/20">
              <h3 className="text-xl font-extrabold text-slate-100 drop-shadow-sm">Configure Slot</h3>
              <button title="Close" onClick={() => setModal(false)} className="p-2 rounded-xl bg-white/30 hover:bg-white text-slate-500 hover:text-slate-700 transition-all"><X size={18} strokeWidth={2.5} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-white/10">
              <div>
                <label className="label">Day of Week</label>
                <select className="input shadow-none" value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}>
                  {DAYS.map((d) => <option key={d} value={d} className="border-none shadow-none">{d}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="label">Start Time</label>
                  <input type="time" className="input shadow-none" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
                </div>
                <div>
                  <label className="label">End Time</label>
                  <input type="time" className="input shadow-none" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost font-bold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary shadow-depth">
                  {saving ? "Saving…" : "Save Configuration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Copy Modal */}
      {copyingFrom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/40 backdrop-blur-md animate-fade-in">
          <div className="card w-full max-w-sm p-0 overflow-hidden animate-slide-up shadow-2xl border-white/60">
            <div className="flex items-center justify-between px-6 py-5 border-b border-black/5 bg-white/20">
              <div>
                <h3 className="text-lg font-extrabold text-slate-100 drop-shadow-sm">Copy Slots</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">From {copyingFrom}</p>
              </div>
              <button onClick={() => setCopyingFrom(null)} className="p-2 rounded-xl bg-white/30 hover:bg-white text-slate-500 hover:text-slate-700 transition-all">
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>
            
            <div className="p-6 space-y-4 bg-white/10 max-h-[400px] overflow-y-auto">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select target days:</p>
              <div className="space-y-2">
                {DAYS.map(day => day !== copyingFrom && (
                  <div 
                    key={day} 
                    onClick={() => toggleTargetDay(day)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      targetDays.includes(day) 
                        ? "bg-primary-500/10 border-primary-500/40 shadow-sm" 
                        : "bg-white/30 border-white/40 hover:bg-white/50"
                    }`}
                  >
                    <span className={`text-sm font-bold ${targetDays.includes(day) ? "text-primary-600" : "text-slate-200"}`}>{day}</span>
                    {targetDays.includes(day) && <Check size={16} className="text-primary-600" />}
                  </div>
                ))}
              </div>
              
              <button 
                onClick={() => setTargetDays(DAYS.filter(d => d !== copyingFrom))}
                className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-primary-500 hover:text-primary-600 pt-2"
              >
                Select All Days
              </button>
            </div>

            <div className="p-6 bg-black/5 border-t border-black/5 flex justify-end gap-3">
              <button onClick={() => setCopyingFrom(null)} className="btn-ghost text-xs px-4">Cancel</button>
              <button onClick={handleCopySubmit} disabled={saving || targetDays.length === 0} className="btn-primary text-xs px-6 shadow-depth">
                {saving ? "Copying..." : `Copy to ${targetDays.length} Days`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

}