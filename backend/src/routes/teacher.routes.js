const router = require("express").Router();
const ctrl = require("../controllers/teacher.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

// Admins can manage teachers
router.get("/", verifyToken, authorizeRoles("admin"), ctrl.getAllTeachers);
router.get("/:id", verifyToken, authorizeRoles("admin"), ctrl.getTeacherById);
router.post("/", verifyToken, authorizeRoles("admin"), ctrl.createTeacher);
router.put("/:id", verifyToken, authorizeRoles("admin"), ctrl.updateTeacher);
router.put("/:id/subjects", verifyToken, authorizeRoles("admin"), ctrl.assignSubjects);
router.delete("/:id", verifyToken, authorizeRoles("admin"), ctrl.deleteTeacher);

module.exports = router;