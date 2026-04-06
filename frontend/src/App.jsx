import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import ManageTeachers from "./pages/ManageTeachers";
import ManageSubjects from "./pages/ManageSubjects";
import ManageClassrooms from "./pages/ManageClassrooms";
import ManageTimeSlots from "./pages/ManageTimeSlots";
import TimetableView from "./pages/TimetableView";
import Login from "./pages/Login";
import Unauthorized from "./pages/Unauthorized";

export default function App() {
  return (
    <div className="min-h-screen relative bg-surface/50 text-slate-100">
      {/* ── Pro-level background artwork ── */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Primary warm glow — top-right hero orb */}
        <div className="absolute -top-20 -right-32 w-[520px] h-[520px] bg-primary-400/25 rounded-full blur-[110px] animate-float" />
        {/* Secondary cool glow — bottom-left */}
        <div className="absolute -bottom-48 -left-20 w-[600px] h-[600px] bg-primary-600/12 rounded-full blur-[130px] animate-float-slow" />
        {/* Blue accent — center-left */}
        <div className="absolute top-1/3 -left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-[80px] animate-sway" />
        {/* Purple mood — center-right */}
        <div className="absolute top-2/3 right-1/4 w-64 h-64 bg-purple-400/8 rounded-full blur-[90px] animate-float-fast" />
        {/* Amber warmth — top-center  */}
        <div className="absolute top-10 left-1/3 w-48 h-48 bg-amber-400/8 rounded-full blur-[70px] animate-pulse-soft" />

        {/* Decorative spinning ring — top-right corner */}
        <div className="absolute top-12 right-12 w-56 h-56 opacity-[0.06]">
          <div className="w-full h-full rounded-full border-[3px] border-dashed border-primary-500 animate-spin-slow" />
        </div>
        {/* Smaller counter-spin ring */}
        <div className="absolute top-20 right-20 w-36 h-36 opacity-[0.04]">
          <div className="w-full h-full rounded-full border-2 border-primary-400 animate-spin-slow" style={{ animationDirection: "reverse", animationDuration: "8s" }} />
        </div>

        {/* Morphing blob artwork — bottom-left */}
        <div className="absolute -bottom-10 left-72 w-52 h-52 bg-primary-300/8 blur-[60px] animate-morph" />

        {/* Frosted full-screen veil */}
        <div className="absolute inset-0 bg-white/8 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1e293b",
                color: "#f1f5f9",
                border: "1px solid #334155",
                borderRadius: "12px",
                fontSize: "14px"
              }
            }} />
          
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* ── All routes require authentication ── */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              {/* Everyone: Dashboard */}
              <Route index element={<Dashboard />} />

              {/* Everyone: Timetable (read-only for teacher/student) */}
              <Route
                path="timetable"
                element={
                  <ProtectedRoute roles={["admin", "teacher", "student"]}>
                    <TimetableView />
                  </ProtectedRoute>
                }
              />

              {/* Admin + Teacher: Classrooms and Subjects (read) */}
              <Route
                path="classrooms"
                element={
                  <ProtectedRoute roles={["admin", "teacher"]}>
                    <ManageClassrooms />
                  </ProtectedRoute>
                }
              />
              <Route
                path="subjects"
                element={
                  <ProtectedRoute roles={["admin", "teacher"]}>
                    <ManageSubjects />
                  </ProtectedRoute>
                }
              />

              {/* Admin only */}
              <Route
                path="teachers"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <ManageTeachers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="timeslots"
                element={
                  <ProtectedRoute roles={["admin"]}>
                    <ManageTimeSlots />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </div>
    </div>
  );
}