import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { display } from "@/components/v6/copy";
import { Still, Wash } from "@/components/v6/wash";
import { cn } from "@/lib/utils";
import { versionHref } from "@/lib/version";

export default function NotFound() {
  return (
    <section className="relative overflow-clip px-5 pt-32 pb-10 text-center">
      <Wash />
      <div className="relative">
        <h1 className={cn(display, "text-[clamp(44px,8vw,120px)] leading-[0.98]")}>Nothing on this screen.</h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-ink-body">The address may be mistyped, or the page may have moved.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={versionHref("v6")} className={cta("solid", "rounded-xl")}>Go to the home page</Link>
          <Link href={versionHref("v6", "/support")} className={cta("outline", "rounded-xl")}>Contact support</Link>
        </div>
        <Still name="laptop-closed-light" hero className="mx-auto max-w-[620px]" />
      </div>
    </section>
  );
}
