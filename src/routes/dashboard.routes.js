/**
 * Dashboard Routes (analyst+)
 *
 * GET /api/dashboard/summary           - totals: income, expenses, net
 * GET /api/dashboard/categories        - category-wise breakdown
 * GET /api/dashboard/trends/monthly    - monthly income vs expenses
 * GET /api/dashboard/trends/weekly     - weekly income vs expenses
 * GET /api/dashboard/recent            - recent activity
 * GET /api/dashboard/top-categories   - top spending/earning categories
 */

const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getWeeklyTrends,
  getRecentActivity,
  getTopCategories,
} = require("../services/dashboard.service");
const { PERMISSIONS } = require("../models/user.model");
const { success, error } = require("../utils/response");

// All dashboard routes require analyst or admin role
const dashboardAccess = [authenticate, authorize(PERMISSIONS.VIEW_SUMMARIES)];

// GET /api/dashboard/summary
router.get("/summary", dashboardAccess, (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    return success(res, getSummary({ startDate, endDate }));
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// GET /api/dashboard/categories
router.get("/categories", dashboardAccess, (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    return success(res, getCategoryBreakdown({ type, startDate, endDate }));
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// GET /api/dashboard/trends/monthly
router.get("/trends/monthly", dashboardAccess, (req, res) => {
  try {
    const { months = 12 } = req.query;
    return success(res, getMonthlyTrends({ months: parseInt(months) }));
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// GET /api/dashboard/trends/weekly
router.get("/trends/weekly", dashboardAccess, (req, res) => {
  try {
    const { weeks = 8 } = req.query;
    return success(res, getWeeklyTrends({ weeks: parseInt(weeks) }));
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// GET /api/dashboard/recent
router.get("/recent", dashboardAccess, (req, res) => {
  try {
    const { limit = 10 } = req.query;
    return success(res, getRecentActivity({ limit: parseInt(limit) }));
  } catch (err) {
    return error(res, err.message, 500);
  }
});

// GET /api/dashboard/top-categories
router.get("/top-categories", dashboardAccess, (req, res) => {
  try {
    const { limit = 5, type = "expense", startDate, endDate } = req.query;
    return success(res, getTopCategories({ limit: parseInt(limit), type, startDate, endDate }));
  } catch (err) {
    return error(res, err.message, 500);
  }
});

module.exports = router;
