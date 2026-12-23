"use client";

import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // The server cannot know the theme, so CSS picks which icon to show.
  // Wrappers do the hiding because the icon font sets its own display
  return (
    <button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="text-primary hover:bg-surface-variant p-2 rounded-full"
      title="Toggle theme"
    >
      <span className="block dark:hidden"><span className="material-symbols-outlined block" aria-hidden="true">dark_mode</span></span>
      <span className="hidden dark:block"><span className="material-symbols-outlined block" aria-hidden="true">light_mode</span></span>
    </button>
  );
}
