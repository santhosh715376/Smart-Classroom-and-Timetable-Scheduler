const router = require("express").Router();
const ctrl = require("../controllers/subject.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/", verifyToken, authorizeRoles("admin", "teacher"), ctrl.getAllSubjects);
router.get("/:id", verifyToken, authorizeRoles("admin", "teacher"), ctrl.getSubjectById);
router.post("/", verifyToken, authorizeRoles("admin"), ctrl.createSubject);
router.put("/:id", verifyToken, authorizeRoles("admin"), ctrl.updateSubject);
router.delete("/:id", verifyToken, authorizeRoles("admin"), ctrl.deleteSubject);

module.exports = router;