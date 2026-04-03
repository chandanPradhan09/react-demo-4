/**
 * components/FeedbackList.jsx
 * ─────────────────────────────────────────────────────────────
 * Renders the list of submitted feedback entries.
 *
 * Contains three internal sub-components:
 *  - Stars          → Read-only star display
 *  - CategoryBadge  → Colored pill label per category
 *  - FeedbackCard   → Individual feedback entry card
 *
 * Optimistic items (item.pending === true) render in a
 * visually distinct "Sending…" state, which automatically
 * resolves once the server confirms or rejects the submission.
 *
 * Props:
 *  @prop {FeedbackItem[]} items - The display list (may include pending items)
 *  @prop {object}         theme - Design token object from tokens.js
 * ─────────────────────────────────────────────────────────────
 */

// ─────────────────────────────────────────────
// Internal: Stars (read-only star display)
// ─────────────────────────────────────────────

/**
 * Stars — read-only star display.
 * Renders 5 stars, filled up to the given rating value.
 *
 * @param {{ rating: number, theme: object }} props
 */
function Stars({ rating, theme }) {
    return (
        <span aria-label={`${rating} out of 5 stars`} role="img">
            {[1, 2, 3, 4, 5].map((s) => (
                <span
                    key={s}
                    aria-hidden="true"
                    style={{
                        fontSize: 14,
                        color: s <= rating ? theme.star : theme.starEmpty,
                    }}
                >
                    ★
                </span>
            ))}
        </span>
    );
}

// ─────────────────────────────────────────────
// Internal: CategoryBadge
// ─────────────────────────────────────────────

/**
 * Color mapping for each category label.
 * Falls back to the theme accent for unknown categories.
 */
const CATEGORY_COLORS = {
    General: null, // uses theme.accent (set at render time)
    "UI / Design": "#8e44ad",
    Performance: "#2980b9",
    "Bug Report": "#e74c3c",
    "Feature Request": "#27ae60",
};

/**
 * CategoryBadge — small colored pill showing the feedback category.
 *
 * @param {{ label: string, theme: object }} props
 */
function CategoryBadge({ label, theme }) {
    const color = CATEGORY_COLORS[label] ?? theme.accent;

    return (
        <span
            style={{
                fontSize: 10,
                fontFamily: "'DM Mono', monospace",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color,
                background: `${color}22`, // 13% opacity background
                border: `1px solid ${color}44`, // 27% opacity border
                borderRadius: 4,
                padding: "2px 7px",
            }}
        >
            {label}
        </span>
    );
}

// ─────────────────────────────────────────────
// Internal: FeedbackCard
// ─────────────────────────────────────────────

/**
 * Formats an ISO date string as a relative time string.
 * Falls back to locale date if the timestamp is more than 7 days ago.
 *
 * @param {string} isoString - ISO 8601 date string
 * @returns {string} Human-readable relative time
 */
function timeAgo(isoString) {
    const diffSeconds = (Date.now() - new Date(isoString)) / 1000;

    if (diffSeconds < 60) return "just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

    return new Date(isoString).toLocaleDateString();
}

/**
 * Deterministically maps a string to a pleasant HSL color.
 * Used to generate unique avatar background colors per author name.
 *
 * @param {string} str - Input string (usually author name)
 * @returns {string} HSL color string
 */
function stringToColor(str = "") {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 55%, 45%)`;
}

/**
 * FeedbackCard — renders a single feedback entry.
 *
 * Pending items (optimistic) render with:
 *  - Reduced opacity to signal "in progress"
 *  - Accent-colored border + glow ring
 *  - "Sending…" label instead of a relative timestamp
 *
 * @param {{ item: FeedbackItem, theme: object }} props
 */
function FeedbackCard({ item, theme }) {
    return (
        <article
            aria-busy={item.pending}
            aria-label={`Feedback from ${item.author}`}
            style={{
                background: theme.surface,
                border: `1.5px solid ${
                    item.pending ? `${theme.accent}88` : theme.border
                }`,
                borderRadius: 12,
                padding: "16px 20px",
                // Pending items are visually dimmed
                opacity: item.pending ? 0.65 : 1,
                transition: "opacity 0.3s, border-color 0.3s",
                // Pending items get a subtle glow ring
                boxShadow: item.pending
                    ? `0 0 0 3px ${theme.accent}22`
                    : `0 2px 10px ${theme.shadow}`,
            }}
        >
            {/* ── Card header: author info + meta ── */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 8,
                    flexWrap: "wrap",
                    gap: 6,
                }}
            >
                {/* Left: avatar + author name + stars */}
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {/* Avatar circle — initial letter with deterministic color */}
                    <div
                        aria-hidden="true"
                        style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            background: stringToColor(item.author),
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 13,
                            fontWeight: 700,
                            color: "#fff",
                            fontFamily: "'Playfair Display', serif",
                            flexShrink: 0,
                        }}
                    >
                        {item.author?.[0]?.toUpperCase() || "?"}
                    </div>

                    <div>
                        <div
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 700,
                                fontSize: 14,
                                color: theme.text,
                            }}
                        >
                            {item.author || "Anonymous"}
                        </div>
                        <Stars rating={item.rating} theme={theme} />
                    </div>
                </div>

                {/* Right: category badge + timestamp */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {item.category && (
                        <CategoryBadge label={item.category} theme={theme} />
                    )}
                    <span
                        style={{
                            fontSize: 11,
                            color: theme.textMuted,
                            fontFamily: "'DM Mono', monospace",
                        }}
                    >
                        {item.pending ? "Sending…" : timeAgo(item.createdAt)}
                    </span>
                </div>
            </div>

            {/* ── Feedback message body ── */}
            <p
                style={{
                    margin: 0,
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: item.pending ? theme.textMuted : theme.text,
                    fontFamily: "'Lora', serif",
                    fontStyle: "italic",
                }}
            >
                "{item.message}"
            </p>
        </article>
    );
}

// ─────────────────────────────────────────────
// Exported: FeedbackList
// ─────────────────────────────────────────────

/**
 * FeedbackList component.
 * Renders all feedback items; shows an empty state when the list is empty.
 *
 * @param {{ items: FeedbackItem[], theme: object }} props
 */
export default function FeedbackList({ items, theme }) {
    // ── Empty state ──
    if (items.length === 0) {
        return (
            <div
                style={{
                    textAlign: "center",
                    padding: "48px 0",
                    color: theme.textMuted,
                    fontFamily: "'Lora', serif",
                    fontStyle: "italic",
                    fontSize: 15,
                }}
            >
                No feedback yet — be the first to share!
            </div>
        );
    }

    // ── List of cards ──
    return (
        <div
            role="list"
            aria-label="Feedback entries"
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
            {items.map((item) => (
                <div role="listitem" key={item.id}>
                    <FeedbackCard item={item} theme={theme} />
                </div>
            ))}
        </div>
    );
}
