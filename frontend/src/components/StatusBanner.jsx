/**
 * StatusBanner.jsx — simple version
 */
import React from "react";

const colours = {
  success: { background: "#e6f4ea", color: "#1e5c2e", border: "1px solid #a8d5b5" },
  error:   { background: "#fdecea", color: "#7d1a1a", border: "1px solid #f5a9a9" },
  info:    { background: "#e8f0fe", color: "#1a3a6e", border: "1px solid #aac4f5" },
};

function StatusBanner({ type, message, testId }) {
  if (!message) return null;
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      data-testid={testId || `banner-${type}`}
      style={{
        padding: "8px 12px",
        borderRadius: 4,
        fontSize: 14,
        ...colours[type],
      }}
    >
      {message}
    </div>
  );
}

export default StatusBanner;
