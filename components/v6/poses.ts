import type { Pose } from "./device";

export const chapters = [
  { id: "intro", label: "Intro" },
  { id: "name", label: "Name" },
  { id: "website", label: "Website" },
  { id: "power", label: "Power" },
  { id: "security", label: "Security" },
  { id: "launch", label: "Launch" },
] as const;
export const LAST = chapters.length - 1;

type Size = { width: number; height: number };
const HEADER = 72;

/** Widest screen that fits under the header. On short windows the keys may slip behind the chapter links. */
const roomy = ({ width, height }: Size) => Math.min(width * 0.62, (height - HEADER - 8) / 0.76);
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Rest points per chapter, plus the moves between them. `at` is the story position: 0 intro, 5 launch. */
function keys(s: Size): { at: number; until?: number; pose: Pose }[] {
  const big = roomy(s);
  const side = s.width / 2 - big * 0.55 - 24;
  const top = HEADER + 8 + big * 0.365 - s.height / 2;
  const small = Math.min(big * 0.84, s.width * 0.52, (s.height * 0.8 - HEADER - 76) / 0.655);
  const low = s.height * 0.2 + HEADER + small * 0.335 - s.height / 2;
  const base: Pose = { width: big, x: 0, y: top, yaw: 0, pitch: 0.1, lid: 1, shields: 0 };
  return [
    { at: 0, until: 0.22, pose: { ...base, ...closed(s), yaw: rad(-20), pitch: 0.5, lid: 0 } },
    { at: 0.72, until: 1.28, pose: { ...base, width: small, y: low } },
    { at: 1.58, pose: { ...base, x: side * 0.7, yaw: rad(-35), width: big * 0.92 } },
    { at: 1.76, until: 2.24, pose: { ...base, x: side, yaw: rad(-9) } },
    { at: 2.5, until: 2.58, pose: { ...base, x: -side * 1.1, yaw: rad(88), width: big * 0.9 } },
    { at: 2.8, until: 3.24, pose: { ...base, x: -side, yaw: rad(5) } },
    { at: 3.74, until: 4.26, pose: { ...base, width: small * 1.02, y: low, shields: 1 } },
    { at: 4.74, until: 5, pose: { ...base, width: small * 0.98, y: low } },
  ];
}

/** Closed laptop: as large as fits between the intro text and the window's bottom edge, at any angle of its slow turn. */
function closed(s: Size): Pick<Pose, "width" | "y"> {
  const font = Math.min(Math.max(44, Math.min(s.width * 0.1, s.height * 0.155)), 160);
  const top = 96 + font * 1.92 + 116 + 16; // same sizes as IntroText
  const room = s.height - 20 - top;
  const width = Math.min(s.width * 0.4, (room / 1.85) * 3);
  return { width, y: top + room / 2 - s.height / 2 };
}

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** The laptop at any point of the story. The closed laptop also turns slowly by itself. */
export function storyPose(c: number, size: Size, time: number): Pose {
  const list = keys(size);
  let i = list.findLastIndex((k) => c >= k.at);
  if (i < 0) i = 0;
  const a = list[i];
  const b = list[i + 1];
  const from = a.until ?? a.at;
  const t = b && c > from ? ease(Math.min((c - from) / (b.at - from), 1)) : 0;
  const pose = { ...a.pose };
  if (b) for (const k of Object.keys(pose) as (keyof Pose)[]) pose[k] += (b.pose[k] - pose[k]) * t;
  const idle = 1 - pose.lid;
  pose.yaw += Math.sin(time * 0.35) * 0.2 * idle;
  pose.y += Math.sin(time * 0.9) * 5 * idle;
  return pose;
}

/** Which screen is showing. It changes while the laptop is moving, never at a rest point. */
export const screenAt = (c: number) => (c < 1.55 ? 1 : c < 2.54 ? 2 : c < 3.5 ? 3 : c < 4.5 ? 4 : 5);

/** Headline strength: full at its chapter, gone halfway to the next. */
export const headlineAt = (i: number, c: number) => {
  // "Power on demand" arrives with the side view, before its screen turns to the front.
  const start = i === 3 ? 2.42 : i - 0.42;
  const end = i === 2 ? 2.36 : i + 0.42;
  const fade = 0.16;
  const on = i === 0 ? 1 : Math.min(Math.max((c - start) / fade, 0), 1);
  const off = i === LAST ? 1 : Math.min(Math.max((end - c) / fade, 0), 1);
  return { opacity: Math.min(on, off), shift: (1 - on) * 70 - (1 - off) * 70 };
};
