import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, LogOut, User } from "lucide-react";
import useAuthStore from "../store/useAuthStore";

const titles = {
  "/":           "Dashboard",
  "/teachers":   "Manage Teachers",
  "/subjects":   "Manage Subjects",
  "/classrooms": "Manage Classrooms",
  "/timeslots":  "Time Slots",
  "/timetable":  "Timetable View",
};

/** Dropdown rendered via portal so it escapes all stacking contexts */
function Dropdown({ anchorRef, show, children }) {
  const [pos, setPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (show && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [show, anchorRef]);

  if (!show) return null;

  return createPortal(
    <div
      style={{ position: "fixed", top: pos.top, right: pos.right, zIndex: 9999 }}
      className="animate-scale-in"
    >
      {children}
    </div>,
    document.body
  );
}

export default function Navbar() {
  const navigate    = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuthStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu,   setShowProfileMenu]   = useState(false);
  const [hasUnread, setHasUnread] = useState(true);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const notificationRef = useRef(null);
  const profileRef      = useRef(null);
  const bellBtnRef      = useRef(null);
  const profileBtnRef   = useRef(null);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setShowNotifications(false);
    setShowProfileMenu(false);
  }

  const title    = titles[pathname] || "Smart Scheduler";
  const displayName = user?.username || user?.name || user?.email?.split("@")[0] || "User";
  const initials = displayName !== "User" ? displayName.slice(0, 2).toUpperCase() : "??";

  const notifications = useMemo(
    () => [
      { id: "welcome",       title: `Signed in as ${user?.username || "user"}`, detail: "Your session is active.", when: "Now" },
      { id: "tip-customize", title: "Timetable customization is available",     detail: "Use the Customize button in Timetable View to tune generation.", when: "Tip" },
    ],
    [user?.username]
  );

  useEffect(() => {
    const onPointerDown = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) setShowNotifications(false);
      if (profileRef.current       && !profileRef.current.contains(e.target))       setShowProfileMenu(false);
    };
    const onEscape = (e) => { if (e.key === "Escape") { setShowNotifications(false); setShowProfileMenu(false); } };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown",   onEscape);
    return () => { document.removeEventListener("mousedown", onPointerDown); document.removeEventListener("keydown", onEscape); };
  }, []);

  const toggleNotifications = () => {
    setShowProfileMenu(false);
    setShowNotifications((open) => { const next = !open; if (next) setHasUnread(false); return next; });
  };
  const toggleProfileMenu = () => { setShowNotifications(false); setShowProfileMenu((o) => !o); };
  const handleLogout = () => { logout(); navigate("/login", { replace: true }); };

  return (
    <>
      <header
        className="sticky top-0 z-[100] flex items-center justify-between h-20 px-8 backdrop-blur-[40px] border-b border-white/50 shadow-sm animate-slide-down"
        style={{ background: "rgba(255,255,255,0.45)" }}
      >
        {/* Contained inner glow artwork */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-8 left-1/3 w-48 h-24 bg-primary-400/10 rounded-full blur-3xl animate-pulse-soft" />
          <div className="absolute -top-4 right-1/4 w-32 h-16 bg-blue-400/8 rounded-full blur-2xl" />
        </div>

        {/* Title */}
        <div className="relative z-10 animate-slide-in">
          <h1 className="text-xl font-black tracking-tight drop-shadow-sm">
            <span className="text-gradient">{title}</span>
          </h1>
          <p className="text-[11px] font-bold text-primary-600 uppercase tracking-widest mt-0.5">
            {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>

        {/* Actions */}
        <div className="relative z-10 flex items-center gap-3">

          {/* Bell button */}
          <div ref={notificationRef}>
            <button
              ref={bellBtnRef}
              type="button"
              onClick={toggleNotifications}
              aria-expanded={showNotifications}
              aria-label="Open notifications"
              className="relative p-2.5 rounded-xl text-slate-400 hover:text-primary-600 bg-white/40 hover:bg-white/70 border border-white/50 hover:border-white/80 backdrop-blur-md transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 hover:scale-105"
            >
              <Bell size={18} />
              {hasUnread && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary-500">
                  <span className="absolute inset-0 rounded-full bg-primary-400 animate-ping-soft" />
                </span>
              )}
            </button>
          </div>

          {/* Profile button */}
          <div ref={profileRef} className="pl-3 border-l border-white/40">
            <button
              ref={profileBtnRef}
              type="button"
              onClick={toggleProfileMenu}
              aria-expanded={showProfileMenu}
              aria-label="Open profile menu"
              className="flex items-center gap-2.5 rounded-xl pr-2 pl-1 py-1 bg-white/40 hover:bg-white/65 border border-white/50 hover:border-white/80 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-xs font-black text-white shadow-glow-sm border-2 border-white/60">
                {initials}
                <span className="absolute inset-0 rounded-full border border-primary-400/30 animate-ping-soft pointer-events-none" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-slate-100">{displayName}</p>
                <p className="text-[10px] text-primary-600 capitalize font-bold uppercase tracking-wide">{user?.role}</p>
              </div>
              <ChevronDown size={14} className={`text-slate-400 hidden sm:block transition-transform duration-300 ${showProfileMenu ? "rotate-180" : ""}`} />
            </button>
          </div>

        </div>
      </header>

      {/* ── Portalled Dropdowns (escape all stacking contexts) ── */}
      <Dropdown anchorRef={bellBtnRef} show={showNotifications}>
        <div className="w-80 rounded-2xl frosted p-3 shadow-2xl" ref={notificationRef}>
          <div className="flex items-center justify-between px-1 pb-2 border-b border-white/30">
            <p className="text-sm font-bold text-slate-100">Notifications</p>
            <button type="button" onClick={() => setHasUnread(false)} className="text-xs text-primary-500 hover:text-primary-600 font-semibold transition-colors">Mark all read</button>
          </div>
          <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
            {notifications.map((item) => (
              <div key={item.id} className="rounded-xl px-2.5 py-2.5 hover:bg-white/50 border border-transparent hover:border-white/60 transition-all duration-200 group">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-100 group-hover:text-primary-700 transition-colors">{item.title}</p>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{item.when}</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </Dropdown>

      <Dropdown anchorRef={profileBtnRef} show={showProfileMenu}>
        <div className="w-56 rounded-2xl frosted p-2 shadow-2xl" ref={profileRef}>
          <div className="px-2.5 py-2 border-b border-white/30">
            <p className="text-sm font-bold text-slate-100">{displayName}</p>
            <p className="text-[10px] text-primary-600 capitalize font-bold uppercase tracking-wide">{user?.role || "member"}</p>
          </div>
          <div className="py-1 space-y-0.5">
            <button type="button" onClick={() => { navigate("/"); setShowProfileMenu(false); }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-sm text-slate-200 hover:bg-white/60 hover:text-primary-700 transition-all duration-200 font-medium">
              <User size={14} /> Dashboard
            </button>
            <button type="button" onClick={handleLogout}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-sm text-rose-400 hover:bg-rose-500/15 hover:text-rose-500 transition-all duration-200 font-medium">
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </Dropdown>
    </>
  );
}