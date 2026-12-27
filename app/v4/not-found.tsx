import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { PageIntro } from "@/components/v4/kit";
import { versionHref } from "@/lib/version";

export default function NotFound() {
  return (
    <PageIntro title="No signal from this address" lead="The address may be mistyped, or the page may have moved. Press Ctrl K to search instead." image="float-server">
      <div className="flex flex-wrap gap-3">
        <Link href={versionHref("v4")} className={cta("solid", "rounded-md")}>Go to the home page</Link>
        <Link href={versionHref("v4", "/support")} className={cta("outline", "rounded-md")}>Contact support</Link>
      </div>
    </PageIntro>
  );
}
