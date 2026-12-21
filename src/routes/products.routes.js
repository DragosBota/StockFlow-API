const express = require("express");
const { isAuth, isAdmin } = require("../middlewares/auth");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/products.controllers");

const productsRoutes = express.Router();

productsRoutes.get("/", isAuth, getProducts);
productsRoutes.get("/:id", isAuth, getProductById);
productsRoutes.post("/", isAuth, isAdmin, createProduct);
productsRoutes.put("/:id", isAuth, isAdmin, updateProduct);
productsRoutes.delete("/:id", isAuth, isAdmin, deleteProduct);

module.exports = productsRoutes;
