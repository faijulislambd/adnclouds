import type { Metadata } from "next";
import { CustomScrollbar } from "@/components/shared/scroll/scrollbar";
import { VersionSwitcher } from "@/components/shared/version-switcher";
import { Footer, Header } from "@/components/v5/chrome";
import { versionTitle } from "@/lib/data/nav";

/** The designs are previews: keep them out of search results until one is chosen.
    Every page sets its own title, so this one only shows on the not-found page. */
export const metadata: Metadata = { robots: { index: false }, title: versionTitle("v5", "Page not found") };

export default function V5Layout({ children }: { children: React.ReactNode }) {
  // --v5-bar: the sticky bars above a chapter. The same values are bar() in components/v5/scroll.ts.
  return (
    <div className="group/v5 flex min-h-screen [--v5-bar:116px] sb:[--v5-bar:72px] flex-col bg-background text-foreground">
      <a href="#main" className="sr-only z-50 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <VersionSwitcher version="v5" />
      <CustomScrollbar skin="chapters" />
    </div>
  );
}
