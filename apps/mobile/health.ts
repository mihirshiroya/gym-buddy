export type Metric = "steps" | "weightKg" | "sleepMinutes" | "workoutMinutes";
export type Sample = {
  provider: "healthkit" | "health-connect";
  device: string;
  externalId: string;
  observedAt: string;
  type: Metric;
  value: number;
  origin: "external";
};
export function readHealth(metric: Metric, week = 0): Promise<Sample[]> {
  return Promise.reject(
    new Error(metric + " unavailable on web for week " + week),
  );
}
export async function revokeHealth() {}
