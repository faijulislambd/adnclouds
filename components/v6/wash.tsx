import Image from "next/image";
import { images, type ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";

/** Soft light behind a section. Purely decorative. */
export function Wash({ name = "light-wash-hero", className }: { name?: ImageName; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <Image src={images[name].src} alt="" fill sizes="100vw" unoptimized loading="eager" className="drift object-cover" />
    </div>
  );
}

/** A still from the picture set, with its edges faded into the page. */
export function Still({ name, hero, className, sizes = "(min-width: 1024px) 640px, 100vw" }: { name: ImageName; hero?: boolean; className?: string; sizes?: string }) {
  const image = images[name];
  return <Image aria-hidden src={image.src} width={image.width} height={image.height} alt="" sizes={sizes} preload={hero} className={cn("still-mask h-auto w-full select-none", className)} draggable={false} />;
}

/** Pale reflection on the ground, and a mint glow under the floating laptop. */
export function Floor({ glow }: { glow: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <Image src={images["light-radial"].src} alt="" width={1254} height={1254} sizes="900px" unoptimized loading="eager" className={cn("still-mask absolute bottom-[-24svh] left-1/2 w-[90svh] max-w-none -translate-x-1/2 transition-opacity duration-400", glow ? "opacity-80" : "opacity-0")} />
      <Image src={images["floor-reflection-light"].src} alt="" fill sizes="100vw" unoptimized loading="eager" className="top-auto! h-[30svh]! mask-t-from-20% object-cover opacity-70" />
    </div>
  );
}
