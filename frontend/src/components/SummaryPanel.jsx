/**
 * SummaryPanel.jsx — simple version
 */
import React from "react";

function SummaryPanel({ totalSubmissions, averageRating, recentComments }) {
  return (
    <section
      data-testid="summary-panel"
      style={{ borderTop: "1px solid #ccc", paddingTop: 16 }}
    >
      <h2 style={{ fontSize: 16, marginBottom: 8 }}>Summary</h2>

      <p data-testid="total-submissions">
        Total submissions: <strong>{totalSubmissions}</strong>
      </p>
      <p data-testid="average-rating">
        Average rating:{" "}
        <strong>
          {averageRating !== null ? averageRating.toFixed(1) : "—"}
        </strong>
      </p>

      <div style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 14, marginBottom: 6 }}>Recent Comments</h3>
        {recentComments.length === 0 ? (
          <p data-testid="no-comments-message" style={{ color: "#888", fontSize: 13 }}>
            No comments yet.
          </p>
        ) : (
          <ul data-testid="comments-list" style={{ paddingLeft: 20 }}>
            {recentComments.map((text, i) => (
              <li key={i} style={{ fontSize: 14, marginBottom: 4 }}>
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default SummaryPanel;
