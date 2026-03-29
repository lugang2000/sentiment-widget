/**
 * SentimentWidget.integration.test.jsx
 *
 * Integration tests for the full widget in OFFLINE mode only.
 *
 * Why offline only?
 *   Online mode requires a real backend. That is covered by the backend
 *   route tests and manual testing. Here I mount the complete component
 *   tree and verify the end-to-end user flow purely in the browser using
 *   local React state — no network calls needed.
 *
 * Mocking strategy:
 *   - apiService is mocked so any accidental online call fails visibly.
 *   - config is mocked as a plain object with mode: "offline" so useFeedback
 *     never attempts to reach the backend.
 *   - config is read inside the hook at call time (not module load time),
 *     so mutating config.mode between tests takes effect immediately.
 */
import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import SentimentWidget from "../components/SentimentWidget";

// ── Mock apiService ────────────────────────────────────────────────────────────
jest.mock("../services/apiService", () => ({
  submitFeedback: jest.fn(),
  fetchSummary: jest.fn(),
}));

// ── Mock config ────────────────────────────────────────────────────────────────
jest.mock("../config", () => ({
  __esModule: true,
  default: {
    mode: "offline",
    apiUrl: "http://localhost:5000",
    requestTimeoutMs: 5000,
    cooldownMs: 3000,
  },
}));

import { submitFeedback, fetchSummary } from "../services/apiService";

beforeEach(() => {
  jest.clearAllMocks();
});

// ── Helpers ────────────────────────────────────────────────────────────────────

async function mountAndWait() {
  render(<SentimentWidget />);
  await act(async () => {});
}

async function submitWith(rating, comment = "") {
  fireEvent.click(screen.getByTestId(`rating-chip-${rating}`));
  if (comment) {
    fireEvent.change(screen.getByTestId("comment-textarea"), {
      target: { value: comment },
    });
  }
  await act(async () => {
    fireEvent.click(screen.getByTestId("submit-button"));
  });
}

// ── Layout ─────────────────────────────────────────────────────────────────────

describe("Layout", () => {
  it("renders the widget title — expected: heading 'Mini Sentiment Widget' is visible", async () => {
    await mountAndWait();
    expect(screen.getByText(/mini sentiment widget/i)).toBeInTheDocument();
  });

  it("renders all 5 rating chips — expected: chips 1 through 5 are all present in the DOM", async () => {
    await mountAndWait();
    [1, 2, 3, 4, 5].forEach((n) =>
      expect(screen.getByTestId(`rating-chip-${n}`)).toBeInTheDocument()
    );
  });

  it("renders the comment textarea — expected: textarea is present and accepts input", async () => {
    await mountAndWait();
    expect(screen.getByTestId("comment-textarea")).toBeInTheDocument();
  });

  it("renders the submit button — expected: button labelled Submit is present", async () => {
    await mountAndWait();
    expect(screen.getByTestId("submit-button")).toBeInTheDocument();
  });

  it("renders the summary panel — expected: Summary section is visible on initial load", async () => {
    await mountAndWait();
    expect(screen.getByTestId("summary-panel")).toBeInTheDocument();
  });
});

// ── Offline mode ───────────────────────────────────────────────────────────────

describe("Offline mode", () => {
  it("shows the offline banner on mount — expected: info banner telling user data is session-only", async () => {
    await mountAndWait();
    expect(screen.getByTestId("offline-banner")).toBeInTheDocument();
  });

  it("never calls fetchSummary on mount — expected: no network call is made when mode is offline", async () => {
    await mountAndWait();
    expect(fetchSummary).not.toHaveBeenCalled();
  });

  it("never calls submitFeedback when a rating is submitted — expected: submission is handled locally with no API call", async () => {
    await mountAndWait();
    await submitWith(3, "Test");
    expect(submitFeedback).not.toHaveBeenCalled();
  });
});

// ── Validation ─────────────────────────────────────────────────────────────────

describe("Validation", () => {
  it("shows an error banner when Submit is clicked with no rating — expected: error message prompts user to select a rating", async () => {
    await mountAndWait();
    fireEvent.click(screen.getByTestId("submit-button"));
    expect(screen.getByTestId("error-banner")).toHaveTextContent(/select a rating/i);
  });

  it("does not show an error banner before any submission attempt — expected: widget starts in a clean state", async () => {
    await mountAndWait();
    expect(screen.queryByTestId("error-banner")).not.toBeInTheDocument();
  });
});

// ── Submission flow ────────────────────────────────────────────────────────────

describe("Submission flow", () => {
  it("shows a success banner after a valid submission — expected: 'Thank you' message appears", async () => {
    await mountAndWait();
    await submitWith(5);
    await waitFor(() =>
      expect(screen.getByTestId("success-banner")).toHaveTextContent(/thank you/i)
    );
  });

  it("clears the rating and comment fields after submission — expected: form is reset and ready for the next entry", async () => {
    await mountAndWait();
    await submitWith(4, "Good service");
    await waitFor(() =>
      expect(screen.getByTestId("comment-textarea")).toHaveValue("")
    );
    [1, 2, 3, 4, 5].forEach((n) =>
      expect(screen.getByTestId(`rating-chip-${n}`)).toHaveAttribute("aria-pressed", "false")
    );
  });

  it("disables the submit button during the cooldown after submission — expected: button is non-interactive for 3 seconds to prevent spam", async () => {
    await mountAndWait();
    await submitWith(3);
    await waitFor(() =>
      expect(screen.getByTestId("submit-button")).toBeDisabled()
    );
  });

  it("disables all rating chips during the cooldown — expected: chips cannot be clicked while cooldown is active", async () => {
    await mountAndWait();
    await submitWith(3);
    await waitFor(() =>
      [1, 2, 3, 4, 5].forEach((n) =>
        expect(screen.getByTestId(`rating-chip-${n}`)).toBeDisabled()
      )
    );
  });

  it("increments the total submissions count in the summary — expected: count goes from 0 to 1 after one submission", async () => {
    await mountAndWait();
    expect(screen.getByTestId("total-submissions")).toHaveTextContent("0");
    await submitWith(4);
    await waitFor(() =>
      expect(screen.getByTestId("total-submissions")).toHaveTextContent("1")
    );
  });

  it("shows the submitted comment in the recent comments list — expected: comment appears in the summary after submission", async () => {
    await mountAndWait();
    await submitWith(5, "Amazing!");
    await waitFor(() =>
      expect(screen.getByTestId("comments-list")).toHaveTextContent("Amazing!")
    );
  });
});
