/**
 * components/StarRating.jsx
 * ─────────────────────────────────────────────────────────────
 * Interactive star-picker used inside FeedbackForm.
 *
 * Features:
 *  - Hover preview with scale animation
 *  - Accessible (aria-label on every button, role="group")
 *  - Human-readable label below stars (e.g. "Excellent")
 *  - Fully controlled: value + onChange props
 *
 * Props:
 *  @prop {number}            value    - Currently selected rating (0 = none)
 *  @prop {(n: number)=>void} onChange - Called with the new rating on click
 *  @prop {object}            theme    - Design token object from tokens.js
 * ─────────────────────────────────────────────────────────────
 */

import { useState } from "react";

/** Maps a numeric rating to a human-readable label */
const RATING_LABELS = {
    1: "Terrible",
    2: "Poor",
    3: "Okay",
    4: "Good",
    5: "Excellent",
};

/**
 * StarRating component.
 * Renders 5 interactive star buttons and a descriptive label.
 */
export default function StarRating({ value, onChange, theme }) {
    // Track which star is currently being hovered (0 = none)
    const [hovered, setHovered] = useState(0);

    // Active display level: hover takes priority over selection
    const activeLevel = hovered || value;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {/* ── Star buttons row ── */}
            <div
                role="group"
                aria-label="Star rating"
                style={{ display: "flex", gap: 6 }}
                onMouseLeave={() => setHovered(0)} // Reset hover when cursor leaves the row
            >
                {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeLevel;

                    return (
                        <button
                            key={star}
                            type="button"
                            aria-label={`Rate ${star} out of 5 – ${RATING_LABELS[star]}`}
                            aria-pressed={star === value}
                            onClick={() => onChange(star)}
                            onMouseEnter={() => setHovered(star)}
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: 0,
                                fontSize: 28,
                                lineHeight: 1,
                                // Filled stars use the accent star color; empty stars use muted
                                color: filled ? theme.star : theme.starEmpty,
                                // Scale up the currently hovered star for tactile feedback
                                transform:
                                    hovered === star
                                        ? "scale(1.25)"
                                        : "scale(1)",
                                transition:
                                    "transform 0.15s ease, color 0.15s ease",
                                // Glow effect on filled stars
                                filter: filled
                                    ? "drop-shadow(0 0 4px rgba(230,126,34,0.4))"
                                    : "none",
                            }}
                        >
                            ★
                        </button>
                    );
                })}
            </div>

            {/* ── Descriptive label ── */}
            <span
                style={{
                    fontSize: 12,
                    fontFamily: "'DM Mono', monospace",
                    color: theme.textMuted,
                    letterSpacing: "0.08em",
                    minHeight: 16, // Prevent layout shift when label appears/disappears
                }}
            >
                {activeLevel ? RATING_LABELS[activeLevel] : "Select a rating"}
            </span>
        </div>
    );
}
