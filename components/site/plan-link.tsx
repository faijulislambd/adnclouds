"use client";

import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { openPlans, type PlansTab, type VpsTab } from "@/components/site/pricing";
import { cn } from "@/lib/utils";

/** Button that switches the pricing tabs and scrolls to them. */
export function PlanLink({
  tab,
  vps,
  variant = "default",
  className,
  children,
}: {
  tab: PlansTab;
  vps?: VpsTab;
  variant?: "default" | "outline" | "link";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href="#pricing"
      onClick={(e) => {
        e.preventDefault();
        openPlans(tab, vps);
      }}
      className={cn(buttonVariants({ variant }), className)}
    >
      {children} <ArrowRight aria-hidden data-icon="inline-end" />
    </a>
  );
}
