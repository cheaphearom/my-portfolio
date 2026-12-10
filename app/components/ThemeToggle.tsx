"use client";

import { Moon, Sun } from "lucide-react";

// The site default comes from the admin (Profile → Appearance). A visitor's
// choice is saved in localStorage and applied before the first paint by the
// inline script in app/layout.tsx, which also hides this button when the admin
// has turned switching off.
export default function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    if (next === "light") root.dataset.theme = "light";
    else delete root.dataset.theme;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className={`theme-toggle inline-flex size-9 shrink-0 items-center justify-center rounded-full text-smoke transition-colors hover:bg-white/5 hover:text-bone ${className}`}
    >
      {/* Both icons render; CSS shows the one for the current theme, so the
          server HTML never mismatches the saved choice. */}
      <Sun size={17} aria-hidden="true" className="block light:hidden" />
      <Moon size={17} aria-hidden="true" className="hidden light:block" />
    </button>
  );
}
