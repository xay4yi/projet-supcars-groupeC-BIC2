const app = require("./app");

if (!process.env.DATABASE_URL) {
  console.error("Impossible de démarrer SupCars : DATABASE_URL est absent du fichier .env.");
  process.exit(1);
}

const port = Number(process.env.PORT) || 8765;
const host = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
const server = app.listen(port, host, () => {
  console.log("SupCars est disponible sur http://127.0.0.1:" + port + "/");
});

server.on("error", (error) => {
  console.error("Impossible de démarrer SupCars : " + error.message);
  process.exit(1);
});
