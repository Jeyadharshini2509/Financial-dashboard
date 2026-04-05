# FinVault — Finance Dashboard API

A role-based finance dashboard backend built with **Node.js + Express**, using a **local JSON file store** for persistence. Includes a full-featured frontend dashboard.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Seed demo data (users + 92 financial records)
npm run seed

# 3. Start server
npm start
# → http://localhost:3000
```

### Demo Credentials

| Role     | Email                | Password    | Access                              |
|----------|----------------------|-------------|-------------------------------------|
| Admin    | admin@demo.com       | admin123    | Full access — records, users, analytics |
| Analyst  | analyst@demo.com     | analyst123  | Read records + dashboard analytics  |
| Viewer   | viewer@demo.com      | viewer123   | Read records only                   |

---

## Project Structure

```
finance-dashboard/
├── server.js                   # Express app entry point
├── data/                       # JSON file storage (auto-created)
│   ├── users.json
│   └── records.json
├── public/
│   └── index.html              # Frontend dashboard SPA
└── src/
    ├── routes/
    │   ├── auth.routes.js      # POST /api/auth/login, GET /api/auth/me
    │   ├── user.routes.js      # CRUD /api/users (admin only)
    │   ├── record.routes.js    # CRUD /api/records (role-gated)
    │   └── dashboard.routes.js # GET /api/dashboard/* (analyst+)
    ├── services/
    │   ├── auth.service.js     # Login, JWT generation, user registration
    │   ├── user.service.js     # User CRUD business logic
    │   ├── record.service.js   # Record CRUD + filtering
    │   └── dashboard.service.js# Aggregations: totals, trends, categories
    ├── middleware/
    │   ├── auth.js             # JWT authenticate + authorize(permission)
    │   └── validate.js         # express-validator rule sets
    ├── models/
    │   ├── user.model.js       # Roles, permissions matrix, createUser()
    │   └── record.model.js     # Transaction types, createRecord()
    └── utils/
        ├── db.js               # JSON file storage engine (find/insert/update/delete)
        ├── response.js         # Standardized API response helpers
        └── seed.js             # Demo data seed script
```

---

## API Reference

All responses follow the shape:
```json
{ "success": true, "data": { ... } }
{ "success": false, "error": "message", "details": [...] }
```

### Auth

| Method | Endpoint         | Auth | Description          |
|--------|-----------------|------|----------------------|
| POST   | /api/auth/login | —    | Login, returns JWT   |
| GET    | /api/auth/me    | ✓    | Current user profile |

**Login body:**
```json
{ "email": "admin@demo.com", "password": "admin123" }
```

---

### Users (Admin only)

| Method | Endpoint       | Permission    | Description        |
|--------|---------------|---------------|--------------------|
| POST   | /api/users    | manage_users  | Create user        |
| GET    | /api/users    | view_users    | List users         |
| GET    | /api/users/:id| view_users    | Get user by ID     |
| PUT    | /api/users/:id| manage_users  | Update user        |
| DELETE | /api/users/:id| manage_users  | Delete user        |

**Create user body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "analyst"
}
```

**Query params for GET /api/users:** `?role=analyst&status=active&page=1&limit=20`

---

### Financial Records

| Method | Endpoint          | Permission      | Description              |
|--------|------------------|-----------------|--------------------------|
| GET    | /api/records      | view_records    | List records (paginated) |
| POST   | /api/records      | create_records  | Create record            |
| GET    | /api/records/:id  | view_records    | Get record by ID         |
| PUT    | /api/records/:id  | update_records  | Update record            |
| DELETE | /api/records/:id  | delete_records  | Soft-delete record       |

**Create/update record body:**
```json
{
  "amount": 2500.00,
  "type": "income",
  "category": "freelance",
  "date": "2026-04-01",
  "notes": "Client project payment"
}
```

**Filter params for GET /api/records:**
```
?type=expense
?category=food
?startDate=2026-01-01&endDate=2026-03-31
?page=1&limit=20
?sortBy=amount&sortOrder=desc
```

---

### Dashboard Analytics (Analyst + Admin)

| Method | Endpoint                         | Description              |
|--------|----------------------------------|--------------------------|
| GET    | /api/dashboard/summary           | Income, expenses, net    |
| GET    | /api/dashboard/categories        | Category-wise totals     |
| GET    | /api/dashboard/trends/monthly    | Monthly income vs expense|
| GET    | /api/dashboard/trends/weekly     | Weekly income vs expense |
| GET    | /api/dashboard/recent            | Recent transactions      |
| GET    | /api/dashboard/top-categories    | Top spending categories  |

**Query params:**
- `/summary?startDate=2026-01-01&endDate=2026-12-31`
- `/trends/monthly?months=12`
- `/trends/weekly?weeks=8`
- `/recent?limit=10`
- `/top-categories?type=expense&limit=5`

---

## Roles & Permissions

```
Permission            | viewer | analyst | admin
--------------------- | ------ | ------- | -----
view_dashboard        |   ✓    |    ✓    |   ✓
view_records          |   ✓    |    ✓    |   ✓
view_summaries        |   ✗    |    ✓    |   ✓
create_records        |   ✗    |    ✗    |   ✓
update_records        |   ✗    |    ✗    |   ✓
delete_records        |   ✗    |    ✗    |   ✓
view_users            |   ✗    |    ✗    |   ✓
manage_users          |   ✗    |    ✗    |   ✓
```

Access control is enforced in middleware:
```js
router.post('/records',
  authenticate,                        // verify JWT
  authorize(PERMISSIONS.CREATE_RECORDS), // check role has permission
  createRecordRules,                   // validate input
  handler
);
```

---

## Validation & Errors

- **422 Unprocessable** — Validation failed (field-level error details returned)
- **401 Unauthorized** — Missing or expired JWT
- **403 Forbidden** — Valid JWT but insufficient role
- **404 Not Found** — Resource doesn't exist
- **409 Conflict** — Duplicate email on user creation

Example 422 response:
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    { "field": "amount", "message": "Amount must be a positive number" },
    { "field": "type", "message": "Type must be one of: income, expense" }
  ]
}
```

---

## Design Decisions & Assumptions

1. **JSON file storage** — Chosen for zero-setup simplicity. The `db.js` abstraction layer means swapping to MongoDB/PostgreSQL only requires re-implementing the same interface.

2. **Soft deletes** — Records are marked `isDeleted: true` rather than physically removed, so data can be recovered.

3. **JWT authentication** — 24-hour expiry. Re-fetch of user on every request catches deactivated users immediately.

4. **Role-permission mapping** — Permissions are discrete strings checked by `hasPermission(role, permission)`. Adding a new role or permission is a single file change in `user.model.js`.

5. **Dashboard access** — Viewers see records but not analytics, matching a realistic read-only stakeholder scenario.

6. **No rate limiting** — Skipped for simplicity; would add `express-rate-limit` in production.

7. **Password hashing** — bcrypt with cost factor 10.

---

## GitHub Push

```bash
git init
git add .
git commit -m "feat: finance dashboard API with RBAC, CRUD, analytics"
git remote add origin https://github.com/YOUR_USERNAME/finance-dashboard.git
git push -u origin main
```

---

## Tech Stack

| Layer       | Choice                  |
|-------------|-------------------------|
| Runtime     | Node.js v18+            |
| Framework   | Express 4               |
| Auth        | JWT (jsonwebtoken)      |
| Passwords   | bcryptjs                |
| Validation  | express-validator       |
| Storage     | Local JSON files        |
| IDs         | UUID v4                 |
| Security    | helmet, cors            |
| Logging     | morgan                  |
