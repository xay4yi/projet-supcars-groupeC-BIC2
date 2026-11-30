const express = require("express");
const adminController = require("../controllers/admin-controller");
const bookingsController = require("../controllers/bookings-controller");
const carsController = require("../controllers/cars-controller");
const contactController = require("../controllers/contact-controller");
const { requireAdmin, requireUser } = require("../middleware/authentication");
const { carImages } = require("../middleware/image-upload");
const { validateIdParam } = require("../utils/validation");

const router = express.Router();
router.param("id", validateIdParam);

// Every route below is reserved to a signed-in administrator.
router.use(requireUser, requireAdmin);

router.get("/dashboard", adminController.getDashboard);
router.get("/calendar", bookingsController.listCalendar);

router.get("/cars", carsController.listAdmin);
router.post("/cars", carImages, carsController.create);
router.patch("/cars/order", carsController.updateOrder);
router.put("/cars/:id", carImages, carsController.update);
router.patch("/cars/:id/availability", carsController.updateAvailability);
router.delete("/cars/:id", carsController.remove);

router.get("/bookings", bookingsController.listAdmin);
router.patch("/bookings/:id", bookingsController.updateAdmin);

router.get("/users", adminController.listUsers);
router.patch("/users/:id", adminController.updateUser);
router.delete("/users/:id", adminController.deleteUser);

router.get("/messages", contactController.listAdmin);
router.delete("/messages/:id", contactController.removeAdmin);

module.exports = router;
