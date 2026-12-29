import { INTRO_SEARCH } from "./copy";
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
/** Kept free on the right for the chapter list. */
const RAIL = 112;
const rad = (deg: number) => (deg * Math.PI) / 180;

/* The open laptop measured from the centre of its screen, as a share of the screen's width. */
const ABOVE = 0.355; // to the top of the lid
const BELOW = 0.53; // to the front edge of the base
const HALF = 0.56; // to either side, with a little air

/** Font size of the centred headlines: the same clamp as in copy.tsx. */
const headline = (s: Size) => Math.min(Math.max(48, Math.min(s.width * 0.068, s.height * 0.125)), 124);

/** Rest points per chapter, plus the moves between them. `at` is the story position: 0 intro, 5 launch. */
function keys(s: Size): { at: number; until?: number; pose: Pose }[] {
  const place = (lidTop: number, widest: number) => {
    const width = Math.min(widest, (s.height - 14 - lidTop) / (ABOVE + BELOW));
    return { width, y: lidTop + width * ABOVE - s.height / 2 };
  };
  const big = place(HEADER + 14, s.width * 0.6);
  // Behind the lid go only the tails of letters such as y and p.
  const small = place(96 + headline(s) * 0.93, s.width * 0.52);
  const right = s.width / 2 - RAIL - big.width * HALF;
  const left = 20 + big.width * HALF - s.width / 2;
  const base: Pose = { ...big, x: 0, yaw: 0, pitch: 0.1, lid: 1, shields: 0 };
  return [
    { at: 0, until: 0.22, pose: { ...base, ...closed(s), yaw: rad(-20), pitch: 0.5, lid: 0 } },
    { at: 0.72, until: 1.28, pose: { ...base, ...small } },
    { at: 1.58, pose: { ...base, x: right * 0.7, yaw: rad(-35), width: big.width * 0.92 } },
    { at: 1.76, until: 2.24, pose: { ...base, x: right, yaw: rad(-9) } },
    // A three-quarter view, not edge-on, so the screen keeps showing its interface while the laptop turns.
    { at: 2.5, until: 2.58, pose: { ...base, x: left - s.width * 0.02, yaw: rad(58), width: big.width * 0.9 } },
    { at: 2.8, until: 3.24, pose: { ...base, x: left, yaw: rad(5) } },
    { at: 3.74, until: 4.26, pose: { ...base, ...small, x: -s.width * 0.035, shields: 1 } },
    { at: 4.74, until: 5, pose: { ...base, ...small, x: -s.width * 0.05 } },
  ];
}

/** Closed laptop: as large as fits between the intro text and the window's bottom edge, at any angle of its slow turn. */
function closed(s: Size): Pick<Pose, "width" | "y"> {
  const font = Math.min(Math.max(44, Math.min(s.width * 0.084, s.height * 0.125)), 140);
  const top = 96 + font * 1.92 + 116 + 24 + INTRO_SEARCH; // same sizes as IntroText with its search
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
