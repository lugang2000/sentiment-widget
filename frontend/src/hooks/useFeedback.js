/**
 * useFeedback.js
 *
 * Custom hook — all widget business logic.
 *
 * Mode is read from config.js:
 *   "online"  – submissions go to the backend; errors are shown if it is down.
 *   "offline" – submissions are stored in local React state only.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import config from "../config";
import { submitFeedback, fetchSummary } from "../services/apiService";

const { cooldownMs: COOLDOWN_MS, mode: MODE } = config;

export function useFeedback() {
  // ── Form state ─────────────────────────────────────────────────────────────
  const [selectedRating, setSelectedRating] = useState(null);
  const [comment, setComment]               = useState("");

  // ── UX state ───────────────────────────────────────────────────────────────
  const [isSubmitting,   setIsSubmitting]   = useState(false);
  const [isCoolingDown,  setIsCoolingDown]  = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [errorMessage,   setErrorMessage]   = useState(null);

  // ── Summary ────────────────────────────────────────────────────────────────
  const [summary, setSummary] = useState({
    totalSubmissions: 0,
    averageRating: null,
    recentComments: [],
  });

  // ── Local submissions (offline path) ──────────────────────────────────────
  const localSubmissions = useRef([]);

  // ── Cooldown timer ─────────────────────────────────────────────────────────
  const cooldownRef = useRef(null);
  const successTimeoutRef = useRef(null);
  useEffect(
    () => () => {
      if (cooldownRef.current) clearTimeout(cooldownRef.current);
      if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    },
    []
  );

  // ── Load initial summary (online mode only) ────────────────────────────────
  useEffect(() => {
    if (MODE === "online") {
      fetchSummary().then(({ data }) => { if (data) setSummary(data); });
    }
  }, []);

  // ── Helpers ────────────────────────────────────────────────────────────────

  function computeLocalSummary() {
    const subs = localSubmissions.current;
    if (subs.length === 0) return { totalSubmissions: 0, averageRating: null, recentComments: [] };
    const avg = Math.round((subs.reduce((a, s) => a + s.rating, 0) / subs.length) * 10) / 10;
    const recentComments = subs.filter((s) => s.comment.length > 0).slice(-3).reverse().map((s) => s.comment);
    return { totalSubmissions: subs.length, averageRating: avg, recentComments };
  }

  function startCooldown() {
    setIsCoolingDown(true);
    if (cooldownRef.current) clearTimeout(cooldownRef.current);
    cooldownRef.current = setTimeout(() => setIsCoolingDown(false), COOLDOWN_MS);
  }

  function resetForm() {
    setSelectedRating(null);
    setComment("");
  }

  // ── Submit handler ─────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!selectedRating) {
      setErrorMessage("Please select a rating before submitting.");
      return;
    }

    setIsSubmitting(true);

    if (MODE === "online") {
      const { data, error } = await submitFeedback({ rating: selectedRating, comment });
      setIsSubmitting(false);
      if (error) { setErrorMessage(error); return; }
      const { data: summaryData } = await fetchSummary();
      if (summaryData) setSummary(summaryData);
      setSuccessMessage(data.message || "Thank you for your feedback!");
    } else {
      localSubmissions.current.push({ rating: selectedRating, comment: comment.trim(), createdAt: new Date().toISOString() });
      setSummary(computeLocalSummary());
      setIsSubmitting(false);
      setSuccessMessage("Thank you for your feedback!");
    }

    resetForm();
    startCooldown();
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    successTimeoutRef.current = setTimeout(() => setSuccessMessage(null), COOLDOWN_MS);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRating, comment]);

  return {
    selectedRating, comment,
    setSelectedRating, setComment,
    isSubmitting, isCoolingDown,
    successMessage, errorMessage,
    summary, handleSubmit,
    mode: MODE,
  };
}
