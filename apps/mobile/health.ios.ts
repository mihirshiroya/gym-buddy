import * as kit from "@kingstinct/react-native-healthkit";
import type { Metric, Sample } from "./health";
const identifiers = {
  steps: "HKQuantityTypeIdentifierStepCount",
  weightKg: "HKQuantityTypeIdentifierBodyMass",
  sleepMinutes: "HKCategoryTypeIdentifierSleepAnalysis",
  workoutMinutes: "HKWorkoutTypeIdentifier",
} as const;
export async function readHealth(type: Metric, week = 0): Promise<Sample[]> {
  if (!(await kit.isHealthDataAvailable())) throw Error();
  await kit.requestAuthorization({ toRead: [identifiers[type]] });
  if (!Number.isInteger(week) || week < 0 || week > 3) throw Error();
  const end = Date.now() - week * 604800000;
  const options = {
    limit: 1001,
    ascending: false,
    filter: {
      date: {
        startDate: new Date(end - 604800000),
        endDate: new Date(end),
      },
    },
  };
  const data =
    type === "steps"
      ? await kit.queryQuantitySamples(identifiers.steps, {
          ...options,
          unit: "count",
        })
      : type === "weightKg"
        ? await kit.queryQuantitySamples(identifiers.weightKg, {
            ...options,
            unit: "kg",
          })
        : type === "sleepMinutes"
          ? await kit.queryCategorySamples(identifiers.sleepMinutes, options)
          : await kit.queryWorkoutSamples(options);
  if (data.length > 1000) throw Error("Too many records");
  return data
    .filter((s) => !("value" in s) || [1, 3, 4, 5].includes(Number(s.value)))
    .map((s) => ({
      provider: "healthkit",
      device: "ios",
      externalId: s.uuid,
      observedAt: s.startDate.toISOString(),
      type,
      value:
        "quantity" in s
          ? s.quantity
          : (s.endDate.getTime() - s.startDate.getTime()) / 60000,
      origin: "external",
    }));
}
export async function revokeHealth() {
  /* HealthKit permissions can only be revoked in Apple Health. */
}
