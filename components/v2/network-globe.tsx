import { cn } from "@/lib/utils";

/* A network globe drawn in code for Version 2's light mode, where the dark globe picture would look like a hole.
   Lines of latitude and longitude, a few data centres and the links between them. */
const R = 250;
const C = 300;
const TILT = (24 * Math.PI) / 180;

/** A point on the sphere (degrees), turned and tilted, then flattened onto the page. Returns null if it is round the back. */
function project(lat: number, lon: number, turn = -82) {
  const la = (lat * Math.PI) / 180, lo = ((lon + turn) * Math.PI) / 180;
  const x = Math.cos(la) * Math.sin(lo);
  const y = Math.sin(la);
  const z = Math.cos(la) * Math.cos(lo);
  const y2 = y * Math.cos(TILT) - z * Math.sin(TILT);
  const z2 = y * Math.sin(TILT) + z * Math.cos(TILT);
  return { x: C + x * R, y: C - y2 * R, front: z2 > 0 };
}

const nodes = [[23.8, 90.4], [1.35, 103.8], [51.5, -0.1], [40.7, -74], [35.7, 139.7], [25.2, 55.3], [-33.9, 151.2], [19.1, 72.9]] as const;
const links = [[0, 1], [0, 2], [0, 5], [0, 7], [1, 4], [1, 6], [2, 3], [5, 2], [7, 5]] as const;

function arc(a: (typeof nodes)[number], b: (typeof nodes)[number]) {
  const p = project(a[0], a[1]), q = project(b[0], b[1]);
  if (!p.front || !q.front) return null;
  const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
  // Lift the middle of the link away from the centre, so it arcs over the surface.
  const dx = mx - C, dy = my - C, len = Math.hypot(dx, dy) || 1;
  const lift = 0.18 * Math.hypot(q.x - p.x, q.y - p.y);
  return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} Q ${(mx + (dx / len) * lift).toFixed(1)} ${(my + (dy / len) * lift).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
}

function line(points: { x: number; y: number; front: boolean }[]) {
  let d = "";
  let pen = false;
  for (const p of points) {
    if (!p.front) { pen = false; continue; }
    d += `${pen ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
    pen = true;
  }
  return d;
}

const range = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
const parallels = range(-60, 60, 30).map((lat) => line(range(-180, 180, 6).map((lon) => project(lat, lon))));
const meridians = range(-180, 150, 30).map((lon) => line(range(-90, 90, 6).map((lat) => project(lat, lon))));

export function NetworkGlobe({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative", className)}>
      <div className="mint-glow v6-breathe absolute -inset-[12%] rounded-full" />
      <svg viewBox="0 0 600 600" className="relative h-auto w-full">
        <defs>
          <radialGradient id="ng-face" cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="var(--background)" />
            <stop offset="1" stopColor="var(--surface-mint)" />
          </radialGradient>
        </defs>
        <circle cx={C} cy={C} r={R} fill="url(#ng-face)" stroke="var(--adn-rail)" strokeOpacity="0.55" strokeWidth="1.5" />
        <g fill="none" stroke="var(--teal-900)" strokeOpacity="0.12" strokeWidth="1.2">
          {parallels.map((d, i) => <path key={`p${i}`} d={d} />)}
          {meridians.map((d, i) => <path key={`m${i}`} d={d} />)}
        </g>
        <g fill="none" stroke="var(--brand-green-strong)" strokeWidth="2" strokeLinecap="round">
          {links.map(([a, b], i) => {
            const d = arc(nodes[a], nodes[b]);
            return d && <path key={i} d={d} strokeDasharray="5 7" strokeOpacity="0.75" className="hv-flow" style={{ animationDuration: `${3 + (i % 3)}s` }} />;
          })}
        </g>
        {nodes.map((n, i) => {
          const p = project(n[0], n[1]);
          if (!p.front) return null;
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={i === 0 ? 14 : 10} fill="var(--brand-green)" opacity="0.18" className="hv-blink" style={{ animationDelay: `${i * 0.3}s` }} />
              <circle cx={p.x} cy={p.y} r={i === 0 ? 6 : 4.5} fill={i === 0 ? "var(--brand-green-strong)" : "var(--teal-900)"} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
