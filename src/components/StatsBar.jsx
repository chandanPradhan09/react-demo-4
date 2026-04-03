/**
 * components/StatsBar.jsx
 * ─────────────────────────────────────────────────────────────
 * Displays aggregate statistics computed from the feedback list.
 *
 * Shows:
 *  - Total confirmed response count
 *  - Average star rating (to 1 decimal place)
 *  - Mini horizontal bar chart of rating distribution (5 → 1)
 *
 * Only confirmed items (pending: false) are counted in statistics
 * so optimistic items don't skew the numbers before confirmation.
 *
 * Props:
 *  @prop {FeedbackItem[]} items - Full list (may include pending items)
 *  @prop {object}         theme - Design token object from tokens.js
 * ─────────────────────────────────────────────────────────────
 */

/**
 * StatCell — renders a single labeled statistic.
 *
 * @param {{ label: string, value: string|number, theme: object }} props
 */
function StatCell({ label, value, theme }) {
    return (
        <div style={{ textAlign: "center" }}>
            {/* Big numeric value */}
            <div
                style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: 28,
                    fontWeight: 700,
                    color: theme.accent,
                    lineHeight: 1,
                }}
            >
                {value}
            </div>
            {/* Small label below */}
            <div
                style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: 10,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: theme.textMuted,
                    marginTop: 4,
                }}
            >
                {label}
            </div>
        </div>
    );
}

/**
 * RatingBar — a single row in the distribution chart.
 * Shows the star number, a proportional filled bar, and the count.
 *
 * @param {{ starValue: number, count: number, total: number, theme: object }} props
 */
function RatingBar({ starValue, count, total, theme }) {
    // Calculate fill percentage; guard against division by zero
    const fillPercent = total > 0 ? (count / total) * 100 : 0;

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 3,
            }}
        >
            {/* Star number label */}
            <span
                style={{
                    fontSize: 10,
                    color: theme.textMuted,
                    fontFamily: "'DM Mono', monospace",
                    width: 8,
                    textAlign: "right",
                    flexShrink: 0,
                }}
            >
                {starValue}
            </span>

            {/* Bar track */}
            <div
                style={{
                    flex: 1,
                    height: 5,
                    background: theme.surfaceAlt,
                    borderRadius: 3,
                    overflow: "hidden",
                }}
            >
                {/* Filled portion — animates when data changes */}
                <div
                    style={{
                        width: `${fillPercent}%`,
                        height: "100%",
                        background: theme.star,
                        borderRadius: 3,
                        transition: "width 0.6s ease",
                    }}
                />
            </div>

            {/* Count label */}
            <span
                style={{
                    fontSize: 10,
                    color: theme.textMuted,
                    fontFamily: "'DM Mono', monospace",
                    width: 16,
                    textAlign: "right",
                    flexShrink: 0,
                }}
            >
                {count}
            </span>
        </div>
    );
}

/**
 * StatsBar component.
 * Computes and displays aggregate feedback statistics.
 */
export default function StatsBar({ items, theme }) {
    // ── Only count confirmed (non-pending) items ──
    const confirmed = items.filter((item) => !item.pending);
    const total = confirmed.length;

    // Average rating, formatted to 1 decimal place; "—" if no data yet
    const avg =
        total > 0
            ? (
                  confirmed.reduce((sum, item) => sum + item.rating, 0) / total
              ).toFixed(1)
            : "—";

    // Distribution: count of confirmed items for each star value
    // Reversed (5 → 1) so highest ratings appear at the top of the chart
    const distribution = [5, 4, 3, 2, 1].map((r) => ({
        starValue: r,
        count: confirmed.filter((item) => item.rating === r).length,
    }));

    return (
        <div
            style={{
                background: theme.surface,
                border: `1.5px solid ${theme.border}`,
                borderRadius: 12,
                padding: "16px 24px",
                display: "flex",
                alignItems: "center",
                gap: 24,
                flexWrap: "wrap",
                boxShadow: `0 2px 12px ${theme.shadow}`,
            }}
        >
            {/* ── Total responses ── */}
            <StatCell label="Responses" value={total} theme={theme} />

            {/* Vertical divider */}
            <div
                style={{
                    width: 1,
                    height: 36,
                    background: theme.border,
                    flexShrink: 0,
                }}
            />

            {/* ── Average rating ── */}
            <StatCell label="Avg Rating" value={avg} theme={theme} />

            {/* Vertical divider */}
            <div
                style={{
                    width: 1,
                    height: 36,
                    background: theme.border,
                    flexShrink: 0,
                }}
            />

            {/* ── Rating distribution mini-chart ── */}
            <div style={{ flex: 1, minWidth: 140 }}>
                {distribution.map(({ starValue, count }) => (
                    <RatingBar
                        key={starValue}
                        starValue={starValue}
                        count={count}
                        total={total}
                        theme={theme}
                    />
                ))}
            </div>
        </div>
    );
}
