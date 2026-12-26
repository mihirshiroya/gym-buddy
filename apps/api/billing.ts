import {
  ServiceUnavailableException,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { Pool, PoolClient } from "pg";
import { transaction, record } from "./db";

export async function reconcile(
  db: Pool,
  auth: string,
  body: unknown,
  request = fetch,
) {
  const secret = process.env.REVENUECAT_WEBHOOK_AUTH;
  if (
    !secret ||
    !auth ||
    Buffer.byteLength(secret) !== Buffer.byteLength(auth) ||
    !timingSafeEqual(Buffer.from(secret), Buffer.from(auth))
  )
    throw new UnauthorizedException();
  const { event } = z
    .object({
      event: z.union([
        z.object({
          type: z.literal("TRANSFER"),
          id: z.string().min(1).max(200),
          transferred_from: z.array(z.string()).min(1).max(20),
          transferred_to: z.array(z.string()).min(1).max(20),
        }),
        z
          .object({
            id: z.string().min(1).max(200),
            app_user_id: z.string().min(1),
            type: z.string().optional(),
          })
          .refine((e) => e.type !== "TRANSFER"),
      ]),
    })
    .parse(body);
  const token = process.env.REVENUECAT_API_KEY;
  if (!token) throw new ServiceUnavailableException();
  return transaction(db, async (c) => {
    const ids =
      "app_user_id" in event
        ? [event.app_user_id]
        : [...event.transferred_from, ...event.transferred_to];
    const users = await c.query(
      'SELECT id,subject FROM "Member" WHERE id=ANY($1::uuid[]) ORDER BY id FOR UPDATE',
      [ids.filter((id) => z.uuid().safeParse(id).success)],
    );
    if (!users.rowCount) return { ignored: true };
    const updated = [];
    for (const user of users.rows) {
      const key = "billing:" + event.id;
      if (
        (
          await c.query(
            'SELECT id FROM "Entry" WHERE "memberId"=$1 AND "requestId"=$2',
            [user.id, key],
          )
        ).rowCount
      )
        continue;
      const res = await request(
        "https://api.revenuecat.com/v1/subscribers/" +
          encodeURIComponent(user.id),
        {
          headers: { Authorization: "Bearer " + token },
          signal: AbortSignal.timeout(5000),
          redirect: "error",
        },
      );
      if (!res.ok) throw new ServiceUnavailableException();
      const plus = (await res.json()).subscriber.entitlements.plus;
      updated.push(
        await record(c, user.subject, key, "billing", {
          expires: Date.parse(plus?.expires_date) || 0,
          grace: Date.parse(plus?.grace_period_expires_date) || 0,
        }),
      );
    }
    return { updated: updated.length, duplicate: !updated.length };
  });
}
export async function entitled(c: Pool | PoolClient, subject: string) {
  return (await expiration(c, subject)) > Date.now();
}
export async function expiration(c: Pool | PoolClient, subject: string) {
  const result = await c.query(
    `SELECT data FROM "Entry" JOIN "Member" ON "Member".id="memberId" WHERE subject=$1 AND kind='billing' ORDER BY created DESC LIMIT 1`,
    [subject],
  );
  const row = result.rows[0]?.data;
  return Math.max(row?.expires ?? 0, row?.grace ?? 0);
}
export async function requirePlus(c: Pool | PoolClient, subject: string) {
  if (!(await entitled(c, subject))) throw new ForbiddenException();
}
