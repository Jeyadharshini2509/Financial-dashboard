/**
 * Seed Script
 * Populates the local JSON database with demo users and financial records.
 * Run: node src/utils/seed.js
 *
 * Demo credentials:
 *   admin@demo.com   / admin123   (admin)
 *   analyst@demo.com / analyst123 (analyst)
 *   viewer@demo.com  / viewer123  (viewer)
 */

const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const fs = require("fs");

const DATA_DIR = path.join(__dirname, "../../data");

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

async function seed() {
  console.log("🌱 Seeding database...");

  // ── Users ──────────────────────────────────────────────────────────────────

  const adminId = uuidv4();
  const analystId = uuidv4();
  const viewerId = uuidv4();

  const users = [
    {
      id: adminId,
      name: "Alice Admin",
      email: "admin@demo.com",
      passwordHash: await bcrypt.hash("admin123", 10),
      role: "admin",
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: analystId,
      name: "Bob Analyst",
      email: "analyst@demo.com",
      passwordHash: await bcrypt.hash("analyst123", 10),
      role: "analyst",
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: viewerId,
      name: "Carol Viewer",
      email: "viewer@demo.com",
      passwordHash: await bcrypt.hash("viewer123", 10),
      role: "viewer",
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  fs.writeFileSync(path.join(DATA_DIR, "users.json"), JSON.stringify(users, null, 2));
  console.log("✅ Users seeded:", users.map((u) => u.email).join(", "));

  // ── Financial Records ──────────────────────────────────────────────────────

  const categories = {
    income: ["salary", "freelance", "investment", "refund"],
    expense: ["food", "rent", "utilities", "transport", "entertainment", "healthcare", "shopping"],
  };

  function randomDate(monthsBack) {
    const d = new Date();
    d.setMonth(d.getMonth() - Math.floor(Math.random() * monthsBack));
    d.setDate(Math.floor(Math.random() * 28) + 1);
    return d.toISOString().split("T")[0];
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const records = [];

  // Add consistent monthly salary income
  for (let i = 0; i < 12; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    d.setDate(1);
    records.push({
      id: uuidv4(),
      amount: 5000 + Math.random() * 500,
      type: "income",
      category: "salary",
      date: d.toISOString().split("T")[0],
      notes: "Monthly salary",
      createdBy: adminId,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  // Random transactions over 12 months
  for (let i = 0; i < 80; i++) {
    const type = Math.random() > 0.35 ? "expense" : "income";
    const cat = pick(categories[type]);
    let amount;
    if (type === "income") {
      amount = cat === "freelance" ? 200 + Math.random() * 1800 : 50 + Math.random() * 500;
    } else {
      amount = cat === "rent" ? 1200 + Math.random() * 300 : 20 + Math.random() * 300;
    }
    records.push({
      id: uuidv4(),
      amount: Math.round(amount * 100) / 100,
      type,
      category: cat,
      date: randomDate(12),
      notes: `${cat} transaction`,
      createdBy: adminId,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  fs.writeFileSync(path.join(DATA_DIR, "records.json"), JSON.stringify(records, null, 2));
  console.log(`✅ ${records.length} financial records seeded`);

  console.log("\n📋 Demo credentials:");
  console.log("  admin@demo.com   / admin123   (admin - full access)");
  console.log("  analyst@demo.com / analyst123 (analyst - read + analytics)");
  console.log("  viewer@demo.com  / viewer123  (viewer - read only)");
  console.log("\n🚀 Run the server: npm start");
}

seed().catch(console.error);
