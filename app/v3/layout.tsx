import { VersionSwitcher } from "@/components/shared/version-switcher";
import { Footer, Header } from "@/components/v3/chrome";
import { SmoothScroll } from "@/components/v3/smooth-scroll";

export default function V3Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main" className="sr-only z-50 bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <SmoothScroll />
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <VersionSwitcher />
    </div>
  );
}
