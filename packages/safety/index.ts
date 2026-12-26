export type Screen = {
  emergency: boolean;
  positive: boolean;
  pregnancy: boolean;
  clearedAt?: string;
  severity: number;
  sudden: boolean;
  limited: boolean;
  region: string;
};
export function screening(s: Screen) {
  if (s.emergency) return "emergency";
  if (s.limited || s.sudden || s.severity >= 7) return "stop";
  if (
    s.emergency !== false ||
    s.pregnancy !== false ||
    s.sudden !== false ||
    s.limited !== false ||
    !Number.isInteger(s.severity) ||
    s.severity < 0 ||
    (s.severity > 0 && !s.region?.trim())
  )
    return "blocked";
  if (
    s.positive !== false &&
    !(
      s.positive === true &&
      s.clearedAt &&
      Number.isFinite(Date.parse(s.clearedAt))
    )
  )
    return "blocked";
  return s.severity >= 4 ? "exclude" : s.severity ? "caution" : "clear";
}
