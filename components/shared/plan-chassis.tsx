"use client";

import { useState } from "react";
import { products, type Product } from "@/lib/data/plans";
import { usePlan, usePlanState } from "@/lib/plan-store";
import { cn } from "@/lib/utils";

/** Blades in the chassis, in both drawings. */
export const BLADES = 10;
/** How many blades are lit for a slider position. Never fewer than one, all of them on the largest plan. */
export const litBlades = (index: number, total: number) => Math.max(1, Math.round(((index + 1) / total) * BLADES));

export type ChassisTheme = "dark" | "light";
export type ChassisData = { product: Product; index: number; total: number; popular: number };

const palettes = {
  light: { body: "#e3e8e8", edge: "#c9d3d2", base: "#b9c5c4", blade: "#d3dcdb", bladeOn: "#eef4f2", slot: "#9fb0ae", led: "#a9bab8", on: "#0cc56a", mark: "#007e40", shadow: "rgb(0 57 64 / 0.16)" },
  dark: { body: "#0f4c58", edge: "#0a3c45", base: "#003940", blade: "#0d4450", bladeOn: "#155866", slot: "#062f36", led: "#1d5d66", on: "#0cc56a", mark: "#7fe3b0", shadow: "rgb(0 0 0 / 0.35)" },
} as const;

/** Which product a chassis follows: one product, whichever VPS was last open, or whichever slider tab is open. */
export function useChassisData(product?: Product | "vps"): ChassisData {
  const { product: open, vps } = usePlanState();
  const key = product === "vps" ? vps : (product ?? open);
  const { index, plans } = usePlan(key);
  return { product: key, index, total: plans.length, popular: Math.max(plans.findIndex((p) => p.popular), 0) };
}

export const chassisLabel = ({ product, index, total }: ChassisData) =>
  `Server illustration: ${litBlades(index, total)} of ${BLADES} blades lit for ${products[product].plans[index].label}`;

/**
 * The plan chassis drawn flat: the same object as the 3D one, for phones, low-power computers, reduced motion
 * and anywhere 3D is not loaded. Blades light one after another (60ms apart) as the plan grows or shrinks.
 */
export function PlanChassisFlat({ product, theme = "light", className }: { product?: Product | "vps"; theme?: ChassisTheme; className?: string }) {
  const data = useChassisData(product);
  return <ChassisDrawing data={data} theme={theme} className={className} />;
}

export function ChassisDrawing({ data, theme = "light", className }: { data: ChassisData; theme?: ChassisTheme; className?: string }) {
  const c = palettes[theme];
  const lit = litBlades(data.index, data.total);
  const popularLit = litBlades(data.popular, data.total);
  // The blades that change wait their turn: the ones nearest the old edge go first.
  // A new product line starts from its own position, without a chain of delays.
  const [edge, setEdge] = useState({ lit, from: lit, product: data.product, reset: false });
  if (edge.lit !== lit || edge.product !== data.product) setEdge({ lit, from: edge.lit, product: data.product, reset: edge.product !== data.product });
  const { from, reset } = edge;
  const delay = (i: number) => {
    if (reset) return 0;
    if (lit > from && i >= from && i < lit) return (i - from) * 60;
    if (lit < from && i >= lit && i < from) return (from - 1 - i) * 60;
    return 0;
  };
  const W = 52;
  const x0 = 280 - (BLADES * W) / 2;
  const cores = data.product === "hosting" ? 0 : 8;
  const coreOn = (i: number) => (data.product === "shared" ? 0.3 : i < 4 ? 1 : 0);
  return (
    <svg role="img" aria-label={chassisLabel(data)} viewBox="0 0 560 270" className={cn("block h-auto w-full", className)}>
      <ellipse cx="280" cy="252" rx="250" ry="12" fill={c.shadow} />
      {/* Top plate, side rails and base */}
      <rect x="12" y="14" width="536" height="16" rx="5" fill={c.edge} />
      <rect x="12" y="24" width="14" height="190" rx="4" fill={c.body} />
      <rect x="534" y="24" width="14" height="190" rx="4" fill={c.body} />
      <rect x="12" y="198" width="536" height="46" rx="6" fill={c.base} />
      {Array.from({ length: BLADES }, (_, i) => {
        const on = i < lit;
        const x = x0 + i * W + 4;
        const style = { transitionDelay: `${delay(i)}ms` };
        return (
          <g key={i}>
            <rect className="chassis-blade" style={style} x={x} y={34} width={W - 8} height={160} rx={5} fill={on ? c.bladeOn : c.blade} />
            <rect className="chassis-led" style={{ ...style, filter: on ? `drop-shadow(0 0 5px ${c.on})` : undefined }} x={x + (W - 8) / 2 - 6} y={50} width={12} height={92} rx={3} fill={on ? c.on : c.led} />
            <rect x={x + 10} y={160} width={W - 28} height={4} rx={2} fill={c.slot} />
            <rect x={x + 10} y={170} width={W - 28} height={4} rx={2} fill={c.slot} />
          </g>
        );
      })}
      {/* The Popular plan's edge: a small mark on the top plate above the last blade it lights. */}
      <path d={`M ${x0 + (popularLit - 1) * W + W / 2 - 7} 6 h 14 l -7 8 z`} fill={c.mark}>
        <title>Popular plan</title>
      </path>
      {/* LEDs along the bottom: CPU cores on a VPS (shared ones dimmed), one per blade on hosting. */}
      {cores
        ? Array.from({ length: cores }, (_, i) => (
            <g key={i}>
              <rect x={60 + i * 57} y={212} width={44} height={18} rx={3} fill={c.led} />
              <rect className="chassis-led" x={62 + i * 57} y={214} width={40 * coreOn(i)} height={14} rx={2} fill={c.on} />
            </g>
          ))
        : Array.from({ length: BLADES }, (_, i) => (
            <circle key={i} className="chassis-led" style={{ transitionDelay: `${delay(i)}ms` }} cx={x0 + i * W + W / 2} cy={221} r={5} fill={i < lit ? c.on : c.led} />
          ))}
    </svg>
  );
}
