/**
 * User Service
 * Business logic for user management (admin-only operations).
 */

const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const db = require("../utils/db");
const { createUser, ROLES } = require("../models/user.model");

function getAllUsers({ page = 1, limit = 20, role, status } = {}) {
  let users = db.find("users");

  // Filter by role/status if provided
  if (role) users = users.filter((u) => u.role === role);
  if (status) users = users.filter((u) => u.status === status);

  const total = users.length;

  // Pagination
  const start = (page - 1) * limit;
  const paginated = users.slice(start, start + limit);

  // Strip password hashes
  const safe = paginated.map(({ passwordHash, ...u }) => u);

  return {
    users: safe,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

function getUserById(id) {
  const user = db.findOne("users", (u) => u.id === id);
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

async function updateUser(id, changes) {
  const user = db.findOne("users", (u) => u.id === id);
  if (!user) throw { status: 404, message: "User not found" };

  // If email is changing, check for conflicts
  if (changes.email && changes.email !== user.email) {
    const conflict = db.findOne("users", (u) => u.email === changes.email && u.id !== id);
    if (conflict) throw { status: 409, message: "Email already in use" };
  }

  // Hash password if it's being updated
  if (changes.password) {
    changes.passwordHash = await bcrypt.hash(changes.password, 10);
    delete changes.password;
  }

  const updated = db.update("users", (u) => u.id === id, changes);
  const { passwordHash, ...safe } = updated;
  return safe;
}

function deleteUser(id, requesterId) {
  if (id === requesterId) {
    throw { status: 400, message: "You cannot delete your own account" };
  }
  const user = db.findOne("users", (u) => u.id === id);
  if (!user) throw { status: 404, message: "User not found" };

  db.delete("users", (u) => u.id === id);
  return true;
}

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
