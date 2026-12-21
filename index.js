require("dotenv").config();

const express = require("express");
const connectDB = require("./src/config/db");
const productsRoutes = require("./src/routes/products.routes");
const usersRoutes = require("./src/routes/users.routes");

const server = express();
const PORT = process.env.PORT || 3000;

server.use(express.json());
server.use("/images", express.static("public/images"));

server.use("/api/products", productsRoutes);
server.use("/api/users", usersRoutes);

server.use((req, res) => {
  return res.status(404).json({ error: "Ruta no encontrada" });
});

// Los controladores envían aquí los errores con next(error).
server.use((error, req, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({ error: "El email o el SKU ya existe" });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ error: "Identificador no válido" });
  }
  if (error.name === "ValidationError" || error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Revisa los datos enviados" });
  }
  if (error.name === "MulterError") {
    return res.status(400).json({ error: "Envía una sola imagen de hasta 5 MB en el campo image" });
  }
  return res.status(500).json({ error: "Error interno del servidor" });
});

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.log("Falta configurar JWT_SECRET en .env");
    process.exitCode = 1;
    return;
  }

  try {
    await connectDB();
    server.listen(PORT, "127.0.0.1", () => {
      console.log(`Servidor levantado en http://127.0.0.1:${PORT}`);
    });
  } catch (error) {
    console.log("Error conectando con la base de datos. Revisa DB_URL");
    process.exitCode = 1;
  }
};

startServer();
