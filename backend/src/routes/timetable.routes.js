const router = require("express").Router();
const ctrl = require("../controllers/timetable.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

// Any logged-in user can view the timetable
router.get("/", verifyToken, ctrl.getTimetable);
router.get("/teacher/:teacherId", verifyToken, ctrl.getTeacherTimetable);
router.get("/group/:group", verifyToken, ctrl.getGroupTimetable);

// Only admins can generate and clear the timetable
router.post("/generate", verifyToken, authorizeRoles("admin"), ctrl.generateTimetable);

router.delete("/:semester", verifyToken, authorizeRoles("admin"), ctrl.clearTimetable);

module.exports = router;