import {
  ServiceUnavailableException,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { Pool, PoolClient } from "pg";
import { transaction, record } from "./db";
import { hasPlus } from "../../packages/config";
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
      event: z.object({
        id: z.string().min(1),
        app_user_id: z.string().min(1),
      }),
    })
    .parse(body);
  const token = process.env.REVENUECAT_API_KEY;
  if (!token) throw new ServiceUnavailableException();
  return transaction(db, async (c) => {
    const user = await c.query(
      'SELECT id,subject FROM "Member" WHERE id::text=$1 FOR UPDATE',
      [event.app_user_id],
    );
    if (!user.rowCount) return { ignored: true };
    const key = "billing:" + event.id;
    if (
      (
        await c.query(
          'SELECT id FROM "Entry" WHERE "memberId"=$1 AND "requestId"=$2',
          [user.rows[0].id, key],
        )
      ).rowCount
    )
      return { duplicate: true };
    const res = await request(
      "https://api.revenuecat.com/v1/subscribers/" +
        encodeURIComponent(event.app_user_id),
      {
        headers: { Authorization: "Bearer " + token },
        signal: AbortSignal.timeout(5000),
        redirect: "error",
      },
    );
    if (!res.ok) throw new ServiceUnavailableException();
    const plus = (await res.json()).subscriber.entitlements.plus;
    return record(c, user.rows[0].subject, key, "billing", {
      expires: Date.parse(plus?.expires_date) || 0,
      grace: Date.parse(plus?.grace_period_expires_date) || 0,
    });
  });
}
export async function entitled(c: Pool | PoolClient, subject: string) {
  const result = await c.query(
    `SELECT data FROM "Entry" JOIN "Member" ON "Member".id="memberId" WHERE subject=$1 AND kind='billing' ORDER BY created DESC LIMIT 1`,
    [subject],
  );
  return hasPlus(result.rows[0]?.data, Date.now());
}
export async function requirePlus(c: Pool | PoolClient, subject: string) {
  if (!(await entitled(c, subject))) throw new ForbiddenException();
}
