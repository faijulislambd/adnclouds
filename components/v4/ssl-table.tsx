import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { SSL_PRICE, sslBrands } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";
import { Panel } from "./kit";

/** Both brands side by side. */
export function SslPanels() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {sslBrands.map((b) => (
        <Panel key={b.id} title={b.name}>
          <p className="px-5 pt-5 text-ink-body">{b.body}</p>
          <ul className="p-5 pt-3">
            {b.types.map((t) => (
              <li key={t.name} className="grid items-center gap-x-4 gap-y-3 border-t border-border py-4 sm:grid-cols-[1fr_auto]">
                <div><h4 className="font-semibold">{t.name}</h4><p className="text-[15px] text-ink-body">{t.body}</p><p className="mt-1 text-sm font-semibold text-foreground">{SSL_PRICE}</p></div>
                <Link href={versionHref("v4", "/support")} className={cta("outline", "rounded-md")}>Contact Sales<span className="sr-only"> about {b.name} {t.name}</span></Link>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
