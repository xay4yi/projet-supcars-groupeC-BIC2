const { pool } = require("../db/pool");
const { apiError } = require("../utils/api-error");
const { hashToken, sessionCookie } = require("../utils/security");

function readSessionToken(req) {
  const cookies = (req.headers.cookie || "").split(";");
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (name === sessionCookie) return value;
  }
  return "";
}

async function requireUser(req, res, next) {
  const token = readSessionToken(req);
  if (!token) throw apiError(401, "Connectez-vous pour continuer.");
  const result = await pool.query(
    `SELECT u.*, s.id AS session_id, s.csrf_token
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
       AND u.disabled_at IS NULL AND u.email_verified_at IS NOT NULL`,
    [hashToken(token)],
  );
  if (result.rowCount === 0) throw apiError(401, "Ta session a expiré. Reconnectez-vous.");
  req.user = result.rows[0];
  // Every request that changes something must carry the CSRF token given at login.
  if (req.method !== "GET" && req.get("X-CSRF-Token") !== req.user.csrf_token) {
    throw apiError(403, "La vérification de la requête a échoué. Rechargez la page et réessayez.");
  }
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") throw apiError(403, "Accès réservé aux administrateurs.");
  next();
}

function requireCustomer(req, res, next) {
  if (req.user.role !== "customer") throw apiError(403, "Accès réservé aux comptes clients.");
  next();
}

module.exports = { requireUser, requireAdmin, requireCustomer };
