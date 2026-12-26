import { test } from "node:test";
import assert from "node:assert/strict";
import { connect, migrate, record, transaction } from "./db";
import { randomUUID } from "node:crypto";
test("concurrent retry returns one record; changed payload conflicts", async () => {
  const db = connect(),
    subject = randomUUID();
  try {
    await migrate(db);
    await db.query('INSERT INTO "Member"(subject) VALUES($1)', [subject]);
    const write = (n: number) =>
      transaction(db, (c) => record(c, subject, "retry", "test", { n }));
    const results = await Promise.all([write(1), write(1)]);
    assert.deepEqual(results[0], results[1]);
    await assert.rejects(write(2), /Conflict/);
    await assert.rejects(
      db.query('DELETE FROM "Audit" WHERE false'),
      /append only/,
    );
  } finally {
    await db.query('DELETE FROM "Member" WHERE subject=$1', [subject]);
    await db.end();
  }
});
