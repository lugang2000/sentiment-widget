/**
 * SentimentWidget.jsx — root widget component
 */
import React from "react";
import { useFeedback } from "../hooks/useFeedback";
import RatingChips  from "./RatingChips";
import CommentBox   from "./CommentBox";
import SubmitButton from "./SubmitButton";
import SummaryPanel from "./SummaryPanel";
import StatusBanner from "./StatusBanner";

function ModeBadge({ mode }) {
  const isOnline = mode === "online";
  return (
    <span style={{
      padding: "2px 8px", fontSize: 11, fontWeight: "bold", borderRadius: 10,
      background: isOnline ? "#e6f4ea" : "#fdf3e0",
      color:      isOnline ? "#1a5c2e" : "#5c4a1a",
      border:     `1px solid ${isOnline ? "#a8d5b5" : "#e0c98a"}`,
      textTransform: "uppercase", letterSpacing: "0.03em",
    }}>
      {mode}
    </span>
  );
}

function SentimentWidget() {
  const {
    selectedRating, comment,
    setSelectedRating, setComment,
    isSubmitting, isCoolingDown,
    successMessage, errorMessage,
    summary, handleSubmit, mode,
  } = useFeedback();

  const controlsDisabled = isSubmitting || isCoolingDown;

  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <article
        aria-label="Sentiment feedback widget"
        style={{ width: "100%", maxWidth: 440, background: "#fff", border: "1px solid #ddd", borderRadius: 8, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <h1 style={{ fontSize: 20, fontWeight: "bold" }}>Mini Sentiment Widget</h1>
          <ModeBadge mode={mode} />
        </div>

        {mode === "offline" && (
          <StatusBanner type="info" message="Offline mode — data is stored in this session only." testId="offline-banner" />
        )}
        {successMessage && <StatusBanner type="success" message={successMessage} testId="success-banner" />}
        {errorMessage   && <StatusBanner type="error"   message={errorMessage}   testId="error-banner"   />}

        <RatingChips selectedRating={selectedRating} onSelect={setSelectedRating} disabled={controlsDisabled} />
        <CommentBox  value={comment} onChange={setComment} disabled={controlsDisabled} />
        <SubmitButton onSubmit={handleSubmit} isSubmitting={isSubmitting} isCoolingDown={isCoolingDown} disabled={controlsDisabled} />
        <SummaryPanel
          totalSubmissions={summary.totalSubmissions}
          averageRating={summary.averageRating}
          recentComments={summary.recentComments}
        />
      </article>
    </main>
  );
}

export default SentimentWidget;
