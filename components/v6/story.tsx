"use client";

import dynamic from "next/dynamic";
import { Laptop } from "lucide-react";
import type { ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";
import { cta } from "@/components/shared/cta";
import { copy, display, HeroStill, IntroText, LaunchActions, lead, type CopyId } from "./copy";
import { useLaptop } from "./mode";
import { HostingScreen, LaunchScreen, NameScreen, SecurityScreen, VpsScreen } from "./screens";
import { Still, Wash } from "./wash";

const Stage = dynamic(() => import("./stage"), { ssr: false, loading: () => <Opening /> });

const rows: Record<CopyId, { image: ImageName; screen: React.ReactNode; wash?: ImageName }> = {
  name: { image: "laptop-open-front-light", screen: <NameScreen /> },
  website: { image: "laptop-open-angle-light", screen: <HostingScreen />, wash: "light-wash-alt" },
  power: { image: "laptop-open-side-light", screen: <VpsScreen /> },
  security: { image: "laptop-open-front-light", screen: <SecurityScreen />, wash: "light-wash-alt" },
  launch: { image: "laptop-open-angle-light", screen: <LaunchScreen /> },
};

/** First view. Identical with and without 3D, so nothing jumps when the laptop takes over. */
function Opening() {
  return (
    <section className="relative h-svh min-h-[620px] max-sm:max-h-[680px] overflow-clip bg-background">
      <Wash />
      <HeroStill />
      <div className="absolute inset-0"><IntroText /></div>
    </section>
  );
}

/** Phones, tablets, reduced motion, small windows and "Simple view": the same chapters as a normal page. */
function Pages({ start }: { start?: () => void }) {
  return (
    <>
      <Opening />
      {start && <div className="relative z-10 -mt-20 flex justify-center pb-9"><button type="button" onClick={() => { window.scrollTo({ top: 0 }); start(); }} className={cta("outline", "rounded-full")}><Laptop aria-hidden /> Play the 3D story</button></div>}
      {copy.map((h, i) => (
        <section key={h.id} aria-labelledby={`${h.id}-title`} className={cn("relative overflow-clip py-16 lg:py-24", rows[h.id].wash ? "bg-muted" : "bg-background")}>
          {rows[h.id].wash && <Wash name={rows[h.id].wash} />}
          <div className="relative mx-auto max-w-[1240px] px-5 md:px-8">
            <div className={cn("grid items-center gap-x-12 lg:grid-cols-2", i % 2 && "lg:[&>:first-child]:order-last")}>
              <div>
                <h2 id={`${h.id}-title`} className={cn(display, "text-[clamp(44px,8vw,92px)] leading-[0.98]")}>{h.title}</h2>
                <p className="mt-5 max-w-md text-base leading-7 text-ink-body">{lead[h.id]}</p>
              </div>
              <Still name={rows[h.id].image} className="mx-auto max-w-[620px]" />
            </div>
            <div className="mt-4">{rows[h.id].screen}</div>
            {h.id === "launch" && <LaunchActions className="mt-8" />}
          </div>
        </section>
      ))}
    </>
  );
}

export function Story() {
  const laptop = useLaptop({ story: true });
  return laptop.on ? <Stage /> : <Pages start={laptop.can ? laptop.start : undefined} />;
}
