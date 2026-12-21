const express = require("express");
const upload = require("../middlewares/upload");
const { isAuth, isAdmin, isOwnerOrAdmin } = require("../middlewares/auth");
const {
  register,
  login,
  getMe,
  getUsers,
  getUserById,
  updateUser,
  updateRole,
  deleteUser,
  assignProducts,
} = require("../controllers/users.controllers");

const usersRoutes = express.Router();

usersRoutes.post("/register", upload.single("image"), register);
usersRoutes.post("/login", login);
usersRoutes.get("/me", isAuth, getMe);
usersRoutes.get("/", isAuth, isAdmin, getUsers);
usersRoutes.get("/:id", isAuth, isOwnerOrAdmin, getUserById);
usersRoutes.put("/:id", isAuth, isOwnerOrAdmin, updateUser);
usersRoutes.put("/:id/role", isAuth, isAdmin, updateRole);
usersRoutes.put("/:id/products", isAuth, isAdmin, assignProducts);
usersRoutes.delete("/:id", isAuth, isOwnerOrAdmin, deleteUser);

module.exports = usersRoutes;
