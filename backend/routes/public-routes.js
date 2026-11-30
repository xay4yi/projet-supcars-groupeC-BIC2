const express = require("express");
const contactController = require("../controllers/contact-controller");
const translationController = require("../controllers/translation-controller");
const { limiter } = require("../middleware/rate-limit");

const router = express.Router();

router.post(
  "/feedback",
  limiter(10, "Trop de messages envoyés. Réessayez dans quelques minutes."),
  contactController.create,
);
router.post(
  "/car-translation",
  limiter(300, "Trop de demandes. Réessayez dans quelques minutes."),
  translationController.translateCarText,
);

module.exports = router;
