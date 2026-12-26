import { screening, type Screen } from "../safety/index.ts";
import { valid, type Exercise } from "../contracts/catalogue.ts";
export type Profile = {
  goal: string;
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
          (!p.seated || e.seated) &&
          !p.avoid.includes(e.id) &&
          e.impact === "low" &&
          (reason !== "exclude" || e.region !== s.region),
      )
    : [];
  const rank = (e: Exercise) =>
    e.pattern === p.goal ? 0 : e.pattern === "mobility" ? 1 : 2;
  eligible.sort(
    (a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  const active = eligible.filter((e) => e.pattern !== "rest"),
    rest = eligible.find((e) => e.pattern === "rest");
  const moves = active.length >= 2 && rest ? [active[0], active[1], rest] : [];
  return {
    version: "sample-1",
    reason,
    moves,
    eligible,
    week: moves.length
      ? Array.from({ length: p.days }, (_, i) => Math.floor((i * 7) / p.days))
      : [],
  };
}
