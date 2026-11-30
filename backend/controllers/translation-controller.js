const { pool } = require("../db/pool");
const { apiError } = require("../utils/api-error");
const { translateCarText: translate } = require("../lib/car-translation");

async function translateCarText(req, res) {
  const { text, language } = req.body;
  if (typeof text !== "string" || text.length === 0 || text.length > 5000 ||
      (language !== "fr" && language !== "en")) {
    throw apiError(400, "La demande de traduction est invalide.");
  }
  const result = await pool.query(
    `SELECT 1 FROM cars
     WHERE active = TRUE AND (
       description = $1 OR equipment ? $1 OR
       EXISTS (SELECT 1 FROM jsonb_each_text(specs) AS spec WHERE spec.value = $1)
     ) LIMIT 1`,
    [text],
  );
  if (result.rowCount === 0) throw apiError(404, "Texte de véhicule introuvable.");
  const translatedText = await translate(text, language);
  res.json({ translatedText });
}

module.exports = { translateCarText };
