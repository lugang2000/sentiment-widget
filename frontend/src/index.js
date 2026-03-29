/**
 * index.js
 *
 * React 18 entry point.  Mounts <App /> into the #root div defined in
 * public/index.html using the createRoot API introduced in React 18.
 */

import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  // StrictMode renders components twice in development to surface side effects.
  // It has no effect on production builds.
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
