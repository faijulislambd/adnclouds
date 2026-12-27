"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { usePalette } from "./palette";

export const FONT = "/fonts/Poppins-SemiBold.ttf";
export const damp = (from: number, to: number, speed: number, delta: number) => THREE.MathUtils.damp(from, to, speed, Math.min(delta, 0.1));

/** Theme-coloured light, including reflections drawn from simple light panels (nothing is downloaded). */
export function Light() {
  const c = usePalette();
  return (
    <>
      <hemisphereLight args={[c.white, c.deep, 1.3]} />
      <directionalLight position={[4, 6, 7]} intensity={1.9} color={c.white} />
      <Environment key={c.bg} resolution={64} frames={1} environmentIntensity={0.55}>
        <Lightformer form="rect" intensity={3} color={c.white} position={[0, 5, 4]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2} color={c.glow} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} color={c.white} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[5, 4, 1]} />
      </Environment>
    </>
  );
}

export function Shadow({ y, size = 9 }: { y: number; size?: number }) {
  const c = usePalette();
  return <ContactShadows position-y={y} scale={size} far={4} blur={2.6} opacity={0.45} resolution={256} frames={1} color={c.deep} />;
}

/** Moves the camera back until a `width` × `height` area fits, whatever the canvas shape. */
export function Fit({ width, height }: { width: number; height: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, Math.max(height / 2 / half, width / 2 / half / (size.width / size.height)) + 1);
    camera.updateProjectionMatrix();
  }, [camera, size, width, height]);
  return null;
}

/**
 * Drag to turn, within limits, and lean gently toward the cursor.
 * It turns the object rather than orbiting the camera, so it never blocks page scrolling or zooms.
 */
export function Turntable({ children, yaw = 0, pitch = 0, limit = 0.6, spin = 0, enabled = true, position }: {
  children: React.ReactNode;
  yaw?: number;
  pitch?: number;
  /** Furthest turn to each side in radians. Infinity turns freely. */
  limit?: number;
  /** Idle turning speed. */
  spin?: number;
  enabled?: boolean;
  position?: [number, number, number];
}) {
  const group = useRef<THREE.Group>(null);
  const drag = useRef({ x: 0, y: 0, on: false, px: 0, py: 0 });
  const cursor = useRef({ x: 0, y: 0 });
  const el = useThree((s) => s.gl.domElement);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      cursor.current = { x: THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), y: THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1) };
      const d = drag.current;
      if (!d.on) return;
      d.x = THREE.MathUtils.clamp(d.x + (e.clientX - d.px) * 0.008, -limit, limit);
      d.y = THREE.MathUtils.clamp(d.y + (e.clientY - d.py) * 0.005, -0.3, 0.3);
      d.px = e.clientX;
      d.py = e.clientY;
    };
    const up = () => {
      drag.current.on = false;
      document.documentElement.style.userSelect = "";
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      up();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [el, limit]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const d = drag.current;
    if (spin && !d.on) d.x += Math.min(delta, 0.1) * spin;
    g.rotation.y = damp(g.rotation.y, yaw + d.x + cursor.current.x * 0.1, 6, delta);
    g.rotation.x = damp(g.rotation.x, pitch + d.y + cursor.current.y * 0.06, 6, delta);
  });

  return (
    <group
      ref={group}
      position={position}
      rotation={[pitch, yaw, 0]}
      onPointerDown={(e) => {
        if (!enabled || e.button !== 0) return;
        Object.assign(drag.current, { on: true, px: e.clientX, py: e.clientY });
        document.documentElement.style.userSelect = "none";
      }}
    >
      {children}
    </group>
  );
}

/** Sphere of linked points with packets travelling along arcs. An illustration: no real places are marked. */
export function NetworkGlobe({ radius = 2.7, nodes: count = 170, arcs: arcCount = 18 }: { radius?: number; nodes?: number; arcs?: number }) {
  const c = usePalette();
  const nodes = useRef<THREE.InstancedMesh>(null);
  const packets = useRef<THREE.InstancedMesh>(null);
  const { points, mesh, arcs, arcLines } = useMemo(() => {
    const points = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / count;
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const r = Math.sqrt(1 - y * y);
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(radius);
    });
    const links: THREE.Vector3[] = [];
    const near = radius * 0.3185 * Math.sqrt(170 / count);
    points.forEach((p, i) => points.forEach((q, j) => { if (j > i && p.distanceTo(q) < near) links.push(p, q); }));
    const arcs = Array.from({ length: arcCount }, (_, i) => {
      const a = points[(i * 9 + 5) % count];
      const b = points[(i * 29 + 60) % count];
      return new THREE.QuadraticBezierCurve3(a, a.clone().add(b).setLength(radius * 1.6), b);
    });
    const arcPoints = arcs.flatMap((curve) => { const p = curve.getPoints(28); return p.slice(1).flatMap((q, k) => [p[k], q]); });
    return { points, arcs, mesh: new THREE.BufferGeometry().setFromPoints(links), arcLines: new THREE.BufferGeometry().setFromPoints(arcPoints) };
  }, [radius, count, arcCount]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    points.forEach((p, i) => nodes.current!.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
    nodes.current!.instanceMatrix.needsUpdate = true;
    return () => { mesh.dispose(); arcLines.dispose(); };
  }, [points, mesh, arcLines]);

  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), p: new THREE.Vector3() }), []);
  useFrame(({ clock }) => {
    if (!packets.current) return;
    arcs.forEach((curve, i) => {
      curve.getPoint((clock.elapsedTime * 0.22 + i * 0.37) % 1, tmp.p);
      packets.current!.setMatrixAt(i, tmp.m.makeTranslation(tmp.p.x, tmp.p.y, tmp.p.z));
    });
    packets.current.instanceMatrix.needsUpdate = true;
  });

  const dot = radius / 2.7;
  return (
    <>
      <mesh><sphereGeometry args={[radius * 0.94, 32, 24]} /><meshBasicMaterial color={c.deep} transparent opacity={0.9} /></mesh>
      <lineSegments geometry={mesh}><lineBasicMaterial color={c.glow} transparent opacity={0.4} /></lineSegments>
      <lineSegments geometry={arcLines}><lineBasicMaterial color={c.glow} transparent opacity={0.8} /></lineSegments>
      <instancedMesh ref={nodes} args={[undefined, undefined, count]}><sphereGeometry args={[0.032 * dot, 8, 6]} /><meshBasicMaterial color={c.glow} /></instancedMesh>
      <instancedMesh ref={packets} frustumCulled={false} args={[undefined, undefined, arcCount]}><sphereGeometry args={[0.062 * dot, 10, 8]} /><meshBasicMaterial color={c.white} /></instancedMesh>
    </>
  );
}
