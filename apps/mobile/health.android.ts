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
export async function readHealth(type: Metric, week = 0): Promise<Sample[]> {
  const recordType = records[type];
  if (!(await initialize())) throw Error();
  const permissions = await requestPermission([
    { accessType: "read", recordType },
  ]);
  if (!permissions.some((p) => p.recordType === recordType)) return [];
  if (!Number.isInteger(week) || week < 0 || week > 3) throw Error();
  const end = Date.now() - week * 604800000;
  const options = {
    pageToken: undefined as string | undefined,
    pageSize: 100,
    ascendingOrder: false,
    timeRangeFilter: {
      operator: "between" as const,
      startTime: new Date(end - 604800000).toISOString(),
      endTime: new Date(end).toISOString(),
    },
  };
  const samples: Sample[] = [];
  let count = 0;
  do {
    const result =
      recordType === "Steps"
        ? await readRecords("Steps", options)
        : recordType === "Weight"
          ? await readRecords("Weight", options)
          : recordType === "SleepSession"
            ? await readRecords("SleepSession", options)
            : await readRecords("ExerciseSession", options);
    count += result.records.length;
    if (count > 1000) throw Error("Too many records");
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
    options.pageToken = result.pageToken;
    if (options.pageToken && !result.records.length) throw Error();
  } while (options.pageToken);
  return samples;
}
export async function revokeHealth() {
  if (await initialize()) await revokeAllPermissions();
}
