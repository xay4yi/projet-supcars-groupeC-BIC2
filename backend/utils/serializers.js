const { normalizeSpecNames } = require("./car-validation");

function cleanUser(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    role: row.role,
    createdAt: row.created_at,
    disabledAt: row.disabled_at,
    emailVerifiedAt: row.email_verified_at,
  };
}

function cleanCar(row) {
  return {
    id: row.id,
    name: row.name,
    make: row.make,
    model: row.model,
    year: row.year,
    category: row.category,
    dailyPriceCents: row.daily_price_cents,
    depositCents: row.deposit_cents,
    description: row.description,
    imagePath: row.image_path,
    specs: normalizeSpecNames(row.specs),
    equipment: row.equipment,
    active: row.active,
    sortOrder: row.sort_order,
    galleryImages: row.gallery_images || [],
  };
}

function cleanCustomerBooking(row) {
  const booking = {
    id: row.id,
    customer_id: row.customer_id,
    car_id: row.car_id,
    start_date: row.start_date,
    end_date: row.end_date,
    status: row.status,
    customer_note: row.customer_note,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
  if ("car_name" in row) booking.car_name = row.car_name;
  if ("car_image_path" in row) booking.car_image_path = row.car_image_path;
  return booking;
}

module.exports = { cleanUser, cleanCar, cleanCustomerBooking };
