export const premium = ["adapt", "health", "targets", "analytics"] as const;
export function hasPlus(
  record: { expires: number; grace: number } | undefined,
  now: number,
) {
  return !!record && Math.max(record.expires, record.grace) > now;
}
