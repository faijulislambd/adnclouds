"use client";

import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { Chip, DomainGlobe, LiveServer, SslShield, type ChassisTheme, type Cpu } from "./objects";
import { Fit, Light } from "./parts";

export type SceneProps =
  | { kind: "server"; level: number; cpu?: Cpu; label?: string; theme?: ChassisTheme }
  | { kind: "chip"; cpu: Cpu }
  | { kind: "globe"; name: string; tlds: string[] }
  | { kind: "shield"; assembled: MotionValue<number>; locked: boolean; onLock: () => void };

const area = { server: [6.6, 4.1], chip: [5.8, 4.6], globe: [6.8, 5], shield: [5.6, 4.9] } as const;

/** One canvas, one object. It draws only while it is on screen and the tab is in front. */
export default function World({ scene, active, onHover, onReady }: { scene: SceneProps; active: boolean; onHover: (text: string | null) => void; onReady: () => void }) {
  const [dpr, setDpr] = useState(1.5);
  const [width, height] = area[scene.kind];
  return (
    <Canvas flat dpr={[1, dpr]} frameloop={active ? "always" : "never"} camera={{ fov: 32, near: 0.1, far: 60 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Fit width={width} height={height} />
      <Light />
      <Suspense fallback={null}>
        {scene.kind === "server" && <LiveServer level={scene.level} cpu={scene.cpu} label={scene.label} theme={scene.theme} onHover={onHover} />}
        {scene.kind === "chip" && <Chip cpu={scene.cpu} onHover={onHover} />}
        {scene.kind === "globe" && <DomainGlobe name={scene.name} tlds={scene.tlds} />}
        {scene.kind === "shield" && <SslShield assembled={scene.assembled} locked={scene.locked} onLock={scene.onLock} onHover={onHover} />}
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

/** Mounts only after the label font has loaded, so the picture is swapped for a finished scene. */
function Ready({ onReady }: { onReady: () => void }) {
  return <group ref={(g) => { if (g) onReady(); }} />;
}
