// Close Call's rules (games/close-call.js, tests/cannonballs.mjs). No page needed, so the test can use them too.
/** What you're aiming for, two shots at each. r: how much of the question's tolerance still counts as landing in it. x: what the shot is worth. */
export const TARGETS = [
  { id: 0, name: "paddling pool", in: "in the pool", r: 0.25, x: 1, seats: 3 },
  { id: 1, name: "bathtub", in: "in the bath", r: 0.18, x: 1, seats: 2 },
  { id: 2, name: "bucket", in: "in the bucket", r: 0.12, x: 1, seats: 1 },
  { id: 3, name: "teacup", in: "in the teacup", r: 0.08, x: 3, seats: 1 },
];
export const SHOTS = 8, SPLASH = 50;
const EPS = 1e-6;

/**
 * Who landed where. guesses: Map(player id -> number), only the players who fired.
 * Returns Map(id -> { off, pts, in, roof }): 100 for spot on, falling to 0 at the tolerance; 50 more for landing in the target; and the worst
 * shot goes out through the roof with nothing (with one or two players, only if it was nowhere near).
 */
export function land(guesses, q, target) {
  const near = Math.max(q.step / 2, q.tol * target.r) + EPS, off = new Map([...guesses].map(([id, g]) => [id, Math.abs(g - q.a)]));
  const all = [...off.values()], worst = Math.max(...all), best = Math.min(...all), out = new Map();
  for (const [id, d] of off) {
    const hit = d <= near, roof = !hit && (guesses.size > 2 ? d >= worst - EPS && worst > best + EPS : d > q.tol);
    const close = Math.round((10 * Math.max(0, 1 - d / q.tol))) * 10;
    out.set(id, { off: d, in: hit, roof, pts: roof ? 0 : (close + (hit ? SPLASH : 0)) * target.x });
  }
  return out;
}
