const router = require("express").Router();
const ctrl = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth.middleware");


router.post("/register", ctrl.register);
router.post("/login", ctrl.login);
router.get("/profile", verifyToken, ctrl.getProfile);

module.exports = router;