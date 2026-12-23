"use client";

import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // The server cannot know the theme, so CSS picks which icon to show
  return (
    <button
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="text-primary hover:bg-surface-variant p-2 rounded-full"
      title="Toggle theme"
    >
      <span className="material-symbols-outlined block dark:hidden" aria-hidden="true">dark_mode</span>
      <span className="material-symbols-outlined hidden dark:block" aria-hidden="true">light_mode</span>
    </button>
  );
}
