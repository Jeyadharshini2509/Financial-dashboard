/**
 * Finance Dashboard API Server
 * Entry point — wires up middleware, routes, and starts the HTTP server.
 */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const fs = require("fs");

const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const recordRoutes = require("./src/routes/record.routes");
const dashboardRoutes = require("./src/routes/dashboard.routes");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Ensure data directory exists ───────────────────────────────────────────────
const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// ── Global Middleware ──────────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false })); // security headers
app.use(cors()); // allow all origins (tighten in prod)
app.use(express.json()); // parse JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev")); // request logging

// ── Static frontend ────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "public")));

// ── API Routes ─────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ── Health check ───────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    },
  });
});

// ── API 404 handler ────────────────────────────────────────────────────────────
app.use("/api/{*splat}", (req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── SPA fallback for non-API routes ───────────────────────────────────────────
app.get("{*splat}", (req, res) => {
  const indexPath = path.join(__dirname, "public", "index.html");
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send("Frontend not found. Run the API at /api/*");
  }
});

// ── Global error handler ───────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
});

// ── Start server ───────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Finance Dashboard API running at http://localhost:${PORT}`);
  console.log(`📊 Dashboard UI:    http://localhost:${PORT}`);
  console.log(`🔗 API base:        http://localhost:${PORT}/api`);
  console.log(`❤️  Health check:   http://localhost:${PORT}/api/health`);
  console.log(`\n📋 Quick start:`);
  console.log(`   1. Run seed:  node src/utils/seed.js`);
  console.log(`   2. Login:     POST /api/auth/login`);
  console.log(`                 { "email": "admin@demo.com", "password": "admin123" }\n`);
});

module.exports = app;
