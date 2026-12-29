"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { images, type ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";

type Point = readonly [number, number];
/** Screen corners in the 1536 × 1024 picture: top left, top right, bottom right, bottom left. Measured by eye on a grid. */
const corners = {
  "laptop-open-front-light": [[337, 178], [1197, 178], [1197, 690], [337, 690]],
  "laptop-open-angle-light": [[241, 182], [872, 152], [979, 602], [346, 683]],
  "monitor-desk-light": [[337, 101], [1214, 190], [1215, 701], [338, 716]],
} as const satisfies Partial<Record<ImageName, readonly [Point, Point, Point, Point]>>;
export type ScreenStill = keyof typeof corners;

/**
 * The CSS matrix that takes a w × h box onto any four corners (a projective map, so perspective is exact).
 * Heckbert's square-to-quad, scaled from the box.
 */
export function quadMatrix(w: number, h: number, q: readonly [Point, Point, Point, Point]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(8)).join(",")})`;
}

/** Size the HTML is laid out at before it is fitted to the screen: wide enough to read, the screen's own shape. */
const layoutSize = (still: ScreenStill, width: number) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners[still];
  const across = (Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x3, y2 - y3)) / 2;
  const down = (Math.hypot(x3 - x0, y3 - y0) + Math.hypot(x2 - x1, y2 - y1)) / 2;
  return { w: width, h: Math.round((width * down) / across) };
};

/**
 * A still picture of the device with real HTML on its screen. The box keeps the picture's shape, so nothing moves
 * while it loads; the HTML is laid out at `screenWidth` and fitted exactly onto the screen's corners.
 */
export function StillWithScreen({ name, priority, screenWidth = 720, sizes = "(min-width: 1024px) 760px, 100vw", className, screenClassName, children }: {
  name: ScreenStill;
  priority?: boolean;
  screenWidth?: number;
  sizes?: string;
  className?: string;
  screenClassName?: string;
  children?: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / images[name].width);
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, [name]);
  const image = images[name];
  const { w, h } = layoutSize(name, screenWidth);
  const quad = corners[name].map(([x, y]) => [x * scale, y * scale] as const) as unknown as readonly [Point, Point, Point, Point];
  return (
    <div ref={box} className={cn("relative aspect-[1536/1024] w-full", className)}>
      <Image src={image.src} alt="" fill sizes={sizes} preload={priority} loading={priority ? undefined : "lazy"} className="still-mask object-contain select-none" draggable={false} />
      {children && (
        <div
          style={{ width: w, height: h, transform: scale ? quadMatrix(w, h, quad) : undefined, visibility: scale ? undefined : "hidden" }}
          className={cn("absolute top-0 left-0 origin-top-left overflow-hidden rounded-[6px] bg-background text-foreground", screenClassName)}
        >
          {children}
        </div>
      )}
    </div>
  );
}
