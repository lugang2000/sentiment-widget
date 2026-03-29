/**
 * RatingChips.jsx — simple version
 * Five plain buttons labelled 1–5. Selected chip has a dark background.
 */
import React, { useState } from "react";

// Default style for all chips.
const baseChip = {
  width: 48,
  height: 48,
  border: "1px solid #aaa",
  borderRadius: 6,
  fontSize: 16,
  cursor: "pointer",
  background: "#fff",
  color: "#333",
  transition: "background 0.15s, border-color 0.15s",
};

// Active chip has a yellow background and white text.
const activeChip = {
  ...baseChip,
  background: "#e9e62d",
  color: "#fff",
  borderColor: "#333",
};

// Lighter background on hover, but only if not already active or disabled.
const hoverChip = {
  ...baseChip,
  background: "#e8e8e8",
  borderColor: "#888",
};

// Disable the chips for 3 seconds after submission to prevent multiple clicks. 
const disabledChip = {
  ...baseChip,
  opacity: 0.45,
  cursor: "not-allowed",
};

function RatingChips({ selectedRating, onSelect, disabled }) {
  const [hoveredValue, setHoveredValue] = useState(null);

  function getStyle(v) {
    if (disabled)              return disabledChip;
    if (selectedRating === v)  return activeChip;
    if (hoveredValue === v)    return hoverChip;
    return baseChip;
  }

  return (
    <fieldset style={{ border: "none" }} disabled={disabled}>
      <legend style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>Rating *</legend>
      <div style={{ display: "flex", gap: 8 }}>
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            type="button"
            style={getStyle(v)}
            onClick={() => { if (!disabled) onSelect(v); }}
            onMouseEnter={() => { if (!disabled) setHoveredValue(v); }}
            onMouseLeave={() => setHoveredValue(null)}
            aria-pressed={selectedRating === v}
            aria-label={`Rate ${v}`}
            data-testid={`rating-chip-${v}`}
          >
            {v}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default RatingChips;
