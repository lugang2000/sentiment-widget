/**
 * CommentBox.jsx
 */
import React from "react";
import config from "../config";

function CommentBox({ value, onChange, disabled }) {

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label htmlFor="comment-input" style={{ fontSize: 13, color: "#555" }}>
        Comment
      </label>
      <textarea
        id="comment-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter your comment…"
        disabled={disabled}
        rows={4}
        data-testid="comment-textarea"
        style={{
          padding: 8,
          border: "1px solid #aaa",
          borderRadius: 4,
          resize: "vertical",
          fontSize: 14,
        }}
      />
    </div>
  );
}

export default CommentBox;
