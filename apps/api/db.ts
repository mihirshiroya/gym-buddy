import { Pool, PoolClient } from "pg";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ConflictException, NotFoundException } from "@nestjs/common";
import { z } from "zod";
export function connect() {
  const url = z
    .url({ protocol: /^postgres(ql)?$/ })
    .parse(process.env.DATABASE_URL);
  return new Pool({ connectionString: url, connectionTimeoutMillis: 4000 });
}
export async function transaction<T>(
  db: Pool,
  fn: (c: PoolClient) => Promise<T>,
) {
  const c = await db.connect();
  try {
    await c.query("BEGIN");
    const result = await fn(c);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export async function migrate(db: Pool) {
  const dir = join(__dirname, "prisma/migrations");
  await transaction(db, async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(300112)");
    await c.query(
      "CREATE TABLE IF NOT EXISTS migrations (name text primary key)",
    );
    for (const name of readdirSync(dir).sort()) {
      if (
        (
          await c.query(
            "INSERT INTO migrations VALUES ($1) ON CONFLICT DO NOTHING",
            [name],
          )
        ).rowCount
      )
        await c.query(readFileSync(join(dir, name, "migration.sql"), "utf8"));
    }
  });
}
export async function record(
  c: PoolClient,
  subject: string,
  key: string,
  kind: string,
  data: unknown,
) {
  const user = (
    await c.query('SELECT id FROM "Member" WHERE subject=$1 FOR UPDATE', [
      subject,
    ])
  ).rows[0];
  if (!user) throw new NotFoundException();
  const args = [user.id, key, kind, JSON.stringify(data)];
  const inserted = await c.query(
    'INSERT INTO "Entry" ("memberId","requestId",kind,data) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id',
    args,
  );
  if (inserted.rowCount) {
    await c.query('INSERT INTO "Audit"(action) VALUES($1)', [kind]);
    return inserted.rows[0];
  }
  const existing = await c.query(
    'SELECT id FROM "Entry" WHERE "memberId"=$1 AND "requestId"=$2 AND kind=$3 AND data=$4::jsonb',
    args,
  );
  if (!existing.rowCount) throw new ConflictException();
  return existing.rows[0];
}
import { ForbiddenException } from "@nestjs/common";
export async function permission(
  c: PoolClient,
  subject: string,
  purpose: "nutrition" | "training" | "health" | "analytics",
) {
  await c.query('SELECT id FROM "Member" WHERE subject=$1 FOR UPDATE', [
    subject,
  ]);
  const result = await c.query(
    `SELECT data FROM "Entry" JOIN "Member" ON "Member".id="memberId" WHERE subject=$1 AND kind='consent' ORDER BY created DESC LIMIT 1`,
    [subject],
  );
  if (result.rows[0]?.data[purpose] !== true) throw new ForbiddenException();
}
