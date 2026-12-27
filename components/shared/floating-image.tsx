"use client";

import Image from "next/image";
import { useId, useRef, useSyncExternalStore } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { images, type ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";

const MOTION_OK = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const q = window.matchMedia(MOTION_OK);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
/** False on the server, on touch screens and with reduced motion: the image is then completely still. */
const useMotionAllowed = () => useSyncExternalStore(subscribe, () => window.matchMedia(MOTION_OK).matches, () => false);

const TILT = 10;
const spring = { stiffness: 140, damping: 18 };

/**
 * Decorative 3D illustration with idle float, mouse tilt and scroll parallax ("2.5D").
 * Size it with a width class: the image's own aspect ratio reserves the height.
 */
export function FloatingImage({ name, sizes, hero = false, parallax = 40, glow = false, className }: {
  name: ImageName;
  /** Rendered width per breakpoint, e.g. "(min-width: 1024px) 480px, 80vw". */
  sizes: string;
  /** The page's main image: preloaded. Everything else loads lazily. */
  hero?: boolean;
  /** Total parallax travel in px, 40 at most. */
  parallax?: number;
  /** Soft mint light behind the image, for light backgrounds. */
  glow?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();
  const image = images[name];

  // Stable per-instance "random" timing, identical on server and client.
  const seed = [...`${useId()}${name}`].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 997;

  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-parallax / 2, parallax / 2]);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-TILT, TILT]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [TILT, -TILT]), spring);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={cn("relative", className)}
      onPointerMove={(e) => {
        if (!allowed) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(Math.min(Math.max((e.clientX - r.left) / r.width - 0.5, -0.5), 0.5));
        py.set(Math.min(Math.max((e.clientY - r.top) / r.height - 0.5, -0.5), 0.5));
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      {glow && <div className="mint-glow absolute inset-x-0 -inset-y-[8%]" />}
      <motion.div className="relative" style={allowed ? { y, rotateX, rotateY, transformPerspective: 900 } : undefined}>
        <div className="float-idle" style={{ animationDuration: `${5 + seed * 2}s`, animationDelay: `${-seed * 7}s` }}>
          <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes={sizes} preload={hero} draggable={false} className="h-auto w-full select-none" />
        </div>
      </motion.div>
    </div>
  );
}
