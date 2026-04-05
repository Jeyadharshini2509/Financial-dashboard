/**
 * Financial Record Model
 *
 * A record represents a single financial entry (income or expense).
 * Categories are flexible strings; common ones shown in examples.
 */

const TRANSACTION_TYPES = {
  INCOME: "income",
  EXPENSE: "expense",
};

const COMMON_CATEGORIES = [
  // income
  "salary",
  "freelance",
  "investment",
  "gift",
  "refund",
  "other_income",
  // expense
  "food",
  "rent",
  "utilities",
  "transport",
  "healthcare",
  "entertainment",
  "education",
  "shopping",
  "travel",
  "subscriptions",
  "other_expense",
];

function createRecord({
  id,
  amount,
  type,
  category,
  date,
  notes = "",
  createdBy, // userId of creator
  isDeleted = false,
}) {
  return {
    id,
    amount: parseFloat(amount),
    type, // income | expense
    category: category.toLowerCase().trim(),
    date, // ISO date string YYYY-MM-DD
    notes,
    createdBy,
    isDeleted, // soft delete flag
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

module.exports = { TRANSACTION_TYPES, COMMON_CATEGORIES, createRecord };
