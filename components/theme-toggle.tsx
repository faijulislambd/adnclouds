"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground dark:text-foreground dark:hover:bg-accent"
    >
      <SunIcon className="size-5 hidden dark:block" aria-hidden />
      <MoonIcon className="size-5 dark:hidden" aria-hidden />
    </Button>
  );
}
