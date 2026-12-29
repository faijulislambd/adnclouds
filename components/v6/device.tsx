"use client";

import { lazy, Suspense, useEffect, useMemo, useRef } from "react";
import { advance, Canvas, events as pointerEvents, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { usePalette } from "@/components/shared/three/palette";
import { damp } from "@/components/shared/three/parts";
import { INSET, PX, SCREEN, VIEW, W } from "./device-size";
import { Laptop, Monitor } from "./models";

/** Only the scroll story shows the plan chassis, so only it loads that code. */
const StoryChassis = lazy(() => import("./story-chassis"));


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

/* Five panes of mint glass: two each side, one in front of the keys. */
const panes = [[-2.2, 0.36, -0.7, 0.5], [-2.02, -0.62, -0.35, 0.38], [0, -0.98, 2.5, 0.28], [2.02, -0.62, -0.35, 0.38], [2.2, 0.36, -0.7, 0.5]];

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

const css = (n: number) => (Math.abs(n) < 1e-9 ? 0 : n);

/** Writes an inline style only when it changed. An unchanged write still makes the browser restyle the element,
    and this runs on every frame. */
function put(el: HTMLElement, last: Record<string, string>, prop: string, value: string) {
  if (last[prop] === value) return;
  last[prop] = value;
  el.style.setProperty(prop, value);
}

/**
 * Places the page's own HTML exactly over the 3D screen.
 * drei's <Html transform> renders into a separate React root outside the page order. Keeping the element in the
 * page keeps keyboard order, screen readers and shared state working normally.
 *
 * The position is one flat matrix, not nested CSS perspective and preserve-3d: with those, Chrome stretches the
 * blinking text cursor into a wide black box whenever the screen faces the viewer.
 */
function PlaceScreen({ anchor, layerRef }: { anchor: React.RefObject<THREE.Group | null>; layerRef: React.RefObject<HTMLDivElement | null> }) {
  const tmp = useMemo(() => ({
    normal: new THREE.Vector3(),
    at: new THREE.Vector3(),
    matrix: new THREE.Matrix4(),
    toStage: new THREE.Matrix4(),
    // Page pixels, from the top left corner, to the screen's own units.
    fromPage: new THREE.Matrix4().set(1 / PX, 0, 0, -SCREEN.width / 2 / PX, 0, -1 / PX, 0, SCREEN.height / 2 / PX, 0, 0, 1, 0, 0, 0, 0, 1),
  }), []);
  // Last values written, per element.
  const written = useRef({ outer: {} as Record<string, string>, screen: {} as Record<string, string>, glare: {} as Record<string, string>, glareEl: null as HTMLElement | null });
  useFrame(({ camera, size }) => {
    const outer = layerRef.current;
    const a = anchor.current;
    if (!outer || !a) return;
    const screen = outer.firstElementChild as HTMLElement;
    const last = written.current;
    if (!last.glareEl?.isConnected) last.glareEl = screen.querySelector<HTMLElement>(":scope > [data-glass] > [data-glare]");
    const glare = last.glareEl;
    a.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();
    // Hidden once the screen is too edge-on to read, or folded shut.
    tmp.normal.setFromMatrixColumn(a.matrixWorld, 2).normalize();
    tmp.at.setFromMatrixPosition(a.matrixWorld).sub(camera.position).normalize();
    const facing = -tmp.normal.dot(tmp.at);
    const shown = THREE.MathUtils.smoothstep(facing, 0.12, 0.32);
    put(outer, last.outer, "visibility", shown > 0 ? "visible" : "hidden");
    put(outer, last.outer, "opacity", shown.toFixed(3));
    const { width: w, height: h } = size;
    tmp.toStage.set(w / 2, 0, 0, w / 2, 0, -h / 2, 0, h / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    const t = tmp.matrix.copy(tmp.toStage).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse).multiply(a.matrixWorld).multiply(tmp.fromPage).elements;
    const at = (i: number) => css(t[i] / t[15]);
    put(screen, last.screen, "transform", `matrix3d(${at(0)},${at(1)},0,${at(3)},${at(4)},${at(5)},0,${at(7)},0,0,1,0,${at(12)},${at(13)},0,1)`);
    // Seen from the side, the glass frame in front hides a sliver of the screen. The HTML is cut by the same amount.
    const m = a.matrixWorld.elements;
    const side = (i: number) => (tmp.at.x * m[i] + tmp.at.y * m[i + 1] + tmp.at.z * m[i + 2]) / Math.hypot(m[i], m[i + 1], m[i + 2]);
    const x = (side(0) / Math.max(facing, 0.2)) * INSET * PX;
    const y = (side(4) / Math.max(facing, 0.2)) * INSET * PX;
    const cut = (n: number) => `${Math.max(n, 0).toFixed(2)}px`;
    put(screen, last.screen, "clip-path", `inset(${cut(-y)} ${cut(-x)} ${cut(y)} ${cut(x)} round ${SCREEN.radius}px)`);
    // The reflection slides across the glass as the device turns. Written on the reflection itself: a variable on the
    // screen would restyle every page shown inside it, on every frame.
    if (glare) put(glare, last.glare, "transform", `translate3d(${(side(0) * 60).toFixed(1)}%, 0, 0)`);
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
  /** Story position, when the scroll story shows the plan chassis beside the laptop. */
  story?: () => number;
  /** GSAP's ticker, when the page scrolls a GSAP scene: the canvas then draws inside GSAP's frame, right after Lenis
      and ScrollTrigger, instead of on a loop of its own. One loop, and every style read comes before any write. */
  ticker?: { add: (fn: (time: number) => void) => void; remove: (fn: (time: number) => void) => void };
};

/** The case reacts only to a press (to drag it round). Without hover, wheel and click handlers, the canvas no longer
    tests the laptop's triangles under the mouse on every wheel step and mouse move while the page scrolls. */
function pressOnly(store: Parameters<typeof pointerEvents>[0]) {
  const all = pointerEvents(store);
  const { onPointerDown, onPointerUp, onPointerCancel, onLostPointerCapture } = all.handlers!;
  return { ...all, handlers: { onPointerDown, onPointerUp, onPointerCancel, onLostPointerCapture } as typeof all.handlers, update: () => {} };
}

export default function Device({ kind, pose, layer, events, active, onReady, story, ticker }: DeviceProps) {
  const lower = useRef<(dpr: number) => void>(() => {});
  const root = useRef<RootState | null>(null);
  useEffect(() => {
    if (!ticker || !active) return;
    // GSAP's time is in seconds, as the canvas clock expects.
    const tick = (time: number) => {
      const s = root.current?.get();
      if (s) advance(time, true, s);
    };
    ticker.add(tick);
    return () => ticker.remove(tick);
  }, [ticker, active]);
  return (
    <Canvas flat dpr={[1, 1.5]} frameloop={!ticker && active ? "always" : "never"} events={pressOnly} eventSource={events as React.RefObject<HTMLElement>} eventPrefix="client" camera={{ fov: FOV, position: [0, 0, DISTANCE], near: 1, far: 60 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} onCreated={(s) => { lower.current = s.setDpr; root.current = s; }}>
      <PerformanceMonitor onDecline={() => lower.current(1)} />
      <Lights />
      <Rig kind={kind} pose={pose} layer={layer} onReady={onReady} />
      {story && <Suspense fallback={null}><StoryChassis story={story} /></Suspense>}
    </Canvas>
  );
}
