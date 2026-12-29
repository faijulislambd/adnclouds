import type { Metadata } from "next";
import { CustomScrollbar } from "@/components/shared/scroll/scrollbar";
import { VersionSwitcher } from "@/components/shared/version-switcher";
import { Footer, Header, Sidebar } from "@/components/v4/chrome";
import { PlanDock } from "@/components/v4/plan-dock";
import { V4Theme } from "@/components/v4/theme";
import { CardVariantProvider } from "@/components/shared/pricing-card";
import { versionTitle } from "@/lib/data/nav";

/** The designs are previews: keep them out of search results until one is chosen.
    Every page sets its own title, so this one only shows on the not-found page. */
export const metadata: Metadata = { robots: { index: false }, title: versionTitle("v4", "Page not found") };

export default function V4Layout({ children }: { children: React.ReactNode }) {
  return (
    <V4Theme>
    <CardVariantProvider variant="classic">
      {/* --bar is the plan bar's height while it is open. The footer, side panel and switcher move up by it. */}
      <div className="flex min-h-screen flex-col bg-muted text-foreground has-[[data-plan-dock]]:[--bar:72px] xl:pl-[232px] dark:bg-background">
        <a href="#main" className="sr-only z-50 rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
        <Sidebar />
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <PlanDock />
        <VersionSwitcher version="v4" />
        <CustomScrollbar skin="rack" />
      </div>
    </CardVariantProvider>
    </V4Theme>
  );
}
