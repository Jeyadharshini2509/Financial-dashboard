/**
 * User Routes (admin-only)
 *
 * POST   /api/users           - create user
 * GET    /api/users           - list users
 * GET    /api/users/:id       - get user
 * PUT    /api/users/:id       - update user
 * DELETE /api/users/:id       - delete user
 */

const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const { createUserRules, updateUserRules } = require("../middleware/validate");
const { registerUser } = require("../services/auth.service");
const { getAllUsers, getUserById, updateUser, deleteUser } = require("../services/user.service");
const { PERMISSIONS } = require("../models/user.model");
const { success, created, error, notFound } = require("../utils/response");

// All user routes require authentication + admin permission
const adminOnly = [authenticate, authorize(PERMISSIONS.MANAGE_USERS)];
const viewUsers = [authenticate, authorize(PERMISSIONS.VIEW_USERS)];

// POST /api/users - create new user (admin only)
router.post("/", adminOnly, createUserRules, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await registerUser({ name, email, password, role });
    return created(res, user, "User created successfully");
  } catch (err) {
    return error(res, err.message, err.status || 500);
  }
});

// GET /api/users - list all users (admin only)
router.get("/", viewUsers, (req, res) => {
  try {
    const { page = 1, limit = 20, role, status } = req.query;
    const result = getAllUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      role,
      status,
    });
    return success(res, result);
  } catch (err) {
    return error(res, err.message, err.status || 500);
  }
});

// GET /api/users/:id - get user by id (admin only)
router.get("/:id", viewUsers, (req, res) => {
  const user = getUserById(req.params.id);
  if (!user) return notFound(res, "User");
  return success(res, user);
});

// PUT /api/users/:id - update user (admin only)
router.put("/:id", adminOnly, updateUserRules, async (req, res) => {
  try {
    const updated = await updateUser(req.params.id, req.body);
    return success(res, updated, "User updated successfully");
  } catch (err) {
    return error(res, err.message, err.status || 500);
  }
});

// DELETE /api/users/:id - delete user (admin only)
router.delete("/:id", adminOnly, (req, res) => {
  try {
    deleteUser(req.params.id, req.user.id);
    return success(res, null, "User deleted successfully");
  } catch (err) {
    return error(res, err.message, err.status || 500);
  }
});

module.exports = router;
