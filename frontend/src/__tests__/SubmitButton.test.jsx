/**
 * SubmitButton.test.jsx
 *
 * Unit tests for the SubmitButton component.
 * Tests cover: default label, submitting state, cooldown state,
 * disabled prop, and click handler behaviour.
 */
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import SubmitButton from "../components/SubmitButton";

function renderButton(overrides = {}) {
  const defaults = { onSubmit: jest.fn(), isSubmitting: false, isCoolingDown: false, disabled: false };
  return render(<SubmitButton {...defaults} {...overrides} />);
}

describe("SubmitButton", () => {
  it("shows 'Submit' in the default state — expected: button label reads 'Submit'", () => {
    renderButton();
    expect(screen.getByTestId("submit-button")).toHaveTextContent(/submit/i);
  });

  it("shows 'Submitting…' and disables the button while a request is in flight — expected: button is disabled with submitting label", () => {
    renderButton({ isSubmitting: true });
    const btn = screen.getByTestId("submit-button");
    expect(btn).toHaveTextContent(/submitting/i);
    expect(btn).toBeDisabled();
  });

  it("shows a countdown message and disables the button during the cooldown period — expected: 'Please wait Ns' and button disabled", () => {
    renderButton({ isCoolingDown: true });
    const btn = screen.getByTestId("submit-button");
    expect(btn).toHaveTextContent(/please wait/i);
    expect(btn).toBeDisabled();
  });

  it("disables the button when the disabled prop is true — expected: button cannot be interacted with", () => {
    renderButton({ disabled: true });
    expect(screen.getByTestId("submit-button")).toBeDisabled();
  });

  it("calls onSubmit when clicked in the default state — expected: handler fires exactly once", () => {
    const onSubmit = jest.fn();
    renderButton({ onSubmit });
    fireEvent.click(screen.getByTestId("submit-button"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("does not call onSubmit when the button is disabled — expected: handler never fires", () => {
    const onSubmit = jest.fn();
    renderButton({ disabled: true, onSubmit });
    fireEvent.click(screen.getByTestId("submit-button"));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
