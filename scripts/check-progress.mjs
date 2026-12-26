// Fails when progress is ticked out of order or without evidence.
import { readFileSync } from "node:fs";
const lines = readFileSync("PROGRESS.md", "utf8").split(/\r?\n/);
const errors = [];
let openStep = null;
lines.forEach((line, i) => {
  const m = line.match(/^- \[( |x|X)\] (S(\d\d)-(?:T\d\d|GATE))\b/);
  if (!m) return;
  const [, mark, id, step] = m;
  const done = mark !== " ";
  const deferred = /DEFERRED \(owner, [^)]+\)/.test(line);
  if (!done && !deferred && openStep === null) openStep = step;
  if (done && openStep !== null && step > openStep)
    errors.push(`${id}: ticked while step ${openStep} is still open`);
  if (done && !/^\s+- evidence: \S+/.test(lines[i + 1] ?? ""))
    errors.push(`${id}: ticked without an evidence line`);
});
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Progress OK. Current step: ${openStep ?? "all complete"}`);
