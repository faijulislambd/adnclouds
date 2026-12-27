export const versions = ["v1", "v2", "v3", "v4", "v5", "v6"] as const;
export type Version = (typeof versions)[number];

/** The only way to build a link inside a version: `versionHref("v2", "/pricing")` → `/v2/pricing`; no path is that version's home. */
export const versionHref = (version: Version, path: `/${string}` = "/") => (path === "/" ? `/${version}` : `/${version}${path}`);

/** "v2" → "2" */
export const versionNumber = (version: Version) => version.slice(1);
