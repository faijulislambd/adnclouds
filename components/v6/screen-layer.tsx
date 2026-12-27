"use client";

import { SCREEN } from "./device-size";
import { cn } from "@/lib/utils";

/** HTML layer over the canvas. The 3D code moves the inner box so it sits exactly on the device's screen. */
export function ScreenLayer({ ref, ready, children }: { ref: React.Ref<HTMLDivElement>; ready: boolean; children: React.ReactNode }) {
  return (
    <div ref={ref} style={{ visibility: "hidden" }} className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        <div data-screen style={{ width: SCREEN.width, height: SCREEN.height }} className={cn("absolute top-0 left-0 overflow-hidden rounded-md bg-background text-foreground", ready && "pointer-events-auto")}>{children}</div>
      </div>
    </div>
  );
}
