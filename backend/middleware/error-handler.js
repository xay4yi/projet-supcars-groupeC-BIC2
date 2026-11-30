const multer = require("multer");

// Errors raised by PostgreSQL when a value sent by the visitor is refused.
const databaseErrors = {
  23505: [409, "Un enregistrement avec ces informations existe déjà."],
  23503: [409, "Cet élément est encore utilisé ailleurs et ne peut pas être supprimé."],
  "22P02": [400, "La requête contient un identifiant ou une valeur invalide."],
  22007: [400, "La requête contient une date invalide."],
  22008: [400, "La requête contient une date invalide."],
};

function notFound(req, res) {
  if (req.path.startsWith("/api/")) {
    res.status(404).json({ error: "Cette route de l'API n'existe pas." });
  } else {
    res.status(404).send("Page introuvable");
  }
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({ error: "Chaque photo doit peser 5 Mo au maximum." });
    } else {
      res.status(400).json({ error: "L'envoi des photos est invalide." });
    }
    return;
  }
  if (databaseErrors[error.code]) {
    const [status, message] = databaseErrors[error.code];
    res.status(status).json({ error: message });
    return;
  }
  if (error.type === "entity.parse.failed" || error.type === "entity.too.large") {
    res.status(400).json({ error: "Le contenu de la requête est invalide ou trop volumineux." });
    return;
  }
  if (error.status && error.status < 500) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ error: "Une erreur inattendue s'est produite sur le serveur." });
}

module.exports = { notFound, errorHandler };
