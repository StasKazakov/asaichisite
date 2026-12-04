"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const toggleTheme = () => {
    const root = document.documentElement;
    const isDark = root.classList.toggle("dark");
    try {
      localStorage.setItem("asaichi-theme", isDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted environments.
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="default"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="gap-2 border-border/80 px-3 hover:border-primary/60"
    >
      <Moon className="block size-4 text-primary dark:hidden" />
      <Sun className="hidden size-4 text-primary dark:block" />
      <span className="text-sm font-medium dark:hidden">Dark</span>
      <span className="hidden text-sm font-medium dark:inline">Light</span>
    </Button>
  );
}
