const { apiError } = require("./api-error");
const { cleanText } = require("./validation");

const categories = ["basic", "sport", "sport-plus", "lux", "suv"];
const specNames = [
  "engine",
  "power",
  "acceleration",
  "topSpeed",
  "driveType",
  "transmission",
  "seats",
];

function parseJson(text, emptyValue) {
  if (!text) return emptyValue;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function normalizeSpecNames(input) {
  const specs = { ...input };
  if (!Object.hasOwn(specs, "driveType") && Object.hasOwn(specs, "drivetrain")) {
    specs.driveType = specs.drivetrain;
  }
  delete specs.drivetrain;
  return specs;
}

function parseSpecs(text) {
  const message = "La fiche technique de la voiture est invalide.";
  const input = parseJson(text, {});
  if (input === null || typeof input !== "object" || Array.isArray(input))
    throw apiError(400, message);
  const specs = {};
  const normalized = normalizeSpecNames(input);
  for (const name of Object.keys(normalized)) {
    const value = cleanText(normalized[name]);
    if (!specNames.includes(name) || value.length > 60) throw apiError(400, message);
    if (value) specs[name] = value;
  }
  return specs;
}

function parseEquipment(text) {
  const message = "La liste des équipements est invalide (20 lignes de 200 caractères au maximum).";
  const input = parseJson(text, []);
  if (!Array.isArray(input) || input.length > 20) throw apiError(400, message);
  const equipment = [];
  for (const item of input) {
    const value = cleanText(item);
    if (value.length > 200) throw apiError(400, message);
    if (value) equipment.push(value);
  }
  return equipment;
}

function parseCarInput(body) {
  const car = {
    name: cleanText(body.name),
    make: cleanText(body.make),
    model: cleanText(body.model),
    year: Number(body.year),
    category: cleanText(body.category),
    dailyPriceCents: Number(body.dailyPriceCents),
    depositCents: Number(body.depositCents),
    description: cleanText(body.description),
    specs: parseSpecs(body.specs),
    equipment: parseEquipment(body.equipment),
  };
  const textsAreValid =
    car.name.length >= 1 &&
    car.name.length <= 100 &&
    car.make.length >= 1 &&
    car.make.length <= 60 &&
    car.model.length >= 1 &&
    car.model.length <= 60 &&
    car.description.length <= 5000 &&
    categories.includes(car.category);
  const numbersAreValid =
    Number.isInteger(car.year) &&
    car.year >= 1950 &&
    car.year <= 2100 &&
    Number.isInteger(car.dailyPriceCents) &&
    car.dailyPriceCents >= 1 &&
    Number.isInteger(car.depositCents) &&
    car.depositCents >= 0;
  if (!textsAreValid || !numbersAreValid) {
    throw apiError(
      400,
      "Vérifie les informations de la voiture : nom, marque, modèle, année, catégorie et prix.",
    );
  }
  return car;
}

module.exports = { parseCarInput, normalizeSpecNames };
