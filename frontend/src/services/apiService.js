/**
 * apiService.js
 *
 * Wrapper around the backend REST API.
 * Settings are read from src/config.js.
 */

import config from "../config";

const { apiUrl: API_BASE_URL, requestTimeoutMs: REQUEST_TIMEOUT_MS } = config;

async function apiFetch(path, options = {}) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    clearTimeout(timerId);
    const data = await response.json();
    if (!response.ok) return { data: null, error: data.error || `Server error: ${response.status}` };
    return { data, error: null };
  } catch (err) {
    clearTimeout(timerId);
    if (err.name === "AbortError") return { data: null, error: "Request timed out. Is the backend running?" };
    return { data: null, error: "Could not reach the backend." };
  }
}

export async function submitFeedback({ rating, comment }) {
  return apiFetch("/api/feedback", { method: "POST", body: JSON.stringify({ rating, comment }) });
}

export async function fetchSummary() {
  return apiFetch("/api/summary");
}
