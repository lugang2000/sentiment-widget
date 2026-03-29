/**
 * feedbackStore.test.js
 *
 * Unit tests for the in-memory data store helper functions.
 * These tests run against pure functions and do not touch the HTTP layer.
 */

const {
  addSubmission,
  getSummary,
  getAllSubmissions,
  resetStore,
} = require("../src/models/feedbackStore");

// Reset store state before every test
beforeEach(() => {
  resetStore();
});

// ── addSubmission ────────────────────────────────────────────────────────────

describe("addSubmission()", () => {
  it("should return the saved entry with an id, rating, comment, and createdAt", () => {
    const entry = addSubmission(3, "Nice!");

    expect(entry.id).toBeDefined();
    expect(entry.rating).toBe(3);
    expect(entry.comment).toBe("Nice!");
    expect(typeof entry.createdAt).toBe("string");
  });

  it("should persist the entry so getAllSubmissions() returns it", () => {
    addSubmission(5, "Excellent");
    const all = getAllSubmissions();

    expect(all).toHaveLength(1);
    expect(all[0].rating).toBe(5);
  });

  it("should default comment to empty string when not provided", () => {
    const entry = addSubmission(2);
    expect(entry.comment).toBe("");
  });

  it("should coerce the rating to a Number", () => {
    const entry = addSubmission("4", "string rating");
    expect(typeof entry.rating).toBe("number");
    expect(entry.rating).toBe(4);
  });
});

// ── getSummary ───────────────────────────────────────────────────────────────

describe("getSummary()", () => {
  it("should return zeros/null when store is empty", () => {
    const summary = getSummary();
    expect(summary.totalSubmissions).toBe(0);
    expect(summary.averageRating).toBeNull();
    expect(summary.recentComments).toEqual([]);
  });

  it("should calculate the average rating rounded to 1 decimal place", () => {
    addSubmission(1, "a");
    addSubmission(2, "b");
    // average = 1.5
    const { averageRating } = getSummary();
    expect(averageRating).toBe(1.5);
  });

  it("should round a 3-decimal average to 1 decimal place", () => {
    addSubmission(1, "");
    addSubmission(2, "");
    addSubmission(2, "");
    // average = 1.6666… → rounded to 1.7
    const { averageRating } = getSummary();
    expect(averageRating).toBe(1.7);
  });

  it("should list the 3 most recent comments newest-first", () => {
    addSubmission(1, "one");
    addSubmission(2, "two");
    addSubmission(3, "three");
    addSubmission(4, "four");

    const { recentComments } = getSummary();
    expect(recentComments).toEqual(["four", "three", "two"]);
  });

  it("should exclude empty comments from recentComments", () => {
    addSubmission(5, "");    // no comment – should be excluded
    addSubmission(4, "Good");

    const { recentComments } = getSummary();
    expect(recentComments).toEqual(["Good"]);
  });

  it("should count submissions that have no comment in totalSubmissions", () => {
    addSubmission(3, "");
    addSubmission(4, "");
    const { totalSubmissions } = getSummary();
    expect(totalSubmissions).toBe(2);
  });
});

// ── getAllSubmissions ─────────────────────────────────────────────────────────

describe("getAllSubmissions()", () => {
  it("should return an empty array when nothing has been submitted", () => {
    expect(getAllSubmissions()).toEqual([]);
  });

  it("should return a copy so mutating the result does not affect the store", () => {
    addSubmission(3, "test");
    const copy = getAllSubmissions();
    copy.pop(); // mutate the returned array

    // Store should still have 1 item
    expect(getAllSubmissions()).toHaveLength(1);
  });
});
