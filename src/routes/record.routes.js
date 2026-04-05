/**
 * Financial Records Routes
 *
 * GET    /api/records          - list records (viewer+)
 * POST   /api/records          - create record (admin only)
 * GET    /api/records/:id      - get single record (viewer+)
 * PUT    /api/records/:id      - update record (admin only)
 * DELETE /api/records/:id      - soft-delete record (admin only)
 */

const router = require("express").Router();
const { authenticate, authorize } = require("../middleware/auth");
const {
  createRecordRules,
  updateRecordRules,
  recordFilterRules,
} = require("../middleware/validate");
const {
  getRecords,
  getRecordById,
  createFinancialRecord,
  updateRecord,
  deleteRecord,
} = require("../services/record.service");
const { PERMISSIONS } = require("../models/user.model");
const { success, created, error, notFound } = require("../utils/response");

// GET /api/records - list with filtering and pagination (viewer+)
router.get(
  "/",
  authenticate,
  authorize(PERMISSIONS.VIEW_RECORDS),
  recordFilterRules,
  (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        type,
        category,
        startDate,
        endDate,
        sortBy = "date",
        sortOrder = "desc",
      } = req.query;

      const result = getRecords({
        page: parseInt(page),
        limit: parseInt(limit),
        type,
        category,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      });

      return success(res, result);
    } catch (err) {
      return error(res, err.message, err.status || 500);
    }
  }
);

// POST /api/records - create record (admin only)
router.post(
  "/",
  authenticate,
  authorize(PERMISSIONS.CREATE_RECORDS),
  createRecordRules,
  (req, res) => {
    try {
      const { amount, type, category, date, notes } = req.body;
      const record = createFinancialRecord({
        amount,
        type,
        category,
        date,
        notes,
        createdBy: req.user.id,
      });
      return created(res, record, "Financial record created");
    } catch (err) {
      return error(res, err.message, err.status || 500);
    }
  }
);

// GET /api/records/:id - get single record (viewer+)
router.get("/:id", authenticate, authorize(PERMISSIONS.VIEW_RECORDS), (req, res) => {
  const record = getRecordById(req.params.id);
  if (!record) return notFound(res, "Record");
  return success(res, record);
});

// PUT /api/records/:id - update record (admin only)
router.put(
  "/:id",
  authenticate,
  authorize(PERMISSIONS.UPDATE_RECORDS),
  updateRecordRules,
  (req, res) => {
    try {
      const updated = updateRecord(req.params.id, req.body);
      return success(res, updated, "Record updated successfully");
    } catch (err) {
      return error(res, err.message, err.status || 500);
    }
  }
);

// DELETE /api/records/:id - soft delete (admin only)
router.delete("/:id", authenticate, authorize(PERMISSIONS.DELETE_RECORDS), (req, res) => {
  try {
    deleteRecord(req.params.id, true); // soft delete
    return success(res, null, "Record deleted successfully");
  } catch (err) {
    return error(res, err.message, err.status || 500);
  }
});

module.exports = router;
