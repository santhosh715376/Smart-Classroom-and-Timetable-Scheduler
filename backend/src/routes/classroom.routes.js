const router = require("express").Router();
const ctrl = require("../controllers/classroom.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/", verifyToken, authorizeRoles("admin", "teacher"), ctrl.getAllClassrooms);
router.get("/:id", verifyToken, authorizeRoles("admin", "teacher"), ctrl.getClassroomById);
router.post("/", verifyToken, authorizeRoles("admin"), ctrl.createClassroom);
router.put("/:id", verifyToken, authorizeRoles("admin"), ctrl.updateClassroom);
router.delete("/:id", verifyToken, authorizeRoles("admin"), ctrl.deleteClassroom);

module.exports = router;