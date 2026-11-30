const multer = require("multer");
const { apiError } = require("../utils/api-error");

const pngStart = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpegStart = Buffer.from([255, 216, 255]);

// The type is read from the first bytes of the file, never from the name sent by the browser.
function imageExtension(file) {
  const buffer = file.buffer;
  const start = buffer.toString("latin1", 0, 64);
  if (buffer.subarray(0, 3).equals(jpegStart)) return ".jpg";
  if (buffer.subarray(0, 8).equals(pngStart)) return ".png";
  if (start.slice(0, 4) === "RIFF" && start.slice(8, 12) === "WEBP") return ".webp";
  if (start.slice(4, 8) === "ftyp" && (start.includes("avif") || start.includes("avis")))
    return ".avif";
  throw apiError(400, "La photo doit être une image AVIF, JPEG, PNG ou WebP.");
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 13 },
});

const carImages = imageUpload.fields([
  { name: "image", maxCount: 1 },
  { name: "galleryImages", maxCount: 12 },
]);

module.exports = { carImages, imageExtension };
