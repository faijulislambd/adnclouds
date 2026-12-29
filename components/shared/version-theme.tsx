"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const noop = () => () => {};
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

/** next-themes puts the class on <html>. Take it off when leaving the version, so it cannot change another one. */
function CleanUp() {
  useLayoutEffect(() => {
    const html = document.documentElement;
    return () => {
      html.classList.remove("light", "dark", "theme-fade");
      html.style.colorScheme = "";
    };
  }, []);
  return null;
}

/**
 * Light and dark for one design version, with its own storage key so versions never affect each other.
 * The class is set by a script in the server HTML, before the first paint, so there is no flash.
 */
export function VersionTheme({ storageKey, defaultTheme, enableSystem = false, children }: { storageKey: string; defaultTheme: "light" | "dark" | "system"; enableSystem?: boolean; children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      storageKey={storageKey}
      // The script only has to run in the server HTML. This type keeps React quiet when it renders in the browser.
      scriptProps={typeof window === "undefined" ? undefined : { type: "application/json" }}
    >
      <CleanUp />
      {children}
    </ThemeProvider>
  );
}

export function useThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === "dark";
  const toggle = () => {
    const html = document.documentElement;
    html.classList.add("theme-fade");
    setTheme(dark ? "light" : "dark");
    setTimeout(() => html.classList.remove("theme-fade"), 260);
  };
  return { label: !mounted ? "Switch between light and dark mode" : dark ? "Switch to light mode" : "Switch to dark mode", toggle };
}

export function ThemeToggle({ className }: { className?: string }) {
  const { label, toggle } = useThemeSwitch();
  return (
    <button type="button" aria-label={label} title={label} onClick={toggle} className={cn("inline-flex size-11 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-accent", className)}>
      <Moon aria-hidden className="size-5 dark:hidden" />
      <Sun aria-hidden className="hidden size-5 dark:block" />
    </button>
  );
}
