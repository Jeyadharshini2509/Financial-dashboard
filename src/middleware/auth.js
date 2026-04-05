/**
 * Authentication & Authorization Middleware
 *
 * authenticate  - verifies JWT, attaches req.user
 * authorize     - checks that req.user has the required permission(s)
 */

const jwt = require("jsonwebtoken");
const { unauthorized, forbidden } = require("../utils/response");
const { hasPermission } = require("../models/user.model");
const db = require("../utils/db");

const JWT_SECRET = process.env.JWT_SECRET || "finance-dashboard-secret-key-dev";

/**
 * Verifies the Bearer token and attaches the full user object to req.user.
 * Returns 401 if missing/invalid/expired.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return unauthorized(res, "No token provided. Include Authorization: Bearer <token>");
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    // Re-fetch user to catch status changes (deactivated users should lose access immediately)
    const user = db.findOne("users", (u) => u.id === payload.userId);

    if (!user) {
      return unauthorized(res, "User no longer exists");
    }

    if (user.status === "inactive") {
      return forbidden(res, "Account is deactivated. Contact an administrator.");
    }

    // Attach user without password hash
    const { passwordHash, ...safeUser } = user;
    req.user = safeUser;

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return unauthorized(res, "Token has expired. Please log in again.");
    }
    return unauthorized(res, "Invalid token.");
  }
}

/**
 * Factory: returns middleware that checks one or more permissions.
 * All listed permissions must be satisfied (AND logic).
 *
 * Usage: router.post('/records', authenticate, authorize('create_records'), handler)
 */
function authorize(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorized(res);
    }

    const missing = permissions.filter((p) => !hasPermission(req.user.role, p));

    if (missing.length > 0) {
      return forbidden(
        res,
        `Your role (${req.user.role}) does not have permission: ${missing.join(", ")}`
      );
    }

    next();
  };
}

/**
 * Optional auth - attaches user if token present but doesn't block if absent.
 * Useful for public routes that behave differently for logged-in users.
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }
  return authenticate(req, res, next);
}

module.exports = { authenticate, authorize, JWT_SECRET };
