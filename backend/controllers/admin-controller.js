const { pool, transaction } = require("../db/pool");
const { revokeAccess } = require("../lib/account-access");
const { apiError } = require("../utils/api-error");
const { cleanUser } = require("../utils/serializers");

async function getDashboard(req, res) {
  const result = await pool.query(
    `SELECT
       (SELECT COUNT(*)::INTEGER FROM cars) AS "totalCars",
       (SELECT COUNT(*)::INTEGER FROM cars WHERE active = TRUE) AS "activeCars",
       (SELECT COUNT(*)::INTEGER FROM users WHERE role = 'customer') AS "totalCustomers",
       (SELECT COUNT(*)::INTEGER FROM bookings) AS "totalBookings",
       (SELECT COUNT(*)::INTEGER FROM bookings WHERE status = 'pending') AS "pendingBookings",
       (SELECT COUNT(*)::INTEGER FROM bookings WHERE status = 'confirmed' AND start_date >= CURRENT_DATE) AS "upcomingBookings",
       (SELECT COUNT(*)::INTEGER FROM contact_messages) AS "totalMessages"`,
  );
  res.json({ dashboard: result.rows[0] });
}

async function listUsers(req, res) {
  const result = await pool.query(
    `SELECT u.id, u.email, u.name, u.phone, u.role, u.email_verified_at, u.disabled_at, u.created_at,
       COUNT(b.id)::INTEGER AS booking_count
     FROM users u LEFT JOIN bookings b ON b.customer_id = u.id
     GROUP BY u.id ORDER BY u.created_at DESC`,
  );
  res.json({ users: result.rows });
}

function refuseOwnAccount(req) {
  if (req.params.id === req.user.id) {
    throw apiError(409, "Tu ne peux pas modifier ton propre compte depuis cette liste.");
  }
}

async function updateUser(req, res) {
  refuseOwnAccount(req);
  const userId = req.params.id;
  const active = req.body.active;
  const role = req.body.role;
  if (active === undefined && role === undefined)
    throw apiError(400, "Aucune modification demandée.");
  if (active !== undefined && typeof active !== "boolean") {
    throw apiError(400, "Le champ 'active' doit valoir true ou false.");
  }
  if (role !== undefined && role !== "customer" && role !== "admin") {
    throw apiError(400, "Le rôle doit être 'customer' ou 'admin'.");
  }

  const user = await transaction(async (client) => {
    if (active === true)
      await client.query("UPDATE users SET disabled_at = NULL WHERE id = $1", [userId]);
    if (active === false)
      await client.query("UPDATE users SET disabled_at = NOW() WHERE id = $1", [userId]);
    if (role !== undefined)
      await client.query("UPDATE users SET role = $1 WHERE id = $2", [role, userId]);
    // A new role or a disabled account must not keep sessions opened before the change.
    if (role !== undefined || active === false) await revokeAccess(client, userId);
    const result = await client.query("SELECT * FROM users WHERE id = $1", [userId]);
    if (result.rowCount === 0) throw apiError(404, "Utilisateur introuvable.");
    return result.rows[0];
  });
  res.json({ user: cleanUser(user) });
}

async function deleteUser(req, res) {
  refuseOwnAccount(req);
  const deleted = await transaction(async (client) => {
    await client.query("DELETE FROM bookings WHERE customer_id = $1", [req.params.id]);
    const result = await client.query("DELETE FROM users WHERE id = $1", [req.params.id]);
    return result.rowCount;
  });
  if (deleted === 0) throw apiError(404, "Utilisateur introuvable.");
  res.status(204).end();
}

module.exports = { getDashboard, listUsers, updateUser, deleteUser };
