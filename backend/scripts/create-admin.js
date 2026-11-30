require("../config/load-environment");

const readline = require("node:readline/promises");
const { pool, transaction } = require("../db/pool");
const { revokeAccess } = require("../lib/account-access");
const { passwordHash } = require("../utils/security");
const { isEmail } = require("../utils/validation");

async function createAdmin() {
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const email = (await terminal.question("E-mail de l'administrateur : ")).trim().toLowerCase();
    if (!isEmail(email)) throw new Error("Cette adresse e-mail n'est pas valide.");

    const existing = await pool.query("SELECT role FROM users WHERE email = $1", [email]);
    if (existing.rowCount > 0) {
      console.log("Un compte utilise déjà cette adresse. Il deviendra administrateur,");
      console.log("son mot de passe sera remplacé et il sera déconnecté.");
      const answer = await terminal.question("Tapez oui pour continuer : ");
      if (answer.trim().toLowerCase() !== "oui") throw new Error("Création annulée.");
    }

    const name = (await terminal.question("Nom affiché : ")).trim();
    if (name.length < 2 || name.length > 100)
      throw new Error("Le nom doit contenir entre 2 et 100 caractères.");
    const password = await terminal.question(
      "Mot de passe (12 caractères minimum) : ",
    );
    if (password.length < 12)
      throw new Error("Le mot de passe doit contenir au moins 12 caractères.");
    const hashedPassword = await passwordHash(password);

    await transaction(async (client) => {
      const result = await client.query(
        `INSERT INTO users (email, name, password_hash, role, email_verified_at)
         VALUES ($1, $2, $3, 'admin', NOW())
         ON CONFLICT (email) DO UPDATE
           SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'admin',
               email_verified_at = NOW(), disabled_at = NULL, updated_at = NOW()
         RETURNING id`,
        [email, name, hashedPassword],
      );
      // Sessions opened before the promotion must not become administrator sessions.
      await revokeAccess(client, result.rows[0].id);
    });
    console.log("Compte administrateur prêt : " + email);
  } finally {
    terminal.close();
  }
}

createAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
