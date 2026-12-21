require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/product.model");
const products = require("./products");

const seedProducts = async () => {
  try {
    await connectDB();
    let inserted = 0;

    for (const product of products) {
      const exists = await Product.exists({ sku: product.sku });
      if (!exists) {
        await Product.create(product);
        inserted++;
      }
    }

    console.log(`Productos añadidos: ${inserted}`);
  } catch (error) {
    console.log("Error al cargar los productos");
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
