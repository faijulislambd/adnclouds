import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { PageIntro } from "@/components/v1/kit";
import { versionHref } from "@/lib/version";

export default function NotFound() {
  return (
    <PageIntro
      title="This page does not exist"
      lead="The address may be mistyped, or the page may have moved."
      actions={<>
            <Link href={versionHref("v1")} className={cta("solid", "rounded-full")}>Go to the home page</Link>
            <Link href={versionHref("v1", "/support")} className={cta("outline", "rounded-full")}>Contact support</Link>
      </>}
      image="hero-rack"
    />
  );
}
