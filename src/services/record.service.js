/**
 * Financial Records Service
 * Business logic for CRUD + filtering of financial records.
 */

const { v4: uuidv4 } = require("uuid");
const db = require("../utils/db");
const { createRecord, TRANSACTION_TYPES } = require("../models/record.model");

/**
 * Build a predicate from filter options for querying records.
 * Soft-deleted records are excluded by default.
 */
function buildFilter({ type, category, startDate, endDate, createdBy } = {}) {
  return (record) => {
    if (record.isDeleted) return false;
    if (type && record.type !== type) return false;
    if (category && record.category !== category.toLowerCase()) return false;
    if (startDate && record.date < startDate) return false;
    if (endDate && record.date > endDate) return false;
    if (createdBy && record.createdBy !== createdBy) return false;
    return true;
  };
}

function getRecords({ page = 1, limit = 20, sortBy = "date", sortOrder = "desc", ...filters } = {}) {
  let records = db.find("records", buildFilter(filters));

  // Sorting
  records.sort((a, b) => {
    let va = a[sortBy], vb = b[sortBy];
    if (typeof va === "string") va = va.toLowerCase();
    if (typeof vb === "string") vb = vb.toLowerCase();
    if (va < vb) return sortOrder === "asc" ? -1 : 1;
    if (va > vb) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const total = records.length;
  const start = (page - 1) * limit;
  const paginated = records.slice(start, start + limit);

  return {
    records: paginated,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

function getRecordById(id) {
  return db.findOne("records", (r) => r.id === id && !r.isDeleted);
}

function createFinancialRecord({ amount, type, category, date, notes, createdBy }) {
  // Normalize date to YYYY-MM-DD string
  const normalizedDate =
    typeof date === "object" ? date.toISOString().split("T")[0] : String(date).split("T")[0];

  const record = createRecord({
    id: uuidv4(),
    amount,
    type,
    category,
    date: normalizedDate,
    notes,
    createdBy,
  });

  return db.insert("records", record);
}

function updateRecord(id, changes) {
  const record = db.findOne("records", (r) => r.id === id && !r.isDeleted);
  if (!record) throw { status: 404, message: "Record not found" };

  // Normalize date if present
  if (changes.date) {
    changes.date =
      typeof changes.date === "object"
        ? changes.date.toISOString().split("T")[0]
        : String(changes.date).split("T")[0];
  }

  // Ensure amount stays a float
  if (changes.amount !== undefined) {
    changes.amount = parseFloat(changes.amount);
  }

  return db.update("records", (r) => r.id === id, changes);
}

function deleteRecord(id, soft = true) {
  const record = db.findOne("records", (r) => r.id === id && !r.isDeleted);
  if (!record) throw { status: 404, message: "Record not found" };

  if (soft) {
    // Soft delete: mark as deleted, keep data
    return db.update("records", (r) => r.id === id, { isDeleted: true });
  } else {
    db.delete("records", (r) => r.id === id);
    return true;
  }
}

module.exports = { getRecords, getRecordById, createFinancialRecord, updateRecord, deleteRecord };
