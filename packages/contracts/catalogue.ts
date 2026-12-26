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
];
export const samples: Exercise[] = examples.map(
  ([title, cue, region, pattern, seated, equipment], i) => ({
    id: String(i + 1),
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
