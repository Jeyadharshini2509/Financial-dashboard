/**
 * Dashboard Analytics Service
 * Aggregates financial records into summary-level data for dashboard APIs.
 *
 * All functions operate only on non-deleted records.
 */

const db = require("../utils/db");

function activeRecords() {
  return db.find("records", (r) => !r.isDeleted);
}

/**
 * Overall summary: total income, total expenses, net balance
 */
function getSummary({ startDate, endDate } = {}) {
  let records = activeRecords();

  if (startDate) records = records.filter((r) => r.date >= startDate);
  if (endDate) records = records.filter((r) => r.date <= endDate);

  let totalIncome = 0;
  let totalExpenses = 0;

  for (const r of records) {
    if (r.type === "income") totalIncome += r.amount;
    else totalExpenses += r.amount;
  }

  return {
    totalIncome: round(totalIncome),
    totalExpenses: round(totalExpenses),
    netBalance: round(totalIncome - totalExpenses),
    recordCount: records.length,
  };
}

/**
 * Category-wise totals broken down by type
 */
function getCategoryBreakdown({ type, startDate, endDate } = {}) {
  let records = activeRecords();

  if (type) records = records.filter((r) => r.type === type);
  if (startDate) records = records.filter((r) => r.date >= startDate);
  if (endDate) records = records.filter((r) => r.date <= endDate);

  const map = {};
  for (const r of records) {
    const key = `${r.type}:${r.category}`;
    if (!map[key]) map[key] = { type: r.type, category: r.category, total: 0, count: 0 };
    map[key].total += r.amount;
    map[key].count += 1;
  }

  return Object.values(map)
    .map((v) => ({ ...v, total: round(v.total) }))
    .sort((a, b) => b.total - a.total);
}

/**
 * Monthly trends: income vs expense totals per month (YYYY-MM)
 */
function getMonthlyTrends({ months = 12 } = {}) {
  const records = activeRecords();

  // Determine date range
  const now = new Date();
  const buckets = {};

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets[key] = { month: key, income: 0, expenses: 0, net: 0 };
  }

  for (const r of records) {
    const month = r.date.substring(0, 7); // YYYY-MM
    if (!buckets[month]) continue;
    if (r.type === "income") buckets[month].income += r.amount;
    else buckets[month].expenses += r.amount;
  }

  return Object.values(buckets).map((b) => ({
    ...b,
    income: round(b.income),
    expenses: round(b.expenses),
    net: round(b.income - b.expenses),
  }));
}

/**
 * Weekly trends for the last N weeks
 */
function getWeeklyTrends({ weeks = 8 } = {}) {
  const records = activeRecords();
  const buckets = {};

  for (let i = weeks - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i * 7);
    const weekStart = getWeekStart(d);
    buckets[weekStart] = { weekStart, income: 0, expenses: 0, net: 0 };
  }

  for (const r of records) {
    const weekStart = getWeekStart(new Date(r.date));
    if (!buckets[weekStart]) continue;
    if (r.type === "income") buckets[weekStart].income += r.amount;
    else buckets[weekStart].expenses += r.amount;
  }

  return Object.values(buckets).map((b) => ({
    ...b,
    income: round(b.income),
    expenses: round(b.expenses),
    net: round(b.income - b.expenses),
  }));
}

/**
 * Recent activity: last N records sorted by date desc
 */
function getRecentActivity({ limit = 10 } = {}) {
  return activeRecords()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
}

/**
 * Top spending categories for expenses
 */
function getTopCategories({ limit = 5, type = "expense", startDate, endDate } = {}) {
  const breakdown = getCategoryBreakdown({ type, startDate, endDate });
  return breakdown.slice(0, limit);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function round(n) {
  return Math.round(n * 100) / 100;
}

function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun
  d.setDate(d.getDate() - day);
  return d.toISOString().split("T")[0];
}

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
  getTopCategories,
};
