async function revokeAccess(db, userId) {
  await db.query("DELETE FROM sessions WHERE user_id = $1", [userId]);
  await db.query("DELETE FROM password_resets WHERE user_id = $1", [userId]);
  await db.query("DELETE FROM email_verifications WHERE user_id = $1", [userId]);
}

module.exports = { revokeAccess };
