const express = require("express");
const carsController = require("../controllers/cars-controller");
const { validateIdParam } = require("../utils/validation");

const router = express.Router();
router.param("id", validateIdParam);

router.get("/", carsController.listPublic);
router.get("/:id", carsController.getPublic);
router.get("/:id/availability", carsController.getAvailability);

module.exports = router;
