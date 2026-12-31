import { machines } from "../contracts/catalogue.ts";
// World coordinates in centimetre-like units. Y points up, Z faces the camera.
export type Point = [number, number, number];
export const patterns: Record<string, string> = {
  "Easy march": "march",
  "Shoulder rolls": "roll",
  "Cool down": "breathe",
  "Heel taps": "tap",
  "Hand circles": "circle",
  "Side steps": "side",
  "Band pull": "pull",
  "Ankle circles": "ankle",
  "Palm press": "palm",
  "Dumbbell curl": "curl",
  "Hammer curl": "curl",
  "Dumbbell squat": "squat",
  "Bodyweight squat": "squat",
  "Dumbbell row": "row",
  "Lateral raise": "lateral",
  "Front raise": "front",
  "Shoulder press": "press",
  "Calf raise": "calf",
  "Hip hinge": "hinge",
  "Romanian deadlift": "hinge",
  "Wall push-up": "wall",
  "Band curl": "curl",
  "Seated knee extension": "extend",
  "Chest squeeze": "palm",
  "Standing knee lift": "march",
  "Seated march": "chair",
  "Step touch": "side",
  "Triceps kickback": "kick",
  "Reverse fly": "fly",
  "Overhead reach": "reach",
  "Standing leg curl": "legcurl",
};
for (const [name, motion] of machines) patterns[name] = motion;
export function evolution(
  logs: {
    date: string;
    minutes: number;
    outcome?: string;
    sets?: { move: string }[];
  }[],
) {
  const daily = new Map<string, Set<string>>();
  for (const l of logs) {
    if (l.outcome === "skipped" || (!l.minutes && !l.sets?.length)) continue;
    const moves = daily.get(l.date) ?? new Set<string>();
    for (const s of l.sets ?? []) moves.add(s.move);
    daily.set(l.date, moves);
  }
  const xp = Array.from(daily.values()).reduce(
    (v, s) => v + 10 + Math.min(5, s.size) * 2,
    0,
  );
  const thresholds = [0, 30, 100, 220, 400, 700];
  const level = thresholds.filter((n) => xp >= n).length - 1;
  return { xp, level, next: thresholds[level + 1], days: daily.size };
}
export function pose(
  kind: string,
  phase: number,
  level: number,
  seated = false,
) {
  const smith = kind === "smith";
  if (smith) kind = "squat";
  const tau = phase * 2 * Math.PI,
    wave = Math.sin(tau),
    a = (1 - Math.cos(tau)) / 2;
  const chair = seated || ["tap", "ankle", "extend", "chair"].includes(kind);
  const squat = kind === "squat" ? a : 0,
    hip = kind === "hinge" ? a : 0;
  const lean = ["row", "fly", "kick"].includes(kind)
    ? 0.84
    : hip * 0.95 + squat * 0.42 + (kind === "wall" ? 0.16 + 0.18 * a : 0);
  const y = chair
    ? 48
    : 89 - squat * 26 - hip * 6 + (kind === "calf" ? a * 7 : 0);
  const z = chair ? -32 : -squat * 22 - hip * 16;
  const chest: Point = [0, y + 50 * Math.cos(lean), z + 50 * Math.sin(lean)];
  const head: Point = [
    0,
    chest[1] + 25 * Math.cos(lean * 0.6),
    chest[2] + 25 * Math.sin(lean * 0.6),
  ];
  const limbs = ([-1, 1] as const).map((s) => {
    const lift = Math.max(0, s * wave),
      march = ["march", "chair"].includes(kind) ? lift : 0;
    const footX = s * (12 + (kind === "side" ? lift * 22 : 0));
    const ankle: Point = [
      footX,
      7 + (kind === "calf" ? 7 * a : 0) + march * 22,
      chair ? 8 : 0,
    ];
    const knee: Point = [
      s * 12,
      48 + (chair ? march * 11 : 0),
      chair ? 8 : 3 + 13 * squat + 7 * hip,
    ];
    if (!chair) {
      // Two-link inverse kinematics keeps the planted shoe fixed during squats and hinges.
      const dy = y - ankle[1],
        dz = z - ankle[2],
        dist = Math.hypot(dy, dz) || 1;
      const h = Math.sqrt(Math.max(0, 41.2 ** 2 - (dist / 2) ** 2));
      knee[1] = (y + ankle[1]) / 2 - (dz * h) / dist;
      knee[2] = (z + ankle[2]) / 2 + (dy * h) / dist;
    }
    if (kind === "legcurl" && s === 1) {
      ankle[1] = 48 - 41 * Math.cos(a * 1.45);
      ankle[2] = knee[2] - 41 * Math.sin(a * 1.45);
    }
    if (["tap", "extend", "ankle"].includes(kind) && s === 1) {
      const angle =
        kind === "ankle" ? 0.85 : kind === "tap" ? a * 0.45 : a * 1.35;
      ankle[1] = 48 - 41 * Math.cos(angle);
      ankle[2] = 8 + 41 * Math.sin(angle);
    }
    if (kind === "legextension" || kind === "machinecurl") {
      const angle = 0.1 + 1.34 * (kind === "machinecurl" ? 1 - a : a);
      ankle[1] = 48 - 41 * Math.cos(angle);
      ankle[2] = 8 + 41 * Math.sin(angle);
    }
    if (kind === "legpress") {
      const angle = 0.68 - 0.53 * a;
      knee[1] = 48 + 41 * Math.sin(angle);
      knee[2] = -32 + 41 * Math.cos(angle);
      ankle[1] = 48;
      ankle[2] = -32 + 82 * Math.cos(angle);
    }
    if (kind === "abduct" || kind === "adduct") {
      const angle = 0.03 + 0.68 * (kind === "abduct" ? a : 1 - a);
      ankle[0] = knee[0] = s * (10 + 40 * Math.sin(angle));
      ankle[2] = knee[2] = -32 + 40 * Math.cos(angle);
    }
    const toe: Point = [
      ankle[0] + (kind === "ankle" && s === 1 ? wave * 6 : 0),
      kind === "calf"
        ? 4
        : ankle[1] - 2 + (kind === "ankle" && s === 1 ? 5 * Math.cos(tau) : 0),
      ankle[2] + 13,
    ];
    if (
      kind === "legpress" ||
      kind === "legextension" ||
      kind === "machinecurl"
    ) {
      const angle =
        kind === "legpress"
          ? 1.57
          : 0.1 + 1.34 * (kind === "machinecurl" ? 1 - a : a);
      toe[1] = ankle[1] + 13 * Math.sin(angle);
      toe[2] = ankle[2] + 13 * Math.cos(angle);
    }
    const shoulder: Point = [
      s * (16 + level * 1.25),
      chest[1] + (kind === "roll" ? wave * 4 : 0),
      chest[2] + (kind === "roll" ? 4 * Math.cos(tau) : 0),
    ];
    let upper = 0.05,
      lower = 0.15,
      side = 0.09;
    switch (kind) {
      case "pushdown":
        lower = 1.75 - 1.52 * a;
        break;
      case "chestpress":
      case "cablerow": {
        const t = kind === "cablerow" ? 1 - a : a;
        upper = 0.3 + t * 1.1;
        lower = 2.6 - t * 1.1;
        break;
      }
      case "pulldown":
        side = 2.8 - 1.77 * a;
        lower = Math.PI;
        break;
      case "pec":
      case "reversepec":
        side = -0.28 + 1.69 * (kind === "pec" ? 1 - a : a);
        upper = lower = 1.5;
        break;
      case "curl":
        lower = 0.12 + 2.25 * a;
        break;
      case "row":
        upper = -1.48 * a;
        lower = 0.05;
        break;
      case "kick":
        upper = -1.05;
        lower = 0.17 - 1.24 * a;
        break;
      case "press":
      case "reach":
        side = 1.28 + 1.76 * a;
        lower = Math.PI;
        break;
      case "lateral":
        side = 0.08 + 1.44 * a;
        lower = 0;
        break;
      case "fly":
        side = 0.08 + 1.38 * a;
        lower = 0;
        break;
      case "front":
        upper = lower = 0.1 + a * 1.42;
        break;
      case "pull":
        upper = lower = 1.48;
        side = 1.35 * a;
        break;
      case "circle":
        upper = lower = 1.4 + 0.14 * wave;
        side = 0.15 + 0.12 * Math.cos(tau);
        break;
      case "march":
      case "side":
      case "chair":
        upper = -s * wave * 0.68;
        lower = 1.3 - s * wave * 0.6;
        break;
      case "squat":
        upper = 0.6;
        lower = 2.65;
        break;
      case "palm":
        upper = 0.7;
        lower = 2.2;
        side = 0.2;
        break;
      case "wall":
        upper = 1.3 - a;
        lower = 1.84 + a * 0.46;
        break;
      case "breathe":
        side = 0.15 + 0.5 * a;
        break;
    }
    const joint = (p: Point, len: number, bend: number, out: number): Point => [
      p[0] + s * len * Math.sin(out),
      p[1] - len * Math.cos(bend) * Math.cos(out),
      p[2] + len * Math.sin(bend) * Math.cos(out),
    ];
    const elbow = joint(shoulder, 28, upper, side);
    const hand = joint(
      elbow,
      26,
      lower,
      ["pec", "reversepec", "lateral", "fly", "pull", "circle"].includes(kind)
        ? side
        : 0,
    );
    if (kind === "pulldown") {
      hand[0] = s * 31;
      hand[1] = chest[1] + 49 - 48 * a;
      hand[2] = chest[2] + 15;
      const dx = hand[0] - shoulder[0],
        dy = hand[1] - shoulder[1],
        d = Math.hypot(dx, dy);
      const h = Math.sqrt(Math.max(0, 26 ** 2 - (d / 2) ** 2));
      elbow[0] = shoulder[0] + dx / 2 + (s * h * dy) / d;
      elbow[1] = shoulder[1] + dy / 2 - (h * Math.abs(dx)) / d;
      elbow[2] = chest[2] + 7;
    }
    if (kind === "palm") {
      hand[0] = s * (4 + 4 * (1 - a));
      hand[1] = chest[1] - 8;
      hand[2] = chest[2] + 26;
    }
    if (smith) {
      hand[0] = s * 33;
      hand[1] = chest[1] + 4;
      hand[2] = 0;
      elbow[0] = s * 31;
      elbow[1] = chest[1] - 20;
      elbow[2] = -10;
    }
    if (kind === "circle") {
      elbow[1] = chest[1] - 22;
      elbow[2] = chest[2] + 14;
      hand[0] = s * (20 + 3 * wave);
      hand[1] = elbow[1] + 4 + 3 * Math.cos(tau);
      hand[2] = elbow[2] + 25;
    }
    if (kind === "wall") {
      hand[2] = 61;
      hand[1] = 136;
      const dz = 61 - shoulder[2],
        dy = 136 - shoulder[1],
        d = Math.hypot(dz, dy);
      const h = Math.sqrt(Math.max(0, 26.8 ** 2 - (d / 2) ** 2));
      elbow[1] = shoulder[1] + dy / 2 - (h * dz) / d;
      elbow[2] = shoulder[2] + dz / 2 + (h * dy) / d;
    }
    return {
      ankle,
      knee,
      toe,
      shoulder,
      elbow,
      hand,
      hip: [s * 10, y, z] as Point,
    };
  });
  return { limbs, head, chest, root: [0, y, z] as Point, chair };
}
