const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pipeline } = require("node:stream/promises");
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { uploadDirectory } = require("../config/paths");
const { imageExtension } = require("../middleware/image-upload");
const { apiError } = require("../utils/api-error");

const bucket = process.env.IMAGE_STORAGE_BUCKET;
const contentTypes = { ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const fileNamePattern = /^[0-9a-f-]{36}\.(avif|jpg|png|webp)$/i;

if (bucket) {
  for (const key of ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_ENDPOINT_URL_S3", "AWS_REGION"]) {
    if (!process.env[key]) throw new Error(`Configuration du stockage incomplète : ${key} est absent.`);
  }
}

const client = bucket ? new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: true,
  requestChecksumCalculation: "WHEN_REQUIRED",
  retryMode: "standard",
  maxAttempts: 3,
}) : null;

async function uploadImage(fileName, buffer) {
  if (!fileNamePattern.test(fileName)) throw new Error("Nom de fichier image invalide.");
  const extension = imageExtension({ buffer });
  if (path.extname(fileName).toLowerCase() !== extension) throw new Error("Extension image incohérente.");
  if (client) {
    await client.send(new PutObjectCommand({
      Bucket: bucket,
      Key: fileName,
      Body: buffer,
      ContentType: contentTypes[extension],
      CacheControl: "public, max-age=86400",
    }));
  } else {
    await fs.mkdir(uploadDirectory, { recursive: true });
    await fs.writeFile(path.join(uploadDirectory, fileName), buffer);
  }
}

async function saveImage(file) {
  const fileName = crypto.randomUUID() + imageExtension(file);
  await uploadImage(fileName, file.buffer);
  return "/uploads/" + fileName;
}

async function deleteImages(imagePaths) {
  for (const imagePath of imagePaths.filter(Boolean)) {
    const fileName = imagePath.slice("/uploads/".length);
    if (!imagePath.startsWith("/uploads/") || !fileNamePattern.test(fileName)) {
      throw new Error("Chemin image invalide.");
    }
    if (client) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: fileName }));
    } else {
      await fs.rm(path.join(uploadDirectory, fileName), { force: true });
    }
  }
}

async function saveImages(images) {
  const saved = [];
  try {
    const main = images.main ? await saveImage(images.main) : null;
    if (main) saved.push(main);
    const gallery = [];
    for (const file of images.gallery) {
      const imagePath = await saveImage(file);
      saved.push(imagePath);
      gallery.push(imagePath);
    }
    return { main, gallery };
  } catch (error) {
    await deleteImages(saved);
    throw error;
  }
}

async function readImage(fileName) {
  if (!client) throw new Error("Le stockage partagé des images n'est pas configuré.");
  return client.send(new GetObjectCommand({ Bucket: bucket, Key: fileName }));
}

async function serveImage(req, res, next) {
  if (!client) return next();
  const fileName = req.path.slice(1);
  if (!fileNamePattern.test(fileName)) throw apiError(404, "Photo introuvable.");
  let object;
  try {
    object = await readImage(fileName);
  } catch (error) {
    if (error.name === "NoSuchKey" || error.$metadata?.httpStatusCode === 404) {
      throw apiError(404, "Photo introuvable.");
    }
    throw error;
  }
  res.type(contentTypes[path.extname(fileName).toLowerCase()]);
  res.set("Cache-Control", "public, max-age=86400");
  if (object.ETag) res.set("ETag", object.ETag);
  if (object.ContentLength !== undefined) res.set("Content-Length", String(object.ContentLength));
  if (req.method === "HEAD") {
    object.Body.destroy();
    return res.end();
  }
  await pipeline(object.Body, res);
}

module.exports = { saveImages, deleteImages, uploadImage, readImage, serveImage };
