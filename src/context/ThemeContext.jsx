/**
 * context/ThemeContext.jsx
 * ─────────────────────────────────────────────────────────────
 * Provides dark/light theme state to the entire component tree
 * via React Context — no prop drilling of `theme` / `dark`.
 *
 * Additionally syncs CSS custom properties onto <html> so that
 * native browser elements (scrollbars, placeholders, select
 * dropdowns) also respect the active theme without any extra work
 * in individual components.
 *
 * Exports:
 *  - ThemeProvider  → wraps the app in main.jsx
 *  - useTheme       → hook returning { theme, dark, toggleDark }
 *
 * Usage:
 *   // main.jsx
 *   <ThemeProvider><App /></ThemeProvider>
 *
 *   // any component
 *   const { theme, dark, toggleDark } = useTheme();
 * ─────────────────────────────────────────────────────────────
 */

import { createContext, useContext, useState, useEffect } from "react";
import { tokens } from "../styles/tokens";

/**
 * The context shape:
 * @typedef {{ theme: object, dark: boolean, toggleDark: () => void }} ThemeCtx
 */

// undefined default forces a clear error if consumed outside <ThemeProvider>
const ThemeContext = createContext(undefined);

// ── CSS variable name map ──
// Maps each token key to a --color-* CSS custom property on <html>.
// Used by global styles in main.jsx (e.g. scrollbars, placeholders).
const CSS_VAR_MAP = {
    bg: "--color-bg",
    surface: "--color-surface",
    surfaceAlt: "--color-surfaceAlt",
    border: "--color-border",
    text: "--color-text",
    textMuted: "--color-textMuted",
    accent: "--color-accent",
    star: "--color-star",
    success: "--color-success",
    shadow: "--color-shadow",
};

/**
 * Writes the active token set as CSS custom properties on <html>.
 * This keeps native browser elements in sync without inline styles.
 *
 * @param {object} tokenSet - tokens.light or tokens.dark
 */
function applyTokensToDOM(tokenSet) {
    const root = document.documentElement;
    Object.entries(CSS_VAR_MAP).forEach(([key, cssVar]) => {
        if (tokenSet[key] !== undefined) {
            root.style.setProperty(cssVar, tokenSet[key]);
        }
    });
    // Also toggle a data attribute for any CSS-only dark-mode overrides
    root.setAttribute(
        "data-theme",
        tokenSet === tokens.dark ? "dark" : "light",
    );
}

/**
 * ThemeProvider
 *
 * Initialization order:
 *  1. Read saved preference from localStorage
 *  2. Fall back to OS prefers-color-scheme
 *  3. Sync CSS variables to <html> on every theme change
 *  4. Persist user choice to localStorage
 *
 * @param {{ children: React.ReactNode }} props
 */
export function ThemeProvider({ children }) {
    const [dark, setDark] = useState(() => {
        // 1. Honour explicit user choice from a previous session
        const saved = localStorage.getItem("smartfeedback-theme");
        if (saved !== null) return saved === "dark";

        // 2. Respect OS-level preference as the default
        return window.matchMedia("(prefers-color-scheme: dark)").matches;
    });

    // Derive the active token set
    const theme = dark ? tokens.dark : tokens.light;

    // Sync CSS variables + data-theme attribute whenever theme changes
    useEffect(() => {
        applyTokensToDOM(theme);
        localStorage.setItem("smartfeedback-theme", dark ? "dark" : "light");
    }, [dark, theme]);

    /** Flip between dark and light mode */
    const toggleDark = () => setDark((prev) => !prev);

    return (
        <ThemeContext.Provider value={{ theme, dark, toggleDark }}>
            {children}
        </ThemeContext.Provider>
    );
}

/**
 * useTheme — consume theme context anywhere in the tree.
 *
 * @returns {ThemeCtx}
 * @throws {Error} if called outside a <ThemeProvider>
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (ctx === undefined) {
        throw new Error(
            "useTheme() must be called inside a <ThemeProvider>. " +
                "Make sure main.jsx wraps <App /> with <ThemeProvider>.",
        );
    }
    return ctx;
}
