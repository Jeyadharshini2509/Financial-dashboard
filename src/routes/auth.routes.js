/**
 * Auth Routes
 * POST /api/auth/login   - login and get JWT
 * GET  /api/auth/me      - get current user profile
 */

const router = require("express").Router();
const { login } = require("../services/auth.service");
const { authenticate } = require("../middleware/auth");
const { loginRules } = require("../middleware/validate");
const { success, error } = require("../utils/response");

// POST /api/auth/login
router.post("/login", loginRules, async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await login(email, password);
    return success(res, result, "Login successful");
  } catch (err) {
    return error(res, err.message, err.status || 500);
  }
});

// GET /api/auth/me  - protected
router.get("/me", authenticate, (req, res) => {
  return success(res, req.user);
});

module.exports = router;
