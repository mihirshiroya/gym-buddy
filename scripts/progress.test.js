const { execFileSync } = require("node:child_process");
test("progress records have evidence and respect step order", () => {
  expect(
    execFileSync(process.execPath, ["scripts/check-progress.mjs"], {
      encoding: "utf8",
    }),
  ).toMatch(/Progress OK/);
});
