"use client";

const THEME_KEY = "kent-theme"; // also read in layout.tsx

export default function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "night" ? "day" : "night";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private browsing can block saving. The switch still works.
    }
  };

  // CSS shows the right word, so the server never has to guess the theme.
  return (
    <button type="button" className="button theme-toggle" onClick={toggle}>
      <span className="when-day">Night mode</span>
      <span className="when-night">Day mode</span>
    </button>
  );
}
