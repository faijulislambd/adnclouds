"use client";

import { usePathname } from "next/navigation";
import { pages } from "@/lib/data/nav";
import { vhref, type Version } from "@/lib/version";

/** Navigation links for a version, with the current page marked. */
export function useActiveNav(version: Version) {
  const pathname = usePathname();
  return pages.map((p) => ({ label: p.label, slug: p.slug, href: vhref(version, p.slug), active: pathname === vhref(version, p.slug) }));
}
