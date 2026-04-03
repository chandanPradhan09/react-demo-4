/**
 * actions/feedback.js
 * ─────────────────────────────────────────────────────────────
 * Server Action: submitFeedbackAction
 *
 * Signature is compatible with React 19's useActionState hook:
 *   useActionState(action, initialState)
 *   action signature: (prevState, formData) => Promise<ActionState>
 *
 * The action ALWAYS returns a typed ActionState object (never throws)
 * so useActionState can surface errors through its state object
 * rather than requiring try/catch in the component.
 *
 * In a real Next.js 14+ project:
 *  - Add "use server"; at the top of this file
 *  - Replace the simulated delay + random error with your DB/API call
 *  - Keep the return shape identical — only the internals change
 * ─────────────────────────────────────────────────────────────
 */

// "use server"; ← Uncomment in a real Next.js project

/**
 * @typedef {Object} FeedbackItem
 * @property {string}  id        - Unique identifier
 * @property {string}  author    - Submitter display name
 * @property {string}  message   - Feedback body text
 * @property {number}  rating    - Star rating 1–5
 * @property {string}  category  - Selected category label
 * @property {string}  createdAt - ISO 8601 timestamp
 * @property {boolean} pending   - true while optimistically displayed
 */

/**
 * @typedef {Object} ActionState
 * @property {"idle"|"success"|"error"} status  - Current action lifecycle status
 * @property {FeedbackItem|null}        data     - Confirmed item (only on success)
 * @property {string}                   error    - Error message (only on error)
 */

/**
 * Initial state for useActionState.
 * Pass this as the second argument to the hook in App.jsx:
 *   const [state, dispatch, isPending] = useActionState(submitFeedbackAction, initialActionState);
 *
 * @type {ActionState}
 */
export const initialActionState = {
    status: "idle",
    data: null,
    error: "",
};

/**
 * submitFeedbackAction — async action for useActionState.
 *
 * React calls this automatically when dispatch(formData) is invoked.
 * The hook provides the previous state as the first argument;
 * the FormData (or any payload passed to dispatch) is the second.
 *
 * @param {ActionState} _prevState - Previous action state (injected by useActionState)
 * @param {FormData}     formData  - Submitted form data
 * @returns {Promise<ActionState>}
 */
export async function submitFeedbackAction(_prevState, formData) {
    // ── Step 1: Simulate network round-trip latency ──
    await new Promise((resolve) => setTimeout(resolve, 800));

    // ── Step 2: Simulate occasional server failure (~10% of calls) ──
    // In production: replace with try/catch around your DB/API call
    if (Math.random() < 0.1) {
        return {
            status: "error",
            data: null,
            error: "Server error – please try again.",
        };
    }

    // ── Step 3: Build the confirmed feedback record ──
    // In production: return the record from your ORM / REST response
    const confirmed = {
        id: `fb_${Date.now()}`,
        author: formData.get("author") || "Anonymous",
        message: formData.get("message"),
        rating: Number(formData.get("rating")),
        category: formData.get("category"),
        createdAt: new Date().toISOString(),
        pending: false,
    };

    return {
        status: "success",
        data: confirmed,
        error: "",
    };
}
