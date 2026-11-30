const express = require("express");
const authController = require("../controllers/auth-controller");
const { requireUser } = require("../middleware/authentication");
const { limiter } = require("../middleware/rate-limit");

const router = express.Router();
const loginLimiter = limiter(30, "Trop de tentatives. Réessaie dans quelques minutes.");
const codeLimiter = limiter(10, "Trop de demandes. Réessaie dans quelques minutes.");
const resetLimiter = limiter(5, "Trop de demandes. Réessaie dans quelques minutes.");

router.post("/register", loginLimiter, authController.register);
router.post("/login", loginLimiter, authController.login);
router.post("/verify-email", codeLimiter, authController.verifyEmail);
router.post("/resend-verification", codeLimiter, authController.resendEmailVerification);
router.post("/forgot-password", resetLimiter, authController.requestPasswordReset);
router.post("/reset-password", loginLimiter, authController.resetPassword);
router.get("/me", requireUser, authController.currentUser);
router.post("/logout", requireUser, authController.logout);

module.exports = router;
