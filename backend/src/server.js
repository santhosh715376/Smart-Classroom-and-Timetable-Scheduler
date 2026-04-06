require("dotenv").config();
const express = require("express");
const cors = require("cors");

const teacherRoutes = require("./routes/teacher.routes");
const subjectRoutes = require("./routes/subject.routes");
const classroomRoutes = require("./routes/classroom.routes");
const timeslotRoutes = require("./routes/timeslot.routes");
const timetableRoutes = require("./routes/timetable.routes");
const authRoutes = require("./routes/auth.routes");
const analyticsRoutes = require("./routes/analytics.routes");
const exportRoutes = require("./routes/export.routes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();




app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.get("/", (req, res) => {
  res.json({ message: "Santhosh's Smart Timetable API is running", version: "1.0.0" });
});


app.use("/api/auth", authRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/classrooms", classroomRoutes);
app.use("/api/timeslots", timeslotRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/export", exportRoutes);


app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});




app.use(errorHandler);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅  Server running on http://localhost:${PORT}`);
  console.log(`📡  Environment: ${process.env.NODE_ENV || "Santhosh's Development"}`);
});