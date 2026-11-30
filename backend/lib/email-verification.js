const crypto = require("node:crypto");
const { hashToken } = require("../utils/security");

const codeLength = 6;
const maxAttempts = 5;

function hashCode(email, code) {
  return hashToken(email + ":" + code);
}

async function createEmailVerification(db, userId, email) {
  const code = String(crypto.randomInt(1000000)).padStart(codeLength, "0");
  await db.query("DELETE FROM email_verifications WHERE user_id = $1", [userId]);
  await db.query(
    `INSERT INTO email_verifications (user_id, email, code_hash, expires_at)
     VALUES ($1, $2, $3, NOW() + INTERVAL '15 minutes')`,
    [userId, email, hashCode(email, code)],
  );
  return code;
}

module.exports = { codeLength, maxAttempts, hashCode, createEmailVerification };
