/**
 * main.jsx
 * ─────────────────────────────────────────────────────────────
 * Application entry point.
 *
 * Responsibilities:
 *  1. Mount React into the DOM (#root)
 *  2. Wrap the app in <ThemeProvider> so dark/light mode is
 *     available to every component via the useTheme() hook —
 *     no manual prop drilling of `theme` or `dark` needed.
 *  3. Apply CSS custom properties to <html> that mirror the
 *     active token set, so non-React elements (scrollbars,
 *     native select/input, ::placeholder) also respect the theme.
 *
 * Why ThemeProvider lives here (not inside App.jsx):
 *  - Keeps App.jsx purely concerned with layout and state
 *  - Lets future providers (e.g. AuthProvider, QueryClientProvider)
 *    stack cleanly at this level without modifying App.jsx
 *  - The theme CSS variables on <html> must be set as early as
 *    possible to avoid a flash of wrong colors on first paint
 * ─────────────────────────────────────────────────────────────
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ThemeProvider } from "./context/ThemeContext";
import App from "./App";

// ─────────────────────────────────────────────
// Global base styles
// Applied once at startup; theme-specific colors come
// from CSS custom properties that ThemeProvider keeps in sync.
// ─────────────────────────────────────────────
const globalStyles = `
  /* ── Reset & box model ── */
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  /* ── Root element ── */
  html {
    /* Prevents layout shift from scrollbar appearing / disappearing */
    overflow-y: scroll;
    /* Smooth scroll for any anchor navigation */
    scroll-behavior: smooth;
  }

  /* ── Body defaults ── */
  body {
    /* Background and text color are set via CSS variables by ThemeProvider */
    background-color: var(--color-bg, #f5f0eb);
    color: var(--color-text, #1a1410);
    /* Base font; components override with Playfair / Lora / DM Mono */
    font-family: 'Lora', Georgia, serif;
    font-size: 16px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    /* Smooth theme transition on body so native elements follow */
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  /* ── Scrollbar theming (Webkit) ── */
  ::-webkit-scrollbar {
    width: 8px;
  }
  ::-webkit-scrollbar-track {
    background: var(--color-surfaceAlt, #eee8df);
  }
  ::-webkit-scrollbar-thumb {
    background: var(--color-border, #ddd4c5);
    border-radius: 4px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: var(--color-textMuted, #7a6e65);
  }

  /* ── Form element theming ── */
  input, textarea, select {
    color-scheme: inherit;
    font-family: inherit;
  }
  input::placeholder,
  textarea::placeholder {
    color: var(--color-textMuted, #7a6e65);
    opacity: 0.8;
  }

  /* ── Focus styles ── */
  :focus-visible {
    outline: 2px solid var(--color-accent, #c0392b);
    outline-offset: 2px;
  }

  /* ── Google Fonts ── */
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=Lora:ital,wght@0,400;0,500;1,400&family=DM+Mono:wght@400;500&display=swap');

  /* ── Responsive grid helper ── */
  @media (max-width: 640px) {
    .main-grid {
      grid-template-columns: 1fr !important;
    }
  }
`;

// Inject global styles into <head> once
const styleTag = document.createElement("style");
styleTag.textContent = globalStyles;
document.head.appendChild(styleTag);

// ─────────────────────────────────────────────
// Mount
// ─────────────────────────────────────────────

/**
 * Get (or create) the root DOM node.
 * Vite scaffolds an <div id="root"> in index.html by default.
 */
const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error(
        "[main.jsx] Could not find #root element. " +
            'Make sure index.html contains <div id="root"></div>.',
    );
}

/**
 * Provider stack (outermost → innermost):
 *
 *  StrictMode        — highlights potential issues during development
 *  ThemeProvider     — dark/light mode context; reads OS preference +
 *                      persists user choice to localStorage
 *  App               — application root
 *
 * To add more providers in the future (e.g. React Query, Auth):
 *  <StrictMode>
 *    <QueryClientProvider client={queryClient}>
 *      <ThemeProvider>
 *        <App />
 *      </ThemeProvider>
 *    </QueryClientProvider>
 *  </StrictMode>
 */
createRoot(rootElement).render(
    <StrictMode>
        <ThemeProvider>
            <App />
        </ThemeProvider>
    </StrictMode>,
);
