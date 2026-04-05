/**
 * Auth Service
 * Handles user registration (by admin), login, and token generation.
 */

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const db = require("../utils/db");
const { createUser, ROLES } = require("../models/user.model");
const { JWT_SECRET } = require("../middleware/auth");

const TOKEN_EXPIRY = "24h";

function generateToken(userId, role) {
  return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

async function login(email, password) {
  const user = db.findOne("users", (u) => u.email === email);

  if (!user) {
    throw { status: 401, message: "Invalid email or password" };
  }

  if (user.status === "inactive") {
    throw { status: 403, message: "Account is deactivated" };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw { status: 401, message: "Invalid email or password" };
  }

  const token = generateToken(user.id, user.role);
  const { passwordHash, ...safeUser } = user;

  return { token, user: safeUser };
}

async function registerUser({ name, email, password, role = ROLES.VIEWER }) {
  // Check for duplicate email
  const existing = db.findOne("users", (u) => u.email === email);
  if (existing) {
    throw { status: 409, message: "A user with this email already exists" };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = createUser({
    id: uuidv4(),
    name,
    email,
    passwordHash,
    role,
  });

  db.insert("users", user);

  const { passwordHash: _, ...safeUser } = user;
  return safeUser;
}

module.exports = { login, registerUser };
