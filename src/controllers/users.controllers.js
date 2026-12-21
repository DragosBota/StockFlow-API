const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/user.model");
const Product = require("../models/product.model");
const deleteImgCloudinary = require("../utils/cloudinary.utils");

const register = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Sube un JPG, PNG o WebP en el campo image" });
    }

    // El rol y las asignaciones iniciales los establece el modelo.
    const { name, email, password } = req.body;
    const newUser = new User({
      name,
      email,
      password,
      image: req.file.path,
      imageId: req.file.filename,
    });

    await newUser.save();
    return res.status(201).json({ message: "Usuario creado", id: newUser._id });
  } catch (error) {
    // Si el email ya existe o falla la validación, la imagen ya se había subido.
    if (req.file) {
      await deleteImgCloudinary(req.file.filename);
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Se necesitan email y contraseña" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || Buffer.byteLength(password) > 72) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Credenciales incorrectas" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({ token });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    await req.user.populate("assignedProducts");
    return res.status(200).json(req.user);
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().populate("assignedProducts");
    return res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate("assignedProducts");
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, email } = req.body || {};
    if (name === undefined && email === undefined) {
      return res.status(400).json({ error: "Envía el nombre o el email" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;

    await user.save();
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const { role } = req.body || {};
    if (role !== "user" && role !== "admin") {
      return res.status(400).json({ error: "El rol debe ser user o admin" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    if (user.id === req.user.id) {
      return res.status(403).json({ error: "No puedes cambiar tu propio rol" });
    }

    user.role = role;
    await user.save();
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("+imageId");
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    // Si Cloudinary falla, conservamos el identificador para poder reintentar.
    await deleteImgCloudinary(user.imageId);
    await user.deleteOne();
    return res.status(200).json({ message: "Usuario eliminado" });
  } catch (error) {
    next(error);
  }
};

const assignProducts = async (req, res, next) => {
  try {
    const { assignedProducts } = req.body || {};
    if (!Array.isArray(assignedProducts) || !assignedProducts.length) {
      return res.status(400).json({ error: "Envía un array de IDs de productos" });
    }

    const ids = [];
    for (const id of assignedProducts) {
      if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({ error: "ID de producto no válido" });
      }
      if (!ids.includes(id.toLowerCase())) {
        ids.push(id.toLowerCase());
      }
    }

    const total = await Product.countDocuments({ _id: { $in: ids } });
    if (total !== ids.length) {
      return res.status(404).json({ error: "Algún producto no existe" });
    }

    // $each añade los IDs uno a uno y $addToSet evita repetir los ya asignados.
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { assignedProducts: { $each: ids } } },
      { returnDocument: "after" },
    ).populate("assignedProducts");

    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  getUsers,
  getUserById,
  updateUser,
  updateRole,
  deleteUser,
  assignProducts,
};
