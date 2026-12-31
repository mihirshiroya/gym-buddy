import type { Exercise } from "../contracts/catalogue.ts";

export function matchesQuery(move: Exercise, muscles: string, query: string) {
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const words = normalize(
    [
      move.title,
      move.region,
      move.pattern,
      move.equipment,
      muscles,
      move.seated ? "seated chair" : "",
      move.equipment === "none"
        ? "bodyweight no equipment"
        : move.equipment === "weights"
          ? "dumbbell"
          : "",
    ].join(" "),
  );
  const alias: Record<string, string> = {
    dumbbells: "dumbbell",
    bands: "band",
    machines: "machine",
    cables: "cable",
    pushups: "pushup",
    squats: "squat",
    curls: "curl",
    raises: "raise",
    shoulders: "shoulder",
    legs: "leg",
  };
  return normalize(query)
    .split(" ")
    .every((t) => {
      const term = Object.hasOwn(alias, t) ? alias[t] : t;
      return words.includes(term) || words.replaceAll(" ", "").includes(term);
    });
}
