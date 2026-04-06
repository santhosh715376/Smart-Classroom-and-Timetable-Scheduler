const router = require("express").Router();
const ctrl = require("../controllers/analytics.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/room-utilization", verifyToken, authorizeRoles("admin"), ctrl.getRoomUtilization);
router.get("/teacher-workload", verifyToken, authorizeRoles("admin"), ctrl.getTeacherWorkload);
router.get("/free-slots", verifyToken, authorizeRoles("admin"), ctrl.getFreeSlotAnalysis);

module.exports = router;