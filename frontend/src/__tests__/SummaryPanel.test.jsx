/**
 * SummaryPanel.test.jsx
 *
 * Unit tests for the SummaryPanel component.
 * Tests cover: empty state, total count with plural label,
 * average rating display, and recent comments list.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import SummaryPanel from "../components/SummaryPanel";

function renderPanel(overrides = {}) {
  const defaults = { totalSubmissions: 0, averageRating: null, recentComments: [] };
  return render(<SummaryPanel {...defaults} {...overrides} />);
}

describe("SummaryPanel", () => {
  it("renders the Summary heading — expected: a heading with text 'Summary' is present", () => {
    renderPanel();
    expect(screen.getByRole("heading", { name: /summary/i })).toBeInTheDocument();
  });

  it("shows 0 for total submissions in the empty state — expected: count reads '0'", () => {
    renderPanel();
    expect(screen.getByTestId("total-submissions")).toHaveTextContent("0");
  });

  it("shows an em-dash for average rating when there are no submissions — expected: average reads '—'", () => {
    renderPanel({ totalSubmissions: 0, averageRating: null });
    expect(screen.getByTestId("average-rating")).toHaveTextContent("—");
  });

  it("shows the no-comments placeholder when recentComments is empty — expected: placeholder message is visible", () => {
    renderPanel();
    expect(screen.getByTestId("no-comments-message")).toBeInTheDocument();
  });

  it("shows the correct total count and average after submissions — expected: 5 submissions and 3.8 average", () => {
    renderPanel({ totalSubmissions: 5, averageRating: 3.8, recentComments: [] });
    expect(screen.getByTestId("total-submissions")).toHaveTextContent("5");
    expect(screen.getByTestId("average-rating")).toHaveTextContent("3.8");
  });

  it("renders each recent comment as a list item — expected: all 3 comments appear in the list", () => {
    const recentComments = ["Great!", "Could be better.", "Excellent."];
    renderPanel({ totalSubmissions: 3, averageRating: 4, recentComments });
    const list = screen.getByTestId("comments-list");
    recentComments.forEach((text) => expect(list).toHaveTextContent(text));
  });

  it("uses the plural 'submissions' label for 2 or more entries — expected: label reads 'Total submissions:'", () => {
    renderPanel({ totalSubmissions: 3, averageRating: 4, recentComments: [] });
    expect(screen.getByTestId("total-submissions")).toHaveTextContent("Total submissions:");
  });
});
