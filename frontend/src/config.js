/**
 * config.js
 *
 * Central configuration file for the Sentiment Widget.
 *
 * HOW TO SWITCH MODE
 * ──────────────────
 * Set `mode` to either:
 *
 *   "online"   – Submissions are sent to the Node.js backend and persist
 *                across sessions. The backend must be running.
 *
 *   "offline"  – Submissions are stored in React state only. No backend
 *                is contactenpmd. Data is lost on page refresh.
 */

const config = {
 
  // Change this line to switch modes: "online" | "offline"
  mode: process.env.REACT_APP_MODE || "online",

  // ── BACKEND URL ───────────────────────────────────────────────────────────
  // Only used when mode is "online".
  apiUrl: process.env.REACT_APP_API_URL || "http://localhost:5000",


  // ── TIMERS ────────────────────────────────────────────────────────────────
  // How long (ms) to wait for a backend response before showing an error.
  requestTimeoutMs: 5000,

  // How long (ms) the widget is disabled after a successful submission.
  cooldownMs: 3000,

  // ── TEXT LENGTH ────────────────────────────────────────────────────────────────
  // Maximum length for the comment textarea.
  MAX_COMMENT_LENGTH: 1000,

};

export default config;
