"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Billboard, RoundedBox, Text } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import * as THREE from "three";
import { usePalette } from "./palette";
import { damp, FONT, NetworkGlobe, Shadow, Turntable } from "./parts";

export type Cpu = "shared" | "dedicated";
type Hover = (text: string | null) => void;

/** Hover text for a mesh. Only the front-most object answers. */
const tip = (text: string, onHover?: Hover) => ({
  onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover?.(text); },
  onPointerOut: () => onHover?.(null),
});

/* ── Product rack ── */

export type RackUnit = { name: string; href: string };

function Drawer({ unit, y, lit, seed, onHover, onOpen }: { unit: RackUnit; y: number; lit: boolean; seed: number; onHover: Hover; onOpen: (href: string) => void }) {
  const c = usePalette();
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.MeshStandardMaterial>(null);
  const leds = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const colors = useMemo(() => ({ on: new THREE.Color(c.glow), off: new THREE.Color(c.mid) }), [c]);
  useFrame(({ clock }, delta) => {
    if (group.current) group.current.position.z = damp(group.current.position.z, lit ? 0.5 : 0, 9, delta);
    if (body.current) body.current.emissiveIntensity = damp(body.current.emissiveIntensity, lit ? 0.22 : 0, 9, delta);
    leds.current.forEach((m, i) => {
      const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * (1.2 + (i % 3) * 0.45) + seed * 2.1 + i * 1.7);
      m?.color.copy(colors.off).lerp(colors.on, lit ? 1 : 0.25 + pulse * 0.75);
    });
  });
  return (
    <group ref={group} position-y={y} {...tip(unit.name, (t) => onHover(t && unit.name))} onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onOpen(unit.href); }}>
      <RoundedBox args={[2.08, 0.8, 2]} radius={0.05} smoothness={2}><meshStandardMaterial ref={body} color={c.body} emissive={c.glow} emissiveIntensity={0} roughness={0.42} metalness={0.2} /></RoundedBox>
      <Text font={FONT} fontSize={0.145} anchorX="left" position={[-0.9, 0.16, 1.015]} color={c.ink}>{unit.name}</Text>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.83 + i * 0.13, -0.17, 1.01]}><boxGeometry args={[0.07, 0.24, 0.03]} /><meshStandardMaterial color={c.deep} roughness={0.35} /></mesh>)}
      {[0, 1, 2].map((i) => <mesh key={i} position={[0.62 + i * 0.13, -0.17, 1.01]}><boxGeometry args={[0.07, 0.07, 0.04]} /><meshBasicMaterial ref={(m) => { leds.current[i] = m; }} color={c.glow} toneMapped={false} /></mesh>)}
    </group>
  );
}

/** One drawer per product. Hovering slides it out and clicking opens its page. */
export function ProductRack({ units, active, onHover, onOpen, enabled }: { units: RackUnit[]; active: string | null; onHover: Hover; onOpen: (href: string) => void; enabled: boolean }) {
  const c = usePalette();
  return (
    <Turntable limit={0.7} enabled={enabled}>
      {[[-1.12, -0.98], [1.12, -0.98], [-1.12, 0.98], [1.12, 0.98]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0, z]}><boxGeometry args={[0.1, 4.7, 0.1]} /><meshStandardMaterial color={c.mid} roughness={0.5} metalness={0.3} /></mesh>)}
      {[-2.35, 2.35].map((y) => <mesh key={y} position-y={y}><boxGeometry args={[2.34, 0.1, 2.1]} /><meshStandardMaterial color={c.mid} roughness={0.5} metalness={0.3} /></mesh>)}
      {units.map((u, i) => <Drawer key={u.name} unit={u} y={1.8 - i * 0.9} seed={i} lit={active === u.name} onHover={onHover} onOpen={onOpen} />)}
    </Turntable>
  );
}

/* ── Live server, driven by the plan slider ── */

const BLADES = 10;
export type ChassisTheme = "dark" | "light";

/** Version 6 is silver and mint; everywhere else the chassis uses the theme's teal. */
function useChassisPalette(theme: ChassisTheme = "dark") {
  const c = usePalette();
  return useMemo(() => (theme === "light" ? { ...c, mid: c.silver, deep: c.silverDeep, rail: c.white } : c), [c, theme]);
}

function Blade({ x, on, delay, theme }: { x: number; on: boolean; delay: number; theme?: ChassisTheme }) {
  const c = useChassisPalette(theme);
  const light = useRef<THREE.MeshBasicMaterial>(null);
  const face = useRef<THREE.MeshStandardMaterial>(null);
  const level = useRef(0);
  const colors = useMemo(() => ({ on: new THREE.Color(c.glow), off: new THREE.Color(c.mid).lerp(new THREE.Color(c.deep), 0.4), body: new THREE.Color(c.rail), dim: new THREE.Color(c.mid) }), [c]);
  // Blades switch one after another, 60ms apart, counted from when this one was asked to change.
  const since = useRef({ on, at: -1 });
  useFrame(({ clock }, delta) => {
    if (since.current.on !== on) since.current = { on, at: clock.elapsedTime };
    const waiting = since.current.at >= 0 && clock.elapsedTime - since.current.at < delay * 0.06;
    level.current = waiting ? level.current : damp(level.current, on ? 1 : 0, 12, delta);
    const breathe = 0.86 + 0.14 * Math.sin(clock.elapsedTime * 1.8 + delay);
    light.current?.color.copy(colors.off).lerp(colors.on, level.current * breathe);
    face.current?.color.copy(colors.dim).lerp(colors.body, level.current * 0.55);
  });
  return (
    <group position-x={x}>
      <RoundedBox args={[0.44, 1.7, 1.5]} radius={0.05} smoothness={2}><meshStandardMaterial ref={face} color={c.mid} roughness={0.4} metalness={0.25} /></RoundedBox>
      <mesh position={[0, 0.2, 0.76]}><boxGeometry args={[0.12, 1, 0.03]} /><meshBasicMaterial ref={light} toneMapped={false} /></mesh>
      {[-0.5, -0.62].map((y) => <mesh key={y} position={[0, y, 0.76]}><boxGeometry args={[0.24, 0.05, 0.02]} /><meshStandardMaterial color={c.deep} /></mesh>)}
    </group>
  );
}

function CoreCell({ x, share, onHover, theme }: { x: number; share: number; onHover?: { mine: string; others: string; set: Hover }; theme?: ChassisTheme }) {
  const c = useChassisPalette(theme);
  const mine = useRef<THREE.Mesh>(null);
  const level = useRef(share);
  useFrame((_, delta) => {
    level.current = damp(level.current, Math.max(share, 0.001), 7, delta);
    if (!mine.current) return;
    mine.current.scale.x = level.current;
    mine.current.position.x = -0.24 * (1 - level.current);
  });
  return (
    <group position-x={x} {...(onHover && tip(share > 0 ? onHover.mine : onHover.others, onHover.set))}>
      <mesh><boxGeometry args={[0.52, 0.3, 0.06]} /><meshStandardMaterial color={c.mid} roughness={0.5} /></mesh>
      <mesh ref={mine} position-z={0.035}><boxGeometry args={[0.48, 0.26, 0.04]} /><meshBasicMaterial color={c.glow} toneMapped={false} /></mesh>
    </group>
  );
}

export const coreShare = (cpu: Cpu, i: number) => (cpu === "shared" ? 0.3 : i < 4 ? 1 : 0);

/** More memory or storage lights more blades. On a VPS the front strip shows which CPU cores are yours. */
export function LiveServer({ level, cpu, label, onHover, theme, turntable = true, shadow = true }: { /** 0 to 1 */ level: number; cpu?: Cpu; label?: string; onHover: Hover; theme?: ChassisTheme; turntable?: boolean; shadow?: boolean }) {
  const c = useChassisPalette(theme);
  const lit = Math.max(1, Math.round(level * BLADES));
  // Delays count from the blade nearest the old edge, so the change runs along the row.
  const [edge, setEdge] = useState({ lit, from: lit });
  if (edge.lit !== lit) setEdge({ lit, from: edge.lit });
  const { from } = edge;
  const order = (i: number) => (lit > from ? i - from : from - 1 - i);
  const name = label && (label.length > 34 ? `${label.slice(0, 33)}…` : label);
  const size = name ? Math.min(0.27, 4.4 / (name.length * 0.6)) : 0;
  return (
    <>
      <Turntable yaw={-0.32} pitch={0.2} limit={0.6} enabled={turntable}>
        <RoundedBox args={[5.5, 0.14, 1.8]} radius={0.05} position-y={0.98}><meshStandardMaterial color={c.mid} roughness={0.4} metalness={0.3} /></RoundedBox>
        <RoundedBox args={[5.5, 0.62, 1.8]} radius={0.05} position-y={-1.2}><meshStandardMaterial color={c.deep} roughness={0.4} metalness={0.3} /></RoundedBox>
        {[-2.68, 2.68].map((x) => <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.12, 1.9, 1.8]} /><meshStandardMaterial color={c.mid} roughness={0.4} metalness={0.3} /></mesh>)}
        {Array.from({ length: BLADES }, (_, i) => <Blade key={i} theme={theme} x={(i - (BLADES - 1) / 2) * 0.52} on={i < lit} delay={Math.max(order(i), 0)} />)}
        <group position={[0, -1.2, 0.93]}>
          {cpu && Array.from({ length: 8 }, (_, i) => <CoreCell key={i} theme={theme} x={(i - 3.5) * 0.62} share={coreShare(cpu, i)} onHover={{ mine: cpu === "shared" ? "Shared with others" : "Reserved for you", others: "Other servers", set: onHover }} />)}
        </group>
        {name && (
          <group position={[0, 1.36, 0.6]}>
            <RoundedBox args={[Math.max(name.length * size * 0.64 + 0.6, 1.6), 0.54, 0.1]} radius={0.05}><meshStandardMaterial color={c.deep} roughness={0.4} /></RoundedBox>
            <Text font={FONT} fontSize={size} position={[0, 0.01, 0.06]} color={c.white}>{name}</Text>
          </group>
        )}
      </Turntable>
      {shadow && <Shadow y={-1.75} />}
    </>
  );
}

/* ── CPU chip ── */

function Core({ i, cpu, onHover }: { i: number; cpu: Cpu; onHover: Hover }) {
  const c = usePalette();
  const mine = useRef<THREE.Mesh>(null);
  const block = useRef<THREE.Group>(null);
  const share = coreShare(cpu, i);
  const level = useRef(share);
  useFrame(({ clock }, delta) => {
    level.current = damp(level.current, Math.max(share, 0.001), 6 - i * 0.3, delta);
    if (mine.current) {
      mine.current.scale.x = level.current;
      mine.current.position.x = -0.34 * (1 - level.current);
    }
    // Your reserved cores stand higher; shared ones ripple as tenants take turns.
    const lift = cpu === "dedicated" ? (share ? 0.2 : 0) : 0.05 + 0.05 * Math.sin(clock.elapsedTime * 2 + i * 0.9);
    if (block.current) block.current.position.y = damp(block.current.position.y, lift, 6, delta);
  });
  const text = cpu === "shared" ? "Shared with others" : share ? "Reserved for you" : "Other servers";
  return (
    <group ref={block} {...tip(text, onHover)}>
      <group position={[((i % 4) - 1.5) * 0.82, 0.42, (Math.floor(i / 4) - 0.5) * 0.86]}>
        <RoundedBox args={[0.74, 0.26, 0.76]} radius={0.05} smoothness={2}><meshStandardMaterial color={c.mid} roughness={0.35} metalness={0.3} /></RoundedBox>
        <mesh ref={mine} position-y={0.135}><boxGeometry args={[0.68, 0.03, 0.7]} /><meshBasicMaterial color={c.glow} toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

const PINS = 11;

export function Chip({ cpu, onHover }: { cpu: Cpu; onHover: Hover }) {
  const c = usePalette();
  return (
    <>
      <Turntable yaw={0.55} pitch={0.8} limit={0.9}>
        <RoundedBox args={[4.4, 0.24, 3.4]} radius={0.1} smoothness={3}><meshStandardMaterial color={c.deep} roughness={0.45} metalness={0.2} /></RoundedBox>
        <RoundedBox args={[3.7, 0.2, 2.2]} radius={0.08} smoothness={3} position-y={0.18}><meshStandardMaterial color={c.rail} roughness={0.3} metalness={0.5} /></RoundedBox>
        {Array.from({ length: PINS }, (_, i) => [-1, 1].map((s) => <mesh key={`${i}${s}`} position={[(i - (PINS - 1) / 2) * 0.37, -0.05, s * 1.82]}><boxGeometry args={[0.18, 0.1, 0.36]} /><meshStandardMaterial color={c.soft} roughness={0.25} metalness={0.6} /></mesh>))}
        {Array.from({ length: 8 }, (_, i) => <Core key={i} i={i} cpu={cpu} onHover={onHover} />)}
      </Turntable>
      <Shadow y={-1.6} />
    </>
  );
}

/* ── Domains globe ── */

function Tile({ text, i, total }: { text: string; i: number; total: number }) {
  const c = usePalette();
  const angle = (i / total) * Math.PI * 2;
  const size = Math.min(0.26, 1.9 / (text.length * 0.6));
  return (
    <Billboard position={[Math.cos(angle) * 2.25, 0.85 - i * 0.55, Math.sin(angle) * 2.25]}>
      <RoundedBox args={[2.2, 0.56, 0.08]} radius={0.04}><meshStandardMaterial color={i % 2 ? c.mid : c.deep} emissive={c.glow} emissiveIntensity={0.05} roughness={0.35} /></RoundedBox>
      <Text font={FONT} fontSize={size} position={[0, 0.01, 0.05]} color={c.white}>{text}</Text>
    </Billboard>
  );
}

/** The typed name on each extension. It never says a name is available. */
export function DomainGlobe({ name, tlds }: { name: string; tlds: string[] }) {
  const shown = name.length > 22 ? `${name.slice(0, 21)}…` : name;
  return (
    <>
      <Turntable limit={Infinity} spin={0.18} pitch={0.18}>
        <NetworkGlobe radius={1.7} nodes={130} arcs={10} />
        {tlds.map((t, i) => <Tile key={t} text={`${shown}${t}`} i={i} total={tlds.length} />)}
      </Turntable>
      <Shadow y={-2.3} />
    </>
  );
}

/* ── SSL shield ── */

const shield = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 1.7);
  s.quadraticCurveTo(0.8, 1.35, 1.5, 1.3);
  s.quadraticCurveTo(1.6, -0.7, 0, -1.75);
  s.quadraticCurveTo(-1.6, -0.7, -1.5, 1.3);
  s.quadraticCurveTo(-0.8, 1.35, 0, 1.7);
  return s;
};

/** Three protective layers around a padlock. `assembled` 0 spreads them out, 1 closes them up. */
export function SslShield({ assembled, locked, onLock, onHover }: { assembled: MotionValue<number>; locked: boolean; onLock: () => void; onHover: Hover }) {
  const c = usePalette();
  const layers = useRef<(THREE.Group | null)[]>([]);
  const lock = useRef<THREE.Group>(null);
  const shackle = useRef<THREE.Group>(null);
  const spread = useRef(1 - assembled.get());
  const shape = useMemo(() => shield(), []);
  useFrame((_, delta) => {
    spread.current = damp(spread.current, 1 - assembled.get(), 7, delta);
    layers.current.forEach((g, i) => { if (g) g.position.z = -i * (0.34 + spread.current * 1.05) + spread.current * 0.9; });
    if (lock.current) {
      lock.current.position.z = 0.42 + spread.current * 1.6;
      const s = damp(lock.current.scale.x, locked ? 1.08 : 1, 8, delta);
      lock.current.scale.setScalar(s);
    }
    if (shackle.current) {
      shackle.current.position.y = damp(shackle.current.position.y, locked ? 0.36 : 0.62, 10, delta);
      shackle.current.rotation.y = damp(shackle.current.rotation.y, locked ? 0 : 0.5, 10, delta);
    }
  });
  const materials = [{ color: c.deep, opacity: 1 }, { color: c.glow, opacity: 0.85 }, { color: c.rail, opacity: 1 }];
  return (
    <>
      <Turntable yaw={-0.5} pitch={0.05} limit={0.7}>
        {materials.map((m, i) => (
          <group key={i} ref={(g) => { layers.current[i] = g; }} scale={1 + i * 0.1}>
            <mesh><extrudeGeometry args={[shape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 20 }]} /><meshStandardMaterial color={m.color} transparent={m.opacity < 1} opacity={m.opacity} roughness={0.3} metalness={0.25} /></mesh>
          </group>
        ))}
        <group ref={lock} position-y={-0.1} {...tip(locked ? "Encrypted" : "Click to lock", onHover)} onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onLock(); }}>
          <RoundedBox args={[1.2, 0.92, 0.36]} radius={0.12} smoothness={4} position-y={-0.2}><meshStandardMaterial color={c.glow} emissive={c.glow} emissiveIntensity={locked ? 0.35 : 0.05} roughness={0.3} /></RoundedBox>
          <group ref={shackle} position-y={0.62}>
            <mesh><torusGeometry args={[0.36, 0.085, 14, 32, Math.PI]} /><meshStandardMaterial color={c.soft} roughness={0.25} metalness={0.5} /></mesh>
            {[-0.36, 0.36].map((x) => <mesh key={x} position={[x, -0.14, 0]}><cylinderGeometry args={[0.085, 0.085, 0.3, 14]} /><meshStandardMaterial color={c.soft} roughness={0.25} metalness={0.5} /></mesh>)}
          </group>
          <mesh position={[0, -0.13, 0.19]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.11, 0.11, 0.04, 20]} /><meshStandardMaterial color={c.deep} /></mesh>
          <mesh position={[0, -0.32, 0.19]}><boxGeometry args={[0.08, 0.28, 0.04]} /><meshStandardMaterial color={c.deep} /></mesh>
        </group>
      </Turntable>
      <Shadow y={-2.1} />
    </>
  );
}
