/**
 * User Model
 *
 * Roles:
 *   viewer   - read-only access to dashboard data
 *   analyst  - read records + analytics/summaries
 *   admin    - full management: records, users, everything
 *
 * Permissions matrix:
 *   Action                 | viewer | analyst | admin
 *   ---------------------- | ------ | ------- | -----
 *   View dashboard         |   ✓    |    ✓    |   ✓
 *   View records           |   ✓    |    ✓    |   ✓
 *   View summaries         |   ✗    |    ✓    |   ✓
 *   Create records         |   ✗    |    ✗    |   ✓
 *   Update records         |   ✗    |    ✗    |   ✓
 *   Delete records         |   ✗    |    ✗    |   ✓
 *   View users             |   ✗    |    ✗    |   ✓
 *   Manage users           |   ✗    |    ✗    |   ✓
 */

const ROLES = {
  VIEWER: "viewer",
  ANALYST: "analyst",
  ADMIN: "admin",
};

const PERMISSIONS = {
  VIEW_DASHBOARD: "view_dashboard",
  VIEW_RECORDS: "view_records",
  VIEW_SUMMARIES: "view_summaries",
  CREATE_RECORDS: "create_records",
  UPDATE_RECORDS: "update_records",
  DELETE_RECORDS: "delete_records",
  VIEW_USERS: "view_users",
  MANAGE_USERS: "manage_users",
};

const ROLE_PERMISSIONS = {
  [ROLES.VIEWER]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_RECORDS,
  ],
  [ROLES.ANALYST]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_RECORDS,
    PERMISSIONS.VIEW_SUMMARIES,
  ],
  [ROLES.ADMIN]: Object.values(PERMISSIONS), // all permissions
};

function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}

function createUser({ id, name, email, passwordHash, role = ROLES.VIEWER, status = "active" }) {
  return {
    id,
    name,
    email,
    passwordHash,
    role,
    status, // active | inactive
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

module.exports = { ROLES, PERMISSIONS, ROLE_PERMISSIONS, hasPermission, createUser };
