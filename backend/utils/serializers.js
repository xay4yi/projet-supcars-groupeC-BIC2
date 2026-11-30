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
    specs: row.specs,
    equipment: row.equipment,
    active: row.active,
    sortOrder: row.sort_order,
    galleryImages: row.gallery_images || [],
  };
}

module.exports = { cleanUser, cleanCar };
