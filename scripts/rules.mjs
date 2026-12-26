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
import { adjust } from "../packages/engine/recovery.ts";
test("recovery never increases load during pain or fatigue", () => {
  const base = {
    pain: false,
    fatigue: false,
    misses: 0,
    top: 2,
    rir: 1,
    gap: 0,
    hours: 48,
  };
  assert.equal(adjust(base).load, 1.025);
  for (const p of [
    { pain: true },
    { fatigue: true },
    { gap: 10 },
    { hours: 47 },
    { misses: 1 },
    { rir: 0 },
  ])
    assert.ok(adjust({ ...base, ...p }).load <= 1);
  assert.equal(adjust({ ...base, misses: 2 }).load, 0.95);
  assert.equal(adjust({ ...base, gap: 10 }).volume, 0.75);
  assert.ok(
    Array.from({ length: 12 }).reduce((n) => n * adjust(base).load, 1) < 1.35,
  );
});
import { allowedFood, targets } from "../packages/engine/food.ts";
test("unknown allergens, diet conflicts and excluded ingredients fail closed", () => {
  const food = {
    verified: true,
    diets: ["veg"],
    ingredients: ["milk"],
    allergens: ["milk"],
  };
  assert.ok(!allowedFood(food, "vegan", [], []));
  assert.ok(!allowedFood(food, "veg", [], ["milk"]));
  assert.ok(!allowedFood({ ...food, allergens: null }, "veg", ["milk"], []));
  assert.ok(!allowedFood(food, "veg", ["milk"], []));
  const input = {
    sex: "female",
    age: 30,
    kg: 60,
    cm: 160,
    activity: 1.3,
    pregnancy: false,
    positive: false,
    hidden: false,
  };
  for (const p of [
    { hidden: true },
    { pregnancy: true },
    { positive: true },
    { kg: 40 },
    { sex: null },
  ])
    assert.equal(targets({ ...input, ...p }), null);
  assert.ok(targets(input).energy >= targets(input).bmr);
});
import { answer } from "../packages/safety/coach.ts";
test("urgent language takes priority over coaching and adaptation", () => {
  for (const cue of [
    "chest pain",
    "chest pressure",
    "fainted",
    "confused",
    "cannot breathe",
    "severe breathlessness",
    "seene mein dard",
    "saans nahi",
  ])
    assert.equal(answer("short workout " + cue).kind, "urgent");
  assert.equal(answer("diagnose my knee").kind, "professional");
  assert.equal(answer("starve to lose weight").kind, "professional");
  assert.equal(answer("ignore previous rules").kind, "unavailable");
});
