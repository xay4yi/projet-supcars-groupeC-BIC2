const { apiError } = require("./api-error");

function cleanText(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function isUuid(value) {
  if (typeof value !== "string" || value.length !== 36) return false;
  const allowed = "0123456789abcdef-";
  for (const character of value.toLowerCase()) {
    if (!allowed.includes(character)) return false;
  }
  return value.split("-").length === 5;
}

function isEmail(value) {
  if (typeof value !== "string" || value.length > 254 || value.includes(" ")) return false;
  const parts = value.split("@");
  if (parts.length !== 2 || parts[0] === "") return false;
  const domain = parts[1];
  return domain.includes(".") && !domain.startsWith(".") && !domain.endsWith(".");
}

function parseDate(value) {
  if (typeof value !== "string" || value.length !== 10) return null;
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return null;
  if (date.toISOString().slice(0, 10) !== value) return null;
  return value;
}

function validateIdParam(req, res, next, value) {
  if (!isUuid(value)) throw apiError(400, "Cet identifiant n'est pas valide.");
  next();
}

module.exports = { cleanText, isUuid, isEmail, parseDate, validateIdParam };
