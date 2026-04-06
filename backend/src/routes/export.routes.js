const router = require("express").Router();
const ctrl = require("../controllers/export.controller");
const { verifyToken, authorizeRoles } = require("../middlewares/auth.middleware");

router.get("/excel", verifyToken, ctrl.exportExcel);
router.get("/pdf", verifyToken, ctrl.exportPDF);

module.exports = router;