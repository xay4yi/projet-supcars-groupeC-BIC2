const express = require("express");
const bookingsController = require("../controllers/bookings-controller");
const { requireUser } = require("../middleware/authentication");
const { validateIdParam } = require("../utils/validation");

const router = express.Router();
router.param("id", validateIdParam);
router.use(requireUser);

router.get("/", bookingsController.listMine);
router.post("/", bookingsController.create);
router.patch("/:id", bookingsController.cancelMine);

module.exports = router;
