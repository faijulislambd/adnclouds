import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { Band } from "@/components/v3/kit";
import { versionHref } from "@/lib/version";

export default function NotFound() {
  return (
    <Band title="Nothing runs here." lead="The address may be mistyped, or the page may have moved." image="float-cloud">
      <div className="flex flex-wrap gap-3">
            <Link href={versionHref("v3")} className={cta("solid", "rounded-none")}>Go to the home page</Link>
            <Link href={versionHref("v3", "/support")} className={cta("outline", "rounded-none")}>Contact support</Link>
      </div>
    </Band>
  );
}
