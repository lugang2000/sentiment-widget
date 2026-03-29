/**
 * RatingChips.test.jsx
 *
 * Unit tests for the RatingChips component.
 * Tests cover: rendering, click selection, aria-pressed state,
 * disabled behaviour, and hover colour changes.
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import RatingChips from "../components/RatingChips";

function renderChips(overrides = {}) {
  const defaults = { selectedRating: null, onSelect: jest.fn(), disabled: false };
  return render(<RatingChips {...defaults} {...overrides} />);
}

describe("RatingChips", () => {
  it("renders 5 chips labelled 1 through 5 — expected: all chips visible in the DOM", () => {
    renderChips();
    [1, 2, 3, 4, 5].forEach((n) =>
      expect(screen.getByTestId(`rating-chip-${n}`)).toBeInTheDocument()
    );
  });

  it("calls onSelect with the clicked value — expected: onSelect called once with 3 when chip 3 is clicked", () => {
    const onSelect = jest.fn();
    renderChips({ onSelect });
    fireEvent.click(screen.getByTestId("rating-chip-3"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(3);
  });

  it("marks the selected chip as aria-pressed='true' and all others as false — expected: only chip 4 is pressed", () => {
    renderChips({ selectedRating: 4 });
    expect(screen.getByTestId("rating-chip-4")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("rating-chip-2")).toHaveAttribute("aria-pressed", "false");
  });

  it("does not call onSelect when disabled — expected: handler never fires even after a click", () => {
    const onSelect = jest.fn();
    renderChips({ disabled: true, onSelect });
    fireEvent.click(screen.getByTestId("rating-chip-1"));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("has no chip with aria-pressed='true' when no rating is selected — expected: all chips are unpressed", () => {
    renderChips({ selectedRating: null });
    const pressed = screen.getAllByRole("button")
      .filter((btn) => btn.getAttribute("aria-pressed") === "true");
    expect(pressed).toHaveLength(0);
  });

  it("applies hover background on mouseEnter and restores base on mouseLeave — expected: #e8e8e8 on hover, #fff after", () => {
    renderChips();
    const chip = screen.getByTestId("rating-chip-2");
    fireEvent.mouseEnter(chip);
    expect(chip.style.background).toBe("rgb(232, 232, 232)");
    fireEvent.mouseLeave(chip);
    expect(chip.style.background).toBe("rgb(255, 255, 255)");
  });

  it("does not apply hover background when disabled — expected: background stays white regardless of mouse events", () => {
    renderChips({ disabled: true });
    const chip = screen.getByTestId("rating-chip-2");
    fireEvent.mouseEnter(chip);
    expect(chip.style.background).toBe("rgb(255, 255, 255)");
  });
});
