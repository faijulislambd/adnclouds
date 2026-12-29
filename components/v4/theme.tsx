"use client";

import { VersionTheme } from "@/components/shared/version-theme";

export { ThemeToggle, useMounted, useThemeSwitch } from "@/components/shared/version-theme";

/** Version 4 follows the computer's setting until the visitor picks one. */
export function V4Theme({ children }: { children: React.ReactNode }) {
  return <VersionTheme storageKey="adn-v4-theme" defaultTheme="system" enableSystem>{children}</VersionTheme>;
}
