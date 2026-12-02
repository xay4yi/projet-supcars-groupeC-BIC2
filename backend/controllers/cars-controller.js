const { pool, transaction } = require("../db/pool");
const { saveImages, deleteImages } = require("../lib/image-storage");
const { imageExtension } = require("../middleware/image-upload");
const { apiError } = require("../utils/api-error");
const { parseCarInput } = require("../utils/car-validation");
const { cleanCar } = require("../utils/serializers");
const { isUuid } = require("../utils/validation");

const galleryLimit = 12;

// Returns the photos sent with the form, after checking that each one is a real image.
function uploadedImages(req) {
  const files = req.files || {};
  const images = { main: null, gallery: files.galleryImages || [] };
  if (files.image) images.main = files.image[0];
  if (images.main) imageExtension(images.main);
  for (const file of images.gallery) imageExtension(file);
  return images;
}

async function addGalleryImages(client, carId, imagePaths, firstPosition) {
  for (let index = 0; index < imagePaths.length; index += 1) {
    await client.query(
      "INSERT INTO car_images (car_id, image_path, sort_order) VALUES ($1, $2, $3)",
      [carId, imagePaths[index], firstPosition + index],
    );
  }
}

async function findCarWithGallery(carId) {
  const car = await pool.query("SELECT *, xmin::text AS revision FROM cars WHERE id = $1", [carId]);
  const gallery = await pool.query(
    `SELECT id, image_path AS "imagePath" FROM car_images WHERE car_id = $1 ORDER BY sort_order, created_at`,
    [carId],
  );
  car.rows[0].gallery_images = gallery.rows;
  return cleanCar(car.rows[0]);
}

async function findAllCars() {
  const result = await pool.query(
    `SELECT cars.*, cars.xmin::text AS revision, COALESCE(
       (SELECT jsonb_agg(jsonb_build_object('id', id, 'imagePath', image_path)
                         ORDER BY sort_order, created_at)
        FROM car_images WHERE car_id = cars.id), '[]'::jsonb
     ) AS gallery_images
     FROM cars ORDER BY sort_order, created_at DESC`,
  );
  return result.rows.map(cleanCar);
}

async function checkNameIsFree(name, carId) {
  const result = await pool.query("SELECT id FROM cars WHERE LOWER(name) = LOWER($1)", [name]);
  if (result.rowCount > 0 && result.rows[0].id !== carId)
    throw apiError(409, "Une voiture porte déjà ce nom.");
}

async function listPublic(req, res) {
  const cars = await pool.query(
    "SELECT * FROM cars WHERE active = TRUE ORDER BY sort_order, created_at DESC",
  );
  const lastChange = await pool.query("SELECT MAX(updated_at) AS updated_at FROM cars");
  res.json({
    cars: cars.rows.map(cleanCar),
    catalogue: { carCount: cars.rowCount, updatedAt: lastChange.rows[0].updated_at },
  });
}

async function getPublic(req, res) {
  const found = await pool.query("SELECT * FROM cars WHERE id = $1 AND active = TRUE", [
    req.params.id,
  ]);
  if (found.rowCount === 0) throw apiError(404, "Voiture introuvable.");
  const car = found.rows[0];
  // The two closest cars: same category first, then the nearest price.
  const similar = await pool.query(
    `SELECT * FROM cars WHERE active = TRUE AND id <> $1
     ORDER BY (category = $2) DESC, ABS(daily_price_cents - $3), name
     LIMIT 2`,
    [car.id, car.category, car.daily_price_cents],
  );
  res.json({ car: await findCarWithGallery(car.id), similarCars: similar.rows.map(cleanCar) });
}

async function getAvailability(req, res) {
  const result = await pool.query(
    `SELECT start_date, end_date FROM bookings
     WHERE car_id = $1 AND status = 'confirmed' AND end_date >= CURRENT_DATE
     ORDER BY start_date`,
    [req.params.id],
  );
  res.json({ unavailable: result.rows });
}

async function listAdmin(req, res) {
  res.json({ cars: await findAllCars() });
}

async function create(req, res) {
  const car = parseCarInput(req.body);
  const images = uploadedImages(req);
  if (!images.main) throw apiError(400, "Choisis une photo principale pour la voiture.");
  await checkNameIsFree(car.name, null);
  const { main: imagePath, gallery: galleryPaths } = await saveImages(images);

  let carId;
  try {
    carId = await transaction(async (client) => {
      const created = await client.query(
        `INSERT INTO cars (name, make, model, year, category, daily_price_cents, deposit_cents,
           description, specs, equipment, image_path, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
           (SELECT COALESCE(MAX(sort_order), -1) + 1 FROM cars))
         RETURNING id`,
        [
          car.name,
          car.make,
          car.model,
          car.year,
          car.category,
          car.dailyPriceCents,
          car.depositCents,
          car.description,
          JSON.stringify(car.specs),
          JSON.stringify(car.equipment),
          imagePath,
        ],
      );
      await addGalleryImages(client, created.rows[0].id, galleryPaths, 0);
      return created.rows[0].id;
    });
  } catch (error) {
    await deleteImages(galleryPaths.concat(imagePath));
    throw error;
  }
  res.status(201).json({ car: await findCarWithGallery(carId) });
}

function parseGalleryRemovals(text) {
  if (!text) return [];
  let ids;
  try {
    ids = JSON.parse(text);
  } catch {
    ids = null;
  }
  if (!Array.isArray(ids) || !ids.every(isUuid))
    throw apiError(400, "La liste des photos à retirer est invalide.");
  return ids;
}

async function update(req, res) {
  const carId = req.params.id;
  const revision = req.body.revision;
  if (typeof revision !== "string" || !/^\d{1,10}$/.test(revision)) {
    throw apiError(400, "Recharge la page avant de modifier cette voiture.");
  }
  const car = parseCarInput(req.body);
  const removals = parseGalleryRemovals(req.body.galleryImageRemovals);
  const images = uploadedImages(req);
  await checkNameIsFree(car.name, carId);
  const { main: newImagePath, gallery: galleryPaths } = await saveImages(images);

  let replacedPaths;
  try {
    replacedPaths = await transaction(async (client) => {
      const current = await client.query(
        "SELECT image_path, xmin::text AS revision FROM cars WHERE id = $1 FOR UPDATE",
        [carId],
      );
      if (current.rowCount === 0) throw apiError(404, "Voiture introuvable.");
      // PostgreSQL changes xmin on each edit; compare only after locking the current row.
      if (current.rows[0].revision !== revision) {
        throw apiError(409, "Cette voiture a été modifiée entre-temps. Copie tes changements, puis recharge la page avant de réessayer.");
      }
      await client.query(
        `UPDATE cars SET name = $1, make = $2, model = $3, year = $4, category = $5, daily_price_cents = $6,
           deposit_cents = $7, description = $8, specs = $9, equipment = $10,
           image_path = COALESCE($11, image_path), updated_at = NOW()
         WHERE id = $12`,
        [
          car.name,
          car.make,
          car.model,
          car.year,
          car.category,
          car.dailyPriceCents,
          car.depositCents,
          car.description,
          JSON.stringify(car.specs),
          JSON.stringify(car.equipment),
          newImagePath,
          carId,
        ],
      );
      const removed = await client.query(
        "DELETE FROM car_images WHERE car_id = $1 AND id = ANY($2::uuid[]) RETURNING image_path",
        [carId, removals],
      );
      if (removed.rowCount !== removals.length) {
        throw apiError(409, "La galerie a changé entre-temps. Recharge la page et réessaie.");
      }
      const kept = await client.query(
        "SELECT COUNT(*)::INTEGER AS count, COALESCE(MAX(sort_order), -1) + 1 AS next FROM car_images WHERE car_id = $1",
        [carId],
      );
      if (kept.rows[0].count + galleryPaths.length > galleryLimit) {
        throw apiError(400, "Une voiture peut avoir 12 photos supplémentaires au maximum.");
      }
      await addGalleryImages(client, carId, galleryPaths, kept.rows[0].next);

      const replaced = removed.rows.map((row) => row.image_path);
      if (newImagePath) replaced.push(current.rows[0].image_path);
      return replaced;
    });
  } catch (error) {
    await deleteImages(galleryPaths.concat(newImagePath));
    throw error;
  }
  await deleteImages(replacedPaths);
  res.json({ car: await findCarWithGallery(carId) });
}

async function updateAvailability(req, res) {
  if (typeof req.body.active !== "boolean")
    throw apiError(400, "Le champ 'active' doit valoir true ou false.");
  const result = await pool.query(
    "UPDATE cars SET active = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
    [req.body.active, req.params.id],
  );
  if (result.rowCount === 0) throw apiError(404, "Voiture introuvable.");
  res.json({ car: cleanCar(result.rows[0]) });
}

async function updateOrder(req, res) {
  const carIds = req.body.carIds;
  if (!Array.isArray(carIds) || !carIds.every(isUuid))
    throw apiError(400, "L'ordre du catalogue est invalide.");
  const current = await pool.query("SELECT id FROM cars");
  const knownIds = current.rows.map((row) => row.id);
  if (carIds.length !== knownIds.length || !knownIds.every((id) => carIds.includes(id))) {
    throw apiError(
      400,
      "La liste des voitures a changé entre-temps. Recharge la page et réessaie.",
    );
  }
  await transaction(async (client) => {
    for (let position = 0; position < carIds.length; position += 1) {
      await client.query("UPDATE cars SET sort_order = $1, updated_at = NOW() WHERE id = $2", [
        position,
        carIds[position],
      ]);
    }
  });
  res.json({ cars: await findAllCars() });
}

async function remove(req, res) {
  const carId = req.params.id;
  const found = await pool.query("SELECT image_path FROM cars WHERE id = $1", [carId]);
  if (found.rowCount === 0) throw apiError(404, "Voiture introuvable.");
  const bookings = await pool.query("SELECT id FROM bookings WHERE car_id = $1 LIMIT 1", [carId]);
  if (bookings.rowCount > 0) {
    throw apiError(409, "Cette voiture a des réservations : masque-la au lieu de la supprimer.");
  }
  const gallery = await pool.query("SELECT image_path FROM car_images WHERE car_id = $1", [carId]);
  await pool.query("DELETE FROM cars WHERE id = $1", [carId]);
  await deleteImages(gallery.rows.map((row) => row.image_path).concat(found.rows[0].image_path));
  res.status(204).end();
}

module.exports = {
  listPublic,
  getPublic,
  getAvailability,
  listAdmin,
  create,
  update,
  updateAvailability,
  updateOrder,
  remove,
};
