/**
 * styles/tokens.js
 * ─────────────────────────────────────────────────────────────
 * Central design token registry.
 * All colors, shadows, and theme values live here.
 * Import `tokens` wherever theme-aware styling is needed.
 *
 * Usage:
 *   import { tokens } from "../styles/tokens";
 *   const theme = dark ? tokens.dark : tokens.light;
 * ─────────────────────────────────────────────────────────────
 */

export const tokens = {
    light: {
        bg: "#f5f0eb",
        surface: "#fffdf9",
        surfaceAlt: "#eee8df",
        border: "#ddd4c5",
        text: "#1a1410",
        textMuted: "#7a6e65",
        accent: "#c0392b",
        accentHover: "#96281b",
        star: "#e67e22",
        starEmpty: "#d5cdc4",
        success: "#27ae60",
        shadow: "rgba(0,0,0,0.08)",
    },
    dark: {
        bg: "#12100e",
        surface: "#1e1b18",
        surfaceAlt: "#2a2520",
        border: "#3a342d",
        text: "#f0ece6",
        textMuted: "#9e968d",
        accent: "#e74c3c",
        accentHover: "#c0392b",
        star: "#f39c12",
        starEmpty: "#3a342d",
        success: "#2ecc71",
        shadow: "rgba(0,0,0,0.4)",
    },
};
