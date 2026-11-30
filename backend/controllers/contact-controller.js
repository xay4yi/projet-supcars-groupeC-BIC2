const { pool } = require("../db/pool");
const { apiError } = require("../utils/api-error");
const { cleanText, isEmail } = require("../utils/validation");

async function create(req, res) {
  const name = cleanText(req.body.name);
  const phone = cleanText(req.body.phone);
  const email = cleanText(req.body.email).toLowerCase();
  const message = cleanText(req.body.message);
  if (name.length < 2 || name.length > 100)
    throw apiError(400, "Indique ton nom (100 caractères au maximum).");
  if (phone.length > 40) throw apiError(400, "Le numéro de téléphone est trop long.");
  if (email && !isEmail(email)) throw apiError(400, "Saisis une adresse e-mail valide.");
  if (!phone && !email)
    throw apiError(400, "Indique un numéro de téléphone ou une adresse e-mail.");
  if (message.length > 5000) throw apiError(400, "Le message est trop long.");
  await pool.query(
    "INSERT INTO contact_messages (name, phone, email, message) VALUES ($1, $2, $3, $4)",
    [name, phone, email, message],
  );
  res.status(201).json({ ok: true });
}

async function listAdmin(req, res) {
  const result = await pool.query(
    "SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200",
  );
  res.json({ messages: result.rows });
}

async function removeAdmin(req, res) {
  const result = await pool.query("DELETE FROM contact_messages WHERE id = $1", [req.params.id]);
  if (result.rowCount === 0) throw apiError(404, "Message introuvable.");
  res.status(204).end();
}

module.exports = { create, listAdmin, removeAdmin };
