"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { usePalette } from "./palette";

/* Stations along -z: rack at 0, network at -22, shield at -44. */
const NET = new THREE.Vector3(0, 0, -22);
const SHIELD = new THREE.Vector3(0, 0, -44);
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const cameraPath = new THREE.CatmullRomCurve3([v(2.6, 1.1, 7.4), v(4.6, 1.4, 1), v(3.4, 0.8, -8), v(0.8, 0.4, -11.4), v(4.8, 1.2, -22), v(3, 0.6, -28), v(1.6, 0.5, -33.8)]);
const lookPath = new THREE.CatmullRomCurve3([v(0, 0, 0), v(0.6, 0.2, -8), v(0, 0, -20), NET.clone(), v(1.2, 0, -34), v(0, 0, -44), SHIELD.clone()]);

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

const NODES = 170;
const ARCS = 18;
const RADIUS = 2.7;

function Network() {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  const nodes = useRef<THREE.InstancedMesh>(null);
  const packets = useRef<THREE.InstancedMesh>(null);
  const { points, mesh, arcs, arcLines } = useMemo(() => {
    const points = Array.from({ length: NODES }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / NODES;
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const r = Math.sqrt(1 - y * y);
      return v(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(RADIUS);
    });
    const links: THREE.Vector3[] = [];
    points.forEach((p, i) => points.forEach((q, j) => { if (j > i && p.distanceTo(q) < 0.86) links.push(p, q); }));
    const arcs = Array.from({ length: ARCS }, (_, i) => {
      const a = points[(i * 9 + 5) % NODES];
      const b = points[(i * 29 + 60) % NODES];
      return new THREE.QuadraticBezierCurve3(a, a.clone().add(b).setLength(RADIUS * 1.6), b);
    });
    const arcPoints = arcs.flatMap((curve) => { const p = curve.getPoints(28); return p.slice(1).flatMap((q, k) => [p[k], q]); });
    return { points, arcs, mesh: new THREE.BufferGeometry().setFromPoints(links), arcLines: new THREE.BufferGeometry().setFromPoints(arcPoints) };
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    points.forEach((p, i) => nodes.current!.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
    nodes.current!.instanceMatrix.needsUpdate = true;
    return () => { mesh.dispose(); arcLines.dispose(); };
  }, [points, mesh, arcLines]);

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), p: new THREE.Vector3() }), []);
  useFrame(({ clock }, delta) => {
    if (group.current) group.current.rotation.y += Math.min(delta, 0.1) * 0.08;
    if (!packets.current) return;
    arcs.forEach((curve, i) => {
      curve.getPoint((clock.elapsedTime * 0.22 + i * 0.37) % 1, tmp.p);
      packets.current!.setMatrixAt(i, tmp.m.makeTranslation(tmp.p.x, tmp.p.y, tmp.p.z));
    });
    packets.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} position={NET}>
      <mesh><sphereGeometry args={[RADIUS * 0.94, 32, 24]} /><meshBasicMaterial color={c.bg} transparent opacity={0.88} /></mesh>
      <lineSegments geometry={mesh}><lineBasicMaterial color={c.glow} transparent opacity={0.4} /></lineSegments>
      <lineSegments geometry={arcLines}><lineBasicMaterial color={c.glow} /></lineSegments>
      <instancedMesh ref={nodes} args={[undefined, undefined, NODES]}><sphereGeometry args={[0.032, 8, 6]} /><meshBasicMaterial color={c.glow} /></instancedMesh>
      <instancedMesh ref={packets} frustumCulled={false} args={[undefined, undefined, ARCS]}><sphereGeometry args={[0.062, 10, 8]} /><meshBasicMaterial color={c.ink} /></instancedMesh>
    </group>
  );
}

function ShieldLayers() {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  const layers = useMemo(() => {
    const outline = (s: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 1.25 * s);
      shape.bezierCurveTo(0.35 * s, 1 * s, 0.7 * s, 0.9 * s, 1 * s, 0.88 * s);
      shape.bezierCurveTo(1.05 * s, 0 * s, 0.7 * s, -0.85 * s, 0, -1.25 * s);
      shape.bezierCurveTo(-0.7 * s, -0.85 * s, -1.05 * s, 0 * s, -1 * s, 0.88 * s);
      shape.bezierCurveTo(-0.7 * s, 0.9 * s, -0.35 * s, 1 * s, 0, 1.25 * s);
      return shape;
    };
    // Outer, middle and inner layers: edge, server, data.
    return [2, 1.45, 0.9].map((s, i) => {
      const shape = outline(s);
      if (i < 2) shape.holes.push(outline(s * 0.86));
      return new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 20 });
    });
  }, []);
  useLayoutEffect(() => () => layers.forEach((g) => g.dispose()), [layers]);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = -0.35 + Math.sin(clock.elapsedTime * 0.4) * 0.22;
    group.current.children.forEach((child, i) => { child.position.z = 0.75 - i * 0.6 + Math.sin(clock.elapsedTime * 0.7 + i) * 0.08; });
  });
  return (
    <group ref={group} position={SHIELD}>
      {layers.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color={[c.mid, c.soft, c.glow][i]} roughness={0.4} emissive={c.glow} emissiveIntensity={[0.12, 0.08, 0.35][i]} /></mesh>)}
    </group>
  );
}

function World({ progress }: { progress: MotionValue<number> }) {
  const c = usePalette();
  return (
    <>
      <fog attach="fog" args={[c.bg, 10.5, 23]} />
      <hemisphereLight args={[c.soft, c.deep, 1.5]} />
      <directionalLight position={[5, 6, 8]} intensity={2.2} color={c.ink} />
      <pointLight position={[2, 1, 4]} intensity={14} color={c.glow} />
      <Rack x={0} live />
      <Rack x={-2.7} live={false} />
      <Rack x={-5.4} live={false} />
      <Network />
      <ShieldLayers />
      <Rig progress={progress} />
    </>
  );
}

export default function Journey({ progress, active, onReady }: { progress: MotionValue<number>; active: boolean; onReady: () => void }) {
  return (
    <Canvas flat dpr={[1, 1.5]} frameloop={active ? "always" : "never"} camera={{ fov: 42, near: 0.1, far: 40 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} onCreated={onReady}>
      <World progress={progress} />
    </Canvas>
  );
}
