const router = require("express").Router();
const ctrl = require("../controllers/timeslot.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/", verifyToken, authorizeRoles("admin", "teacher"), ctrl.getAllTimeSlots);
router.get("/:id", verifyToken, authorizeRoles("admin", "teacher"), ctrl.getTimeSlotById);
router.post("/bulk", verifyToken, authorizeRoles("admin"), ctrl.bulkCreateTimeSlots);
router.post("/", verifyToken, authorizeRoles("admin"), ctrl.createTimeSlot);
router.put("/:id", verifyToken, authorizeRoles("admin"), ctrl.updateTimeSlot);
router.delete("/:id", verifyToken, authorizeRoles("admin"), ctrl.deleteTimeSlot);

module.exports = router;