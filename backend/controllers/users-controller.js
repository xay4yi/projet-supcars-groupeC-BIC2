const { pool, transaction } = require("../db/pool");
const { apiError } = require("../utils/api-error");
const { cleanText, isEmail } = require("../utils/validation");
const { cleanUser } = require("../utils/serializers");
const { sessionCookie, verifyPassword } = require("../utils/security");
const { createEmailVerification } = require("../lib/email-verification");
const mailer = require("../lib/mailer");

async function checkCurrentPassword(req) {
  const password = req.body.password;
  if (typeof password !== "string" || !(await verifyPassword(password, req.user.password_hash))) {
    throw apiError(401, "Mot de passe actuel incorrect.");
  }
}

async function updateProfile(req, res) {
  const name = cleanText(req.body.name);
  const phone = cleanText(req.body.phone);
  if (name.length < 2 || name.length > 100)
    throw apiError(400, "Le nom doit contenir entre 2 et 100 caractères.");
  if (phone.length > 40) throw apiError(400, "Le numéro de téléphone est trop long.");
  const result = await pool.query(
    "UPDATE users SET name = $1, phone = $2, updated_at = NOW() WHERE id = $3 RETURNING *",
    [name, phone || null, req.user.id],
  );
  res.json({ user: cleanUser(result.rows[0]) });
}

async function requestEmailChange(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  if (!isEmail(email)) throw apiError(400, "Saisis une adresse e-mail valide.");
  if (email === req.user.email) throw apiError(400, "C'est déjà ton adresse e-mail.");
  await checkCurrentPassword(req);
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rowCount > 0) throw apiError(409, "Cette adresse e-mail est déjà utilisée.");

  const code = await createEmailVerification(pool, req.user.id, email);
  let emailSent;
  try {
    emailSent = await mailer.sendEmailVerification(email, req.user.name, code, req.get("X-Site-Language"));
  } catch (error) {
    console.error("Envoi de l'e-mail de confirmation impossible :", error.message);
    throw apiError(503, "L'e-mail de confirmation n'a pas pu être envoyé. Réessaie plus tard.");
  }
  res.status(202).json({ emailSent: emailSent });
}

async function deleteAccount(req, res) {
  await checkCurrentPassword(req);
  const deletedBookings = await transaction(async (client) => {
    const bookings = await client.query("DELETE FROM bookings WHERE customer_id = $1", [
      req.user.id,
    ]);
    await client.query("DELETE FROM users WHERE id = $1", [req.user.id]);
    return bookings.rowCount;
  });
  res.clearCookie(sessionCookie);
  res.json({ deletedBookings: deletedBookings });
}

module.exports = { updateProfile, requestEmailChange, deleteAccount };
