import { expanded, machines } from "../contracts/catalogue.ts";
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
for (const [name, motion] of expanded) patterns[name] = motion;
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
const matMoves = new Set([
  "bridge",
  "bridgeMarch",
  "bridgeCalf",
  "bridgeBand",
  "slide",
  "deadbug",
  "toetap",
  "leglower",
  "reverseCrunch",
  "pushup",
  "kneepush",
  "climber",
  "planklift",
  "floorPress",
  "floorFly",
]);
export const onMat = (kind: string) => matMoves.has(kind);

function matPose(kind: string, phase: number) {
  const wave = Math.sin(phase * 2 * Math.PI),
    a = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  const prone = ["pushup", "kneepush", "climber", "planklift"].includes(kind);
  const lift =
    kind === "bridgeMarch" || kind === "bridgeCalf"
      ? 1
      : kind.startsWith("bridge")
        ? a
        : 0;
  const press = kind === "pushup" || kind === "kneepush";
  const height = press ? 56 - 34 * a : 56;
  const hips = prone
    ? kind === "kneepush"
      ? 8 + (height - 8) * 0.45
      : 8 + (height - 8) * 0.63
    : 12 + lift * 26 + (kind === "reverseCrunch" ? a * 9 : 0);
  const root: Point = [0, hips, 0];
  const chest: Point = [
    0,
    prone ? height : 13,
    -Math.sqrt(50 ** 2 - (hips - (prone ? height : 13)) ** 2),
  ];
  const head: Point = [0, prone ? height + 4 : 15, chest[2] - 24];
  const limbs = ([-1, 1] as const).map((s) => {
    const t = Math.max(0, s * wave),
      other = Math.max(0, -s * wave);
    const hip: Point = [10 * s, hips, 0];
    const knee: Point = [
      s * 12,
      prone ? (kind === "kneepush" ? 7 : 7 + (hips - 7) / 2) : 47,
      prone ? 39 : 22,
    ];
    const ankle: Point = [s * 12, prone ? 14 : 7, prone ? 78 : 45];
    if (prone) {
      if (kind === "kneepush") ankle[1] = 29;
      if (kind === "planklift") {
        ankle[1] += t * 27;
        knee[1] += t * 13;
      }
      if (kind === "climber") {
        knee[2] -= t * 62;
        knee[1] -= t * 15;
        ankle[2] -= t * 62;
        ankle[1] += t * 6;
      }
    } else if (
      ["deadbug", "toetap", "leglower", "reverseCrunch"].includes(kind)
    ) {
      const angle = kind === "reverseCrunch" ? -0.52 * a : 1.03 * t;
      knee[1] = hips + 41 * Math.cos(angle);
      knee[2] = 41 * Math.sin(angle);
      const shin =
        kind === "leglower"
          ? angle + 0.15
          : kind === "deadbug"
            ? Math.PI / 2 - 0.42 * t
            : kind === "reverseCrunch"
              ? Math.PI / 2 + angle
              : Math.PI / 2 + angle;
      ankle[1] = knee[1] + 41 * Math.cos(shin);
      ankle[2] = knee[2] + 41 * Math.sin(shin);
    } else {
      if (kind === "slide") ankle[2] += 35 * t;
      if (kind === "bridgeMarch") ankle[1] += 15 * t;
      if (kind === "bridgeCalf") ankle[1] += 7 * a;
      const dy = ankle[1] - hips,
        dz = ankle[2],
        d = Math.hypot(dy, dz),
        h = Math.sqrt(Math.max(0, 41 ** 2 - (d * d) / 4));
      knee[1] = hips + dy / 2 + (dz * h) / d;
      knee[2] = dz / 2 - (dy * h) / d;
    }
    const toe: Point = [
      s * 12,
      prone ? ankle[1] - 10 : Math.max(4, ankle[1] - 4),
      ankle[2] + 11,
    ];
    const shoulder: Point = [s * 18, chest[1], chest[2]];
    const elbow: Point = [s * 22, 9, chest[2] + 27],
      hand: Point = [s * 24, 7, chest[2] + 52];
    if (prone) {
      hand[1] = 5;
      hand[2] = -48;
      elbow[1] = (5 + height) / 2;
      elbow[2] =
        (chest[2] - 48) / 2 +
        Math.sqrt(Math.max(0, 26 ** 2 - ((height - 5) / 2) ** 2));
    } else if (kind === "floorPress") {
      elbow[0] = s * (43 - 22 * a);
      elbow[1] = 10 + 28 * a;
      elbow[2] = chest[2] + 6;
      hand[0] = elbow[0];
      hand[1] = elbow[1] + 26;
      hand[2] = elbow[2];
    } else if (kind === "deadbug" || kind === "floorFly") {
      const fly = kind === "floorFly",
        angle = fly ? 1.42 * a : 1.35 * other;
      for (const [part, len] of [
        [elbow, 27],
        [hand, 52],
      ] as const) {
        part[1] = 13 + len * Math.cos(angle);
        part[2] = chest[2] - (fly ? 0 : len * Math.sin(angle));
        part[0] = s * (18 + (fly ? len * Math.sin(angle) : 0));
      }
    }
    return { ankle, knee, toe, shoulder, elbow, hand, hip };
  });
  return { limbs, head, chest, root, chair: false };
}

export function pose(
  kind: string,
  phase: number,
  level: number,
  seated = false,
) {
  if (onMat(kind)) return matPose(kind, phase);
  const smith = kind === "smith";
  if (smith) kind = "squat";
  const tau = phase * 2 * Math.PI,
    wave = Math.sin(tau),
    a = (1 - Math.cos(tau)) / 2;
  const chair = seated || ["tap", "ankle", "extend", "chair"].includes(kind);
  const squat = ["squat", "wide"].includes(kind)
      ? a
      : kind === "mini"
        ? a * 0.42
        : kind === "squatCalf"
          ? Math.max(0, wave)
          : 0,
    hip = kind === "hinge" ? a : 0;
  const lean = ["row", "fly", "kick", "altRow"].includes(kind)
    ? 0.84
    : hip * 0.95 + squat * 0.42 + (kind === "wall" ? 0.16 + 0.18 * a : 0);
  const heel =
    kind === "calf" ? a : kind === "squatCalf" ? Math.max(0, -wave) : 0;
  const y = chair ? 48 : 89 - squat * 26 - hip * 6 + heel * 7;
  const z = chair ? -32 : -squat * 22 - hip * 16;
  const chest: Point = [0, y + 50 * Math.cos(lean), z + 50 * Math.sin(lean)];
  const head: Point = [
    0,
    chest[1] + 25 * Math.cos(lean * 0.6),
    chest[2] + 25 * Math.sin(lean * 0.6),
  ];
  if (kind === "bend") {
    chest[0] = wave * 15;
    head[0] = wave * 22;
  }
  const limbs = ([-1, 1] as const).map((s) => {
    const lift = Math.max(0, s * wave),
      march = ["march", "chair", "carry"].includes(kind) ? lift : 0;
    const footX =
      s *
      (12 +
        (["side", "jack"].includes(kind)
          ? lift * 22
          : kind === "wide"
            ? 12
            : 0));
    const ankle: Point = [
      footX,
      7 + (kind === "calfSeat" ? a * 7 : heel * 7) + march * 22,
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
    if (kind === "wide") knee[0] = s * 22;
    if (kind === "abduction") {
      ankle[0] += s * lift * 27;
      knee[0] += s * lift * 14;
      ankle[1] += 6 * lift;
    }
    if (kind === "extension") {
      ankle[2] -= lift * 29;
      knee[2] -= lift * 14;
      ankle[1] += 7 * lift;
    }
    if (kind === "altLeg") {
      ankle[1] = 48 - 41 * Math.cos(lift * 1.35);
      ankle[2] = knee[2] - 41 * Math.sin(lift * 1.35);
    }
    if (kind === "legcurl" && s === 1) {
      ankle[1] = 48 - 41 * Math.cos(a * 1.45);
      ankle[2] = knee[2] - 41 * Math.sin(a * 1.45);
    }
    if (["tap", "extend", "ankle", "singleExt"].includes(kind) && s === 1) {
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
    if (kind === "toeRaise") toe[1] += a * 8;
    if (kind === "calfSeat" || kind === "squatCalf") toe[1] = 4;
    const shoulder: Point = [
      chest[0] + s * (16 + level * 1.25),
      chest[1] +
        (kind === "roll"
          ? wave * 4
          : kind === "shrug"
            ? a * 6
            : kind === "bend"
              ? -s * wave * 5
              : 0),
      chest[2] + (kind === "roll" ? 4 * Math.cos(tau) : 0),
    ];
    let upper = 0.05,
      lower = 0.15,
      side = 0.09;
    switch (kind) {
      case "altCurl":
        lower = 0.12 + 2.25 * lift;
        break;
      case "altFront":
        upper = lower = 0.1 + 1.42 * lift;
        break;
      case "altRow":
        upper = -1.48 * lift;
        lower = 0.05;
        break;
      case "straightpull":
        upper = lower = 1.51 - 1.27 * a;
        break;
      case "squeeze":
        upper = 0.35 - 0.94 * a;
        lower = 1.57;
        break;
      case "jack":
        side = 0.08 + 1.44 * Math.abs(wave);
        upper = lower = 0;
        break;
      case "scaption":
        side = 0.05 + 0.72 * a;
        upper = lower = 1.5 * a;
        break;
      case "circles":
        side = 1.35 + 0.17 * wave;
        upper = lower = Math.cos(tau);
        break;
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
      case "wide":
      case "mini":
      case "squatCalf":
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
      [
        "jack",
        "circles",
        "scaption",
        "pec",
        "reversepec",
        "lateral",
        "fly",
        "pull",
        "circle",
      ].includes(kind)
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
