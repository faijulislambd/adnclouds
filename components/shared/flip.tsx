"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/** Swaps one real value for another. It never counts through values in between. */
export function Flip({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          initial={{ y: reduce ? 0 : 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { duration: 0.22, ease: "easeOut" } }}
          exit={{ y: reduce ? 0 : -14, opacity: 0, transition: { duration: 0.15 } }}
          className="inline-block"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
