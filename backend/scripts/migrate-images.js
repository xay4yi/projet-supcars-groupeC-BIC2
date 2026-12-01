require("../config/load-environment");
const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { pool } = require("../db/pool");
const { uploadDirectory } = require("../config/paths");
const { uploadImage, readImage } = require("../lib/image-storage");

const checksum = (buffer) => createHash("sha256").update(buffer).digest("hex");

async function migrate() {
  if (!process.env.IMAGE_STORAGE_BUCKET) throw new Error("IMAGE_STORAGE_BUCKET est absent.");
  const { rows } = await pool.query(
    "SELECT image_path FROM cars UNION SELECT image_path FROM car_images",
  );
  const images = [];
  for (const { image_path: imagePath } of rows) {
    if (!imagePath || !/^\/uploads\/[0-9a-f-]{36}\.(avif|jpg|png|webp)$/i.test(imagePath)) {
      throw new Error("Une référence image ne correspond pas au stockage local attendu.");
    }
    const fileName = path.basename(imagePath);
    images.push({ fileName, buffer: await fs.readFile(path.join(uploadDirectory, fileName)) });
  }
  for (const { fileName, buffer } of images) {
    await uploadImage(fileName, buffer);
    const object = await readImage(fileName);
    const downloaded = await object.Body.transformToByteArray();
    if (checksum(downloaded) !== checksum(buffer)) throw new Error(`Vérification échouée : ${fileName}`);
    console.log("Photo transférée et vérifiée :", fileName);
  }
  console.log(`${images.length} photos vérifiées. Base et fichiers locaux conservés.`);
}

migrate().catch((error) => {
  console.error("Migration des photos échouée :", error.message);
  process.exitCode = 1;
}).finally(() => pool.end());
