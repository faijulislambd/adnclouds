"use client";

import { Component, useEffect, useState } from "react";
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

/**
 * True once the 3D code should load. Desktop waits for the page to finish loading.
 * Phones wait for the first touch or scroll, so the first view stays fast and light on data.
 */
export function useSceneGate() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reduce) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const events = ["scroll", "touchstart", "pointerdown", "keydown"] as const;
    const stop = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("load", start);
    };
    function start() {
      stop();
      timer = setTimeout(() => setReady(deviceCanRender3D()), 200);
    }
    if (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) events.forEach((e) => window.addEventListener(e, start, { passive: true }));
    else if (document.readyState === "complete") start();
    else window.addEventListener("load", start);
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [reduce]);
  return ready && !reduce;
}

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
