const cloudinary = require("../config/cloudinary");

const deleteImgCloudinary = async (imageId) => {
  const response = await cloudinary.uploader.destroy(imageId);
  if (response.result !== "ok" && response.result !== "not found") {
    throw new Error("No se pudo eliminar la imagen");
  }
};

module.exports = deleteImgCloudinary;
