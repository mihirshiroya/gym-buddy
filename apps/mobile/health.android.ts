import {
  initialize,
  requestPermission,
  readRecords,
  revokeAllPermissions,
} from "react-native-health-connect";
import type { Metric, Sample } from "./health";
const records = {
  steps: "Steps",
  weightKg: "Weight",
  sleepMinutes: "SleepSession",
  workoutMinutes: "ExerciseSession",
} as const;
export async function readHealth(type: Metric): Promise<Sample[]> {
  const recordType = records[type];
  if (!(await initialize())) throw Error();
  const permissions = await requestPermission([
    { accessType: "read", recordType },
  ]);
  if (!permissions.some((p) => p.recordType === recordType)) return [];
  const options = {
    pageSize: 20,
    ascendingOrder: false,
    timeRangeFilter: {
      operator: "between" as const,
      startTime: new Date(Date.now() - 604800000).toISOString(),
      endTime: new Date().toISOString(),
    },
  };
  const result =
    recordType === "Steps"
      ? await readRecords("Steps", options)
      : recordType === "Weight"
        ? await readRecords("Weight", options)
        : recordType === "SleepSession"
          ? await readRecords("SleepSession", options)
          : await readRecords("ExerciseSession", options);
  const samples: Sample[] = [];
  for (const r of result.records) {
    if (!r.metadata?.id) continue;
    const observedAt = new Date(
      "time" in r ? r.time : r.startTime,
    ).toISOString();
    const value =
      "count" in r
        ? r.count
        : "weight" in r
          ? r.weight.inKilograms
          : (Date.parse(r.endTime) - Date.parse(r.startTime)) / 60000;
    samples.push({
      provider: "health-connect",
      device: r.metadata.dataOrigin ?? "android",
      externalId: r.metadata.id,
      observedAt,
      type,
      value,
      origin: "external",
    });
  }
  return samples;
}
export async function revokeHealth() {
  if (await initialize()) await revokeAllPermissions();
}
