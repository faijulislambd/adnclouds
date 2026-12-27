"use client";

import { SCREEN } from "./device-size";
import { cn } from "@/lib/utils";

/** HTML layer over the canvas. The 3D code moves the inner box so it sits exactly on the device's screen. */
export function ScreenLayer({ ref, ready, children }: { ref: React.Ref<HTMLDivElement>; ready: boolean; children: React.ReactNode }) {
  return (
    <div ref={ref} style={{ visibility: "hidden" }} className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        <div data-screen style={{ width: SCREEN.width, height: SCREEN.height, borderRadius: SCREEN.radius }} className={cn("absolute top-0 left-0 isolate overflow-hidden bg-background text-foreground", ready && "pointer-events-auto")}>
          {children}
          {/* Glass: a faint diagonal reflection, and a shade where the frame stands in front of the screen. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] shadow-[inset_0_1px_5px_rgb(0_0_0/0.16)]">
            <div className="absolute -inset-x-full inset-y-0 translate-x-[var(--glare,0%)] bg-[linear-gradient(115deg,transparent_42%,rgb(255_255_255/0.07)_46%,rgb(255_255_255/0.04)_54%,transparent_54.4%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
