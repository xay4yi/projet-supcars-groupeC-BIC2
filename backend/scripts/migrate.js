require("../config/load-environment");

const fs = require("node:fs");
const path = require("node:path");
const { pool } = require("../db/pool");

async function migrate() {
  const schema = fs.readFileSync(path.join(__dirname, "..", "db", "schema.sql"), "utf8");
  await pool.query(schema);
  console.log("Les tables de la base de données sont prêtes.");
}

migrate()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
