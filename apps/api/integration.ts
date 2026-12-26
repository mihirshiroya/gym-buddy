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
import { start } from "./server";
import { adult } from "./auth";
test("birthdays, ownership, withdrawal, and erasure", async () => {
  assert.throws(() => adult("2008-02-29", new Date("2026-02-28")));
  adult("2008-02-29", new Date("2026-03-01"));
  const { app, db } = await start(0, async (token) => token);
  const a = randomUUID(),
    b = randomUUID();
  const url = await app.getUrl();
  const request = (
    path: string,
    user: string,
    method = "GET",
    data?: unknown,
  ) =>
    fetch(url + "/v1/" + path, {
      method,
      headers: {
        authorization: "Bearer " + user,
        "Content-Type": "application/json",
        "idempotency-key": randomUUID(),
      },
      body: JSON.stringify(data),
    });
  try {
    for (const path of [
      "privacy/export",
      "entitlements",
      "entries/" + randomUUID(),
    ]) {
      const denied = await fetch(url + "/v1/" + path);
      assert.equal(denied.status, 401);
      assert.equal(denied.headers.get("cache-control"), "no-store");
    }
    const consent = {
      version: 1,
      training: true,
      nutrition: false,
      health: false,
      analytics: false,
    };
    const join = (dob: string) =>
      request("onboarding/complete", a, "POST", { dob, consent });
    assert.equal((await join("2020-01-01")).status, 403);
    assert.equal(
      (await db.query('SELECT id FROM "Member" WHERE subject=$1', [a]))
        .rowCount,
      0,
    );
    const res = await join("1995-01-01");
    assert.equal(res.status, 201);
    assert.equal(
      (await request("webhooks/billing", a, "POST", { plus: true })).status,
      401,
    );
    assert.equal((await (await request("entitlements", a)).json()).plus, false);
    const { id } = await res.json();
    const sync = () =>
      request("integrations/sync", a, "POST", {
        provider: "healthkit",
        device: "sample",
        externalId: "sample",
        observedAt: "2026-01-01T00:00:00Z",
        type: "steps",
        value: 120,
        origin: "external",
      });
    assert.equal((await sync()).status, 403);
    await request("consent", a, "POST", { ...consent, health: true });
    assert.equal((await sync()).status, 403);
    await transaction(db, (c) =>
      record(c, a, "fixture", "billing", {
        expires: Date.now() + 60000,
        grace: 0,
      }),
    );
    const first = await sync();
    assert.equal(first.status, 201);
    assert.deepEqual(await first.json(), await (await sync()).json());
    assert.equal((await request("integrations", a, "DELETE")).status, 200);
    assert.equal((await sync()).status, 403);
    assert.equal(
      (await (await request("privacy/export", a)).json()).some(
        (e: { kind: string }) => e.kind === "import",
      ),
      false,
    );
    assert.equal((await request("entries/" + id, b)).status, 404);
    assert.equal((await request("entries/" + id, a)).status, 200);
    assert.equal(
      (await request("consent", a, "POST", { ...consent, training: false }))
        .status,
      201,
    );
    await request("account", a, "DELETE");
    assert.deepEqual(await (await request("privacy/export", a)).json(), []);
  } finally {
    await db.query('DELETE FROM "Member" WHERE subject=$1', [a]);
    await app.close();
    await db.end();
  }
});
