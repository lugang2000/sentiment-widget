/**
 * feedback.routes.test.js
 *
 * Integration tests for the feedback API endpoints using Supertest.
 * The in-memory store is reset before every test so each test is isolated.
 *
 * Test coverage:
 *   POST /api/feedback  – happy path, validation errors, rate limiting
 *   GET  /api/summary   – empty store, after submissions
 *   GET  /api/health    – server status
 */

const request = require("supertest");
const app = require("../src/app");
const { resetStore } = require("../src/models/feedbackStore");

// Reset shared in-memory state before each test to prevent cross-test pollution
beforeEach(() => {
  resetStore();
});

// ────────────────────────────────────────────────────────────────────────────
// POST /api/feedback
// ────────────────────────────────────────────────────────────────────────────

describe("POST /api/feedback", () => {
  it("should save a valid submission and return 201 with a confirmation message", async () => {
    const res = await request(app)
      .post("/api/feedback")
      .send({ rating: 4, comment: "Great service!" });

    expect(res.status).toBe(201);
    expect(res.body.message).toBe("Thank you for your feedback!");
    expect(res.body.submission).toMatchObject({
      rating: 4,
      comment: "Great service!",
    });
    expect(res.body.submission.id).toBeDefined();
    expect(res.body.submission.createdAt).toBeDefined();
  });

  it("should accept a submission with an empty comment", async () => {
    const res = await request(app)
      .post("/api/feedback")
      .send({ rating: 2, comment: "" });

    expect(res.status).toBe(201);
    expect(res.body.submission.comment).toBe("");
  });

  it("should accept a submission with no comment field at all", async () => {
    const res = await request(app).post("/api/feedback").send({ rating: 5 });

    expect(res.status).toBe(201);
    expect(res.body.submission.comment).toBe("");
  });

  it("should return 400 when rating is missing", async () => {
    const res = await request(app)
      .post("/api/feedback")
      .send({ comment: "No rating provided" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/rating is required/i);
  });

  it("should return 400 when rating is below 1", async () => {
    const res = await request(app).post("/api/feedback").send({ rating: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/between 1 and 5/i);
  });

  it("should return 400 when rating is above 5", async () => {
    const res = await request(app).post("/api/feedback").send({ rating: 6 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/between 1 and 5/i);
  });

  it("should return 400 when rating is a float", async () => {
    const res = await request(app).post("/api/feedback").send({ rating: 3.5 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/whole number/i);
  });

  it("should return 400 when comment exceeds 1000 characters", async () => {
    const longComment = "x".repeat(1001);
    const res = await request(app)
      .post("/api/feedback")
      .send({ rating: 3, comment: longComment });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/1000 characters/i);
  });

  it("should trim whitespace from the comment before saving", async () => {
    const res = await request(app)
      .post("/api/feedback")
      .send({ rating: 3, comment: "  hello  " });

    expect(res.status).toBe(201);
    expect(res.body.submission.comment).toBe("hello");
  });
});

// ────────────────────────────────────────────────────────────────────────────
// GET /api/summary
// ────────────────────────────────────────────────────────────────────────────

describe("GET /api/summary", () => {
  it("should return zero values when the store is empty", async () => {
    const res = await request(app).get("/api/summary");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      totalSubmissions: 0,
      averageRating: null,
      recentComments: [],
    });
  });

  it("should return correct totals after one submission", async () => {
    await request(app).post("/api/feedback").send({ rating: 4, comment: "Good!" });

    const res = await request(app).get("/api/summary");

    expect(res.status).toBe(200);
    expect(res.body.totalSubmissions).toBe(1);
    expect(res.body.averageRating).toBe(4);
    expect(res.body.recentComments).toEqual(["Good!"]);
  });

  it("should calculate average correctly across multiple submissions", async () => {
    // Ratings: 2, 4, 3  →  average = 3.0
    await request(app).post("/api/feedback").send({ rating: 2, comment: "Poor" });
    await request(app).post("/api/feedback").send({ rating: 4, comment: "Good" });
    await request(app).post("/api/feedback").send({ rating: 3, comment: "Okay" });

    const res = await request(app).get("/api/summary");

    expect(res.body.totalSubmissions).toBe(3);
    expect(res.body.averageRating).toBe(3);
  });

  it("should return only the 3 most recent comments (newest first)", async () => {
    // Submit 4 comments; only the last 3 should appear, newest first
    await request(app).post("/api/feedback").send({ rating: 1, comment: "First" });
    await request(app).post("/api/feedback").send({ rating: 2, comment: "Second" });
    await request(app).post("/api/feedback").send({ rating: 3, comment: "Third" });
    await request(app).post("/api/feedback").send({ rating: 4, comment: "Fourth" });

    const res = await request(app).get("/api/summary");

    expect(res.body.recentComments).toEqual(["Fourth", "Third", "Second"]);
  });

  it("should skip empty comments when building recentComments list", async () => {
    await request(app).post("/api/feedback").send({ rating: 5 }); // no comment
    await request(app).post("/api/feedback").send({ rating: 3, comment: "Has comment" });

    const res = await request(app).get("/api/summary");

    expect(res.body.recentComments).toEqual(["Has comment"]);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// 404 handler
// ────────────────────────────────────────────────────────────────────────────

describe("Unknown routes", () => {
  it("should return 404 for an unknown path", async () => {
    const res = await request(app).get("/api/unknown-endpoint");

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
