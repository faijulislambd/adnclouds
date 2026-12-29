"use client";

/* The two scrollbar looks. Colours come from each version's theme tokens, so light and dark both work. */

/** Height comes from the engine's CSS variable (set on resize only). The engine writes the thumb's transform itself,
    so React never touches it, and the thumb has its own layer, so moving it repaints nothing. */
const thumbStyle = { height: "var(--sb-h)" } as const;

/** Versions 1 and 3: a slim primary pill that shows while scrolling and widens under the mouse. */
function Pill() {
  return (
    <>
      <span className="absolute inset-y-0 right-1.5 w-2.5 rounded-full bg-accent opacity-0 transition-opacity duration-200 group-hover/sb:opacity-100 group-data-dragging/sb:opacity-100" />
      <span data-sb-thumb className="absolute top-0 right-1.5 w-2.5 cursor-grab will-change-transform active:cursor-grabbing" style={thumbStyle}>
        <span className="block size-full origin-right scale-x-60 rounded-full bg-primary opacity-0 transition-[opacity,transform] duration-300 group-hover/sb:scale-x-100 group-hover/sb:opacity-100 group-data-dragging/sb:scale-x-100 group-data-dragging/sb:opacity-100 group-data-reduce/sb:opacity-100 group-data-scrolling/sb:opacity-100" />
      </span>
    </>
  );
}

/** Versions 2, 4, 5 and 6: a thin, always-visible track with a short primary thumb. */
function Rail() {
  return (
    <>
      <span className="absolute inset-y-0 right-3 w-1.5 rounded-full bg-accent dark:bg-muted" />
      <span data-sb-thumb className="absolute top-0 right-2 w-3.5 cursor-grab will-change-transform active:cursor-grabbing" style={thumbStyle}>
        <span className="absolute inset-y-0 right-1 w-1.5 rounded-[2px] bg-primary shadow-[0_0_10px_2px_color-mix(in_oklab,var(--primary)_40%,transparent)] group-data-reduce/sb:shadow-none" />
      </span>
    </>
  );
}

export const skins = {
  pill: { root: "w-5", min: 40, maxShare: 0.6, Render: Pill },
  rail: { root: "w-6", min: 24, maxShare: 0.15, Render: Rail },
};
export type SkinName = keyof typeof skins;
