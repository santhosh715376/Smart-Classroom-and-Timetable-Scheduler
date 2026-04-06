const jwt = require("jsonwebtoken");

const authMiddleware = {


  verifyToken: (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // Support both old tokens (with 'email') and new tokens (with 'username')
      req.user = {
        ...decoded,
        username: decoded.username || decoded.email || decoded.name
      };
      next();
    } catch (err) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
  },



  authorizeRoles: (...roles) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ success: false, message: "User not authenticated" });
      }

      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Your role (${req.user.role}) is not authorized to access this resource`
        });
      }
      next();
    };
  }
};

module.exports = authMiddleware;