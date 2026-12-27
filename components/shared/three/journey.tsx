"use client";

import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { ProductRack, type RackUnit } from "./objects";
import { usePalette } from "./palette";
import { damp, Light, NetworkGlobe } from "./parts";

/* Stations along -z: rack at 0, network at -22. For the security chapter the camera pulls back,
   leaving the globe glowing far behind the shield illustration. */
const NET = new THREE.Vector3(0, 0, -22);
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const cameraPath = new THREE.CatmullRomCurve3([v(2.6, 1.1, 7.4), v(4.6, 1.4, 1), v(3.4, 0.8, -8), v(0.8, 0.4, -11.4), v(1.4, 0.9, -8), v(1.8, 1.4, -4.5), v(2, 1.6, -2.5)]);
const lookPath = new THREE.CatmullRomCurve3([v(0, 0, 0), v(0.6, 0.2, -8), v(0, 0, -20), NET.clone(), NET.clone(), NET.clone(), NET.clone()]);

/** Holds near each chapter and travels between them. */
function ease(p: number) {
  const half = p < 0.5 ? 0 : 0.5;
  const t = THREE.MathUtils.smootherstep((p - half) * 2, 0.15, 0.85);
  return half + t / 2;
}

function Rig({ progress }: { progress: MotionValue<number> }) {
  const at = useRef<number | null>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }, delta) => {
    const target = ease(progress.get());
    at.current = at.current === null ? target : THREE.MathUtils.damp(at.current, target, 5, Math.min(delta, 0.1));
    cameraPath.getPoint(at.current, camera.position);
    camera.lookAt(lookPath.getPoint(at.current, look));
    // Keep the subject beside the text on wide screens and above it on narrow ones.
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width >= 1024;
    cam.setViewOffset(size.width, size.height, wide ? -size.width * 0.22 : 0, wide ? 0 : size.height * 0.2, size.width, size.height);
    cam.fov = wide ? 42 : 62;
    cam.updateProjectionMatrix();
  });
  return null;
}

const UNITS = 9;
const BAYS = 8;
const LEDS = 3;

function Rack({ x, live }: { x: number; live: boolean }) {
  const c = usePalette();
  const bays = useRef<THREE.InstancedMesh>(null);
  const leds = useRef<THREE.InstancedMesh>(null);
  const colors = useMemo(() => ({ on: new THREE.Color(c.glow), off: new THREE.Color(c.mid), tmp: new THREE.Color() }), [c]);
  const unitY = (u: number) => -1.9 + u * 0.47;

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let u = 0; u < UNITS; u++) {
      for (let b = 0; b < BAYS; b++) bays.current!.setMatrixAt(u * BAYS + b, m.makeTranslation(-0.86 + b * 0.185, unitY(u), 1.03));
      for (let l = 0; l < LEDS; l++) {
        leds.current!.setMatrixAt(u * LEDS + l, m.makeTranslation(0.7 + l * 0.11, unitY(u), 1.04));
        leds.current!.setColorAt(u * LEDS + l, colors.on);
      }
    }
    bays.current!.instanceMatrix.needsUpdate = true;
    leds.current!.instanceMatrix.needsUpdate = true;
  }, [colors]);

  useFrame(({ clock }) => {
    if (!live || !leds.current?.instanceColor) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < UNITS * LEDS; i++) {
      const pulse = 0.5 + 0.5 * Math.sin(t * (1.2 + (i % 5) * 0.45) + i * 1.7);
      leds.current.setColorAt(i, colors.tmp.copy(colors.off).lerp(colors.on, 0.25 + pulse * 0.75));
    }
    leds.current.instanceColor.needsUpdate = true;
  });

  return (
    <group position-x={x}>
      {/* Cabinet: four posts, top and base */}
      {[[-1.12, -0.98], [1.12, -0.98], [-1.12, 0.98], [1.12, 0.98]].map(([px, pz]) => (
        <mesh key={`${px}${pz}`} position={[px, 0, pz]}><boxGeometry args={[0.1, 4.7, 0.1]} /><meshStandardMaterial color={c.mid} roughness={0.5} /></mesh>
      ))}
      {[-2.35, 2.35].map((y) => <mesh key={y} position-y={y}><boxGeometry args={[2.34, 0.1, 2.1]} /><meshStandardMaterial color={c.mid} roughness={0.5} /></mesh>)}
      {Array.from({ length: UNITS }, (_, u) => (
        <RoundedBox key={u} args={[2.08, 0.4, 2]} radius={0.04} smoothness={2} position={[0, unitY(u), 0]}><meshStandardMaterial color={c.body} roughness={0.45} metalness={0.15} /></RoundedBox>
      ))}
      <instancedMesh ref={bays} args={[undefined, undefined, UNITS * BAYS]}><boxGeometry args={[0.14, 0.24, 0.04]} /><meshStandardMaterial color={c.deep} roughness={0.35} /></instancedMesh>
      <instancedMesh ref={leds} args={[undefined, undefined, UNITS * LEDS]}><boxGeometry args={[0.06, 0.06, 0.04]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
    </group>
  );
}

/** Network chapter: turns slowly and leans toward the cursor. */
function Network() {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    group.current.rotation.y = damp(group.current.rotation.y, clock.elapsedTime * 0.08 + pointer.x * 0.35, 3, delta);
    group.current.rotation.x = damp(group.current.rotation.x, -pointer.y * 0.2, 3, delta);
  });
  return <group ref={group} position={NET}><NetworkGlobe /></group>;
}

function World({ progress, rack }: { progress: MotionValue<number>; rack: RackProps }) {
  const c = usePalette();
  return (
    <>
      <fog attach="fog" args={[c.bg, 10.5, 23]} />
      <Light />
      <pointLight position={[2, 1, 4]} intensity={14} color={c.glow} />
      <Suspense fallback={null}><ProductRack {...rack} /></Suspense>
      <Rack x={-2.7} live={false} />
      <Rack x={-5.4} live={false} />
      <Network />
      <Rig progress={progress} />
    </>
  );
}

type RackProps = { units: RackUnit[]; active: string | null; onHover: (name: string | null) => void; onOpen: (href: string) => void; enabled: boolean };

/** `events` is the element that holds the text above the canvas, so the rack still feels the mouse there. */
export default function Journey({ progress, active, onReady, rack, events }: { progress: MotionValue<number>; active: boolean; onReady: () => void; rack: RackProps; events: React.RefObject<HTMLElement | null> }) {
  return (
    <Canvas flat dpr={[1, 1.5]} frameloop={active ? "always" : "never"} eventSource={events as React.RefObject<HTMLElement>} eventPrefix="client" camera={{ fov: 42, near: 0.1, far: 40 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} onCreated={onReady}>
      <World progress={progress} rack={rack} />
    </Canvas>
  );
}
