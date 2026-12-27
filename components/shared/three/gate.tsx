"use client";

import { Component, useEffect, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

/** Rules out reduced data, low-power hardware and browsers without fast WebGL. */
function deviceCanRender3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Phones and touch screens keep the pictures: lighter, and dragging there means scrolling. */
const DESKTOP = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

/** True once the 3D code should load: on capable computers, after the page itself has finished loading. */
export function useSceneGate() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reduce || !window.matchMedia(DESKTOP).matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(() => setReady(deviceCanRender3D()), 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      clearTimeout(timer);
    };
  }, [reduce]);
  return ready && !reduce;
}

const subscribe = (cb: () => void) => {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
};
/** False while the tab is in the background, so scenes stop drawing. */
export const useTabVisible = () => useSyncExternalStore(subscribe, () => !document.hidden, () => true);

/** If a scene fails, the static drawing underneath simply stays visible. */
export class SceneBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
