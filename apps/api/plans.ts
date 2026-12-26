import type { PoolClient } from "pg";
import { z } from "zod";
import {
  samples,
  valid,
  type Exercise,
} from "../../packages/contracts/catalogue";
import { generate, type Profile } from "../../packages/engine";
import { screening } from "../../packages/safety";
export const check = z.strictObject({
  emergency: z.boolean(),
  positive: z.boolean(),
  pregnancy: z.boolean(),
  severity: z.number().int().min(0).max(10),
  limited: z.boolean(),
  sudden: z.boolean(),
  region: z.string().max(60),
});
export async function catalogue(c: PoolClient): Promise<Exercise[]> {
  const data = (
    await c.query('SELECT metadata FROM "Exercise" WHERE published ORDER BY id')
  ).rows
    .map((r) => r.metadata)
    .filter((e) => valid(e) && e.published === true);
  return !data.length &&
    process.env.GYM_SAMPLE_CATALOGUE === "1" &&
    process.env.NODE_ENV !== "production"
    ? samples
    : data;
}
export function prescription(
  profile: Profile,
  exercises: Exercise[],
  safety: z.infer<typeof check>,
) {
  const reason = screening(safety);
  const plan = generate(profile, reason === "clear" ? exercises : [], safety);
  return {
    profile,
    safety,
    version: plan.version,
    week: plan.week,
    reason,
    moves: plan.moves,
  };
}
