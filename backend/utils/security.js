const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);
const keyLength = 64;
const sessionCookie = "session";

function randomToken() {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function passwordHash(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, keyLength);
  return "scrypt$" + salt.toString("hex") + "$" + key.toString("hex");
}

async function verifyPassword(password, stored) {
  const [scheme, saltHex, keyHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  if (expected.length !== keyLength) return false;
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), keyLength);
  return crypto.timingSafeEqual(actual, expected);
}

module.exports = { sessionCookie, randomToken, hashToken, passwordHash, verifyPassword };
