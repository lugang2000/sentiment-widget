/**
 * app.js
 *
 * Creates and configures the Express application.
 * Separating app creation from server.listen() makes the app importable in
 * tests without binding to a real port.
 */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const feedbackRouter = require("./routes/feedback");

const app = express();

// ── Security headers ─────────────────────────────────────────────────────────
// helmet sets sensible HTTP response headers (CSP, HSTS, X-Frame-Options, …)
app.use(helmet());

// ── CORS ─────────────────────────────────────────────────────────────────────
// Allow the React dev server (port 3000) and any production origins.
// In a real deployment, restrict `origin` to the exact frontend domain.
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:3000").split(",");

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin '${origin}' is not allowed.`));
    },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

// ── Request logging ──────────────────────────────────────────────────────────
// Use 'combined' format in production, 'dev' (coloured) in development.
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ── Body parsing ─────────────────────────────────────────────────────────────
// Limit payload size to prevent denial-of-service via huge bodies.
app.use(express.json({ limit: "10kb" }));

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api", feedbackRouter);

// ── 404 catch-all ────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

// ── Global error handler ─────────────────────────────────────────────────────
// Catches errors thrown by middleware (e.g. CORS rejections, JSON parse errors).
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message || "Internal server error." });
});

module.exports = app;
