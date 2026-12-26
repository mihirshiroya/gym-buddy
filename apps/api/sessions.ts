import {
  randomUUID,
  randomBytes,
  scrypt,
  createHash,
  timingSafeEqual,
} from "node:crypto";
import {
  ConflictException,
  UnauthorizedException,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { Pool, PoolClient } from "pg";
import { transaction, record } from "./db";
import { adult, consent } from "./auth";
import { z } from "zod";

const credentials = z.strictObject({
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{4,32}$/),
  password: z.string().min(15).max(128),
});
const digest = (token: string) => createHash("sha256").update(token).digest();
let active = 0;
async function derive(password: string, salt: Buffer) {
  if (active >= 4) throw new ServiceUnavailableException();
  active++;
  try {
    return await new Promise<Buffer>((resolve, reject) =>
      scrypt(
        password,
        salt,
        64,
        { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
        (err, key) => (err ? reject(err) : resolve(key)),
      ),
    );
  } finally {
    active--;
  }
}
async function issue(c: PoolClient, member: string) {
  const token = "gb_" + randomBytes(32).toString("base64url");
  await c.query("DELETE FROM sessions WHERE expires<=now()");
  await c.query("INSERT INTO sessions(digest,member_id) VALUES($1,$2)", [
    digest(token),
    member,
  ]);
  return { token, member, expiresAt: Date.now() + 7 * 86400000 };
}
export async function register(db: Pool, body: unknown) {
  const input = credentials.extend({ dob: z.iso.date(), consent }).parse(body);
  adult(input.dob);
  const salt = randomBytes(16),
    hash = await derive(input.password, salt);
  return transaction(db, async (c) => {
    const subject = "local:" + randomUUID();
    const member = (
      await c.query('INSERT INTO "Member"(subject) VALUES($1) RETURNING id', [
        subject,
      ])
    ).rows[0].id;
    const result = await c.query(
      "INSERT INTO credentials VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",
      [member, input.handle, salt, hash],
    );
    if (!result.rowCount) throw new ConflictException();
    await record(c, subject, randomUUID(), "consent", input.consent);
    return issue(c, member);
  });
}
export async function login(db: Pool, body: unknown) {
  const { handle, password } = credentials.parse(body);
  const user = (
    await db.query("SELECT * FROM credentials WHERE handle=$1", [handle])
  ).rows[0];
  const hash = await derive(password, user?.salt ?? randomBytes(16));
  if (!user || !timingSafeEqual(user.verifier, hash))
    throw new UnauthorizedException();
  return transaction(db, (c) => issue(c, user.member_id));
}
export async function session(db: Pool, token: string) {
  const row = (
    await db.query(
      'SELECT subject FROM sessions JOIN "Member" ON id=member_id WHERE digest=$1 AND expires>now()',
      [digest(token)],
    )
  ).rows[0];
  if (!row) throw new UnauthorizedException();
  return row.subject as string;
}
export async function logout(db: Pool, token: string) {
  await db.query("DELETE FROM sessions WHERE digest=$1", [digest(token)]);
  return { signedOut: true };
}
