import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { Opening } from "@/components/v5/kit";
import { versionHref } from "@/lib/version";

export default function NotFound() {
  return (
    <Opening title="This chapter doesn't exist" lead="The address may be mistyped, or the page may have moved." image="float-cloud">
      <div className="flex flex-wrap gap-3">
        <Link href={versionHref("v5")} className={cta("solid", "rounded-full px-7")}>Back to chapter 1</Link>
        <Link href={versionHref("v5", "/support")} className={cta("outline", "rounded-full px-7")}>Contact support</Link>
      </div>
    </Opening>
  );
}
