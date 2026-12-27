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
    const access = await (await request("entitlements", a)).json();
    assert.equal(access.plus, false);
    assert.equal(access.plusUntil, 0);
    const usage = () =>
      request("analytics", a, "POST", { event: "library_open" });
    assert.equal((await usage()).status, 403);
    await request("consent", a, "POST", { ...consent, analytics: true });
    assert.equal((await usage()).status, 201);
    assert.equal(
      (
        await request("analytics", a, "POST", {
          event: "library_open",
          weight: 82,
        })
      ).status,
      400,
    );
    assert.equal(
      (await request("analytics", a, "POST", { event: "my text" })).status,
      400,
    );
    await request("consent", a, "POST", consent);
    assert.equal((await usage()).status, 403);
    assert.equal(
      (await (await request("privacy/export", a)).json()).some(
        (r: { kind: string }) => r.kind === "analytics",
      ),
      false,
    );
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
    assert.equal((await (await request("integrations", a)).json())[0].count, 1);
    const entry = {
      provider: "healthkit",
      device: "sample",
      externalId: "paged",
      observedAt: "2026-01-01T00:00:00Z",
      type: "steps",
      value: 12,
      origin: "external",
    };
    const send = (batch: unknown[]) =>
      request("integrations/sync", a, "POST", batch);
    assert.equal(
      (await send([entry, entry, { ...entry, origin: "gym-buddy" }])).status,
      201,
    );
    assert.equal(
      (
        await send([
          { ...entry, externalId: "other" },
          { ...entry, value: 32 },
        ])
      ).status,
      409,
    );
    assert.equal((await send(Array(101).fill(entry))).status, 400);
    assert.equal((await (await request("integrations", a)).json())[0].count, 2);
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
test("real session lifecycle, adult gate, login, token expiry and cascade", async () => {
  const { app, db } = await start(0);
  const url = (await app.getUrl()) + "/v1/";
  const account = {
    handle: "a" + randomUUID().slice(0, 8),
    password: randomUUID(),
  };
  const consent = {
    version: 1,
    training: true,
    health: false,
    nutrition: true,
    analytics: false,
  };
  const send = (path: string, body: unknown, token = "", method = "POST") =>
    fetch(url + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
        "Idempotency-Key": randomUUID(),
      },
      body: JSON.stringify(body),
    });
  try {
    const join = (dob: string) =>
      send("auth/register", { ...account, consent, dob });
    assert.equal((await join("2020-01-01")).status, 403);
    const res = await join("1990-01-01");
    assert.equal(res.status, 201);
    const { token, member } = await res.json();
    assert.equal((await join("1990-01-01")).status, 409);
    assert.equal(
      (await send("auth/login", { ...account, password: randomUUID() })).status,
      401,
    );
    assert.equal((await send("auth/logout", {}, token)).status, 201);
    assert.equal(
      (await send("privacy/export", undefined, token, "GET")).status,
      401,
    );
    const signIn = async () =>
      (await (await send("auth/login", account)).json()).token;
    const second = await signIn();
    await db.query("UPDATE sessions SET expires=now() WHERE member_id=$1", [
      member,
    ]);
    assert.equal(
      (await send("privacy/export", undefined, second, "GET")).status,
      401,
    );
    const old = await signIn();
    const backup = async () =>
      (
        await (
          await send("auth/backup", { password: account.password }, old)
        ).json()
      ).code;
    const firstCode = await backup(),
      code = await backup();
    const reset = { handle: account.handle, password: randomUUID(), code };
    assert.equal(
      (await send("auth/recover", { ...reset, code: firstCode })).status,
      401,
    );
    const responses = await Promise.all([
      send("auth/recover", reset),
      send("auth/recover", reset),
    ]);
    assert.deepEqual(responses.map((r) => r.status).sort(), [201, 401]);
    const third = (await responses.find((r) => r.ok)!.json()).token;
    assert.equal(
      (await send("privacy/export", undefined, old, "GET")).status,
      401,
    );
    assert.equal((await send("auth/login", account)).status, 401);
    assert.equal(
      (await send("auth/login", { ...account, password: reset.password }))
        .status,
      201,
    );
    assert.equal(
      (await send("account", undefined, third, "DELETE")).status,
      200,
    );
    for (const t of ["credentials", "sessions"])
      assert.equal(
        (await db.query("SELECT 1 FROM " + t + " WHERE member_id=$1", [member]))
          .rowCount,
        0,
      );
  } finally {
    await db.query(
      'DELETE FROM "Member" WHERE id IN (SELECT member_id FROM credentials WHERE handle=$1)',
      [account.handle],
    );
    await app.close();
    await db.end();
  }
});
import { apply, state } from "./sync";
test("two accounts, offline retries, deletion replay and consent", async () => {
  const db = connect(),
    a = randomUUID(),
    b = randomUUID(),
    key = randomUUID();
  const entry = {
    kind: "workout",
    data: {
      date: "12 May 2026",
      minutes: 6,
      effort: "Easy",
      sets: [{ move: "March", kg: 0, reps: 10 }],
    },
  };
  try {
    await migrate(db);
    for (const subject of [a, b])
      await transaction(db, async (c) => {
        await c.query('INSERT INTO "Member"(subject) VALUES($1)', [subject]);
        await record(c, subject, randomUUID(), "consent", {
          training: true,
          nutrition: false,
        });
      });
    await Promise.all([apply(db, a, key, entry), apply(db, a, key, entry)]);
    assert.equal((await state(db, a)).workouts.length, 1);
    assert.deepEqual((await state(db, b)).workouts, []);
    await assert.rejects(
      apply(db, a, randomUUID(), {
        kind: "food",
        data: { name: "Dal", portion: "1", day: "today" },
      }),
      /Forbidden/,
    );
    const del = { kind: "remove", data: { kind: "workout", ids: [key] } };
    await apply(db, b, randomUUID(), del);
    assert.equal((await state(db, a)).workouts.length, 1);
    await apply(db, a, randomUUID(), del);
    await assert.rejects(apply(db, a, key, entry), /Conflict/);
    assert.deepEqual((await state(db, a)).workouts, []);
    await assert.rejects(apply(db, a, randomUUID(), { ...entry, plus: true }));
  } finally {
    await db.query('DELETE FROM "Member" WHERE subject=ANY($1)', [[a, b]]);
    await db.end();
  }
});
import { prescription } from "./plans";
import { samples } from "../../packages/contracts/catalogue";
test("blocked or urgent check-ins never create prescriptions", () => {
  const p = {
    days: 3,
    goal: "cardio",
    seated: false,
    equipment: ["none"],
    avoid: [],
  };
  const s = {
    positive: false,
    pregnancy: false,
    emergency: false,
    severity: 0,
    limited: false,
    sudden: false,
    region: "",
  };
  assert.equal(prescription(p, samples, s).moves.length, 3);
  for (const override of [
    { pregnancy: true },
    { positive: true },
    { emergency: true },
    { severity: 1, region: "legs" },
  ])
    assert.deepEqual(prescription(p, samples, { ...s, ...override }).moves, []);
  assert.deepEqual(prescription(p, [], s).moves, []);
});
test("editor access, publication guard, version conflicts and unpublish", async () => {
  const editor = randomUUID(),
    id = randomUUID(),
    old = process.env.CATALOGUE_EDITOR_UID;
  process.env.CATALOGUE_EDITOR_UID = editor;
  const { app, db } = await start(0, async (s) => s);
  const url = (await app.getUrl()) + "/v1/";
  const update = (
    version: number,
    published: boolean,
    licence = "original",
    subject = editor,
  ) =>
    fetch(url + "admin/exercises", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + subject,
        "Content-Type": "application/json",
        "Idempotency-Key": randomUUID(),
      },
      body: JSON.stringify({
        version,
        exercise: { ...samples[0], id, published, licence },
      }),
    });
  const visible = async () =>
    (await (await fetch(url + "exercises")).json()).some(
      (e: { id: string }) => e.id === id,
    );
  try {
    await db.query('INSERT INTO "Member"(subject) VALUES($1)', [editor]);
    assert.equal((await update(1, true, "original", randomUUID())).status, 403);
    assert.equal((await update(1, true, "")).status, 400);
    assert.equal((await update(1, false)).status, 201);
    assert.equal(await visible(), false);
    assert.equal((await update(2, true)).status, 201);
    assert.equal(await visible(), true);
    assert.equal((await update(2, false)).status, 409);
    assert.equal((await update(3, false)).status, 201);
    assert.equal(await visible(), false);
  } finally {
    if (old) process.env.CATALOGUE_EDITOR_UID = old;
    else delete process.env.CATALOGUE_EDITOR_UID;
    await db.query('DELETE FROM "Exercise" WHERE id=$1', [id]);
    await db.query('DELETE FROM "Member" WHERE subject=$1', [editor]);
    await app.close();
    await db.end();
  }
});
import { reconcile, entitled } from "./billing";
test("store reconciliation uses member ID and provider state, including replay and expiry", async () => {
  const db = connect(),
    subject = randomUUID(),
    auth = randomUUID(),
    receiver = randomUUID();
  const oldAuth = process.env.REVENUECAT_WEBHOOK_AUTH,
    oldKey = process.env.REVENUECAT_API_KEY;
  process.env.REVENUECAT_WEBHOOK_AUTH = auth;
  process.env.REVENUECAT_API_KEY = randomUUID();
  try {
    await migrate(db);
    const member = (
      await db.query('INSERT INTO "Member"(subject) VALUES($1) RETURNING id', [
        subject,
      ])
    ).rows[0].id;
    let active = true,
      calls = 0;
    const provider = async () => {
      calls++;
      return Response.json({
        subscriber: {
          entitlements: active
            ? {
                plus: {
                  expires_date: new Date(Date.now() + 60000).toISOString(),
                },
              }
            : {},
        },
      });
    };
    const event = { event: { app_user_id: member, id: randomUUID() } };
    await reconcile(db, auth, event, provider);
    assert.equal(await entitled(db, subject), true);
    await reconcile(db, auth, event, provider);
    assert.equal(calls, 1);
    const destination = (
      await db.query('INSERT INTO "Member"(subject) VALUES($1) RETURNING id', [
        receiver,
      ])
    ).rows[0].id;
    const transfer = {
      event: {
        type: "TRANSFER",
        id: randomUUID(),
        transferred_from: [member],
        transferred_to: [destination, "$RCAnonymousID:example"],
      },
    };
    const transferProvider = async (url: unknown) => {
      active = String(url).endsWith(destination);
      return provider();
    };
    await reconcile(db, auth, transfer, transferProvider);
    assert.equal(await entitled(db, subject), false);
    assert.equal(await entitled(db, receiver), true);
    const before = calls;
    await reconcile(db, auth, transfer, transferProvider);
    assert.equal(calls, before);
    active = false;
    await reconcile(
      db,
      auth,
      {
        event: {
          type: "CANCELLATION",
          id: randomUUID(),
          app_user_id: destination,
        },
      },
      provider,
    );
    assert.equal(await entitled(db, receiver), false);
    active = false;
    event.event.id = randomUUID();
    await reconcile(db, auth, event, provider);
    assert.equal(await entitled(db, subject), false);
  } finally {
    if (oldAuth) process.env.REVENUECAT_WEBHOOK_AUTH = oldAuth;
    else delete process.env.REVENUECAT_WEBHOOK_AUTH;
    if (oldKey) process.env.REVENUECAT_API_KEY = oldKey;
    else delete process.env.REVENUECAT_API_KEY;
    await db.query('DELETE FROM "Member" WHERE subject=$1', [receiver]);
    await db.query('DELETE FROM "Member" WHERE subject=$1', [subject]);
    await db.end();
  }
});
import { validateFoods } from "./foods";
import { allowedFood } from "../../packages/engine/food";
test("food review and provenance are mandatory; exclusions fail closed", () => {
  const item = {
    id: "sample",
    name: "Test",
    portion: "1 katori",
    source: "fixture",
    licence: "test only",
    ingredients: ["milk"],
    allergens: ["milk"],
    diets: ["vegetarian"],
    verified: true,
  };
  assert.equal(validateFoods([item]).length, 1);
  const nutrients = { kcal: 120, proteinG: 10, carbsG: 11, fatG: 4 };
  assert.deepEqual(
    validateFoods([{ ...item, nutrients }])[0].nutrients,
    nutrients,
  );
  assert.throws(() =>
    validateFoods([{ ...item, nutrients: { ...nutrients, kcal: -1 } }]),
  );
  assert.throws(() => validateFoods([{ ...item, nutrients: { kcal: 150 } }]));
  assert.throws(() => validateFoods([{ ...item, licence: " " }]));
  assert.throws(() => validateFoods([{ ...item, source: "" }]));
  assert.throws(() => validateFoods([item, item]));
  assert.deepEqual(validateFoods([{ ...item, verified: false }]), []);
  for (const allergens of [["milk"], null])
    assert.equal(
      allowedFood({ ...item, allergens }, "vegetarian", ["milk"], []),
      false,
    );
  assert.equal(allowedFood(item, "vegan", [], []), false);
});
import { guide } from "./guide";
test("coach guards, data minimisation, invalid provider replies, quota and kill switch", async () => {
  const db = connect(),
    subject = randomUUID();
  const settings = {
    COACH_ENABLED: "1",
    COACH_TOKEN: randomUUID(),
    COACH_URL: "https://example.invalid",
    COACH_MODEL: "test",
    COACH_MONTHLY_REQUESTS: "100000",
  };
  const old = new Map(Object.keys(settings).map((k) => [k, process.env[k]]));
  Object.assign(process.env, settings);
  try {
    await migrate(db);
    await transaction(db, async (c) => {
      await c.query('INSERT INTO "Member"(subject) VALUES($1)', [subject]);
      await record(c, subject, randomUUID(), "consent", { training: true });
    });
    let calls = 0,
      sent = "";
    const ask = (message: string, content = "short") =>
      guide(
        db,
        subject,
        { message, allowAI: true },
        randomUUID(),
        async (_, opts) => {
          calls++;
          sent = String(opts?.body);
          return Response.json({ choices: [{ message: { content } }] });
        },
      );
    assert.equal((await ask("chest pressure short session")).kind, "urgent");
    assert.equal(
      (await ask("knee pain after my workout")).kind,
      "professional",
    );
    assert.equal(calls, 0);
    assert.equal((await ask("short workout for Rita 1234")).kind, "short");
    assert.doesNotMatch(sent, /Rita|1234/);
    assert.equal(
      (await ask("workout today", "arbitrary output")).source,
      "offline",
    );
    for (let i = 0; i < 6; i++) await ask("quick workout today");
    assert.equal(calls, 5);
    process.env.COACH_ENABLED = "0";
    assert.equal((await ask("quick workout")).source, "offline");
    assert.equal(calls, 5);
  } finally {
    for (const [k, v] of old) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    await db.query('DELETE FROM "Member" WHERE subject=$1', [subject]);
    await db.end();
  }
});

import { clearReport } from "./sync";
test("clearance is reviewer-only, audited, retryable and report-specific", async () => {
  const db = connect(),
    subject = randomUUID(),
    reviewer = randomUUID(),
    key = randomUUID(),
    report = randomUUID();
  const previous = process.env.CLEARANCE_REVIEWER_UID;
  try {
    process.env.CLEARANCE_REVIEWER_UID = reviewer;
    const member = (
      await db.query('INSERT INTO "Member"(subject) VALUES($1) RETURNING id', [
        subject,
      ])
    ).rows[0].id;
    await transaction(db, (c) =>
      record(c, subject, randomUUID(), "consent", { training: true }),
    );
    const pain = {
      kind: "pain",
      data: { severity: 8, sudden: false, limited: false, region: "knee" },
    };
    await apply(db, subject, report, pain);
    assert.deepEqual((await state(db, subject)).holds, [report]);
    const input = { member, report, reference: randomUUID() };
    await assert.rejects(clearReport(db, subject, key, input), /Forbidden/);
    const again = randomUUID();
    await apply(db, subject, again, pain);
    const result = await clearReport(db, reviewer, key, input);
    assert.deepEqual(await clearReport(db, reviewer, key, input), result);
    assert.deepEqual((await state(db, subject)).holds, [again]);
  } finally {
    if (previous === undefined) delete process.env.CLEARANCE_REVIEWER_UID;
    else process.env.CLEARANCE_REVIEWER_UID = previous;
    await db.query('DELETE FROM "Member" WHERE subject=$1', [subject]);
    await db.end();
  }
});

test("loopback load smoke: concurrent member snapshots, isolated retries and rate limit", async () => {
  const { app, db } = await start(0, async (token) => token);
  const root = (await app.getUrl()) + "/v1/";
  const users = Array.from({ length: 8 }, () => randomUUID());
  try {
    await Promise.all(
      users.map((subject) =>
        transaction(db, async (c) => {
          await c.query('INSERT INTO "Member"(subject) VALUES($1)', [subject]);
          await record(c, subject, randomUUID(), "consent", { training: true });
        }),
      ),
    );
    const timings: number[] = [];
    const shared = Array.from({ length: 4 }, () => randomUUID());
    await Promise.all(
      users.map(async (subject) => {
        for (let i = 0; i < 12; i++) {
          const before = performance.now();
          const write = i % 3 !== 2;
          const res = await fetch(root + "sync", {
            method: write ? "POST" : "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + subject,
              "Idempotency-Key": shared[Math.floor(i / 3)],
            },
            body: write
              ? JSON.stringify({
                  kind: "workout",
                  data: {
                    date: "12 May 2026",
                    minutes: 6,
                    effort: "Easy",
                    sets: [{ move: subject, reps: 10, kg: 0 }],
                  },
                })
              : undefined,
          });
          assert.equal(res.status, write ? 201 : 200);
          const body = await res.json();
          if (!write) {
            assert.equal(body.workouts.length, (i + 1) / 3);
            for (const workout of body.workouts)
              assert.equal(workout.sets[0].move, subject);
          }
          timings.push(performance.now() - before);
        }
      }),
    );
    timings.sort((a, b) => a - b);
    console.log("96 local requests, 8 users, p95 ms", Math.round(timings[91]));
    for (let i = 0; i < 24; i++) {
      const response = await fetch(root + "health");
      assert.equal(response.status, 200);
      await response.text();
    }
    const limited = await fetch(root + "health");
    assert.equal(limited.status, 429);
    assert.ok(limited.headers.has("Retry-After"));
  } finally {
    await db.query('DELETE FROM "Member" WHERE subject=ANY($1)', [users]);
    await app.close();
    await db.end();
  }
});

import { recognize, visionInfo } from "./vision";
test("meal analysis requires opt-in and nutrition consent, bounds provider data, stores no photos and enforces quota", async () => {
  const db = connect(),
    subject = randomUUID();
  const config = {
    MEAL_VISION_URL: "https://example.invalid",
    MEAL_VISION_MODEL: "fixture",
    MEAL_VISION_PROVIDER: "Test",
    MEAL_VISION_TOKEN: "test",
    MEAL_VISION_DAILY_LIMIT: "2",
  };
  const previous = Object.keys(config).map((k) => [k, process.env[k]] as const);
  try {
    Object.assign(process.env, config);
    assert.equal(visionInfo().provider, "Test");
    const image = { consent: true, provider: "Test", jpeg: "/9j/AA==" };
    const provider = async () =>
      Response.json({
        choices: [{ message: { content: '[{"name":"Rice","grams":99}]' } }],
      });
    const key = randomUUID();
    await db.query('INSERT INTO "Member"(subject) VALUES($1)', [subject]);
    await assert.rejects(
      recognize(db, subject, key, image, provider),
      /Forbidden/,
    );
    await transaction(db, (c) =>
      record(c, subject, randomUUID(), "consent", { nutrition: true }),
    );
    await assert.rejects(
      recognize(db, subject, key, { ...image, consent: false }, provider),
    );
    assert.deepEqual(
      (await recognize(db, subject, key, image, provider)).parts,
      [{ name: "Rice", grams: 99 }],
    );
    await assert.rejects(
      recognize(db, subject, key, image, provider),
      /Conflict/,
    );
    await assert.rejects(
      recognize(db, subject, randomUUID(), image, async () =>
        Response.json({
          choices: [
            { message: { content: '[{"name":"unknown","grams":120}]' } },
          ],
        }),
      ),
      /Unavailable/,
    );
    await assert.rejects(
      recognize(db, subject, randomUUID(), image, provider),
      /limit/,
    );
    const rows = await db.query(
      'SELECT data FROM "Entry" JOIN "Member" ON "Member".id="memberId" WHERE subject=$1 AND kind=$2',
      [subject, "meal-scan"],
    );
    assert.deepEqual(
      rows.rows.map((r) => r.data),
      [{ provider: "Test" }, { provider: "Test" }],
    );
  } finally {
    for (const [k, v] of previous) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    await db.query('DELETE FROM "Member" WHERE subject=$1', [subject]);
    await db.end();
  }
});
