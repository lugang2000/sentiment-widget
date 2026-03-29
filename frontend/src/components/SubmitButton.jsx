/**
 * SubmitButton.jsx — simple version
 */
import React, { useState, useEffect, useRef } from "react";

const COOLDOWN_SECONDS = 3;

function SubmitButton({ onSubmit, isSubmitting, isCoolingDown, disabled }) {
  const [secondsLeft, setSecondsLeft] = useState(COOLDOWN_SECONDS);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isCoolingDown) {
      setSecondsLeft(COOLDOWN_SECONDS);
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) { clearInterval(intervalRef.current); return 0; }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isCoolingDown]);

  const isDisabled = disabled || isSubmitting || isCoolingDown;

  let label = "Submit";
  if (isSubmitting) label = "Submitting…";
  if (isCoolingDown) label = `Please wait ${secondsLeft}s`;

  return (
    <button
      type="button"
      onClick={onSubmit}
      disabled={isDisabled}
      data-testid="submit-button"
      style={{
        padding: "10px 20px",
        background: isDisabled ? "#aaa" : "#333",
        color: "#fff",
        border: "none",
        borderRadius: 4,
        fontSize: 14,
        cursor: isDisabled ? "not-allowed" : "pointer",
        width: "100%",
      }}
    >
      {label}
    </button>
  );
}

export default SubmitButton;
