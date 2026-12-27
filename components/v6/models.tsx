"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Decal } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { usePalette } from "@/components/shared/three/palette";
import type { Pose } from "./device";
import { BEZEL, CHIN, H, INSET, RADIUS, RIM, W } from "./device-size";

/* One unit is about 10 cm. Every part is a rounded outline given a thickness, so no edge is ever a bare corner. */

/** Rounded rectangle around a centre point. */
function rounded<T extends THREE.Path>(path: T, w: number, h: number, r: number, cx = 0, cy = 0) {
  const x = w / 2;
  const y = h / 2;
  path.moveTo(cx - x + r, cy - y);
  path.lineTo(cx + x - r, cy - y).absarc(cx + x - r, cy - y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(cx + x, cy + y - r).absarc(cx + x - r, cy + y - r, r, 0, Math.PI / 2, false);
  path.lineTo(cx - x + r, cy + y).absarc(cx - x + r, cy + y - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(cx - x, cy - y + r).absarc(cx - x + r, cy - y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

/** Thick plate, centred, with a soft chamfer `b` inside its outline. */
function plate(w: number, h: number, t: number, r: number, b: number, segments = 5, hole?: THREE.Path) {
  const s = rounded(new THREE.Shape(), w - b * 2, h - b * 2, Math.max(r - b, 0.001));
  if (hole) s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s, { depth: t - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: segments, curveSegments: segments * 4 }).translate(0, 0, b - t / 2);
}

/** Keeps one geometry per mesh and frees it with the mesh. */
function useGeometry(make: () => THREE.BufferGeometry) {
  const [geometry] = useState(make);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function useCanvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const anisotropy = useThree((s) => s.gl.capabilities.getMaxAnisotropy());
  const [texture] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext("2d")!);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = anisotropy;
    return t;
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

type SlabProps = { w: number; h: number; t: number; r: number; b?: number; children: React.ReactNode } & Omit<React.ComponentProps<"mesh">, "geometry">;
function Slab({ w, h, t, r, b = Math.min(t * 0.4, 0.03), children, ...mesh }: SlabProps) {
  const geometry = useGeometry(() => plate(w, h, t, r, b, 6));
  return <mesh geometry={geometry} {...mesh}>{children}</mesh>;
}

/** Flat rounded shape, for glass and outlines. */
function Flat({ w, h, r, children, ...mesh }: Omit<SlabProps, "t" | "b">) {
  const geometry = useGeometry(() => new THREE.ShapeGeometry(rounded(new THREE.Shape(), w, h, r), 16));
  return <mesh geometry={geometry} {...mesh}>{children}</mesh>;
}

/** Matte light aluminium. */
function Metal({ dark }: { dark?: boolean }) {
  const c = usePalette();
  return <meshStandardMaterial color={dark ? c.silverDeep : c.silver} roughness={0.42} metalness={0.6} />;
}

/* ---------- shadows ---------- */

/** Soft shadow. `round` is the wide one on the ground, otherwise it follows the case and sits right under it. */
function Shadow({ y, z = 0, width, depth, round, opacity }: { y: number; z?: number; width: number; depth: number; round?: boolean; opacity: number }) {
  const c = usePalette();
  const texture = useCanvasTexture(256, 256, (ctx) => {
    if (round) {
      const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "white");
      g.addColorStop(0.45, "rgb(255 255 255 / 0.45)");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    } else {
      ctx.filter = "blur(14px)";
      ctx.fillStyle = "white";
      ctx.fillRect(34, 34, 188, 188);
    }
  });
  return <mesh position={[0, y, z]} rotation-x={-Math.PI / 2} renderOrder={-1}><planeGeometry args={[width, depth]} /><meshBasicMaterial map={texture} color={c.deep} transparent opacity={opacity} depthWrite={false} /></mesh>;
}

/* ---------- display ---------- */

/** The display as one piece: metal back, black glass frame with a camera, and the screen set slightly behind the glass. */
function Display({ anchor, thick, chin = CHIN, children }: { anchor: React.RefObject<THREE.Group | null>; thick: number; chin?: number; children?: React.ReactNode }) {
  const c = usePalette();
  const w = W + BEZEL * 2;
  const h = H + BEZEL + chin;
  const down = (BEZEL - chin) / 2;
  const glass = useGeometry(() => {
    const s = rounded(new THREE.Shape(), w, h, RADIUS + 0.03, 0, down);
    s.holes.push(rounded(new THREE.Path(), W, H, RADIUS));
    return new THREE.ExtrudeGeometry(s, { depth: INSET + 0.002, bevelEnabled: false, curveSegments: 24 });
  });
  const front = thick / 2;
  return (
    <group>
      <Slab w={w + RIM * 2} h={h + RIM * 2} t={thick} r={RADIUS + 0.03 + RIM} b={0.018} position-y={down}><Metal />{children}</Slab>
      <mesh geometry={glass} position-z={front - 0.001}><meshPhysicalMaterial color={c.bezel} roughness={0.14} specularIntensity={0.14} /></mesh>
      <Flat w={W} h={H} r={RADIUS} position-z={front + 0.001}><meshBasicMaterial color={c.white} /></Flat>
      <group position={[0, H / 2 + BEZEL / 2, front + INSET + 0.0015]}>
        <mesh><circleGeometry args={[0.014, 24]} /><meshStandardMaterial color={c.key} roughness={0.3} /></mesh>
        <mesh position={[-0.002, 0.002, 0.0005]}><circleGeometry args={[0.006, 20]} /><meshStandardMaterial color={c.deep} roughness={0.1} /></mesh>
      </group>
      <group ref={anchor} position-z={front + 0.001} />
    </group>
  );
}

/** The green mark, exactly as in the site's logo, printed on the outside of the lid. */
function LidLogo({ size, depth }: { size: number; depth: number }) {
  const [map, setMap] = useState<THREE.Texture | null>(null);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    let gone = false;
    const t = new THREE.TextureLoader().load("/brand/adn-mark.svg", () => {
      if (gone) return;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = gl.capabilities.getMaxAnisotropy();
      gl.initTexture(t);
      setMap(t);
    });
    return () => {
      gone = true;
      t.dispose();
    };
  }, [gl]);
  if (!map) return null;
  // Faces the visitor the right way up while the laptop is closed. The colour is emitted, so lighting cannot tint it.
  return (
    <Decal position={[0, 0, -depth]} rotation={[Math.PI, 0, 0]} scale={[size, size, 0.03]}>
      <meshPhysicalMaterial map={map} emissiveMap={map} emissive="white" color="black" transparent polygonOffset polygonOffsetFactor={-4} roughness={0.22} specularIntensity={0.1} depthWrite={false} />
    </Decal>
  );
}

/* ---------- keyboard ---------- */

/* Key widths per row, 14 units each. The names are what is printed on them. */
const rows: { h: number; keys: [string, number?][] }[] = [
  { h: 0.62, keys: [["esc", 1.5], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n): [string, number] => [`F${n}`, 1.15]), ["", 1]] },
  { h: 1, keys: [..."1234567890-=".split("").map((k): [string] => [k]), ["delete", 2]] },
  { h: 1, keys: [["tab", 1.5], ..."QWERTYUIOP[".split("").map((k): [string] => [k]), ["\\", 1.5]] },
  { h: 1, keys: [["caps", 1.75], ..."ASDFGHJKL;".split("").map((k): [string] => [k]), ["return", 2.25]] },
  { h: 1, keys: [["shift", 2.25], ..."ZXCVBNM,.".split("").map((k): [string] => [k]), ["shift", 2.75]] },
  { h: 1, keys: [["fn"], ["ctrl"], ["alt"], ["cmd", 1.25], ["", 4.5], ["cmd", 1.25], ["alt"], ["‹"], ["ˆ|ˇ"], ["›"]] },
];
const PITCH = 2.52 / 14;
const ROW = 0.166;
const GAP = 0.016;
const KEYS = { w: PITCH * 14, d: ROW * rows.reduce((n, r) => n + r.h, 0) };
const WELL = { w: KEYS.w + 0.03, d: KEYS.d + 0.03, r: 0.035 };
const KEYS_Z = -0.41;

/** Every key with its centre and size, back row first. The up and down arrows share one place. */
const keys = (() => {
  const list: { x: number; z: number; w: number; d: number; name: string }[] = [];
  let z = -KEYS.d / 2;
  for (const row of rows) {
    let x = -KEYS.w / 2;
    const d = row.h * ROW;
    for (const [name, units = 1] of row.keys) {
      const w = units * PITCH;
      if (name.includes("|")) name.split("|").forEach((n, i) => list.push({ x: x + w / 2, z: z + d * (0.25 + i * 0.5), w: w - GAP, d: d / 2 - GAP / 2, name: n }));
      else list.push({ x: x + w / 2, z: z + d / 2, w: w - GAP, d: d - GAP, name });
      x += w;
    }
    z += d;
  }
  return list;
})();

const DECK = 0.0475; // top of the base

function Keyboard() {
  const c = usePalette();
  const geometry = useGeometry(() => {
    const parts = keys.map((k) => plate(k.w, k.d, 0.026, 0.02, 0.006, 2).rotateX(-Math.PI / 2).translate(k.x, 0, k.z));
    const merged = mergeGeometries(parts);
    parts.forEach((p) => p.dispose());
    return merged;
  });
  // Dark lining, so no bright metal shows between the keys.
  const lining = useGeometry(() => {
    const s = rounded(new THREE.Shape(), WELL.w, WELL.d, WELL.r);
    s.holes.push(rounded(new THREE.Path(), WELL.w - 0.042, WELL.d - 0.042, WELL.r - 0.021));
    return new THREE.ExtrudeGeometry(s, { depth: 0.021, bevelEnabled: false, curveSegments: 12 });
  });
  const scale = 2048 / KEYS.w;
  const names = useCanvasTexture(2048, Math.round(KEYS.d * scale), (ctx) => {
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const k of keys) {
      ctx.font = `500 ${k.name.length > 1 ? 24 : 40}px Inter, sans-serif`;
      ctx.fillText(k.name, (k.x + KEYS.w / 2) * scale, (k.z + KEYS.d / 2) * scale);
    }
  });
  return (
    <group position-z={KEYS_Z}>
      <mesh position-y={DECK - 0.024} rotation-x={-Math.PI / 2}><planeGeometry args={[WELL.w + 0.06, WELL.d + 0.06]} /><meshBasicMaterial color={c.bezel} /></mesh>
      <mesh geometry={lining} position-y={DECK - 0.025} rotation-x={-Math.PI / 2}><meshBasicMaterial color={c.bezel} /></mesh>
      <mesh geometry={geometry} position-y={DECK - 0.009}><meshPhysicalMaterial color={c.key} roughness={0.5} specularIntensity={0.45} /></mesh>
      <mesh position-y={DECK + 0.0055} rotation-x={-Math.PI / 2}><planeGeometry args={[KEYS.w, KEYS.d]} /><meshBasicMaterial map={names} transparent opacity={0.72} depthWrite={false} /></mesh>
    </group>
  );
}

/** Fine speaker holes on both sides of the keys. */
function Speakers() {
  const c = usePalette();
  const texture = useCanvasTexture(128, 768, (ctx) => {
    ctx.fillStyle = "white";
    for (let y = 8; y < 768; y += 16) for (let x = 8; x < 128; x += 16) {
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return [-1, 1].map((s) => <mesh key={s} position={[s * 1.44, DECK + 0.001, KEYS_Z]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.14, 0.84]} /><meshBasicMaterial map={texture} color={c.key} transparent opacity={0.45} depthWrite={false} /></mesh>);
}

/* ---------- devices ---------- */

const DEPTH = 2.2;
const CASE = W + BEZEL * 2 + RIM * 2;
const THICK = 0.05; // lid
const HINGE = { y: DECK + 0.012 + INSET + THICK / 2, z: -DEPTH / 2 + 0.028 };
const GAP_AT_HINGE = 0.008;
/** Height of the screen's centre above the hinge. */
const RISE = GAP_AT_HINGE + RIM + CHIN + H / 2;

export function Laptop({ pose, anchor }: { pose: () => Pose; anchor: React.RefObject<THREE.Group | null> }) {
  const c = usePalette();
  const lid = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const open = pose().lid;
    // Laid flat over the keys when closed. Open, it leans back just enough to face the viewer.
    if (lid.current) lid.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.1, open);
    // Turning point: middle of the case when closed, middle of the screen when open.
    if (body.current) body.current.position.set(0, -(HINGE.y + RISE) * open, -HINGE.z * open);
    if (glow.current) glow.current.opacity = 0.2 * open;
  });
  const base = useGeometry(() => plate(CASE, DEPTH, DECK * 2, RADIUS + 0.03 + RIM, 0.026, 6, rounded(new THREE.Path(), WELL.w, WELL.d, WELL.r, 0, -KEYS_Z)));
  const light = useCanvasTexture(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 0, 10, 128, 0, 126);
    g.addColorStop(0, "white");
    g.addColorStop(0.5, "rgb(255 255 255 / 0.4)");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
  return (
    <group ref={body}>
      <mesh geometry={base} rotation-x={-Math.PI / 2}><Metal /></mesh>
      <Keyboard />
      <Speakers />
      {/* Glass trackpad with a hairline around it. */}
      <Flat w={1.216} h={0.796} r={0.048} position={[0, DECK + 0.0008, 0.59]} rotation-x={-Math.PI / 2}><meshBasicMaterial color={c.key} transparent opacity={0.4} /></Flat>
      <Flat w={1.204} h={0.784} r={0.042} position={[0, DECK + 0.0016, 0.59]} rotation-x={-Math.PI / 2}><meshStandardMaterial color={c.silver} roughness={0.22} metalness={0.45} /></Flat>
      {/* Light from the screen on the keys. */}
      <mesh position={[0, DECK + 0.008, -0.06]} rotation-x={-Math.PI / 2}><planeGeometry args={[3, 2]} /><meshBasicMaterial ref={glow} map={light} color={c.soft} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {/* Finger notch and ports. */}
      <Slab w={0.46} h={0.03} t={0.012} r={0.014} b={0.004} position={[0, 0.026, DEPTH / 2 - 0.004]}><Metal dark /></Slab>
      {[-0.78, -0.6].map((z) => <Slab key={z} w={0.1} h={0.034} t={0.008} r={0.016} b={0.002} position={[-CASE / 2, 0, z]} rotation-y={Math.PI / 2}><meshStandardMaterial color={c.bezel} roughness={0.6} /></Slab>)}
      <mesh position={[0, HINGE.y - 0.022, HINGE.z]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.026, 0.026, CASE * 0.82, 24]} /><meshPhysicalMaterial color={c.bezel} roughness={0.4} specularIntensity={0.4} /></mesh>
      <group ref={lid} position={[0, HINGE.y, HINGE.z]}>
        <group position-y={RISE}><Display anchor={anchor} thick={THICK}><LidLogo size={CASE * 0.18} depth={THICK / 2} /></Display></group>
      </group>
      <Shadow y={-0.07} width={CASE * 1.32} depth={DEPTH * 1.34} opacity={0.4} />
      <Shadow round y={-0.34} width={5.2} depth={3.8} opacity={0.26} />
    </group>
  );
}

export function Monitor({ anchor }: { anchor: React.RefObject<THREE.Group | null> }) {
  return (
    <group>
      <Display anchor={anchor} thick={0.07} />
      <Slab w={0.7} h={1} t={0.07} r={0.05} position={[0, -1.3, -0.24]} rotation-x={0.16}><Metal /></Slab>
      <Slab w={1.35} h={0.95} t={0.05} r={0.12} position={[0, -1.78, -0.05]} rotation-x={-Math.PI / 2}><Metal /></Slab>
      <Shadow y={-1.81} z={-0.05} width={1.8} depth={1.3} opacity={0.45} />
      <Shadow round y={-1.82} width={3.6} depth={2.2} opacity={0.26} />
    </group>
  );
}
