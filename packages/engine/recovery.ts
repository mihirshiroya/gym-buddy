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
