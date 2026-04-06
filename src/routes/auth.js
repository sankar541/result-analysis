const express = require("express");
const router = express.Router();

const { signup, login, logout } = require("../controllers/auth");
const validateRequest = require("../middleware/validateRequest");
const {
  signupSchema,
  loginSchema,
} = require("../validators/authValidator");

// Signup
router.post("/signup", validateRequest(signupSchema), signup);

// Login
router.post("/login", validateRequest(loginSchema), login);

// Logout
router.post("/logout", logout);

module.exports = router;