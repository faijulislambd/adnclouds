"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { usePalette } from "@/components/shared/three/palette";
import { damp } from "@/components/shared/three/parts";
import { SCREEN } from "./device-size";

const W = 3; // screen width in 3D units
const H = (W * SCREEN.height) / SCREEN.width;
const HINGE = -1.1;
const LID = H / 2 + 0.1; // height of the screen centre above the hinge

/** Where the device is, in pixels from the centre of the stage, and how it is turned. */
export type Pose = {
  /** Screen width in pixels, measured as if it faced the viewer. */
  width: number;
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  /** 0 closed, 1 open */
  lid: number;
  /** 0 to 1: how close the glass shields have gathered */
  shields: number;
};
export type Kind = "laptop" | "monitor";

const DISTANCE = 24;
const VIEW = 4; // world height seen at the device's distance
const FOV = THREE.MathUtils.radToDeg(2 * Math.atan(VIEW / 2 / DISTANCE));

function Lights() {
  const c = usePalette();
  return (
    <>
      <hemisphereLight args={[c.white, c.soft, 0.55]} />
      <directionalLight position={[-4, 7, 8]} intensity={0.9} color={c.white} />
      <Environment resolution={128} frames={1} environmentIntensity={0.98}>
        <color attach="background" args={[c.silverDeep]} />
        <Lightformer form="rect" intensity={1.5} color={c.white} position={[0, 6, 3]} scale={[12, 5, 1]} />
        <Lightformer form="rect" intensity={1.1} color={c.white} position={[7, 1, 3]} rotation-y={-Math.PI / 2} scale={[6, 5, 1]} />
        <Lightformer form="rect" intensity={1.2} color={c.soft} position={[-7, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color={c.glow} position={[-3, -4, -5]} scale={[5, 2, 1]} />
      </Environment>
    </>
  );
}

/** Flat plate with round corners and soft edges, like a milled aluminium case. Lies in X and Y, `t` thick. */
function Slab({ w, h, t, r, children, ...mesh }: { w: number; h: number; t: number; r: number; children: React.ReactNode } & React.ComponentProps<"mesh">) {
  const geometry = useMemo(() => {
    const b = Math.min(t * 0.4, 0.035);
    const x = w / 2 - b;
    const y = h / 2 - b;
    const c = r - b;
    const s = new THREE.Shape();
    s.moveTo(-x + c, -y);
    s.lineTo(x - c, -y).absarc(x - c, -y + c, c, -Math.PI / 2, 0, false);
    s.lineTo(x, y - c).absarc(x - c, y - c, c, 0, Math.PI / 2, false);
    s.lineTo(-x + c, y).absarc(-x + c, y - c, c, Math.PI / 2, Math.PI, false);
    s.lineTo(-x, -y + c).absarc(-x + c, -y + c, c, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: t - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 14 });
    return g.translate(0, 0, b - t / 2);
  }, [w, h, t, r]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} {...mesh}>{children}</mesh>;
}

const ROWS = 5;
const COLS = 14;

function Keys() {
  const c = usePalette();
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) mesh.current!.setMatrixAt(r * COLS + k, m.makeTranslation((k - (COLS - 1) / 2) * 0.19, 0, r * 0.18));
    mesh.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={mesh} args={[undefined, undefined, ROWS * COLS]} position={[0, 0.062, -0.72]}><boxGeometry args={[0.165, 0.02, 0.155]} /><meshStandardMaterial color={c.key} roughness={0.7} /></instancedMesh>;
}

/** Soft teal shadow on the ground, drawn once as a gradient. */
function Shadow({ y, width, depth }: { y: number; width: number; depth: number }) {
  const c = usePalette();
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.45, "rgb(255 255 255 / 0.45)");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position-y={y} rotation-x={-Math.PI / 2} renderOrder={-1}><planeGeometry args={[width, depth]} /><meshBasicMaterial map={texture} color={c.deep} transparent opacity={0.34} depthWrite={false} /></mesh>;
}

function Bezel({ children }: { children?: React.ReactNode }) {
  const c = usePalette();
  return (
    <>
      <mesh position-z={0.036}><planeGeometry args={[W + 0.13, H + 0.13]} /><meshStandardMaterial color={c.key} roughness={0.35} /></mesh>
      <mesh position-z={0.04}><planeGeometry args={[W, H]} /><meshBasicMaterial color={c.white} toneMapped={false} /></mesh>
      {children}
    </>
  );
}

function Laptop({ pose, anchor }: { pose: () => Pose; anchor: React.RefObject<THREE.Group | null> }) {
  const c = usePalette();
  const lid = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  useFrame(() => {
    const open = pose().lid;
    // Laid flat over the keys when closed. Open, it leans back just enough to face the viewer.
    if (lid.current) lid.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.1, open);
    // Turning point: middle of the case when closed, middle of the screen when open.
    if (body.current) body.current.position.set(0, -(0.06 + LID) * open, -HINGE * open);
  });
  const metal = { roughness: 0.3, metalness: 0.7 };
  return (
    <group ref={body}>
      <Slab w={W + 0.3} h={2.24} t={0.1} r={0.14} rotation-x={-Math.PI / 2}><meshStandardMaterial color={c.silver} {...metal} /></Slab>
      <mesh position={[0, 0.052, -0.36]} rotation-x={-Math.PI / 2}><planeGeometry args={[2.78, 0.98]} /><meshStandardMaterial color={c.silverDeep} roughness={0.5} metalness={0.5} /></mesh>
      <Keys />
      <mesh position={[0, 0.052, 0.6]} rotation-x={-Math.PI / 2}><planeGeometry args={[1.15, 0.7]} /><meshStandardMaterial color={c.silverDeep} roughness={0.35} metalness={0.6} /></mesh>
      <mesh position={[0, 0.02, 1.115]}><boxGeometry args={[0.5, 0.035, 0.03]} /><meshStandardMaterial color={c.silverDeep} roughness={0.5} metalness={0.6} /></mesh>
      <mesh position={[0, 0.05, HINGE]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.045, 0.045, 2.6, 16]} /><meshStandardMaterial color={c.silverDeep} roughness={0.4} metalness={0.7} /></mesh>
      <group ref={lid} position={[0, 0.06, HINGE]}>
        <group position-y={LID}>
          <Slab w={W + 0.3} h={H + 0.28} t={0.06} r={0.14}><meshStandardMaterial color={c.silver} {...metal} /></Slab>
          <Bezel><group ref={anchor} position-z={0.045} /></Bezel>
        </group>
      </group>
      <Shadow y={-0.32} width={5.2} depth={3.8} />
    </group>
  );
}

function Monitor({ anchor }: { anchor: React.RefObject<THREE.Group | null> }) {
  const c = usePalette();
  const metal = { roughness: 0.3, metalness: 0.7 };
  return (
    <group>
      <Slab w={W + 0.24} h={H + 0.42} t={0.1} r={0.12} position={[0, -0.09, -0.03]}><meshStandardMaterial color={c.silver} {...metal} /></Slab>
      <Bezel><group ref={anchor} position-z={0.045} /></Bezel>
      <Slab w={0.7} h={0.95} t={0.08} r={0.05} position={[0, -1.4, -0.3]} rotation-x={0.2}><meshStandardMaterial color={c.silver} {...metal} /></Slab>
      <Slab w={1.35} h={0.95} t={0.06} r={0.12} position={[0, -1.8, -0.05]} rotation-x={-Math.PI / 2}><meshStandardMaterial color={c.silver} {...metal} /></Slab>
      <Shadow y={-1.84} width={3.4} depth={2.2} />
    </group>
  );
}

/* Five panes of mint glass: two each side, one in front of the keys. */
const panes = [[-2.35, 0.55, -0.7, 0.62], [-2.05, -0.55, -0.35, 0.46], [0, -0.98, 2.5, 0.3], [2.05, -0.55, -0.35, 0.46], [2.35, 0.55, -0.7, 0.62]];

function Shields({ pose }: { pose: () => Pose }) {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1);
    s.quadraticCurveTo(0.48, 0.8, 0.88, 0.78);
    s.quadraticCurveTo(0.94, -0.45, 0, -1.05);
    s.quadraticCurveTo(-0.94, -0.45, -0.88, 0.78);
    s.quadraticCurveTo(-0.48, 0.8, 0, 1);
    return s;
  }, []);
  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = pose().shields;
    g.visible = t > 0.01;
    g.children.forEach((pane, i) => {
      const [x, y, z, size] = panes[i];
      const near = THREE.MathUtils.smootherstep(t, i * 0.09, 0.64 + i * 0.09);
      const far = 1 + (1 - near) * 0.8;
      pane.position.set(x * far, y * far + Math.sin(clock.elapsedTime * 0.8 + i * 1.3) * 0.03, z);
      pane.rotation.set(0, -x * 0.16 + (1 - near) * 1.4, 0);
      pane.scale.setScalar(size * (0.7 + near * 0.3));
      ((pane as THREE.Mesh).material as THREE.MeshPhysicalMaterial).opacity = near * 0.62;
    });
  });
  return (
    <group ref={group} visible={false}>
      {panes.map((_, i) => (
        <mesh key={i}>
          <extrudeGeometry args={[shape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 24 }]} />
          <meshPhysicalMaterial color={c.rail} emissive={c.glow} emissiveIntensity={0.22} transparent opacity={0} roughness={0.25} metalness={0} clearcoat={1} clearcoatRoughness={0.2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

const e = (n: number) => (Math.abs(n) < 1e-10 ? 0 : n);
const PX = SCREEN.width / W;
const cameraCss = (m: THREE.Matrix4) => `matrix3d(${m.elements.map((n, i) => e(i % 4 === 1 ? -n : n)).join()})`;
const objectCss = (m: THREE.Matrix4) => `translate(-50%,-50%) matrix3d(${m.elements.map((n, i) => e((i < 4 || (i > 7 && i < 12) ? n : i < 8 ? -n : n * PX) / PX)).join()})`;

/**
 * Places the page's own HTML exactly over the 3D screen, with the same maths as drei's <Html transform>.
 * drei renders into a separate React root outside the page order. Keeping the element in the page keeps
 * keyboard order, screen readers and shared state working normally.
 */
function PlaceScreen({ anchor, layerRef }: { anchor: React.RefObject<THREE.Group | null>; layerRef: React.RefObject<HTMLDivElement | null> }) {
  const tmp = useMemo(() => ({ normal: new THREE.Vector3(), at: new THREE.Vector3() }), []);
  useFrame(({ camera, size }) => {
    const outer = layerRef.current;
    const a = anchor.current;
    if (!outer || !a) return;
    const world = outer.firstElementChild as HTMLElement;
    const screen = world.firstElementChild as HTMLElement;
    a.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    // Hidden once the screen is too edge-on to read, or folded shut.
    tmp.normal.setFromMatrixColumn(a.matrixWorld, 2).normalize();
    tmp.at.setFromMatrixPosition(a.matrixWorld).sub(camera.position).normalize();
    const facing = -tmp.normal.dot(tmp.at);
    const shown = THREE.MathUtils.smoothstep(facing, 0.3, 0.55);
    outer.style.visibility = shown > 0 ? "visible" : "hidden";
    outer.style.opacity = `${shown}`;
    const fov = camera.projectionMatrix.elements[5] * (size.height / 2);
    outer.style.perspective = `${fov}px`;
    world.style.transform = `translateZ(${fov}px)${cameraCss(camera.matrixWorldInverse)}translate(${size.width / 2}px,${size.height / 2}px)`;
    screen.style.transform = objectCss(a.matrixWorld);
  });
  return null;
}

const DRAG = 0.26;

function Rig({ kind, pose, layer, onReady }: { kind: Kind; pose: (size: { width: number; height: number }, time: number) => Pose; layer: React.RefObject<HTMLDivElement | null>; onReady: () => void }) {
  const root = useRef<THREE.Group>(null);
  const anchor = useRef<THREE.Group>(null);
  const near = useRef<THREE.Group>(null);
  const now = useRef<Pose>({ width: 1, x: 0, y: 0, yaw: 0, pitch: 0, lid: 0, shields: 0 });
  const drag = useRef({ on: false, px: 0, py: 0, x: 0, y: 0, atX: 0, atY: 0 });
  const c = usePalette();
  const el = useThree((s) => s.gl.domElement);
  const first = useRef(true);

  useEffect(() => {
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d.on) return;
      d.x = THREE.MathUtils.clamp((ev.clientX - d.px) * 0.004, -DRAG, DRAG);
      d.y = THREE.MathUtils.clamp((ev.clientY - d.py) * 0.002, -DRAG / 2, DRAG / 2);
    };
    const up = () => {
      Object.assign(drag.current, { on: false, x: 0, y: 0 });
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
  }, [el]);

  useFrame(({ size, clock, gl, scene, camera }, delta) => {
    const p = (now.current = pose(size, clock.elapsedTime));
    const g = root.current;
    if (!g) return;
    const d = drag.current;
    d.atX = damp(d.atX, d.x, d.on ? 14 : 6, delta);
    d.atY = damp(d.atY, d.y, d.on ? 14 : 6, delta);
    const unit = VIEW / size.height;
    g.scale.setScalar((p.width * unit) / W);
    g.position.set(p.x * unit, -p.y * unit, 0);
    near.current?.children.forEach((l, i) => ((l as THREE.PointLight).intensity = (i ? 8 : 11) * (1 - p.lid * 0.85)));
    g.rotation.set(p.pitch + d.atY, p.yaw + d.atX, 0);
    if (first.current) {
      first.current = false;
      gl.compile(scene, camera); // includes the hidden shields, so they appear later without a pause
      onReady();
    }
  }, -1);

  return (
    <group
      ref={root}
      onPointerDown={(ev) => {
        // The controls on the screen come first: only the case itself can be dragged.
        if (ev.button !== 0 || (ev.nativeEvent.target as HTMLElement).closest("[data-screen], a, button, input")) return;
        Object.assign(drag.current, { on: true, px: ev.clientX, py: ev.clientY });
        document.documentElement.style.userSelect = "none";
      }}
    >
      {/* Near lights: a soft falloff across the closed lid. They dim as it opens, so the frame stays visible against the pale page. */}
      <group ref={near}>
        <pointLight position={[1.6, 2.2, 1.6]} color={c.white} />
        <pointLight position={[-2.6, 1.2, 2.6]} color={c.soft} />
      </group>
      {kind === "laptop" ? <Laptop pose={() => now.current} anchor={anchor} /> : <Monitor anchor={anchor} />}
      <Shields pose={() => now.current} />
      <PlaceScreen anchor={anchor} layerRef={layer} />
    </group>
  );
}

export type DeviceProps = {
  kind: Kind;
  /** Read on every frame. */
  pose: (size: { width: number; height: number }, time: number) => Pose;
  /** The HTML layer that holds the screen. */
  layer: React.RefObject<HTMLDivElement | null>;
  /** Element that receives the mouse, above the canvas. */
  events: React.RefObject<HTMLElement | null>;
  active: boolean;
  onReady: () => void;
};

export default function Device({ kind, pose, layer, events, active, onReady }: DeviceProps) {
  const lower = useRef<(dpr: number) => void>(() => {});
  return (
    <Canvas flat dpr={[1, 1.5]} frameloop={active ? "always" : "never"} eventSource={events as React.RefObject<HTMLElement>} eventPrefix="client" camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 1, far: 60 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} onCreated={(s) => { lower.current = s.setDpr; }}>
      <PerformanceMonitor onDecline={() => lower.current(1)} />
      <Lights />
      <Rig kind={kind} pose={pose} layer={layer} onReady={onReady} />
    </Canvas>
  );
}
