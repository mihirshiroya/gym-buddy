import { expanded } from "./expanded.ts";
export { expanded };
import { machines } from "./machines.ts";
export { machines };
export type Exercise = {
  id: string;
  title: string;
  cue: string;
  caption: string;
  licence: string;
  regression: string;
  region: string;
  equipment: string;
  seated: boolean;
  impact: "low" | "high";
  pattern: string;
  published: boolean;
};
export function valid(e: Exercise) {
  return (
    !!e &&
    ["low", "high"].includes(e.impact) &&
    typeof e.seated === "boolean" &&
    [
      e.id,
      e.title,
      e.cue,
      e.caption,
      e.licence,
      e.regression,
      e.region,
      e.equipment,
      e.pattern,
    ].every((x) => typeof x === "string" && x.trim().length > 0)
  );
}
const examples: [string, string, string, string, boolean, string][] = [
  [
    "Easy march",
    "March in place at a comfortable pace.",
    "legs",
    "cardio",
    false,
    "none",
  ],
  [
    "Shoulder rolls",
    "Relax your arms and circle your shoulders slowly.",
    "shoulders",
    "mobility",
    true,
    "none",
  ],
  ["Cool down", "Rest and breathe naturally.", "torso", "rest", true, "none"],
  [
    "Heel taps",
    "Sit with feet flat. Gently tap one heel forward at a time.",
    "legs",
    "cardio",
    true,
    "none",
  ],
  [
    "Hand circles",
    "Rest your forearms and slowly circle your wrists.",
    "wrists",
    "mobility",
    true,
    "none",
  ],
  [
    "Side steps",
    "Step to the side and bring the other foot in. Alternate sides.",
    "legs",
    "cardio",
    false,
    "none",
  ],
  [
    "Band pull",
    "Hold a light band at chest height. Gently draw your hands apart, then release slowly.",
    "shoulders",
    "strength",
    true,
    "band",
  ],
  [
    "Ankle circles",
    "Sit supported. Lift one foot slightly and slowly circle the ankle. Switch sides.",
    "legs",
    "mobility",
    true,
    "none",
  ],
  [
    "Palm press",
    "Gently press palms together at chest height and release. Keep breathing.",
    "arms",
    "strength",
    true,
    "none",
  ],
  [
    "Dumbbell row",
    "Hinge with a neutral back. Draw the weights toward your sides, then lower slowly.",
    "back",
    "strength",
    false,
    "weights",
  ],
  [
    "Dumbbell curl",
    "Keep elbows close to your sides. Bend your elbows with palms forward, then lower slowly.",
    "arms",
    "strength",
    false,
    "weights",
  ],
  [
    "Hammer curl",
    "Keep thumbs up throughout. Curl smoothly without swinging your torso.",
    "arms",
    "strength",
    false,
    "weights",
  ],
  [
    "Dumbbell squat",
    "Hold weights near your shoulders. Sit back to a comfortable depth with heels down. Stand slowly.",
    "legs",
    "strength",
    false,
    "weights",
  ],
  [
    "Bodyweight squat",
    "Keep your feet planted and knees aligned with your toes. Sit back and down, then rise.",
    "legs",
    "strength",
    false,
    "none",
  ],
  [
    "Lateral raise",
    "With soft elbows and light weights, lift to the sides no higher than your shoulders. Lower slowly.",
    "shoulders",
    "strength",
    false,
    "weights",
  ],
  [
    "Front raise",
    "Raise light weights in front of you to shoulder height, then lower with control.",
    "shoulders",
    "strength",
    false,
    "weights",
  ],
  [
    "Shoulder press",
    "Start with light weights by your shoulders. Press up within a comfortable range without arching your back.",
    "shoulders",
    "strength",
    false,
    "weights",
  ],
  [
    "Calf raise",
    "Use a stable support. Rise onto the balls of your feet and lower slowly.",
    "legs",
    "strength",
    false,
    "none",
  ],
  [
    "Hip hinge",
    "Soften your knees and move your hips back. Keep your back neutral as you return to standing.",
    "hips",
    "mobility",
    false,
    "none",
  ],
  [
    "Romanian deadlift",
    "Keep light weights close to your thighs and hinge at your hips with soft knees. Stop before your back rounds.",
    "legs",
    "strength",
    false,
    "weights",
  ],
  [
    "Wall push-up",
    "Place hands on a stable wall at shoulder height. Keep your body aligned. Bend the elbows then press away.",
    "chest",
    "strength",
    false,
    "none",
  ],
  [
    "Band curl",
    "Secure the middle of an intact band under both shoes. Keep elbows at your sides while curling the ends.",
    "arms",
    "strength",
    false,
    "band",
  ],
  [
    "Seated knee extension",
    "Use a sturdy chair. Extend one knee comfortably, lower with control and alternate sides.",
    "legs",
    "strength",
    true,
    "none",
  ],
  [
    "Chest squeeze",
    "Press palms together gently in front of your chest. Breathe and release.",
    "chest",
    "strength",
    false,
    "none",
  ],
  [
    "Standing knee lift",
    "Stand tall near stable support. Lift one knee at a time without leaning back.",
    "legs",
    "cardio",
    false,
    "none",
  ],
  [
    "Seated march",
    "Sit upright on a stable chair. Alternate gently lifting each foot.",
    "legs",
    "cardio",
    true,
    "none",
  ],
  [
    "Step touch",
    "Step sideways and tap the trailing foot in. Repeat in the other direction.",
    "legs",
    "cardio",
    false,
    "none",
  ],
  [
    "Triceps kickback",
    "Hinge with a neutral back. Hold upper arms still and extend your elbows, then return.",
    "arms",
    "strength",
    false,
    "weights",
  ],
  [
    "Reverse fly",
    "Hinge comfortably with light weights. Lift arms out with elbows soft, then lower slowly.",
    "back",
    "strength",
    false,
    "weights",
  ],
  [
    "Overhead reach",
    "Sit tall and slowly reach up, stopping before discomfort. Lower your arms gently.",
    "shoulders",
    "mobility",
    true,
    "none",
  ],
  [
    "Standing leg curl",
    "Hold a stable support. Bring one heel toward your seat, lower and switch sides.",
    "legs",
    "strength",
    false,
    "none",
  ],
];
export const samples: Exercise[] = examples.map(
  ([title, cue, region, pattern, seated, equipment], i) => ({
    id: i < 9 ? String(i + 1) : "gym-" + (i + 1),
    title,
    cue,
    caption: cue,
    region,
    pattern,
    seated,
    equipment,
    impact: "low",
    regression: "Use a smaller comfortable range or rest.",
    licence: "Original development text",
    published: true,
  }),
);

for (const [title, motion, region, seated, , cue] of machines)
  samples.push({
    id: "machine-" + motion,
    title,
    region,
    seated,
    cue,
    caption: cue,
    licence: "Original development text",
    equipment: "machine",
    pattern: "strength",
    impact: "low",
    published: true,
    regression:
      "Start with the lowest resistance and ask a trainer to check the setup.",
  });

for (const [title, , equipment, region, pattern, seated, , cue] of expanded)
  samples.push({
    id: "plus-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title,
    region,
    seated,
    cue,
    caption: cue,
    licence: "Original development text",
    equipment,
    pattern,
    impact: "low",
    published: true,
    regression:
      equipment === "band"
        ? "Check the band for wear and use lighter tension or practise without it."
        : equipment === "machine"
          ? "Use the lowest resistance and ask a trainer to check your setup."
          : equipment === "weights"
            ? "Rehearse the movement without weights before adding light resistance."
            : "Shorten the range, take breaks or stop if uncomfortable.",
  });
