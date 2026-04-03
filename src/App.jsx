/**
 * App.jsx
 * ─────────────────────────────────────────────────────────────
 * Root component — Smart Feedback App
 *
 * Hook architecture:
 *
 *  useActionState(submitFeedbackAction, initialActionState)
 *    → Manages the full server-action lifecycle:
 *        state.status: "idle" | "success" | "error"
 *        state.data:   confirmed FeedbackItem on success
 *        state.error:  message string on error
 *        dispatch:     call with FormData to trigger the action
 *        isPending:    true while the action is in-flight
 *
 *  useOptimistic(feedbackList, reducer)
 *    → Prepends a pending item instantly; replaced on confirmation
 *
 *  useTheme()  [from ThemeContext]
 *    → Provides { theme, dark, toggleDark } — no prop drilling
 *
 * Component tree:
 *   App
 *   ├── <header>  → ThemeToggle
 *   └── <main>
 *        ├── FeedbackForm   (left column)
 *        ├── StatsBar       (right column – top)
 *        └── FeedbackList   (right column – bottom)
 * ─────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useActionState, useOptimistic } from "react";

// ── Local imports ──
import { useTheme } from "./context/ThemeContext";
import { submitFeedbackAction, initialActionState } from "./actions/feedback";
import FeedbackForm from "./components/FeedbackForm";
import FeedbackList from "./components/FeedbackList";
import StatsBar from "./components/StatsBar";
import ThemeToggle from "./components/ThemeToggle";

// ─────────────────────────────────────────────
// Seed data — realistic starting list on first load.
// In a real app this comes from a server component / API fetch.
// ─────────────────────────────────────────────

/** @type {import("./actions/feedback").FeedbackItem[]} */
const INITIAL_FEEDBACK = [
    {
        id: "fb_seed_1",
        author: "Priya S.",
        message:
            "Really intuitive interface, I could find everything I needed without any help.",
        rating: 5,
        category: "UI / Design",
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
        pending: false,
    },
    {
        id: "fb_seed_2",
        author: "Arjun M.",
        message:
            "Good experience overall, but the load time on mobile could be faster.",
        rating: 3,
        category: "Performance",
        createdAt: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
        pending: false,
    },
];

// ─────────────────────────────────────────────
// App
// ─────────────────────────────────────────────

/**
 * App — root component.
 *
 * Owns:
 *  - Canonical confirmed feedback list (useState)
 *  - Optimistic display list (useOptimistic)
 *  - Server action lifecycle (useActionState)
 *  - Theme values via context (useTheme)
 */
export default function App() {
    // ── Theme from context — no prop-drilling needed ──
    const { theme, dark, toggleDark } = useTheme();

    // ── Canonical confirmed feedback list ──
    const [feedbackList, setFeedbackList] = useState(INITIAL_FEEDBACK);

    // ─────────────────────────────────────────────
    // useActionState
    // ─────────────
    // React 19 hook that manages the full server-action lifecycle.
    //
    //  dispatch(formData)  → triggers submitFeedbackAction(prevState, formData)
    //  state               → { status, data, error } returned by the action
    //  isPending           → true while the async action is running
    //
    // Replaces the manual useTransition + useState pattern from before.
    // The action always returns a typed state object — never throws.
    // ─────────────────────────────────────────────
    const [state, dispatch, isPending] = useActionState(
        submitFeedbackAction,
        initialActionState,
    );

    // ─────────────────────────────────────────────
    // useOptimistic
    // ─────────────
    // Provides the optimistic display list.
    // While isPending === true the list includes the pending placeholder.
    // Once useActionState resolves, React reconciles it with feedbackList.
    // ─────────────────────────────────────────────
    const [optimisticFeedback, addOptimistic] = useOptimistic(
        feedbackList,
        /**
         * Optimistic reducer — synchronous, fires before server responds.
         * Prepends the new pending item to the current confirmed list.
         *
         * @param {FeedbackItem[]} currentState
         * @param {FeedbackItem}   newItem
         * @returns {FeedbackItem[]}
         */
        (currentState, newItem) => [newItem, ...currentState],
    );

    // ─────────────────────────────────────────────
    // Sync confirmed items into feedbackList
    // ─────────────
    // When useActionState reports status:"success", commit the
    // server-confirmed item to canonical state so it persists
    // after the transition ends and the optimistic item is removed.
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (state.status === "success" && state.data) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setFeedbackList((prev) => {
                // Guard against duplicate commits (React 18 StrictMode double-invokes)
                if (prev.some((item) => item.id === state.data.id)) return prev;
                return [state.data, ...prev];
            });
        }
    }, [state]);

    /**
     * handleSubmit — called by FeedbackForm after client-side validation.
     *
     * Flow:
     *  1. Build an optimistic placeholder from FormData (pending: true)
     *  2. addOptimistic() → item appears instantly in the list
     *  3. dispatch(formData) → useActionState calls submitFeedbackAction
     *  4. useEffect above commits the confirmed item on success
     *     (or leaves the list as-is on error; pending item is auto-removed)
     *
     * @param {FormData} formData - Validated form data from FeedbackForm
     */
    const handleSubmit = (formData) => {
        // Build optimistic placeholder shown while action is pending
        const optimisticItem = {
            id: `fb_opt_${Date.now()}`,
            author: formData.get("author") || "Anonymous",
            message: formData.get("message"),
            rating: Number(formData.get("rating")),
            category: formData.get("category"),
            createdAt: new Date().toISOString(),
            pending: true, // ← drives the "Sending…" visual in FeedbackCard
        };

        // Show the item instantly in the list
        addOptimistic(optimisticItem);

        // Fire the server action through useActionState's dispatch
        dispatch(formData);
    };

    // ─────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────
    return (
        <div
            style={{
                minHeight: "100vh",
                background: theme.bg,
                color: theme.text,
                transition: "background 0.3s, color 0.3s",
                fontFamily: "'Lora', serif",
            }}
        >
            {/* ── Google Fonts + global resets ── */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Lora:ital,wght@0,400;0,500;1,400&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        textarea, input, select { color-scheme: inherit; }
        textarea:focus, input:focus, select:focus {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
        @media (max-width: 640px) {
          .main-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

            {/* ── Sticky header ── */}
            <header
                style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    borderBottom: `1.5px solid ${theme.border}`,
                    padding: "18px 24px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: theme.surface,
                    boxShadow: `0 1px 8px ${theme.shadow}`,
                }}
            >
                <div>
                    <h1
                        style={{
                            margin: 0,
                            fontFamily: "'Playfair Display', serif",
                            fontSize: 20,
                            fontWeight: 800,
                            color: theme.text,
                            letterSpacing: "-0.03em",
                        }}
                    >
                        ✦ Smart Feedback
                    </h1>
                    <p
                        style={{
                            margin: 0,
                            fontSize: 11,
                            color: theme.textMuted,
                            fontFamily: "'DM Mono', monospace",
                            letterSpacing: "0.06em",
                        }}
                    >
                        Powered by iServeU - Day 4 React Server Actions
                    </p>
                </div>

                {/* toggleDark comes directly from context — no prop needed */}
                <ThemeToggle dark={dark} onToggle={toggleDark} theme={theme} />
            </header>

            {/* ── Main two-column layout ── */}
            <main
                className="main-grid"
                style={{
                    maxWidth: 860,
                    margin: "0 auto",
                    padding: "32px 20px 64px",
                    display: "grid",
                    gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
                    gap: 24,
                    alignItems: "start",
                }}
            >
                {/* ── Left column: form + live status card ── */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 16,
                    }}
                >
                    {/*
                     * Pass isPending and actionState down so FeedbackForm can:
                     *  - Disable the submit button while isPending
                     *  - Show success/error banners from state.status
                     *  - No longer needs its own submitting state
                     */}
                    <FeedbackForm
                        onSubmit={handleSubmit}
                        isPending={isPending}
                        actionState={state}
                        theme={theme}
                    />
                </div>

                {/* ── Right column: stats + list ── */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 16,
                    }}
                >
                    <StatsBar items={optimisticFeedback} theme={theme} />

                    {/* List header */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <h2
                            style={{
                                margin: 0,
                                fontFamily: "'Playfair Display', serif",
                                fontSize: 18,
                                fontWeight: 700,
                                color: theme.text,
                            }}
                        >
                            Recent Feedback
                        </h2>
                        <span
                            style={{
                                fontSize: 11,
                                fontFamily: "'DM Mono', monospace",
                                color: theme.textMuted,
                                background: theme.surfaceAlt,
                                border: `1px solid ${theme.border}`,
                                borderRadius: 20,
                                padding: "3px 10px",
                            }}
                        >
                            {
                                optimisticFeedback.filter((i) => !i.pending)
                                    .length
                            }{" "}
                            confirmed
                        </span>
                    </div>

                    <FeedbackList items={optimisticFeedback} theme={theme} />
                </div>
            </main>
        </div>
    );
}
