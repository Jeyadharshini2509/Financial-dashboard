/**
 * Validation middleware helpers using express-validator.
 * Each exported object is an array of validation rules to use as route middleware.
 */

const { body, query, param, validationResult } = require("express-validator");
const { validationError } = require("../utils/response");
const { ROLES } = require("../models/user.model");
const { TRANSACTION_TYPES } = require("../models/record.model");

/**
 * Run after validation rules. Collects errors and returns 422 if any.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return validationError(
      res,
      errors.array().map((e) => ({ field: e.path, message: e.msg }))
    );
  }
  next();
}

// ── Auth ──────────────────────────────────────────────────────────────────────

const loginRules = [
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  validate,
];

// ── Users ─────────────────────────────────────────────────────────────────────

const createUserRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage(`Role must be one of: ${Object.values(ROLES).join(", ")}`),
  validate,
];

const updateUserRules = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").optional().isEmail().normalizeEmail().withMessage("Valid email required"),
  body("role")
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage(`Role must be one of: ${Object.values(ROLES).join(", ")}`),
  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be 'active' or 'inactive'"),
  validate,
];

// ── Records ───────────────────────────────────────────────────────────────────

const createRecordRules = [
  body("amount")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be a positive number"),
  body("type")
    .isIn(Object.values(TRANSACTION_TYPES))
    .withMessage(`Type must be one of: ${Object.values(TRANSACTION_TYPES).join(", ")}`),
  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required"),
  body("date")
    .isISO8601()
    .toDate()
    .withMessage("Date must be a valid ISO date (YYYY-MM-DD)"),
  body("notes").optional().isString(),
  validate,
];

const updateRecordRules = [
  body("amount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be a positive number"),
  body("type")
    .optional()
    .isIn(Object.values(TRANSACTION_TYPES))
    .withMessage(`Type must be one of: ${Object.values(TRANSACTION_TYPES).join(", ")}`),
  body("category").optional().trim().notEmpty().withMessage("Category cannot be empty"),
  body("date").optional().isISO8601().toDate().withMessage("Date must be a valid ISO date"),
  body("notes").optional().isString(),
  validate,
];

const recordFilterRules = [
  query("type")
    .optional()
    .isIn(Object.values(TRANSACTION_TYPES))
    .withMessage("Invalid type filter"),
  query("startDate").optional().isISO8601().withMessage("startDate must be YYYY-MM-DD"),
  query("endDate").optional().isISO8601().withMessage("endDate must be YYYY-MM-DD"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be 1-100"),
  validate,
];

module.exports = {
  loginRules,
  createUserRules,
  updateUserRules,
  createRecordRules,
  updateRecordRules,
  recordFilterRules,
};
