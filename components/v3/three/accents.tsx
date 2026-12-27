"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { defaultTlds } from "@/lib/data/features";
import { usePalette } from "./palette";

export type AccentKind = "cores" | "lock" | "tlds" | "storage";

/** VPS: an 8 × 8 grid of CPU cores with a wave of activity. */
function Cores() {
  const c = usePalette();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), col: new THREE.Color(), on: new THREE.Color(c.glow), off: new THREE.Color(c.mid) }), [c]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) group.current.rotation.y = t * 0.15;
    if (!mesh.current) return;
    for (let i = 0; i < 64; i++) {
      const x = i % 8, z = Math.floor(i / 8);
      const wave = 0.5 + 0.5 * Math.sin(t * 1.4 + x * 0.7 + z * 0.5);
      mesh.current.setMatrixAt(i, tmp.m.makeTranslation((x - 3.5) * 0.56, wave * 0.45, (z - 3.5) * 0.56));
      mesh.current.setColorAt(i, tmp.col.copy(tmp.off).lerp(tmp.on, wave * wave));
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });
  return (
    <group rotation={[0.62, 0, 0]}>
      <group ref={group}>
        <instancedMesh ref={mesh} frustumCulled={false} args={[undefined, undefined, 64]}><boxGeometry args={[0.44, 0.44, 0.44]} /><meshStandardMaterial roughness={0.4} /></instancedMesh>
        <RoundedBox args={[5, 0.16, 5]} radius={0.06} position-y={-0.45}><meshStandardMaterial color={c.body} roughness={0.6} /></RoundedBox>
      </group>
    </group>
  );
}

function Lock() {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (group.current) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.6; });
  return (
    <group ref={group} position-y={-0.5}>
      <RoundedBox args={[2.9, 2.3, 1]} radius={0.22} smoothness={4}><meshStandardMaterial color={c.glow} roughness={0.35} /></RoundedBox>
      <mesh position-y={1.35}><torusGeometry args={[0.88, 0.2, 16, 40, Math.PI]} /><meshStandardMaterial color={c.soft} roughness={0.3} /></mesh>
      {[-0.88, 0.88].map((x) => <mesh key={x} position={[x, 1.2, 0]}><cylinderGeometry args={[0.2, 0.2, 0.4, 20]} /><meshStandardMaterial color={c.soft} roughness={0.3} /></mesh>)}
      <mesh position={[0, 0.15, 0.5]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.28, 0.28, 0.08, 28]} /><meshStandardMaterial color={c.deep} /></mesh>
      <mesh position={[0, -0.35, 0.5]}><boxGeometry args={[0.18, 0.7, 0.08]} /><meshStandardMaterial color={c.deep} /></mesh>
    </group>
  );
}

function TldChip({ text, i }: { text: string; i: number }) {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 192;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = i % 2 ? c.glow : c.soft;
    ctx.fillRect(0, 0, 512, 192);
    ctx.fillStyle = i % 2 ? c.deep : c.ink;
    ctx.font = `600 104px ${getComputedStyle(document.documentElement).getPropertyValue("--font-poppins") || "sans-serif"}`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 100);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, i, c]);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.elapsedTime + i * 1.6;
    group.current.position.y = 1.65 - i * 1.1 + Math.sin(t * 0.8) * 0.14;
    group.current.rotation.y = Math.sin(t * 0.5) * 0.35;
  });
  return (
    <group ref={group} position-x={i % 2 ? 0.85 : -0.75}>
      <RoundedBox args={[2.5, 0.96, 0.24]} radius={0.1} smoothness={3}><meshStandardMaterial color={i % 2 ? c.glow : c.soft} roughness={0.5} /></RoundedBox>
      <mesh position-z={0.125}><planeGeometry args={[2.24, 0.84]} /><meshBasicMaterial map={texture} /></mesh>
    </group>
  );
}

/** Hosting: storage discs that stack up like the plan sizes. */
function Storage() {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = clock.elapsedTime * 0.2;
    group.current.children.forEach((d, i) => { d.position.y = -1.5 + i * 0.78 + Math.sin(clock.elapsedTime * 0.9 + i * 0.6) * 0.05; });
  });
  return (
    <group rotation-x={0.38}>
      <group ref={group}>
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i}>
            <mesh><cylinderGeometry args={[1.75, 1.75, 0.5, 56]} /><meshStandardMaterial color={i === 4 ? c.glow : i % 2 ? c.mid : c.soft} roughness={0.42} /></mesh>
            <mesh position={[1.68, 0, 0]}><boxGeometry args={[0.18, 0.12, 0.5]} /><meshBasicMaterial color={c.glow} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Lights() {
  const c = usePalette();
  return <><hemisphereLight args={[c.ink, c.deep, 1.6]} /><directionalLight position={[4, 6, 7]} intensity={2} color={c.ink} /></>;
}

function Fit() {
  // Pull the camera back on tall, narrow canvases so nothing is cropped.
  const last = useRef(0);
  useFrame(({ camera, size }) => {
    const aspect = size.width / size.height;
    if (aspect === last.current) return;
    last.current = aspect;
    camera.position.z = aspect < 1 ? 8.4 / aspect : 8.4;
  });
  useLayoutEffect(() => { last.current = 0; }, []);
  return null;
}

export default function Accent({ kind, active, onReady }: { kind: AccentKind; active: boolean; onReady: () => void }) {
  return (
    <Canvas flat dpr={[1, 1.5]} frameloop={active ? "always" : "never"} camera={{ fov: 40, position: [0, 0, 8.4] }} gl={{ antialias: true, alpha: true }} onCreated={onReady}>
      <Lights />
      <Fit />
      {kind === "cores" && <Cores />}
      {kind === "lock" && <Lock />}
      {kind === "storage" && <Storage />}
      {kind === "tlds" && defaultTlds.map((t, i) => <TldChip key={t} text={t} i={i} />)}
    </Canvas>
  );
}
