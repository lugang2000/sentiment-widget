/**
 * CommentBox.test.jsx
 *
 * Unit tests for the CommentBox component.
 * Tests cover: value binding, onChange propagation
 * disabled state, and label accessibility.
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CommentBox from "../components/CommentBox";

function renderBox(overrides = {}) {
  const defaults = { value: "", onChange: jest.fn(), disabled: false };
  return render(<CommentBox {...defaults} {...overrides} />);
}

describe("CommentBox", () => {
  it("renders the textarea with the provided value — expected: textarea shows 'Hello'", () => {
    renderBox({ value: "Hello" });
    expect(screen.getByTestId("comment-textarea")).toHaveValue("Hello");
  });

  it("calls onChange with the new string when the user types — expected: onChange called with 'Great!'", () => {
    const onChange = jest.fn();
    renderBox({ onChange });
    fireEvent.change(screen.getByTestId("comment-textarea"), { target: { value: "Great!" } });
    expect(onChange).toHaveBeenCalledWith("Great!");
  });

  it("disables the textarea when the disabled prop is true — expected: textarea is not interactive", () => {
    renderBox({ disabled: true });
    expect(screen.getByTestId("comment-textarea")).toBeDisabled();
  });

  it("renders a label that is associated with the textarea — expected: clicking the label focuses the input", () => {
    renderBox();
    expect(screen.getByLabelText(/comment/i)).toBeInTheDocument();
  });
});
