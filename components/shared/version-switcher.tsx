"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { versions } from "@/lib/version";

const enabled =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" ||
  process.env.NEXT_PUBLIC_SHOW_VERSION_SWITCHER === "1";

/** Preview-only: jumps between versions and keeps the current page. */
export function VersionSwitcher() {
  const pathname = usePathname();
  if (!enabled) return null;
  return (
    <nav aria-label="Design version" className="fixed right-4 bottom-4 z-40 flex items-center rounded-full bg-teal-900 pr-1 pl-4 text-sm text-on-dark shadow-raised ring-1 ring-on-dark/25">
      <span className="mr-1">Version:</span>
      {versions.map((v, i) => (
        <Link key={v} prefetch={false} href={pathname.replace(/^\/v[123]/, `/${v}`)} aria-label={`Version ${i + 1}`} aria-current={pathname.startsWith(`/${v}`) ? "true" : undefined} className="flex size-11 items-center justify-center rounded-full font-mono font-bold aria-[current]:text-brand-green aria-[current]:underline aria-[current]:underline-offset-4">
          {i + 1}
        </Link>
      ))}
    </nav>
  );
}
