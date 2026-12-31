import assert from "node:assert/strict";
import { directory } from "../packages/contracts/directory.ts";

const base = "http://127.0.0.1:" + process.env.PORT + "/v1/directory";
const index = await (await fetch(base)).json();
assert.equal(index.length, directory.length);
for (const [i, expected] of directory.entries()) {
  const { instructions, force, mechanic, ...summary } = expected;
  assert.deepEqual(index[i], summary);
  if (i % 17 !== 0 && i !== directory.length - 1) continue;
  const response = await fetch(base + "/" + encodeURIComponent(expected.id));
  assert.equal(response.status, 200, expected.id);
  assert.deepEqual(await response.json(), expected);
}
assert.equal((await fetch(base + "/unknown-exercise")).status, 404);
console.log("Verified directory index and", index.length, "entries with sampled detail responses");
