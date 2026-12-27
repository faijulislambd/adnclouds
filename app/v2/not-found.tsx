import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { FloatingImage } from "@/components/shared/floating-image";
import { Console } from "@/components/v2/kit";
import { versionHref } from "@/lib/version";

export default function NotFound() {
  return (
    <section className="container-site py-20 lg:py-28">
      <div className="mx-auto max-w-2xl">
        <Console title="404">
          <div className="p-6 text-center sm:p-10">
            <FloatingImage name="float-server" hero sizes="200px" className="mx-auto w-[200px]" />
            <h1 className="text-h1 mt-6 text-balance">No page at this address</h1>
            <p className="text-body-lg mt-3 text-muted-foreground">It may be mistyped, or the page may have moved.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={versionHref("v2")} className={cta("solid", "rounded-md")}>Go to the home page</Link>
            <Link href={versionHref("v2", "/support")} className={cta("outline", "rounded-md")}>Contact support</Link>
            </div>
          </div>
        </Console>
      </div>
    </section>
  );
}
