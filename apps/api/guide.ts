import { z } from "zod";
import type { Pool } from "pg";
import { permission, transaction, record } from "./db";
import { entitled } from "./billing";
import { answer } from "../../packages/safety/coach";
const intents = {
  plan: "why this plan",
  short: "short session",
  rest: "how to rest",
};
const config = z.object({
  COACH_URL: z.url({ protocol: /^https$/ }),
  COACH_TOKEN: z.string().min(1),
  COACH_MODEL: z.string().min(1),
  COACH_MONTHLY_REQUESTS: z.coerce.number().int().positive(),
});
export function coachEnabled() {
  return (
    process.env.COACH_ENABLED === "1" && config.safeParse(process.env).success
  );
}
export async function guide(
  db: Pool,
  subject: string,
  body: unknown,
  key: string,
  request = fetch,
) {
  const { message, allowAI } = z
    .strictObject({
      message: z.string().trim().min(1).max(500),
      allowAI: z.boolean().default(false),
    })
    .parse(body);
  const fixed = answer(message);
  const offline = { ...fixed, source: "offline" };
  if (!allowAI || !coachEnabled() || fixed.kind !== "unavailable")
    return offline;
  // The provider only receives allowlisted fitness concepts, never arbitrary user text.
  const concepts = [
    ...new Set(
      message
        .toLowerCase()
        .match(
          /\b(plan|time|short|quick|today|schedule|busy|travel|equipment|rest|break|pause|tired|recover|minutes|session|why|reduce|workout|goal)\b/g,
        ) ?? [],
    ),
  ];
  if (!concepts.length) return offline;
  const env = config.parse(process.env);
  const reserved = await transaction(db, async (c) => {
    await permission(c, subject, "training");
    await c.query("SELECT pg_advisory_xact_lock(500115)");
    const limit = (await entitled(c, subject)) ? 50 : 5;
    const totals = (
      await c.query(
        `SELECT count(*) FILTER (WHERE subject=$1 AND created>=date_trunc('day',now(),'UTC')) AS today,count(*) AS month FROM "Entry" JOIN "Member" ON "Member".id="memberId" WHERE kind='coach-call' AND created>=date_trunc('month',now(),'UTC')`,
        [subject],
      )
    ).rows[0];
    if (
      Number(totals.today) >= limit ||
      Number(totals.month) >= env.COACH_MONTHLY_REQUESTS
    )
      return false;
    if (
      (
        await c.query(
          'SELECT 1 FROM "Entry" JOIN "Member" ON "Member".id="memberId" WHERE subject=$1 AND "requestId"=$2',
          [subject, key],
        )
      ).rowCount
    )
      return false;
    await record(c, subject, z.uuid().parse(key), "coach-call", {});
    return true;
  });
  if (!reserved)
    return {
      ...offline,
      message:
        "The guide limit has been reached. Offline answers are still available.",
    };
  try {
    const response = await request(env.COACH_URL, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.COACH_TOKEN,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      body: JSON.stringify({
        model: env.COACH_MODEL,
        max_tokens: 8,
        messages: [
          {
            role: "system",
            content:
              "Classify the question into one keyword: plan, short, rest, unknown. Return just the keyword.",
          },
          { role: "user", content: concepts.join(" ") },
        ],
      }),
    });
    if (!response.ok) return offline;
    const topic = z
      .enum(["short", "plan", "rest"])
      .parse((await response.json()).choices[0].message.content.trim());
    return { ...answer(intents[topic]), source: "ai-routed" };
  } catch {
    return offline;
  }
}
