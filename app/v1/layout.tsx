import type { Metadata } from "next";
import { versionTitle } from "@/lib/data/nav";
import { CustomScrollbar } from "@/components/shared/scroll/scrollbar";
import { VersionSwitcher } from "@/components/shared/version-switcher";
import { Footer, Header } from "@/components/v1/chrome";

/** The three designs are previews: keep them out of search results until one is chosen.
    Every page sets its own title, so this one only shows on the not-found page. */
export const metadata: Metadata = { robots: { index: false }, title: versionTitle("v1", "Page not found") };

export default function V1Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main" className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <VersionSwitcher version="v1" />
      <CustomScrollbar skin="pill" />
    </div>
  );
}
