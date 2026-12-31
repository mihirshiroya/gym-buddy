import { screening, type Screen } from "../safety/index.ts";
import { valid, type Exercise } from "../contracts/catalogue.ts";
export type Profile = {
  goal: string;
  minutes?: number;
  focus?: "strength" | "consistency" | "cardio" | "mobility";
  level?: "new" | "returning" | "regular";
  travel?: boolean;
  experience?: "new" | "regular";
  cycle?: number;
  priority?: "consistent" | "variety";
  seated: boolean;
  equipment: string[];
  avoid: string[];
  days: number;
};
export function generate(p: Profile, list: Exercise[], s: Screen) {
  const reason = screening(s);
  const safe =
    ["clear", "caution", "exclude"].includes(reason) &&
    Number.isInteger(p.days) &&
    p.days >= 2 &&
    p.days <= 5;
  const eligible = safe
    ? list.filter(
        (e) =>
          valid(e) &&
          e.published === true &&
          p.equipment.includes(e.equipment) &&
          (!p.travel || e.equipment === "none") &&
          (!p.seated || e.seated) &&
          !p.avoid.includes(e.id) &&
          e.impact === "low" &&
          (reason !== "exclude" || e.region !== s.region),
      )
    : [];
  const rank = (e: Exercise) =>
    e.pattern === p.goal
      ? e.equipment === "machine"
        ? -3
        : e.equipment === "weights"
          ? -2
          : e.equipment === "band"
            ? -1
            : 0
      : e.pattern === "mobility"
        ? 1
        : 2;
  eligible.sort(
    (a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  const active = eligible.filter((e) => e.pattern !== "rest"),
    rest = eligible.find((e) => e.pattern === "rest");
  const weeks = Array.from({ length: 4 }, (_, week) => {
    const focus = active.filter((e) => e.pattern === p.goal);
    const rotate = p.priority === "variety" && week !== 3;
    const main =
      focus[
        rotate && p.experience === "regular"
          ? week % Math.max(1, focus.length)
          : 0
      ] ?? active[0];
    const remaining = active.filter((e) => e !== main);
    const second =
      week === 3
        ? (remaining.find((e) => e.pattern === "mobility") ?? remaining[0])
        : remaining[rotate ? week % Math.max(1, remaining.length) : 0];
    return main && second && rest ? [main, second, rest] : [];
  });
  const moves = weeks[(p.cycle ?? 1) - 1] ?? [];
  return {
    version: "sample-2",
    weeks,
    reason,
    moves,
    eligible,
    week: moves.length
      ? Array.from({ length: p.days }, (_, i) => Math.floor((i * 7) / p.days))
      : [],
  };
}
