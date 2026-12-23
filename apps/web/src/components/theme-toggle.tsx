"use client";

import * as React from "react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="material-symbols-outlined text-primary scale-95 active:transition-transform hover:bg-surface-variant p-2 rounded-full"
      title="Toggle theme"
    >
      {theme === "dark" ? "light_mode" : "dark_mode"}
    </button>
  );
}
