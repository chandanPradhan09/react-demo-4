/**
 * components/FeedbackForm.jsx
 * ─────────────────────────────────────────────────────────────
 * Feedback submission form — Step 1 of the server-action pattern.
 *
 * Now receives isPending and actionState from App.jsx (via
 * useActionState) so it no longer needs its own `submitting`
 * state — the single source of truth lives in the hook.
 *
 * Props:
 *  @prop {(fd: FormData) => void}     onSubmit    - Calls dispatch via App.jsx
 *  @prop {boolean}                    isPending   - From useActionState; disables submit
 *  @prop {{ status, data, error }}    actionState - From useActionState; drives banners
 *  @prop {object}                     theme       - Design token object from tokens.js
 * ─────────────────────────────────────────────────────────────
 */

import { useState, useEffect } from "react";
import StarRating from "./StarRating";

/** Available feedback category options */
const CATEGORIES = [
    "General",
    "UI / Design",
    "Performance",
    "Bug Report",
    "Feature Request",
];

/**
 * Consistent inline style for form labels.
 * @param {object} theme
 * @returns {object}
 */
function labelStyle(theme) {
    return {
        display: "block",
        marginBottom: 6,
        fontSize: 11,
        fontFamily: "'DM Mono', monospace",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: theme.textMuted,
    };
}

/**
 * FeedbackForm component.
 * Handles local rating state + client-side validation.
 * Delegates submission control (pending / success / error)
 * entirely to the useActionState hook in App.jsx.
 */
export default function FeedbackForm({
    onSubmit,
    isPending,
    actionState,
    theme,
}) {
    // ── Local state ──
    // Only the star rating is local — everything else is driven by useActionState
    const [rating, setRating] = useState(0);
    const [validationError, setValidationError] = useState("");

    // Ref to the form DOM node so we can call form.reset() on success
    // We use a callback ref to avoid importing useRef separately
    const [formEl, setFormEl] = useState(null);

    // Reset the form fields when the action succeeds
    useEffect(() => {
        if (actionState.status === "success" && formEl) {
            formEl.reset();
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setRating(0);
            setValidationError("");
        }
    }, [actionState.status, formEl]);

    /**
     * handleSubmit — client-side validation gate.
     *
     * Validates before handing off to onSubmit (dispatch).
     * isPending / success / error states are handled by
     * useActionState in the parent; we only manage validation here.
     *
     * @param {React.FormEvent<HTMLFormElement>} e
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        setValidationError("");

        // ── Validate: star rating required ──
        if (rating === 0) {
            setValidationError(
                "Please select a star rating before submitting.",
            );
            return;
        }

        // ── Validate: message minimum length ──
        const message = e.target.message.value.trim();
        if (message.length < 10) {
            setValidationError("Feedback must be at least 10 characters.");
            return;
        }

        // ── Build FormData and delegate to App.jsx's dispatch handler ──
        const fd = new FormData(e.target);
        fd.set("rating", String(rating)); // controlled star value

        onSubmit(fd);
    };

    // ── Shared input style ──
    const inputStyle = {
        width: "100%",
        background: theme.surfaceAlt,
        border: `1.5px solid ${theme.border}`,
        borderRadius: 8,
        color: theme.text,
        fontFamily: "'Lora', serif",
        fontSize: 14,
        padding: "10px 14px",
        outline: "none",
        boxSizing: "border-box",
        transition: "border-color 0.2s",
    };

    // Determine which error to show: validation error takes priority
    const displayError =
        validationError ||
        (actionState.status === "error" ? actionState.error : "");

    return (
        <div
            style={{
                background: theme.surface,
                border: `1.5px solid ${theme.border}`,
                borderRadius: 16,
                padding: 28,
                boxShadow: `0 4px 24px ${theme.shadow}`,
            }}
        >
            {/* ── Header ── */}
            <div style={{ marginBottom: 22 }}>
                <h2
                    style={{
                        margin: 0,
                        fontFamily: "'Playfair Display', serif",
                        fontSize: 22,
                        fontWeight: 700,
                        color: theme.text,
                        letterSpacing: "-0.02em",
                    }}
                >
                    Share Your Feedback
                </h2>
                <p
                    style={{
                        margin: "6px 0 0",
                        fontSize: 13,
                        color: theme.textMuted,
                        fontFamily: "'Lora', serif",
                    }}
                >
                    Your thoughts help us improve — every word counts.
                </p>
            </div>

            {/* ── Form ── */}
            {/* callback ref so we can reset the form after success */}
            <form ref={setFormEl} onSubmit={handleSubmit} noValidate>
                {/* Hidden rating field keeps FormData in sync */}
                <input type="hidden" name="rating" value={rating} readOnly />

                {/* ── Row: Author + Category ── */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 12,
                        marginBottom: 16,
                    }}
                >
                    <div>
                        <label htmlFor="fb-author" style={labelStyle(theme)}>
                            Your Name
                        </label>
                        <input
                            id="fb-author"
                            name="author"
                            type="text"
                            placeholder="Anonymous"
                            disabled={isPending}
                            style={{
                                ...inputStyle,
                                opacity: isPending ? 0.6 : 1,
                            }}
                            maxLength={40}
                        />
                    </div>
                    <div>
                        <label htmlFor="fb-category" style={labelStyle(theme)}>
                            Category
                        </label>
                        <select
                            id="fb-category"
                            name="category"
                            defaultValue="General"
                            disabled={isPending}
                            style={{
                                ...inputStyle,
                                cursor: isPending ? "not-allowed" : "pointer",
                                opacity: isPending ? 0.6 : 1,
                            }}
                        >
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* ── Star rating ── */}
                <div style={{ marginBottom: 16 }}>
                    <label style={labelStyle(theme)}>Rating</label>
                    <StarRating
                        value={rating}
                        onChange={setRating}
                        theme={theme}
                    />
                </div>

                {/* ── Message ── */}
                <div style={{ marginBottom: 20 }}>
                    <label htmlFor="fb-message" style={labelStyle(theme)}>
                        Your Feedback
                    </label>
                    <textarea
                        id="fb-message"
                        name="message"
                        rows={4}
                        placeholder="Tell us what you think…"
                        required
                        minLength={10}
                        disabled={isPending}
                        style={{
                            ...inputStyle,
                            resize: "vertical",
                            lineHeight: 1.6,
                            opacity: isPending ? 0.6 : 1,
                        }}
                    />
                </div>

                {/* ── Error banner (validation OR server error) ── */}
                {displayError && (
                    <div
                        role="alert"
                        style={{
                            background: "#fde8e8",
                            border: "1px solid #f5c0c0",
                            borderRadius: 8,
                            color: "#c0392b",
                            fontSize: 13,
                            padding: "10px 14px",
                            marginBottom: 14,
                            fontFamily: "'Lora', serif",
                        }}
                    >
                        ⚠ {displayError}
                    </div>
                )}

                {/* ── Success banner (driven by useActionState) ── */}
                {actionState.status === "success" && !isPending && (
                    <div
                        role="status"
                        style={{
                            background: "#e6f9f0",
                            border: "1px solid #a8e6c8",
                            borderRadius: 8,
                            color: theme.success,
                            fontSize: 13,
                            padding: "10px 14px",
                            marginBottom: 14,
                            fontFamily: "'Lora', serif",
                        }}
                    >
                        ✓ Thank you! Your feedback has been submitted.
                    </div>
                )}

                {/* ── Submit button ── */}
                <button
                    type="submit"
                    disabled={isPending}
                    style={{
                        width: "100%",
                        background: isPending ? theme.textMuted : theme.accent,
                        color: "#fff",
                        border: "none",
                        borderRadius: 10,
                        padding: "13px 0",
                        fontFamily: "'Playfair Display', serif",
                        fontSize: 15,
                        fontWeight: 700,
                        letterSpacing: "0.04em",
                        cursor: isPending ? "not-allowed" : "pointer",
                        transition: "background 0.2s, transform 0.1s",
                        transform: isPending ? "scale(0.98)" : "scale(1)",
                    }}
                >
                    {isPending ? "Sending…" : "Submit Feedback →"}
                </button>
            </form>
        </div>
    );
}
