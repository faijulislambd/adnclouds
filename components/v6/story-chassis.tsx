"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LiveServer } from "@/components/shared/three/objects";
import { products } from "@/lib/data/plans";
import { usePlanState } from "@/lib/plan-store";
import { VIEW } from "./device-size";

/** The chassis is about this wide in its own units, turned as LiveServer turns it. */
const CHASSIS_WIDTH = 5.9;
const smooth = (x: number, a: number, b: number) => THREE.MathUtils.smoothstep(x, a, b);

/** Shown in the Website chapter (follows hosting) and the Power chapter (follows the VPS last open). */
const visibleAt = (c: number) => Math.min(smooth(c, 1.62, 1.78), 1 - smooth(c, 2.22, 2.38)) + Math.min(smooth(c, 2.66, 2.82), 1 - smooth(c, 3.22, 3.38));

/** Free space beside the laptop: under the headline on the left (Website), or under it on the right (Power). */
function place(power: boolean, s: { width: number; height: number }) {
  if (!power) {
    const width = Math.min(s.width * 0.24, 360);
    return { width, x: 28 + width / 2 - s.width / 2, y: s.height * 0.6 - s.height / 2 };
  }
  const start = Math.min(s.width * 0.672, (s.height - 100) * 1.265) + 40;
  const end = s.width - 120;
  const width = Math.min(end - start, 340);
  return { width, x: (start + end) / 2 - s.width / 2, y: s.height * 0.6 - s.height / 2 };
}

/**
 * The plan chassis floating beside the laptop. It reacts live to the slider on the laptop screen.
 * Loaded only by the scroll story, inside the laptop's own canvas, so it costs no extra canvas.
 */
export default function StoryChassis({ story }: { story: () => number }) {
  const group = useRef<THREE.Group>(null);
  const shown = useRef(0);
  const [power, setPower] = useState(false);
  const s = usePlanState();
  const key = power ? s.vps : "hosting";
  const level = (s.index[key] + 1) / products[key].plans.length;
  useFrame(({ size, clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const c = story();
    const isPower = c > 2.5;
    if (isPower !== power) setPower(isPower);
    shown.current = THREE.MathUtils.damp(shown.current, visibleAt(c), 10, delta);
    const t = shown.current;
    g.visible = t > 0.01;
    if (!g.visible) return;
    const unit = VIEW / size.height;
    const p = place(isPower, size);
    g.scale.setScalar(((p.width * unit) / CHASSIS_WIDTH) * (0.85 + 0.15 * t));
    // Rises into place, then floats gently.
    g.position.set(p.x * unit, (-p.y + (1 - t) * -40 + Math.sin(clock.elapsedTime * 0.9) * 4) * unit, 0);
  });
  return (
    <group ref={group} visible={false}>
      <LiveServer level={level} cpu={key === "hosting" ? undefined : key} theme="light" turntable={false} shadow={false} onHover={() => {}} />
    </group>
  );
}
