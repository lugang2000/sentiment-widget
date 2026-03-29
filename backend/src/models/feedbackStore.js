/**
 * feedbackStore.js
 *
 * In-memory data store for feedback submissions.
 *
 * Exporting the store as a plain object allows unit tests to reset state
 * between test runs without restarting the process.
 */

const { v4: uuidv4 } = require("uuid");

/**
 * The backing array.  We wrap it in an object so we can replace the
 * array reference in tests (store.submissions = []) without breaking the
 * reference held by route handlers.
 */
const store = {
  /** @type {Array<{id:string, rating:number, comment:string, createdAt:string}>} */
  submissions: [],
};

/**
 * Append a new feedback entry and return the saved record.
 *
 * @param {number} rating   - Integer 1–5
 * @param {string} comment  - Optional free-text comment (may be empty string)
 * @returns {{id:string, rating:number, comment:string, createdAt:string}}
 */
function addSubmission(rating, comment = "") {
  const entry = {
    id: uuidv4(),
    rating: Number(rating),
    comment: String(comment).trim(),
    createdAt: new Date().toISOString(),
  };
  store.submissions.push(entry);
  return entry;
}

/**
 * Return aggregated summary statistics.
 *
 * @returns {{
 *   totalSubmissions: number,
 *   averageRating: number|null,
 *   recentComments: string[]
 * }}
 */
function getSummary() {
  const { submissions } = store;

  if (submissions.length === 0) {
    return { totalSubmissions: 0, averageRating: null, recentComments: [] };
  }

  // Calculate average rating across all submissions
  const sum = submissions.reduce((acc, s) => acc + s.rating, 0);
  const averageRating = Math.round((sum / submissions.length) * 10) / 10;

  // Collect the 3 most recent non-empty comments (newest first)
  const recentComments = submissions
    .filter((s) => s.comment.length > 0)
    .slice(-3)          // last 3 (chronological order from the array)
    .reverse()          // newest first for display
    .map((s) => s.comment);

  return {
    totalSubmissions: submissions.length,
    averageRating,
    recentComments,
  };
}

/**
 * Return all raw submissions (useful for debugging / admin endpoints).
 *
 * @returns {Array}
 */
function getAllSubmissions() {
  return [...store.submissions];
}

/**
 * Reset the store — used by tests only.
 */
function resetStore() {
  store.submissions = [];
}

module.exports = { store, addSubmission, getSummary, getAllSubmissions, resetStore };
