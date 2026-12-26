export type Recovery = {
  pain: boolean;
  fatigue: boolean;
  misses: number;
  top: number;
  rir: number;
  gap: number;
  hours: number;
};
export function adjust(r: Recovery) {
  if (r.pain) return { reason: "pain", volume: 0, load: 0 };
  if (r.fatigue || r.gap >= 10 || r.hours < 48)
    return {
      reason: r.fatigue
        ? "fatigue"
        : r.gap >= 10
          ? "re-entry"
          : "recent effort",
      volume: 0.75,
      load: 1,
    };
  if (r.misses >= 2) return { reason: "missed twice", load: 0.95, volume: 1 };
  if (!r.misses && r.top >= 2 && r.rir >= 1)
    return { reason: "top of range twice", load: 1.025, volume: 1 };
  return { reason: "repeat", load: 1, volume: 1 };
}

type Lift = {
  move: string;
  reps: number;
  kg: number;
  rir?: number;
  rpe?: number;
};
export type Session = {
  date: string;
  minutes: number;
  outcome?: string;
  effort?: string;
  sets?: Lift[];
};
// Use calendar days for en-GB workout labels, including on Hermes.
export function dayNumber(label: string) {
  const [day, month, year] = label.split(" ");
  const m = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
    .split(" ")
    .indexOf(month?.slice(0, 3));
  if (m < 0 || !year || !day) return NaN;
  const stamp = Date.UTC(+year, m, +day);
  return new Date(stamp).getUTCMonth() === m ? stamp / 86400000 : NaN;
}
export function nextTarget(
  logs: Session[],
  today: string,
  name: string,
  regionMoves: string[],
  ready: boolean,
  weighted: boolean,
) {
  const now = dayNumber(today);
  const history = logs
    .filter((l) => l.outcome !== "skipped")
    .map((l) => ({
      ...l,
      age: now - dayNumber(l.date),
      work: l.sets?.filter((s) => s.move === name) ?? [],
    }))
    .sort((a, b) => a.age - b.age);
  const [last, prior] = history.filter((l) => l.work.length);
  if (!last || history.some((l) => !Number.isFinite(l.age) || l.age < 0))
    return;
  const kg = last.work[0].kg;
  if ((kg > 0 && !weighted) || last.work.some((s) => s.kg !== kg)) return;
  const pair = [last, prior].filter(
    (l) => l && l.work.every((s) => s.kg === kg),
  );
  const misses = pair.every((l) => l.work.some((s) => s.reps < 8))
    ? pair.length
    : 0;
  const top =
    pair.length === 2 &&
    prior.age > last.age &&
    prior.age - last.age < 10 &&
    last.work.length >= prior.work.length &&
    pair.every(
      (l) =>
        l.effort !== "Hard" &&
        (!l.outcome || l.outcome === "complete") &&
        l.work.every(
          (s) => s.reps >= 12 && (s.rir ?? 0) >= 1 && (s.rpe ?? 0) < 9,
        ),
    );
  const recent = history.some(
    (l) =>
      l.age <= 2 &&
      l.sets?.some(
        (s) =>
          regionMoves.includes(s.move) &&
          (l.effort === "Hard" || (s.rpe ?? 0) >= 9 || s.rir === 0),
      ),
  );
  const returning =
    last.age >= 10 ||
    history.some((l, i) => l.age < 7 && history[i + 1]?.age - l.age >= 10);
  const decision = adjust({
    pain: false,
    fatigue: !ready,
    misses,
    top: top ? 2 : 0,
    rir: 1,
    gap: returning ? 10 : 0,
    hours: recent ? 0 : 48,
  });
  const base = Math.min(12, ...last.work.map((s) => s.reps));
  const ceiling =
    Math.min(
      ...history
        .filter((l) => l.age <= 28)
        .flatMap((l) => l.work.map((s) => s.kg).filter(Boolean)),
    ) * 1.1;
  const up = decision.load > 1;
  const target =
    Math.floor(
      Math.min(999.99, kg * decision.load, up ? ceiling : Infinity) * 100 +
        1e-7,
    ) / 100;
  return {
    reason: !ready
      ? "Check recovery before progressing"
      : up && kg > 0 && target <= kg
        ? "Four-week load cap"
        : decision.reason,
    kg: up ? Math.max(kg, target) : target,
    reps: Math.max(
      1,
      Math.floor(base * decision.volume) +
        (kg === 0 ? (up ? 1 : decision.load < 1 ? -1 : 0) : 0),
    ),
  };
}

export function trends(logs: Session[], today: string) {
  const end = dayNumber(today);
  const weeks = Array.from({ length: 4 }, () => ({
    minutes: 0,
    complete: 0,
    partial: 0,
    skipped: 0,
    sets: 0,
    reps: 0,
    volume: 0,
    hard: 0,
    active: new Set<number>(),
  }));
  for (const log of logs) {
    const day = dayNumber(log.date);
    const w = weeks[Math.floor((end - day) / 7)];
    if (!w) continue;
    if (log.outcome === "skipped") {
      w.skipped++;
      continue;
    }
    w.active.add(day);
    w[log.outcome === "partial" ? "partial" : "complete"]++;
    w.minutes += log.minutes;
    if (log.effort === "Hard") w.hard++;
    for (const set of log.sets ?? []) {
      w.sets++;
      w.reps += set.reps;
      w.volume += Math.round(set.kg * 100) * set.reps;
    }
  }
  return weeks.map(({ active, volume, ...rest }) => ({
    ...rest,
    days: active.size,
    volume: volume / 100,
  }));
}
