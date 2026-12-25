// Every question needs its own drawing (Kevin, 2026-12-06: "When a new question is added, it has to have an image done for it").
// Fails when a question that shows a picture has no drawing in site/js/lib/qpics.js and isn't on the backlog
// (tests/pictures-todo.json, the questions still waiting for their batch). A new question therefore fails until it's drawn.
// Also fails on drawings keyed to text no question uses (typos) and on backlog entries that are already drawn.
// Usage: node tests/pictures.mjs            (check)
//        node tests/pictures.mjs --backlog  (rewrite the backlog to exactly the undrawn questions; only after a batch lands)
import { readFileSync, writeFileSync } from "node:fs";
const site = new URL("../site/js/", import.meta.url);
const { QUESTIONS } = await import(new URL("data/questions.js", site));
const { STATEMENTS } = await import(new URL("data/truefalse.js", site));
const { SETS } = await import(new URL("data/oddoneout.js", site));
const { DECADES } = await import(new URL("data/music.js", site));
const { QPICS, DRAWINGS } = await import(new URL("lib/qpics.js", site));

// The text each game hands to the picture code (see rounds.js picture(), lie-detector.js, odd-one-out.js, sound-check.js).
const keys = [
  ...Object.values(QUESTIONS).flat().map((q) => q.q),          // One Take, The Ladder, Final Reel, Sound Check trivia
  ...Object.values(STATEMENTS).flat().map((s) => s.s),         // Lie Detector
  ...SETS.map((s) => s.items.join(" ")),                       // Odd One Out
  ...DECADES.map((d) => "record " + d.q),                      // Sound Check: Name the Decade
];
const todoFile = new URL("pictures-todo.json", import.meta.url);
const undrawn = keys.filter((k) => !QPICS[k]);
if (process.argv.includes("--backlog")) { writeFileSync(todoFile, JSON.stringify(undrawn, null, 1) + "\n"); console.log(`backlog: ${undrawn.length} undrawn`); process.exit(0); }

const todo = new Set(JSON.parse(readFileSync(todoFile, "utf8")));
const all = new Set(keys), fails = [];
for (const k of undrawn) if (!todo.has(k)) fails.push(`no drawing (new question?): ${k}`);
for (const k of todo) if (QPICS[k]) fails.push(`drawn but still on the backlog, remove it: ${k}`);
for (const [k, id] of Object.entries(QPICS)) { if (!all.has(k)) fails.push(`drawing keyed to text no question uses: ${k}`); if (!DRAWINGS.includes(id)) fails.push(`missing drawing "${id}" for: ${k}`); }
console.log(`${keys.length} questions, ${keys.length - undrawn.length} drawn, ${todo.size} on the backlog`);
if (fails.length) { console.error(fails.join("\n")); process.exit(1); }
console.log("pictures ok");
