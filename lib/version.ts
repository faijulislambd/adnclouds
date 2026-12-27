export const versions = ["v1", "v2", "v3"] as const;
export type Version = (typeof versions)[number];

/** `vhref("v2", "pricing")` → `/v2/pricing`; an empty slug is that version's home. */
export const vhref = (version: Version, slug = "") => (slug ? `/${version}/${slug}` : `/${version}`);
