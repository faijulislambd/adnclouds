import { FloatingImage } from "@/components/shared/floating-image";
import type { ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";

/** Small objects drifting at different speeds. Wide screens only, where there is free space around the text. */
export function Floats({ items }: { items: { name: ImageName; className: string; parallax: number }[] }) {
  return (
    <div aria-hidden className="absolute inset-0 hidden overflow-hidden xl:block">
      {items.map((f) => <FloatingImage key={f.name} name={f.name} parallax={f.parallax} sizes="110px" className={cn("absolute!", f.className)} />)}
    </div>
  );
}
