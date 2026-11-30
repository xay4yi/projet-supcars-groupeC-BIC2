const { pool, transaction } = require("../db/pool");
const { apiError } = require("../utils/api-error");
const { cleanCustomerBooking } = require("../utils/serializers");
const { cleanText, isUuid, parseDate } = require("../utils/validation");

const statuses = ["pending", "confirmed", "rejected", "cancelled", "completed"];
// Statuses a booking can move to, depending on its current status.
const nextStatuses = {
  pending: ["confirmed", "rejected", "cancelled"],
  confirmed: ["cancelled", "completed"],
  rejected: [],
  cancelled: [],
  completed: [],
};
const invalidDates = "Choisis des dates valides : le retour doit être après la prise en charge.";

function today() {
  return new Date().toISOString().slice(0, 10);
}

// Two bookings overlap when each one starts before the other ends.
async function findConfirmedOverlap(db, carId, startDate, endDate, ignoredBookingId) {
  const result = await db.query(
    `SELECT id FROM bookings
     WHERE car_id = $1 AND status = 'confirmed' AND start_date < $3 AND end_date > $2`,
    [carId, startDate, endDate],
  );
  return result.rows.some((row) => row.id !== ignoredBookingId);
}

async function create(req, res) {
  const carId = req.body.carId;
  const startDate = parseDate(req.body.startDate);
  const endDate = parseDate(req.body.endDate);
  const customerNote = cleanText(req.body.customerNote);
  if (!isUuid(carId)) throw apiError(400, "Choisis une voiture valide.");
  if (!startDate || !endDate || startDate >= endDate) throw apiError(400, invalidDates);
  if (startDate < today())
    throw apiError(400, "La date de prise en charge ne peut pas être dans le passé.");
  if (customerNote.length > 2000)
    throw apiError(400, "Les précisions ne doivent pas dépasser 2 000 caractères.");

  const car = await pool.query("SELECT id FROM cars WHERE id = $1 AND active = TRUE", [carId]);
  if (car.rowCount === 0) throw apiError(404, "Cette voiture n'est plus disponible.");
  if (await findConfirmedOverlap(pool, carId, startDate, endDate, null)) {
    throw apiError(409, "Cette voiture est déjà réservée sur une partie de ces dates.");
  }
  const created = await pool.query(
    `INSERT INTO bookings (customer_id, car_id, start_date, end_date, customer_note)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [req.user.id, carId, startDate, endDate, customerNote],
  );
  res.status(201).json({ booking: cleanCustomerBooking(created.rows[0]) });
}

async function listMine(req, res) {
  const result = await pool.query(
    `SELECT b.*, c.name AS car_name, c.image_path AS car_image_path
     FROM bookings b JOIN cars c ON c.id = b.car_id
     WHERE b.customer_id = $1 ORDER BY b.created_at DESC`,
    [req.user.id],
  );
  res.json({ bookings: result.rows.map(cleanCustomerBooking) });
}

async function cancelMine(req, res) {
  if (req.body.status !== "cancelled") {
    throw apiError(400, "Un client peut seulement annuler une demande en attente.");
  }
  const result = await pool.query(
    `UPDATE bookings SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1 AND customer_id = $2 AND status = 'pending' RETURNING *`,
    [req.params.id, req.user.id],
  );
  if (result.rowCount === 0)
    throw apiError(409, "Seules tes demandes en attente peuvent être annulées.");
  res.json({ booking: cleanCustomerBooking(result.rows[0]) });
}

async function listAdmin(req, res) {
  const status = cleanText(req.query.status);
  const search = cleanText(req.query.search);
  const from = cleanText(req.query.from);
  const to = cleanText(req.query.to);
  if (status && !statuses.includes(status))
    throw apiError(400, "Choisis un statut de réservation valide.");
  if (search.length > 100) throw apiError(400, "La recherche ne doit pas dépasser 100 caractères.");
  if (from && !parseDate(from)) throw apiError(400, "La date de début du filtre n'est pas valide.");
  if (to && !parseDate(to)) throw apiError(400, "La date de fin du filtre n'est pas valide.");

  // An empty filter ('' or NULL) keeps every booking.
  const result = await pool.query(
    `SELECT b.*, c.name AS car_name, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
     FROM bookings b JOIN cars c ON c.id = b.car_id JOIN users u ON u.id = b.customer_id
     WHERE ($1 = '' OR b.status = $1)
       AND ($2 = '' OR c.name ILIKE '%' || $2 || '%' OR u.name ILIKE '%' || $2 || '%' OR u.email ILIKE '%' || $2 || '%')
       AND ($3::date IS NULL OR b.start_date >= $3::date)
       AND ($4::date IS NULL OR b.start_date <= $4::date)
     ORDER BY (b.status = 'pending') DESC, b.start_date, b.created_at DESC`,
    [status, search, from || null, to || null],
  );
  res.json({ bookings: result.rows });
}

async function listCalendar(req, res) {
  const from = parseDate(req.query.from);
  const to = parseDate(req.query.to);
  if (!from || !to || from >= to) throw apiError(400, "La période du calendrier n'est pas valide.");
  const days = (new Date(to) - new Date(from)) / (24 * 60 * 60 * 1000);
  if (days > 62) throw apiError(400, "La période du calendrier ne peut pas dépasser 62 jours.");
  const result = await pool.query(
    `SELECT b.id, b.status, b.start_date, b.end_date, c.name AS car_name, u.name AS customer_name
     FROM bookings b JOIN cars c ON c.id = b.car_id JOIN users u ON u.id = b.customer_id
     WHERE b.start_date < $2 AND b.end_date > $1
     ORDER BY b.start_date, c.name`,
    [from, to],
  );
  res.json({ bookings: result.rows });
}

async function updateAdmin(req, res) {
  const body = req.body;
  if (body.status === undefined && body.adminNote === undefined &&
      body.startDate === undefined && body.endDate === undefined) {
    throw apiError(400, "Indique un statut, une note ou des dates à modifier.");
  }
  if (body.status !== undefined && !statuses.includes(body.status)) {
    throw apiError(400, "Choisis un statut de réservation valide.");
  }
  if (
    body.adminNote !== undefined &&
    (typeof body.adminNote !== "string" || body.adminNote.length > 2000)
  ) {
    throw apiError(400, "La note interne est invalide ou trop longue.");
  }

  const updated = await transaction(async (client) => {
    const found = await client.query("SELECT * FROM bookings WHERE id = $1 FOR UPDATE", [
      req.params.id,
    ]);
    if (found.rowCount === 0) throw apiError(404, "Réservation introuvable.");
    const booking = found.rows[0];

    // Values that are not sent keep what the booking already has.
    const status = body.status === undefined ? booking.status : body.status;
    const adminNote = body.adminNote === undefined ? booking.admin_note : body.adminNote.trim();
    const startDate = body.startDate === undefined ? booking.start_date : parseDate(body.startDate);
    const endDate = body.endDate === undefined ? booking.end_date : parseDate(body.endDate);
    if (!startDate || !endDate || startDate >= endDate) throw apiError(400, invalidDates);
    if (status !== booking.status && !nextStatuses[booking.status].includes(status)) {
      throw apiError(409, "Cette réservation ne peut plus passer à ce statut.");
    }

    if (status === "confirmed") {
      // The car row is locked so that two confirmations cannot be accepted at the same time.
      const car = await client.query("SELECT active FROM cars WHERE id = $1 FOR UPDATE", [
        booking.car_id,
      ]);
      if (booking.status !== "confirmed" && !car.rows[0].active) {
        throw apiError(409, "Cette voiture n'est pas disponible actuellement.");
      }
      if (await findConfirmedOverlap(client, booking.car_id, startDate, endDate, booking.id)) {
        throw apiError(409, "Une autre réservation confirmée occupe déjà ces dates.");
      }
    }
    const result = await client.query(
      `UPDATE bookings SET status = $1, admin_note = $2, start_date = $3, end_date = $4, updated_at = NOW()
       WHERE id = $5 RETURNING *`,
      [status, adminNote, startDate, endDate, booking.id],
    );
    return result.rows[0];
  });
  res.json({ booking: updated });
}

module.exports = { create, listMine, cancelMine, listAdmin, listCalendar, updateAdmin };
