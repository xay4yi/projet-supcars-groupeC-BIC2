const { pool, transaction } = require("../db/pool");
const { apiError } = require("../utils/api-error");
const { cleanText, isEmail } = require("../utils/validation");
const { cleanUser } = require("../utils/serializers");
const {
  hashToken,
  passwordHash,
  randomToken,
  sessionCookie,
  verifyPassword,
} = require("../utils/security");
const mailer = require("../lib/mailer");
const { revokeAccess } = require("../lib/account-access");
const {
  codeLength,
  maxAttempts,
  hashCode,
  createEmailVerification,
} = require("../lib/email-verification");

const sessionDays = Number(process.env.SESSION_DAYS) || 7;
const appUrl = process.env.APP_URL || "http://127.0.0.1:8765";
const invalidCode = "Ce code est invalide ou a expiré. Demande un nouveau code.";
const invalidLink = "Ce lien est invalide ou a expiré.";

// Compared when no account matches, so a login takes the same time whether or not the e-mail exists.
const unknownAccountHash = passwordHash(randomToken());

function checkNewPassword(password) {
  if (typeof password !== "string" || password.length < 12 || password.length > 200) {
    throw apiError(400, "Le mot de passe doit contenir entre 12 et 200 caractères.");
  }
}

async function register(req, res) {
  const name = cleanText(req.body.name);
  const email = cleanText(req.body.email).toLowerCase();
  const phone = cleanText(req.body.phone);
  const password = req.body.password;
  if (name.length < 2 || name.length > 100)
    throw apiError(400, "Le nom doit contenir entre 2 et 100 caractères.");
  if (!isEmail(email)) throw apiError(400, "Saisis une adresse e-mail valide.");
  if (phone.length > 40) throw apiError(400, "Le numéro de téléphone est trop long.");
  checkNewPassword(password);
  const hashedPassword = await passwordHash(password);

  const code = await transaction(async (client) => {
    // An unconfirmed registration can be replaced, so nobody can reserve someone else's address with their own password.
    const result = await client.query(
      `INSERT INTO users (email, name, phone, password_hash)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE
         SET name = EXCLUDED.name, phone = EXCLUDED.phone,
             password_hash = EXCLUDED.password_hash, updated_at = NOW()
         WHERE users.email_verified_at IS NULL AND users.role = 'customer'
       RETURNING id`,
      [email, name, phone || null, hashedPassword],
    );
    if (result.rowCount === 0)
      throw apiError(409, "Un compte existe déjà avec cette adresse e-mail.");
    return createEmailVerification(client, result.rows[0].id, email);
  });

  let emailSent;
  try {
    emailSent = await mailer.sendEmailVerification(email, name, code, req.get("X-Site-Language"));
  } catch (error) {
    console.error("Envoi de l'e-mail de confirmation impossible :", error.message);
    throw apiError(
      503,
      "Votre compte a été créé, mais l'e-mail de confirmation n'a pas pu être envoyé. Demandez un nouveau code plus tard.",
    );
  }
  res.status(201).json({ email: email, emailSent: emailSent });
}

async function login(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  const password = req.body.password;
  if (!email || typeof password !== "string" || password.length > 200) {
    throw apiError(400, "L'e-mail et le mot de passe sont obligatoires.");
  }
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  const user = result.rows[0];
  const storedHash = user ? user.password_hash : await unknownAccountHash;
  const passwordMatches = await verifyPassword(password, storedHash);
  if (!user || user.disabled_at || !passwordMatches)
    throw apiError(401, "E-mail ou mot de passe incorrect.");
  if (!user.email_verified_at)
    throw apiError(403, "Confirmez ton adresse e-mail avant de te connecter.");

  const token = randomToken();
  const csrfToken = randomToken();
  await pool.query("DELETE FROM sessions WHERE expires_at <= NOW()");
  await pool.query(
    `INSERT INTO sessions (user_id, token_hash, csrf_token, expires_at)
     VALUES ($1, $2, $3, NOW() + $4::integer * INTERVAL '1 day')`,
    [user.id, hashToken(token), csrfToken, sessionDays],
  );
  res.cookie(sessionCookie, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: sessionDays * 24 * 60 * 60 * 1000,
  });
  res.json({ user: cleanUser(user), csrfToken: csrfToken });
}

async function verifyEmail(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  const code = cleanText(req.body.code);
  const password = req.body.password;
  if (!isEmail(email) || code.length !== codeLength) throw apiError(400, invalidCode);
  await pool.query("UPDATE email_verifications SET attempts = attempts + 1 WHERE email = $1", [
    email,
  ]);

  await transaction(async (client) => {
    const result = await client.query(
      `SELECT v.user_id, u.password_hash, u.email_verified_at
       FROM email_verifications v JOIN users u ON u.id = v.user_id
       WHERE v.email = $1 AND v.code_hash = $2 AND v.attempts <= $3
         AND v.expires_at > NOW() AND u.disabled_at IS NULL`,
      [email, hashCode(email, code), maxAttempts],
    );
    if (result.rowCount === 0) throw apiError(400, invalidCode);
    const verification = result.rows[0];
    // A new account is only activated by the person who chose its password, not by whoever reads the mailbox.
    if (!verification.email_verified_at) {
      const passwordMatches =
        typeof password === "string" &&
        (await verifyPassword(password, verification.password_hash));
      if (!passwordMatches) {
        throw apiError(
          400,
          "Le mot de passe ne correspond pas à cette inscription. Créez de nouveau votre compte.",
        );
      }
    }
    await client.query(
      "UPDATE users SET email = $1, email_verified_at = NOW(), updated_at = NOW() WHERE id = $2",
      [email, verification.user_id],
    );
    await revokeAccess(client, verification.user_id);
  });
  res.clearCookie(sessionCookie);
  res.json({ email: email });
}

async function resendEmailVerification(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  if (!isEmail(email)) throw apiError(400, "Saisissez une adresse e-mail valide.");
  const result = await pool.query(
    "SELECT id, name FROM users WHERE email = $1 AND email_verified_at IS NULL AND disabled_at IS NULL",
    [email],
  );
  // The answer is the same whether or not the account exists, so the form does not reveal who is registered.
  if (result.rowCount > 0) {
    const user = result.rows[0];
    const code = await createEmailVerification(pool, user.id, email);
    try {
      await mailer.sendEmailVerification(email, user.name, code, req.get("X-Site-Language"));
    } catch (error) {
      console.error("Envoi de l'e-mail de confirmation impossible :", error.message);
    }
  }
  res.json({ ok: true });
}

async function requestPasswordReset(req, res) {
  const email = cleanText(req.body.email).toLowerCase();
  if (!isEmail(email)) throw apiError(400, "Saisissez une adresse e-mail valide.");
  const result = await pool.query(
    "SELECT id, name FROM users WHERE email = $1 AND email_verified_at IS NOT NULL AND disabled_at IS NULL",
    [email],
  );
  if (result.rowCount > 0) {
    const user = result.rows[0];
    const token = randomToken();
    await pool.query("DELETE FROM password_resets WHERE user_id = $1", [user.id]);
    await pool.query(
      "INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES ($1, $2, NOW() + INTERVAL '1 hour')",
      [user.id, hashToken(token)],
    );
    try {
      await mailer.sendPasswordReset(
        email,
        user.name,
        appUrl + "/reset-password.html?token=" + token,
        req.get("X-Site-Language"),
      );
    } catch (error) {
      console.error("Envoi de l'e-mail de réinitialisation impossible :", error.message);
    }
  }
  res.json({ ok: true });
}

async function resetPassword(req, res) {
  const token = req.body.token;
  const password = req.body.password;
  if (typeof token !== "string" || token.length !== 64) throw apiError(400, invalidLink);
  checkNewPassword(password);
  const hashedPassword = await passwordHash(password);

  await transaction(async (client) => {
    const result = await client.query(
      "SELECT user_id FROM password_resets WHERE token_hash = $1 AND expires_at > NOW()",
      [hashToken(token)],
    );
    if (result.rowCount === 0) throw apiError(400, invalidLink);
    const userId = result.rows[0].user_id;
    await client.query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [
      hashedPassword,
      userId,
    ]);
    await revokeAccess(client, userId);
  });
  res.clearCookie(sessionCookie);
  res.json({ ok: true });
}

function currentUser(req, res) {
  res.json({ user: cleanUser(req.user), csrfToken: req.user.csrf_token });
}

async function logout(req, res) {
  await pool.query("DELETE FROM sessions WHERE id = $1", [req.user.session_id]);
  res.clearCookie(sessionCookie);
  res.status(204).end();
}

module.exports = {
  register,
  login,
  verifyEmail,
  resendEmailVerification,
  requestPasswordReset,
  resetPassword,
  currentUser,
  logout,
};
