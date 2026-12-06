const { randomUUID } = require("node:crypto");
const { pool } = require("../db/pool");
const { imageExtension } = require("../middleware/image-upload");
const { apiError } = require("../utils/api-error");

const fileNamePattern = /^[0-9a-f-]{36}\.(avif|jpg|png|webp)$/i;

async function saveImage(client, file) {
	const fileName = randomUUID() + imageExtension(file);
	await client.query("INSERT INTO car_image_files (file_name, content_base64) VALUES ($1, $2)", [fileName, file.buffer.toString("base64")]);
	return "/uploads/" + fileName;
}

async function deleteImages(client, imagePaths) {
	const fileNames = imagePaths.filter((imagePath) => imagePath?.startsWith("/uploads/")).map((imagePath) => imagePath.slice("/uploads/".length));
	if (!fileNames.length) return;

	// Serialize cleanup when two cars lose their last references to the same imported photo.
	await client.query("SELECT file_name FROM car_image_files WHERE file_name = ANY($1::text[]) ORDER BY file_name FOR UPDATE", [fileNames]);
	await client.query(
		`DELETE FROM car_image_files AS file
     WHERE file.file_name = ANY($1::text[])
       AND NOT EXISTS (SELECT 1 FROM cars WHERE image_path = '/uploads/' || file.file_name)
       AND NOT EXISTS (SELECT 1 FROM car_images WHERE image_path = '/uploads/' || file.file_name)`,
		[fileNames]
	);
}

async function serveImage(req, res) {
	const { fileName } = req.params;
	if (!fileNamePattern.test(fileName)) throw apiError(404, "Photo introuvable.");
	const result = await pool.query("SELECT content_base64 FROM car_image_files WHERE file_name = $1", [fileName]);
	if (!result.rowCount) throw apiError(404, "Photo introuvable.");
	res.type(fileName);
	res.set("Cache-Control", "public, max-age=86400");
	res.send(Buffer.from(result.rows[0].content_base64, "base64"));
}

module.exports = { saveImage, deleteImages, serveImage };
