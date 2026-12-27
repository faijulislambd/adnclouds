"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Layers } from "lucide-react";
import { pages } from "@/lib/data/nav";
import { versionHref, versionNumber, versions, type Version } from "@/lib/version";

/* Collapsed or open is remembered across versions, each of which has its own layout. */
const KEY = "adn-switcher-collapsed";
const listeners = new Set<() => void>();
let fallback = false;
const read = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return fallback;
  }
};
const write = (collapsed: boolean) => {
  fallback = collapsed;
  try {
    sessionStorage.setItem(KEY, collapsed ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const button = "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full";

/** Always visible: opens the current page in another design version. */
export function VersionSwitcher({ version }: { version: Version }) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribe, read, () => false);
  const page = pages.find((p) => versionHref(version, `/${p.slug}`) === pathname);

  return (
    <nav aria-label="Design version" className="fixed right-4 bottom-[calc(1rem+var(--bar,0px))] z-40 flex items-center rounded-full bg-teal-900 text-sm text-on-dark shadow-raised ring-1 ring-on-dark/25 print:hidden">
      <button type="button" aria-expanded={!collapsed} aria-label={collapsed ? `Version ${versionNumber(version)}. Show the version list` : "Version list: hide"} onClick={() => write(!collapsed)} className={`${button} ${collapsed ? "px-4" : "pr-1 pl-3"}`}>
        {collapsed ? <><Layers aria-hidden className="size-4" /><span className="font-mono font-bold">{versionNumber(version)}</span></> : <><ChevronRight aria-hidden className="size-4" /><span className="max-sm:sr-only">Version</span></>}
      </button>
      {!collapsed && (
        <ul className="flex pr-1">
          {versions.map((v) => (
            <li key={v}>
              <Link prefetch={false} href={versionHref(v, `/${page?.slug ?? ""}`)} aria-label={`Version ${versionNumber(v)}`} aria-current={v === version ? "page" : undefined} className={`${button} font-mono font-bold aria-[current]:text-brand-green aria-[current]:underline aria-[current]:underline-offset-4`}>
                {versionNumber(v)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
