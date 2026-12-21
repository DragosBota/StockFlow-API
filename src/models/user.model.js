const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      // bcrypt solo utiliza los primeros 72 bytes.
      validate: (password) => Buffer.byteLength(password) <= 72,
      select: false,
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    image: { type: String, required: true },
    imageId: { type: String, required: true, select: false },
    assignedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

userSchema.pre("save", async function () {
  // Solo generamos el hash cuando la contraseña es nueva o ha cambiado.
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

const User = mongoose.model("User", userSchema);

module.exports = User;
