"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** A section marker, measured: `f` is how far down the page it starts (0–1), `top` its place on the track in px. */
export type Placed = { id: string; label: string; value?: string; f: number; top: number };

export type SkinProps = {
  layout: { trackH: number; thumbH: number; markers: Placed[] };
  active: number;
  hover: { y: number; label: string } | null;
  reduce: boolean;
  readout: React.RefObject<HTMLSpanElement | null>;
  /** Runs on every frame the scroll position changes, with progress 0–1. Returns the function that stops it. */
  onFrame: (fn: (p: number) => void) => () => void;
  go: (i: number) => void;
  action?: { label: string; onClick: () => void };
};

export type Skin = {
  /** Width and placement of the fixed column on the right edge. */
  root: string;
  /** Thumb height from the track height and how much of the page fits on screen. */
  thumb: (trackH: number, ratio: number) => number;
  /** Smallest distance between two markers, in px. */
  gap: number;
  /** Shows the name of the section under the pointer. */
  hoverLabel?: boolean;
  Render: (props: SkinProps) => React.ReactNode;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
/** Position comes from the engine's CSS variables: transform only, no layout. */
const thumbStyle = { height: "var(--sb-h)", transform: "translate3d(0, var(--sb-y), 0)" } as const;
const ring = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** A tick or marker on the track lines up with the middle of the thumb when the page is at that point. */
const along = (f: number) => `calc(var(--sb-h) / 2 + ${f} * (100% - var(--sb-h)))`;

/* ── Version 1: Pill. A slim green pill that shows while scrolling and widens under the mouse. ── */
function Pill() {
  return (
    <>
      <span aria-hidden className="absolute inset-y-0 right-1.5 w-2.5 rounded-full bg-accent opacity-0 transition-opacity duration-200 group-hover/sb:opacity-100 group-data-dragging/sb:opacity-100" />
      <span aria-hidden data-sb-thumb className="absolute top-0 right-1.5 w-2.5 cursor-grab active:cursor-grabbing" style={thumbStyle}>
        <span className="block size-full origin-right scale-x-60 rounded-full bg-primary opacity-0 transition-[opacity,transform] duration-300 group-hover/sb:scale-x-100 group-hover/sb:opacity-100 group-data-dragging/sb:scale-x-100 group-data-dragging/sb:opacity-100 group-data-reduce/sb:opacity-100 group-data-scrolling/sb:opacity-100" />
      </span>
    </>
  );
}

/* ── Version 2: Ruler. Tick marks every 10%, a glowing thumb and a monospace readout that follows it. ── */
function Ruler({ readout }: SkinProps) {
  return (
    <>
      <span aria-hidden className="absolute inset-y-0 right-3 w-1.5 rounded-full bg-accent dark:bg-muted" />
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} aria-hidden className={cn("absolute right-[22px] h-px -translate-y-1/2 bg-teal-900/70 dark:bg-brand-green/70", i % 5 ? "w-1.5" : "w-2.5")} style={{ top: along(i / 10) }} />
      ))}
      <span aria-hidden data-sb-thumb className="absolute top-0 right-2 w-3.5 cursor-grab active:cursor-grabbing" style={thumbStyle}>
        <span className="absolute inset-y-0 right-1 w-1.5 rounded-[2px] bg-primary shadow-[0_0_10px_2px_color-mix(in_oklab,var(--primary)_45%,transparent)] group-data-reduce/sb:shadow-none" />
        <span ref={readout} className="absolute top-1/2 right-[calc(100%+16px)] -translate-y-1/2 rounded-sm bg-card px-1.5 font-mono text-[11px] leading-5 text-foreground tabular-nums ring-1 ring-border">000%</span>
      </span>
    </>
  );
}

/** Section buttons with a label that shows on hover and keyboard focus. */
function NodeLabel({ children }: { children: React.ReactNode }) {
  return <span className="pointer-events-none absolute top-1/2 right-[calc(100%+6px)] -translate-y-1/2 rounded-md bg-card px-2.5 py-1 text-xs font-medium whitespace-nowrap text-foreground opacity-0 shadow-raised ring-1 ring-border transition-opacity duration-150 group-hover/node:opacity-100 group-focus-visible/node:opacity-100">{children}</span>;
}

/* ── Version 3: Data packet. A glowing dot with a short fading trail, and a node for each section. ── */
function Packet({ layout, active, go }: SkinProps) {
  return (
    <>
      {/* Mid grey: the track runs over Version 3's dark scenes and its white sections alike. */}
      <span aria-hidden className="absolute inset-y-0 right-[13.5px] w-px bg-[#7d9294]" />
      <nav aria-label="Page sections">
        <ol>
          {layout.markers.map((mk, i) => (
            <li key={mk.id}>
              <button type="button" aria-label={`Go to ${mk.label}`} aria-current={i === active ? "location" : undefined} onClick={() => go(i)} style={{ top: mk.top }} className={cn("group/node absolute right-0.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-full", ring)}>
                <span aria-hidden className={cn("size-2 rounded-full ring-1 transition-colors duration-200", i <= active ? "bg-brand-green ring-brand-green" : "bg-background ring-foreground/60 group-hover/node:ring-foreground")} />
                <NodeLabel>{mk.label}</NodeLabel>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <span aria-hidden data-sb-thumb className="pointer-events-auto absolute top-0 right-1 flex w-5 cursor-grab items-center justify-center active:cursor-grabbing" style={thumbStyle}>
        {/* The trail stretches behind the dot as it moves, and shrinks away when it stops. */}
        <span className="absolute bottom-1/2 left-1/2 h-14 w-0.5 origin-bottom rounded-full bg-linear-to-t from-brand-green to-transparent group-data-reduce/sb:hidden" style={{ transform: "translateX(-50%) scaleY(calc(var(--sb-v, 0) * var(--sb-dir, 1) * 1.4))" }} />
        <span className="relative size-3 rounded-full bg-brand-green shadow-[0_0_12px_3px_color-mix(in_oklab,var(--brand-green)_55%,transparent)]" />
      </span>
    </>
  );
}

/* ── Version 4: Rack meter. Twenty rack units whose LEDs light from the top as the page goes by. ── */
const UNITS = 20;
function Rack({ layout, hover, onFrame, go }: SkinProps) {
  const units = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    let last = -1;
    return onFrame((p) => {
      const now = Math.min(UNITS - 1, Math.floor(p * UNITS));
      if (now === last) return;
      last = now;
      units.current.forEach((el, i) => {
        el?.toggleAttribute("data-lit", i <= now);
        el?.toggleAttribute("data-now", i === now);
      });
    });
  }, [onFrame]);
  // The unit where each section begins. A section boundary is a slightly thicker divider above it.
  const starts = new Map<number, number>();
  layout.markers.forEach((mk, i) => {
    const u = Math.min(UNITS - 1, Math.floor(mk.f * UNITS + 0.0001));
    if (!starts.has(u)) starts.set(u, i);
  });
  const unit = "relative flex flex-1 items-center justify-center rounded-[3px] border border-border bg-card";
  const divider = "before:absolute before:inset-x-0 before:-top-[3.5px] before:h-0.5 before:rounded-full before:bg-foreground/55";
  const led = "size-1.5 rounded-full bg-border transition-[background-color,box-shadow,transform] duration-150 group-data-lit/unit:bg-primary group-data-now/unit:scale-150 group-data-now/unit:shadow-[0_0_8px_2px_color-mix(in_oklab,var(--primary)_60%,transparent)]";
  return (
    <>
      <nav aria-label="Page sections" className="absolute inset-y-0 right-2 w-5">
        <ol className="flex h-full flex-col gap-[3px]">
          {Array.from({ length: UNITS }, (_, i) => {
            const at = starts.get(i);
            const set = (el: HTMLElement | null) => {
              units.current[i] = el;
            };
            return (
              <li key={i} className="flex flex-1">
                {at === undefined ? (
                  <span ref={set} aria-hidden className={cn("group/unit", unit)}><span className={led} /></span>
                ) : (
                  <button ref={set} type="button" aria-label={`Go to ${layout.markers[at].label}`} onClick={() => go(at)} className={cn("group/unit", unit, i > 0 && divider, ring)}><span className={led} /></button>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <span aria-hidden data-sb-thumb className="absolute top-0 right-1 w-7 cursor-grab rounded-[5px] bg-primary/10 ring-1 ring-primary/80 active:cursor-grabbing" style={thumbStyle} />
      {hover && <span aria-hidden className="pointer-events-none absolute right-[calc(100%+4px)] -translate-y-1/2 rounded-md bg-popover px-2.5 py-1 font-mono text-xs whitespace-nowrap text-popover-foreground shadow-raised ring-1 ring-border" style={{ top: hover.y }}>{hover.label}</span>}
    </>
  );
}

/* ── Version 5: Chapters. One bar in five segments, each filling as that chapter is read. ── */
function Chapters({ layout, active, onFrame, go }: SkinProps) {
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const { markers, trackH } = layout;
  useEffect(() => {
    return onFrame((p) => {
      // A page without chapters has one segment for the whole page.
      if (!markers.length && fills.current[0]) fills.current[0].style.transform = `scaleY(${p})`;
      markers.forEach((mk, i) => {
        const end = markers[i + 1]?.f ?? 1;
        const el = fills.current[i];
        if (el) el.style.transform = `scaleY(${clamp((p - mk.f) / Math.max(end - mk.f, 0.0001), 0, 1)})`;
      });
    });
  }, [onFrame, markers]);
  const tops = markers.map((mk, i) => (i === 0 ? 0 : mk.top));
  const current = markers[active];
  const mid = current ? (tops[active] + (tops[active + 1] ?? trackH)) / 2 : 0;
  return (
    <>
      {!markers.length && (
        <span aria-hidden className="absolute inset-y-0 right-3 w-2 overflow-hidden rounded-full bg-border">
          <span ref={(el) => { fills.current[0] = el; }} className="block size-full origin-top bg-primary" style={{ transform: "scaleY(0)" }} />
        </span>
      )}
      <nav aria-label="Chapters">
        <ol>
          {markers.map((mk, i) => {
            const end = tops[i + 1] ?? trackH;
            return (
              <li key={mk.id}>
                <button type="button" aria-label={`Go to chapter ${i + 1}: ${mk.label}${mk.value ? `, ${mk.value}` : ""}`} aria-current={i === active ? "step" : undefined} onClick={() => go(i)} style={{ top: tops[i], height: Math.max(end - tops[i] - 4, 8) }} className={cn("group/node absolute right-1 w-7", ring)}>
                  <span aria-hidden className="absolute inset-y-0 right-2 w-2 overflow-hidden rounded-full bg-border transition-colors group-hover/node:bg-field-border">
                    <span ref={(el) => { fills.current[i] = el; }} className="block size-full origin-top bg-primary" style={{ transform: "scaleY(0)" }} />
                  </span>
                  <NodeLabel>{i + 1} · {mk.label}</NodeLabel>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      {current && (
        <p aria-hidden className="pointer-events-none absolute top-0 right-[calc(100%+2px)] flex items-center gap-2 rounded-full bg-card py-1.5 pr-3 pl-2 font-heading text-sm font-semibold whitespace-nowrap text-foreground opacity-0 shadow-raised ring-1 ring-border transition-[opacity,transform] duration-300 group-hover/sb:opacity-100 group-data-dragging/sb:opacity-100 group-data-reduce/sb:opacity-100 group-data-scrolling/sb:opacity-100" style={{ transform: `translate3d(0, calc(${mid}px - 50%), 0)` }}>
          <span className={cn("flex size-5 items-center justify-center rounded-full text-[11px]", current.value ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>{current.value ? <Check className="size-3" strokeWidth={3} /> : active + 1}</span>
          {current.label}
          {current.value && <span className="max-w-40 truncate font-sans font-normal text-muted-foreground">{current.value}</span>}
        </p>
      )}
      <span aria-hidden data-sb-thumb className="absolute top-0 right-1.5 h-1.5 w-5 cursor-grab rounded-full bg-foreground ring-2 ring-background before:absolute before:-inset-2 active:cursor-grabbing" style={{ transform: thumbStyle.transform }} />
    </>
  );
}

/* ── Version 6: Glass. A frosted pill on an invisible track; the chapter list is its set of markers. ── */
function Glass({ layout, active, go, action }: SkinProps) {
  return (
    <>
      <nav aria-label="Chapters">
        <ol>
          {layout.markers.map((mk, i) => (
            <li key={mk.id}>
              <button type="button" aria-current={i === active ? "step" : undefined} aria-label={`Go to ${mk.label}`} onClick={() => go(i)} style={{ top: mk.top }} className={cn("group/node absolute right-5 flex min-h-11 -translate-y-1/2 items-center gap-2 rounded-full pr-1 pl-3 text-sm leading-tight font-medium whitespace-nowrap text-ink-body transition-colors hover:text-foreground aria-[current]:font-semibold aria-[current]:text-foreground", ring)}>
                {mk.label}
                <span aria-hidden className="size-1.5 rounded-full bg-border transition-[background-color,transform] group-hover/node:bg-foreground/50 group-aria-[current]/node:scale-150 group-aria-[current]/node:bg-primary" />
              </button>
            </li>
          ))}
        </ol>
        {action && <button type="button" onClick={action.onClick} className={cn("absolute right-5 -bottom-1 flex min-h-11 items-center border-t border-border pl-3 text-sm font-medium whitespace-nowrap text-ink-body hover:text-foreground", ring)}>{action.label}</button>}
      </nav>
      <span aria-hidden data-sb-thumb className="absolute top-0 right-1.5 w-2.5 cursor-grab rounded-full bg-[color-mix(in_oklab,white_72%,var(--brand-green)_28%)]/70 opacity-0 shadow-[0_2px_10px_rgb(0_0_0/0.12),inset_0_1px_0_rgb(255_255_255/0.8)] ring-1 ring-[color-mix(in_oklab,var(--foreground)_55%,transparent)] backdrop-blur-md transition-opacity duration-300 group-hover/sb:opacity-100 group-data-dragging/sb:opacity-100 group-data-reduce/sb:opacity-100 group-data-scrolling/sb:opacity-100 active:cursor-grabbing" style={thumbStyle} />
    </>
  );
}

const proportional = (min: number, maxShare: number) => (h: number, ratio: number) => clamp(h * ratio, min, h * maxShare);

export const skins = {
  pill: { root: "w-5", thumb: proportional(40, 0.6), gap: 0, Render: Pill },
  ruler: { root: "w-6", thumb: proportional(24, 0.15), gap: 0, Render: Ruler },
  packet: { root: "w-7", thumb: () => 20, gap: 26, Render: Packet },
  rack: { root: "w-8", thumb: (h) => (h - (UNITS - 1) * 3) / UNITS, gap: 0, hoverLabel: true, Render: Rack },
  chapters: { root: "w-9", thumb: () => 6, gap: 0, Render: Chapters },
  glass: { root: "w-6", thumb: proportional(48, 0.5), gap: 40, Render: Glass },
} satisfies Record<string, Skin>;
export type SkinName = keyof typeof skins;
export const skinOf = (name: SkinName): Skin => skins[name];
