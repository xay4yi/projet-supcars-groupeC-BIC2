const express = require("express");
const adminRoutes = require("./admin-routes");
const authRoutes = require("./auth-routes");
const bookingsRoutes = require("./bookings-routes");
const carsRoutes = require("./cars-routes");
const publicRoutes = require("./public-routes");
const usersRoutes = require("./users-routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/cars", carsRoutes);
router.use("/bookings", bookingsRoutes);
router.use("/public", publicRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
