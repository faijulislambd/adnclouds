"use client";

import dynamic from "next/dynamic";
import { HeroStill, IntroText } from "./copy";
import { useLaptop } from "./mode";
import { Pages } from "./pages-view";
import { Wash } from "./wash";

const Stage = dynamic(() => import("./stage"), { ssr: false, loading: () => <Opening /> });

/** What shows while the 3D story loads: its own first view, so nothing jumps when the laptop takes over. */
function Opening() {
  return (
    <section className="relative h-svh min-h-[620px] overflow-clip bg-background">
      <Wash />
      <HeroStill />
      <div className="absolute inset-0"><IntroText search hint /></div>
    </section>
  );
}

export function Story() {
  const laptop = useLaptop({ story: true });
  if (laptop.on) return <Stage />;
  // Before it is known whether this computer gets 3D (and in the server HTML), big screens with a mouse show the
  // story's first view and everything else the page without 3D, so neither has to swap its first screen later.
  if (laptop.pending) {
    return (
      <>
        <div className="hidden v6-3d:block"><Opening /></div>
        <div className="v6-3d:hidden"><Pages /></div>
      </>
    );
  }
  return <Pages start={laptop.can ? laptop.start : undefined} />;
}
