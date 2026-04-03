/**
 * components/ThemeToggle.jsx
 * ─────────────────────────────────────────────────────────────
 * Dark / Light mode toggle button.
 *
 * Renders a circular icon button that switches between
 * sun (☀️) and moon (🌙) depending on the current theme.
 *
 * Props:
 *  @prop {boolean}    dark     - Whether dark mode is currently active
 *  @prop {()=>void}   onToggle - Callback to flip the theme in parent
 *  @prop {object}     theme    - Design token object from tokens.js
 * ─────────────────────────────────────────────────────────────
 */

/**
 * ThemeToggle component.
 * A single accessible button that toggles between dark and light mode.
 */
export default function ThemeToggle({ dark, onToggle, theme }) {
    return (
        <button
            onClick={onToggle}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            title={dark ? "Light mode" : "Dark mode"}
            style={{
                background: theme.surfaceAlt,
                border: `1.5px solid ${theme.border}`,
                borderRadius: "50%", // Circular shape
                width: 42,
                height: 42,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: 18,
                flexShrink: 0,
                // Smooth micro-interaction on hover/focus
                transition: "background 0.2s, transform 0.15s",
            }}
            // Inline hover handled via CSS class in parent's <style> block,
            // or simply via the accessible title tooltip on desktop.
        >
            {/* Sun icon for dark mode (clicking switches to light) */}
            {/* Moon icon for light mode (clicking switches to dark) */}
            {dark ? "☀️" : "🌙"}
        </button>
    );
}
