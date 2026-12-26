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
