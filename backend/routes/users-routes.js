const express = require("express");
const usersController = require("../controllers/users-controller");
const { requireCustomer, requireUser } = require("../middleware/authentication");

const router = express.Router();
router.use(requireUser, requireCustomer);

router.patch("/me", usersController.updateProfile);
router.patch("/me/email", usersController.requestEmailChange);
router.delete("/me", usersController.deleteAccount);

module.exports = router;
