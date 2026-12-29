"use client";

import { useCallback } from "react";
import { Check } from "lucide-react";
import { useScrollMarkers } from "@/components/shared/scroll/scrollbar";
import { cn } from "@/lib/utils";
import { chapters, goToChapter, regionStart, useChapter, type ChapterId } from "./scroll";
import { useBuild } from "./use-build";

/** What the visitor chose in each chapter, shown beside its name. */
export function useChapterValues(): Record<ChapterId, string> {
  const build = useBuild();
  return {
    name: build.hasDomain ? build.domain : "",
    home: build.hasHosting ? build.hosting.label : "",
    power: build.hasVps ? build.vps.label : "",
    protection: build.ssl,
    launch: "",
  };
}

/** Chapter progress and the visitor's build in one sticky line, under the compact header. Each stop fills in as they
    choose. On wide screens with a mouse the same chapters live in the scrollbar instead (see ChapterMarkers). */
export function BuildLine() {
  const at = useChapter();
  const current = chapters[at].id;
  const value = useChapterValues();

  return (
    <nav aria-label="Chapters" data-build-line data-sticky-header className="sticky top-14 z-30 h-[60px] border-b border-border bg-background sb:hidden">
      <div className="relative mx-auto h-full max-w-[1320px] px-2 lg:px-10">
        <ol className="relative grid h-full grid-cols-5">
          {chapters.map((c, i) => (
            <li key={c.id} className="relative min-w-0">
              {/* The line between stops */}
              {i > 0 && <span aria-hidden className={cn("absolute top-[17px] right-[calc(50%+10px)] h-0.5 w-[calc(100%-20px)] lg:right-[calc(100%-10px)] lg:w-[calc(100%-20px)]", i <= at ? "bg-primary" : "bg-border")} />}
              <a
                href={`#${c.id}`}
                aria-current={c.id === current ? "step" : undefined}
                onClick={(e) => { e.preventDefault(); goToChapter(c.id); }}
                className="group relative flex h-full min-w-0 flex-col items-center gap-1 pt-2 font-heading text-xs text-muted-foreground hover:text-foreground aria-[current]:font-semibold aria-[current]:text-foreground lg:items-start lg:pr-4 lg:text-sm"
              >
                <span aria-hidden className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200", value[c.id] ? "border-primary bg-primary text-primary-foreground" : i <= at ? "border-primary bg-background" : "border-field-border bg-background group-hover:border-foreground")}>
                  {value[c.id] ? <Check className="size-3" strokeWidth={3} /> : c.id === current && <span className="size-2 rounded-full bg-primary" />}
                </span>
                <span className="max-w-full truncate leading-5"><span className="sr-only">Chapter {i + 1}: </span>{c.label}{value[c.id] && <span className="hidden font-sans font-normal text-muted-foreground lg:inline"> · {value[c.id]}</span>}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

/** The same chapters, handed to the Chapters scrollbar on wide screens with a mouse. */
export function ChapterMarkers() {
  const at = useChapter();
  const value = useChapterValues();
  const { name, home, power, protection } = value;
  const markers = useCallback(() => chapters.map((c) => ({ id: c.id, label: c.label, value: { name, home, power, protection, launch: "" }[c.id], y: () => regionStart(c.id), go: () => goToChapter(c.id) })), [name, home, power, protection]);
  useScrollMarkers(markers, at);
  return null;
}
