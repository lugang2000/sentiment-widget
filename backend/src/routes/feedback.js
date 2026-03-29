/**
 * feedback.js  (Express Router)
 *
 * Defines the two public API endpoints:
 *
 *   POST /api/feedback   – submit a new rating + comment
 *   GET  /api/summary    – retrieve aggregated statistics
 *
 * The router is mounted at "/" in app.js, so the full paths become:
 *   POST /api/feedback
 *   GET  /api/summary
 */

const express = require("express");
const rateLimit = require("express-rate-limit");
const { validateFeedback } = require("../middleware/validateFeedback");
const { addSubmission, getSummary } = require("../models/feedbackStore");

const router = express.Router();

// ── POST /api/feedback ───────────────────────────────────────────────────────

/**
 * Submit a new feedback entry.
 *
 * Request body (JSON):
 *   { rating: number (1–5), comment?: string }
 *
 * Responses:
 *   201 – { message: string, submission: object }
 */
router.post("/feedback", validateFeedback, (req, res) => {
  const { rating, comment } = req.validatedBody;

  try {
    const submission = addSubmission(rating, comment);
    console.log("rating:" + rating + " | comment:" + comment);
    return res.status(201).json({
      message: "Thank you for your feedback!",
      submission,
    });
  } catch (err) {
    // Unexpected error — log and return 500
    console.error("Error saving submission:", err);
    return res.status(500).json({ error: "Internal server error. Please try again." });
  }
});

// ── GET /api/summary ─────────────────────────────────────────────────────────

/**
 * Retrieve aggregated feedback statistics.
 *
 * Response body (JSON):
 *   {
 *     totalSubmissions: number,
 *     averageRating: number | null,
 *     recentComments: string[]
 *   }
 */
router.get("/summary", (req, res) => {
  try {
    const summary = getSummary();
    return res.status(200).json(summary);
  } catch (err) {
    console.error("Error fetching summary:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
