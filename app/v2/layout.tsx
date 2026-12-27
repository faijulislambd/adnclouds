import { VersionSwitcher } from "@/components/shared/version-switcher";
import { Footer, Header } from "@/components/v2/chrome";

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark flex min-h-screen flex-col bg-background text-foreground scheme-dark">
      <a href="#main" className="sr-only z-50 rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <VersionSwitcher />
    </div>
  );
}
