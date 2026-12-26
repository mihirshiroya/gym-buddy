import { test } from "node:test";
import assert from "node:assert/strict";
import { screening } from "../packages/safety/index.ts";
const clear = {
  emergency: false,
  positive: false,
  pregnancy: false,
  severity: 0,
  sudden: false,
  limited: false,
  region: "leg",
};
test("screening boundaries and precedence", () => {
  for (const [severity, state] of [
    "clear",
    "caution",
    "caution",
    "caution",
    "exclude",
    "exclude",
    "exclude",
    "stop",
    "stop",
    "stop",
    "stop",
  ].entries())
    assert.equal(screening({ ...clear, severity }), state);
  for (const flag of [
    "positive",
    "pregnancy",
    "limited",
    "sudden",
    "emergency",
  ])
    assert.notEqual(screening({ ...clear, [flag]: true }), "clear");
  assert.equal(
    screening({ ...clear, pregnancy: true, clearedAt: "2026-01-01" }),
    "blocked",
  );
  assert.equal(
    screening({ ...clear, positive: true, emergency: true }),
    "emergency",
  );
  assert.equal(screening({}), "blocked");
});
import { samples, valid } from "../packages/contracts/catalogue.ts";
test("catalogue rejects incomplete metadata", () => {
  for (const e of samples) {
    assert.ok(valid(e));
    for (const k of [
      "region",
      "equipment",
      "impact",
      "licence",
      "caption",
      "cue",
      "regression",
      "seated",
    ])
      assert.ok(!valid({ ...e, [k]: undefined }));
  }
});
import { generate } from "../packages/engine/index.ts";
test("5000 deterministic profiles respect hard exclusions", () => {
  for (let i = 0; i < 5000; i++) {
    const profile = {
      goal: ["mobility", "strength", "cardio"][i % 3],
      seated: !!(i % 2),
      equipment: i % 5 ? ["none"] : ["band", "none"],
      avoid: [String((i % 9) + 1)],
      days: 2 + (i % 4),
    };
    const safety = { ...clear, severity: i % 11, region: "legs" };
    const plan = generate(profile, samples, safety);
    assert.deepEqual(plan, generate(profile, [...samples].reverse(), safety));
    for (const e of plan.moves) {
      assert.ok(
        safety.severity < 7 &&
          (!profile.seated || e.seated) &&
          !profile.avoid.includes(e.id) &&
          profile.equipment.includes(e.equipment),
      );
      if (safety.severity >= 4) assert.notEqual(e.region, "legs");
    }
  }
});
import { hasPlus } from "../packages/config/index.ts";
test("expiry and grace use server time", () => {
  assert.ok(!hasPlus(undefined, 42));
  assert.ok(!hasPlus({ expires: 42, grace: 0 }, 42));
  assert.ok(hasPlus({ expires: 42, grace: 43 }, 42));
});
