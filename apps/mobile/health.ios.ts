import * as kit from "@kingstinct/react-native-healthkit";
import type { Metric, Sample } from "./health";
const identifiers = {
  steps: "HKQuantityTypeIdentifierStepCount",
  weightKg: "HKQuantityTypeIdentifierBodyMass",
  sleepMinutes: "HKCategoryTypeIdentifierSleepAnalysis",
  workoutMinutes: "HKWorkoutTypeIdentifier",
} as const;
export async function readHealth(type: Metric): Promise<Sample[]> {
  if (!(await kit.isHealthDataAvailable())) throw Error();
  await kit.requestAuthorization({ toRead: [identifiers[type]] });
  const options = {
    limit: 20,
    ascending: false,
    filter: {
      date: {
        startDate: new Date(Date.now() - 604800000),
        endDate: new Date(),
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
          ? (
              await kit.queryCategorySamples(identifiers.sleepMinutes, options)
            ).filter((s) => [1, 3, 4, 5].includes(s.value))
          : await kit.queryWorkoutSamples(options);
  return data.map((s) => ({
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
