import { nutrition } from "./foods";
import { catalogue, check, prescription } from "./plans";
import { z } from "zod";
import type { Pool } from "pg";
import { NotFoundException } from "@nestjs/common";
import { record, permission, transaction } from "./db";
import { entitled, expiration } from "./billing";
const text = z.string().trim().min(1).max(100);
const set = z.strictObject({
  move: text,
  rir: z.number().int().min(0).max(10).optional(),
  rpe: z.number().int().min(1).max(10).optional(),
  seconds: z.number().int().min(0).max(999999).optional(),
  metres: z.number().int().min(0).max(999999).optional(),
  group: z.string().max(20).optional(),
  note: z.string().max(140).optional(),
  reps: z.number().int().min(1).max(999),
  kg: z.number().min(0).max(1000),
});
const workout = z.strictObject({
  date: text,
  outcome: z.enum(["partial", "complete", "skipped"]).optional(),
  minutes: z.number().int().min(0).max(360),
  effort: z.enum(["Easy", "Moderate", "Hard", "Partial", "Skipped"]),
  sets: z.array(set).max(250),
});
const food = z.strictObject({
  meal: z.enum(["Breakfast", "Lunch", "Dinner", "Snacks"]).optional(),
  parts: z
    .array(
      z.strictObject({ name: text, grams: z.number().positive().max(2000) }),
    )
    .max(30)
    .optional(),
  servings: z.number().positive().max(10).optional(),
  day: text,
  name: text,
  portion: text,
  label: z
    .strictObject({ productId: text, source: text, nutrients: nutrition })
    .optional(),
});
export const profile = z.strictObject({
  minutes: z.number().int().min(3).max(90).optional(),
  focus: z.enum(["strength", "consistency", "cardio", "mobility"]).optional(),
  level: z.enum(["new", "returning", "regular"]).optional(),
  travel: z.boolean().optional(),
  experience: z.enum(["new", "regular"]).optional(),
  cycle: z.number().int().min(1).max(4).optional(),
  priority: z.enum(["consistent", "variety"]).optional(),
  goal: z.enum(["strength", "cardio", "mobility"]),
  seated: z.boolean(),
  equipment: z
    .array(z.enum(["none", "band", "weights", "machine"]))
    .min(1)
    .max(4),
  avoid: z.array(text).max(100),
  days: z.number().int().min(2).max(5),
});
const change = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("kitchen"),
    data: z.strictObject({
      saved: z.array(text).max(500),
      diet: z.enum(["All", "Vegan", "Vegetarian"]),
      goal: z.number().int().positive().max(20000).optional(),
      exclude: z.array(text).max(50),
    }),
  }),
  z.strictObject({
    kind: z.literal("pain"),
    data: z.strictObject({
      severity: z.number().int().min(1).max(10),
      region: text.max(60),
      sudden: z.boolean(),
      limited: z.boolean(),
    }),
  }),
  z.strictObject({
    kind: z.literal("readiness"),
    data: z.strictObject({
      fatigue: z.boolean(),
      gap: z.boolean(),
      recent: z.boolean(),
    }),
  }),
  z.strictObject({
    kind: z.literal("screen"),
    data: z.strictObject({ answers: check, profile }),
  }),
  z.strictObject({ kind: z.literal("workout"), data: workout }),
  z.strictObject({ kind: z.literal("food"), data: food }),
  z.strictObject({ kind: z.literal("profile"), data: profile }),
  z.strictObject({
    kind: z.literal("remove"),
    data: z.strictObject({
      kind: z.enum(["workout", "food"]),
      ids: z.array(z.uuid()).min(1).max(500),
    }),
  }),
]);
export async function apply(
  db: Pool,
  subject: string,
  key: string,
  body: unknown,
) {
  const input = change.parse(body);
  const id = z.uuid().parse(key);
  return transaction(db, async (c) => {
    if (input.kind !== "remove")
      await permission(
        c,
        subject,
        ["food", "kitchen"].includes(input.kind) ? "nutrition" : "training",
      );
    if (input.kind === "screen") {
      const existing = (
        await c.query(
          'SELECT data FROM "Entry" JOIN "Member" ON "memberId"="Member".id WHERE subject=$1 AND "requestId"=$2 AND kind=$3',
          [subject, id, "screen"],
        )
      ).rows[0];
      const plan =
        existing?.data.plan ??
        prescription(
          input.data.profile,
          (await holds(c, subject)).length ? [] : await catalogue(c),
          input.data.answers,
        );
      return record(c, subject, id, "screen", { ...input.data, plan });
    }
    const receipt = await record(c, subject, id, input.kind, input.data);
    if (
      input.kind === "readiness" &&
      !(await holds(c, subject)).length &&
      (await entitled(c, subject))
    ) {
      const { fatigue, gap, recent } = input.data;
      return {
        ...receipt,
        adjustment: {
          reduce: fatigue || gap || recent,
          reason: fatigue
            ? "high fatigue"
            : gap
              ? "a training break"
              : "recent hard effort",
        },
      };
    }
    if (input.kind === "remove") {
      // Retain the original request key as a tombstone so a late retry cannot resurrect data.
      await c.query(
        `UPDATE "Entry" SET data='{}',kind='removed' WHERE "memberId"=(SELECT id FROM "Member" WHERE subject=$1) AND kind=$2 AND "requestId"=ANY($3::text[])`,
        [subject, input.data.kind, input.data.ids],
      );
    }
    return receipt;
  });
}
export async function state(db: Pool, subject: string) {
  return transaction(db, async (c) => {
    const member = (
      await c.query('SELECT id FROM "Member" WHERE subject=$1 FOR SHARE', [
        subject,
      ])
    ).rows[0];
    if (!member) throw new NotFoundException();
    const rows = (
      await c.query(
        `SELECT kind,data,"requestId" AS id FROM "Entry" WHERE "memberId"=$1 AND kind IN ('consent','workout','food','profile','screen','kitchen') ORDER BY created DESC,id DESC`,
        [member.id],
      )
    ).rows;
    const list = (kind: string) =>
      rows.filter((r) => r.kind === kind).map((r) => ({ ...r.data, id: r.id }));
    const consent = rows.find((r) => r.kind === "consent")?.data;
    return {
      holds: await holds(c, subject),
      plusUntil: await expiration(c, subject),
      member: member.id,
      catalogue: await catalogue(c),
      lastPlan: rows.find((r) => r.kind === "screen")?.data.plan ?? null,
      plus: await entitled(c, subject),
      consent,
      workouts: list("workout"),
      foods: list("food"),
      kitchen: rows.find((r) => r.kind === "kitchen")?.data ?? null,
      profile: rows.find((r) => r.kind === "profile")?.data ?? null,
    };
  });
}

import { ForbiddenException } from "@nestjs/common";
import type { PoolClient } from "pg";
export async function holds(c: PoolClient, subject: string): Promise<string[]> {
  const rows = await c.query(
    `SELECT e."requestId" FROM "Entry" e JOIN "Member" m ON m.id=e."memberId" WHERE m.subject=$1 AND
 ((e.kind='pain' AND (e.data->'severity'>='4'::jsonb OR e.data->'sudden'='true' OR e.data->'limited'='true'))
 OR (e.kind='screen' AND e.data->'plan'->>'reason'<>'clear'))
 AND NOT EXISTS (SELECT 1 FROM "Entry" r WHERE r."memberId"=m.id AND r.kind='clearance' AND r.data->>'report'=e."requestId")`,
    [subject],
  );
  return rows.rows.map((r) => r.requestId);
}
export async function clearReport(
  db: Pool,
  reviewer: string,
  key: string,
  input: unknown,
) {
  if (
    !reviewer ||
    reviewer.startsWith("local:") ||
    reviewer !== process.env.CLEARANCE_REVIEWER_UID
  )
    throw new ForbiddenException();
  const { member, report, reference } = z
    .strictObject({ member: z.uuid(), report: z.uuid(), reference: z.uuid() })
    .parse(input);
  return transaction(db, async (c) => {
    const subject = (
      await c.query('SELECT subject FROM "Member" WHERE id=$1 FOR UPDATE', [
        member,
      ])
    ).rows[0]?.subject;
    if (!subject || subject === reviewer) throw new ForbiddenException();
    await permission(c, subject, "training");
    const request = z.uuid().parse(key);
    if (
      !(await holds(c, subject)).includes(report) &&
      !(
        await c.query(
          'SELECT 1 FROM "Entry" WHERE "memberId"=$1 AND "requestId"=$2 AND kind=$3',
          [member, request, "clearance"],
        )
      ).rowCount
    )
      throw new NotFoundException();
    return record(c, subject, request, "clearance", {
      report,
      reference,
      reviewer,
    });
  });
}
