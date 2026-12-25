// The online score board takes any whole number (Five Dice's 224, not just the quiz games' multiples of 10).
// Usage: node tests/scores.mjs http://127.0.0.1:8787   (run `npm run dev:nologin` first; local only, it adds scores)
const base = process.argv[2] || "http://127.0.0.1:8787";
if (!/127\.0\.0\.1|localhost/.test(base)) throw new Error("Local only: this adds scores to the board.");
const post = (score) => fetch(`${base}/api/scores/five-dice`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score, mode: "solo" }) }).then((r) => r.json());
let bad = 0;
for (const [score, ok] of [[224, true], [230, true], [22.5, false], [-5, false], [100001, false]]) {
  const r = await post(score);
  if (r.ok !== ok || (ok && !r.scores.some((s) => s.score === score))) { bad++; console.error(`score ${score}: expected ok=${ok}, got`, r); }
}
if (bad) process.exit(1);
console.log("Score board takes any whole number.");
