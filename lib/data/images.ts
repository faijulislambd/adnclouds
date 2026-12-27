/** 3D illustrations in public/3D. PNG originals are in public/3D/src. All are decorative, so every alt is empty. */
export type SiteImage = { src: string; width: number; height: number; alt: "" };

export const images = {
  "hero-rack": { src: "/3D/hero-rack.webp", width: 1254, height: 1254, alt: "" },
  "hero-globe": { src: "/3D/hero-globe.webp", width: 1536, height: 1024, alt: "" },
  "hosting": { src: "/3D/hosting.webp", width: 1254, height: 1254, alt: "" },
  "vps-chip": { src: "/3D/vps-chip.webp", width: 1254, height: 1254, alt: "" },
  "domains": { src: "/3D/domains.webp", width: 1254, height: 1254, alt: "" },
  "ssl-shield": { src: "/3D/ssl-shield.webp", width: 1254, height: 1254, alt: "" },
  "security-layers": { src: "/3D/security-layers.webp", width: 1536, height: 1024, alt: "" },
  "support-headset": { src: "/3D/support-headset.webp", width: 1254, height: 1254, alt: "" },
  "float-cube": { src: "/3D/float-cube.webp", width: 370, height: 400, alt: "" },
  "float-sphere": { src: "/3D/float-sphere.webp", width: 387, height: 390, alt: "" },
  "float-hex": { src: "/3D/float-hex.webp", width: 365, height: 399, alt: "" },
  "float-ring": { src: "/3D/float-ring.webp", width: 383, height: 402, alt: "" },
  "float-server": { src: "/3D/float-server.webp", width: 507, height: 317, alt: "" },
  "float-cloud": { src: "/3D/float-cloud.webp", width: 508, height: 368, alt: "" },
  "objects-sheet": { src: "/3D/objects-sheet.webp", width: 1536, height: 1024, alt: "" },
} as const satisfies Record<string, SiteImage>;

export type ImageName = keyof typeof images;
