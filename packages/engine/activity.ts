const targets = new Map<string, string[]>([
  ["Easy march", ["quadriceps", "calves"]],
  ["Shoulder rolls", ["trapezius"]],
  ["Heel taps", ["tibialis"]],
  ["Hand circles", ["forearm"]],
  ["Side steps", ["gluteal", "adductors"]],
  ["Band pull", ["upper-back", "deltoids"]],
  ["Ankle circles", ["tibialis", "calves"]],
  ["Palm press", ["chest"]],
  ["Dumbbell row", ["upper-back", "biceps"]],
  ["Dumbbell curl", ["biceps"]],
  ["Hammer curl", ["biceps", "forearm"]],
  ["Dumbbell squat", ["quadriceps", "gluteal"]],
  ["Bodyweight squat", ["quadriceps", "gluteal"]],
  ["Lateral raise", ["deltoids"]],
  ["Front raise", ["deltoids"]],
  ["Shoulder press", ["deltoids", "triceps"]],
  ["Calf raise", ["calves"]],
  ["Hip hinge", ["hamstring", "gluteal"]],
  ["Romanian deadlift", ["gluteal", "hamstring"]],
  ["Wall push-up", ["chest", "triceps"]],
  ["Band curl", ["biceps"]],
  ["Seated knee extension", ["quadriceps"]],
  ["Chest squeeze", ["chest"]],
  ["Standing knee lift", ["abs", "quadriceps"]],
  ["Seated march", ["quadriceps", "abs"]],
  ["Step touch", ["gluteal", "calves"]],
  ["Triceps kickback", ["triceps"]],
  ["Reverse fly", ["upper-back", "deltoids"]],
  ["Overhead reach", ["deltoids"]],
  ["Standing leg curl", ["hamstring"]],
]);
export type ActivityLog = {
  date: string;
  outcome?: string;
  sets?: { move: string }[];
};
export function activity(logs: ActivityLog[], dates: string[]) {
  const days = new Set(dates);
  const groups = new Map<
    string,
    { weight: number; moves: Map<string, number> }
  >();
  let total = 0,
    unknown = 0;
  for (const log of logs) {
    if (!days.has(log.date) || log.outcome === "skipped") continue;
    for (const { move } of log.sets ?? []) {
      if (move === "Cool down") continue;
      const muscles = targets.get(move);
      if (!muscles) {
        unknown++;
        continue;
      }
      total++;
      for (const slug of muscles) {
        const item = groups.get(slug) ?? {
          weight: 0,
          moves: new Map<string, number>(),
        };
        item.weight += 1 / muscles.length;
        item.moves.set(move, (item.moves.get(move) ?? 0) + 1);
        groups.set(slug, item);
      }
    }
  }
  return {
    total,
    unknown,
    groups: Array.from(groups, ([slug, g]) => ({
      slug,
      moves: Array.from(g.moves),
      share: g.weight / total,
    })).sort((a, b) => b.share - a.share),
  };
}
