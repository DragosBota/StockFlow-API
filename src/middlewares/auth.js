const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const isAuth = async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Falta el token" });
  }

  try {
    const token = authorization.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token no válido o caducado" });
    }
    next(error);
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Solo para administradores" });
  }
  next();
};

const isOwnerOrAdmin = (req, res, next) => {
  if (req.user.id !== req.params.id.toLowerCase() && req.user.role !== "admin") {
    return res.status(403).json({ error: "No tienes acceso a esta cuenta" });
  }
  next();
};

module.exports = { isAuth, isAdmin, isOwnerOrAdmin };
