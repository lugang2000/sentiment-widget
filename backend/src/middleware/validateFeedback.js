/**
 * Validate that:
 *  - `rating` is present, is an integer, and is between 1 and 5 (inclusive)
 *  - `comment` is a string (may be empty) 
 *
 * On failure, the middleware writes a 400 response and does NOT call next().
 * On success it attaches sanitised values to `req.validatedBody` and calls next().
 */
function validateFeedback(req, res, next) {
  const { rating, comment } = req.body;

  // ── rating validation ──────────────────────────────────────────────────────
  if (rating === undefined || rating === null) {
    return res.status(400).json({ error: "rating is required." });
  }

  const ratingNum = Number(rating);

  if (!Number.isInteger(ratingNum)) {
    return res.status(400).json({ error: "rating must be a whole number." });
  }

  if (ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({ error: "rating must be between 1 and 5." });
  }

  // ── comment validation ─────────────────────────────────────────────────────
  if (comment !== undefined && typeof comment !== "string") {
    return res.status(400).json({ error: "comment must be a string." });
  }

  const trimmedComment = (comment || "").trim();

  if (trimmedComment.length > 1000) {
    return res.status(400).json({ error: "comment must be 1000 characters or fewer." });
  }

  // Attach sanitised body so route handlers don't need to re-coerce types
  req.validatedBody = { rating: ratingNum, comment: trimmedComment };
  next();
}

module.exports = { validateFeedback };
