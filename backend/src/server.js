/**
 * server.js
 *
 * Entry point — binds the Express app to a TCP port.
 * Import the app from app.js so tests can use the app without starting a server.
 */

const app = require("./app");

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log(`[sentiment-backend] Server listening on port ${PORT}`);
  console.log(`[sentiment-backend] Environment: ${process.env.NODE_ENV || "development"}`);
});

// Graceful shutdown on SIGTERM (issued by Docker / ECS / Kubernetes on stop)
process.on("SIGTERM", () => {
  console.log("[sentiment-backend] SIGTERM received. Closing HTTP server.");
  server.close(() => {
    console.log("[sentiment-backend] HTTP server closed.");
    process.exit(0);
  });
});

module.exports = server;
