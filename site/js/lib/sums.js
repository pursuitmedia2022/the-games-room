// The sums behind Sum of the Gods (games/sum-of-the-gods.js). No screen code here, so tests/sums.mjs can check them by the thousand.
// A step is [a, op, b]; op is one of OPS. Answers are always whole numbers, never below zero.
export const OPS = ["+", "−", "×", "÷"];
const rnd = (a, b, r = Math.random) => a + Math.floor(r() * (b - a + 1)), one = (l, r = Math.random) => l[Math.floor(r() * l.length)];
/** The answer to one step, or null when it isn't allowed (below zero, or it doesn't divide evenly). */
export const work = (a, op, b) => op === "+" ? a + b : op === "×" ? a * b : op === "−" ? (a >= b ? a - b : null) : op === "÷" ? (b && a % b === 0 ? a / b : null) : null;
export const say = ([a, op, b]) => `${a.toLocaleString("en-AU")} ${op} ${b.toLocaleString("en-AU")} = ${work(a, op, b).toLocaleString("en-AU")}`;

/** Plays a phone's steps again from the blocks it was given. Returns the last answer, or null if any step used something it didn't have. */
export function replay(blocks, steps) {
  if (!Array.isArray(steps) || steps.length > blocks.length - 1) return null;
  const have = blocks.slice(); let last = null;
  for (const s of steps) {
    if (!Array.isArray(s)) return null;
    const [a, op, b] = s, i = have.indexOf(a); if (i < 0) return null; have.splice(i, 1);
    const j = have.indexOf(b); if (j < 0) return null; have.splice(j, 1);
    last = work(a, op, b); if (last === null) return null; have.push(last);
  }
  return last;
}

/** Everything these blocks can make, each block used once at most: Map(number -> the shortest steps found). */
export function reach(blocks, { most = blocks.length, cap = 1000 } = {}) {
  const found = new Map(), seen = new Set();
  const go = (have, steps) => {
    const key = have.slice().sort((a, b) => a - b).join() + "|" + steps.length; if (seen.has(key)) return; seen.add(key);
    for (let i = 0; i < have.length; i++) for (let j = 0; j < have.length; j++) {
      if (i === j) continue;
      const a = have[i], b = have[j]; if (a < b || (a === b && i > j)) continue; // big one first covers every order
      for (const op of OPS) {
        const v = work(a, op, b); if (v === null || v === 0 || v > cap || v === a || v === b) continue;
        const s = [...steps, [a, op, b]], was = found.get(v); if (!was || was.length > s.length) found.set(v, s);
        if (s.length < most - 1) go([...have.filter((_, k) => k !== i && k !== j), v], s);
      }
    }
  };
  go(blocks, []); return found;
}
/** Only the steps that lead to the last answer (a player may have tried other things first). */
export function useful(steps) {
  const keep = [], need = []; let first = true;
  for (let i = steps.length - 1; i >= 0; i--) { const [a, op, b] = steps[i], v = work(a, op, b), k = need.indexOf(v); if (first || k >= 0) { if (!first) need.splice(k, 1); first = false; need.push(a, b); keep.unshift(steps[i]); } }
  return keep;
}

/* ---------- 1: Zeus's Number. Six blocks and a target that can always be hit exactly. ---------- */
const TARGETS = [{ lo: 20, hi: 99, steps: [2, 2] }, { lo: 100, hi: 300, steps: [2, 3] }, { lo: 200, hi: 600, steps: [3, 3] }, { lo: 300, hi: 900, steps: [3, 4] }];
export function zeusNumber(turn, r = Math.random) {
  const t = TARGETS[Math.min(turn, TARGETS.length - 1)];
  for (;;) {
    const big = turn ? [one([25, 50, 75, 100], r), one([10, 15, 20, 30], r)] : [one([10, 20, 25], r), one([10, 12, 15], r)];
    const small = []; while (small.length < 4) { const n = rnd(2, 9, r); if (!small.includes(n)) small.push(n); }
    if (big[0] === big[1]) continue;
    const blocks = [...big, ...small].sort((a, b) => b - a), all = reach(blocks, { most: t.steps[1] + 1, cap: 1200 });
    const good = [...all].filter(([v, s]) => v >= t.lo && v <= t.hi && s.length >= t.steps[0] && s.length <= t.steps[1] && v % 10);
    if (good.length) { const [target, how] = one(good, r); return { blocks, target, how }; }
  }
}

/* ---------- 2: Mortal, Hero or God. One sum at each level; they get a little harder each turn (0 to 4). ---------- */
const SUMS = {
  mortal: [(t, r) => { const a = rnd(3, 9 + t * 2, r), b = rnd(2, 9, r); return [`${a} + ${b}`, a + b]; }, (t, r) => { const b = rnd(2, 8, r), v = rnd(2, 8 + t, r); return [`${v + b} − ${b}`, v]; },
    (t, r) => { const a = one([2, 5, 10], r), b = rnd(2, 6 + t, r); return [`${b} × ${a}`, a * b]; }, (t, r) => { const a = rnd(2, 6 + t, r) * 5; return [`${a} + ${a}`, a * 2]; }],
  hero: [(t, r) => { const a = rnd(6, 12, r), b = rnd(6, 9 + (t >> 1), r); return [`${a} × ${b}`, a * b]; }, (t, r) => { const a = rnd(4, 9, r), b = rnd(6, 12, r); return [`${a * b} ÷ ${a}`, b]; },
    (t, r) => { const a = rnd(26, 58 + t * 5, r), b = rnd(17, 48, r); return [`${a} + ${b}`, a + b]; }, (t, r) => { const b = rnd(17, 49, r), v = rnd(16, 49, r); return [`${v + b} − ${b}`, v]; }, (t, r) => { const a = rnd(13, 19, r), b = rnd(3, 6, r); return [`${a} × ${b}`, a * b]; }],
  god: [(t, r) => { const a = rnd(12, 19, r), b = rnd(12, 17 + t, r); return [`${a} × ${b}`, a * b]; }, (t, r) => { const p = one([15, 35, 45, 65, 85], r), n = rnd(3, 12, r) * 20; return [`${p}% of ${n}`, p * n / 100]; },
    (t, r) => { const a = rnd(23, 69, r), b = rnd(6, 9, r), c = rnd(13, 48, r); return [`${a} × ${b} − ${c}`, a * b - c]; }, (t, r) => { const a = rnd(12, 19, r), v = rnd(13, 28, r); return [`${a * v} ÷ ${a}`, v]; }, (t, r) => { const a = rnd(11, 16 + t, r), b = rnd(5, 9, r); return [`${a}² + ${b}²`, a * a + b * b]; }],
};
export const LEVELS = [{ id: "mortal", n: "Mortal", up: 100, about: "Small sums" }, { id: "hero", n: "Hero", up: 200, about: "Times tables and up" }, { id: "god", n: "God", up: 300, about: "The nasty ones" }];
/** A sum for each level. used: a Set, so nobody sees the same sum twice in a game. */
export function sumsFor(turn, used = new Set(), r = Math.random) {
  return Object.fromEntries(LEVELS.map(({ id }) => { for (let i = 0; ; i++) { const [q, a] = one(SUMS[id], r)(turn, r); if (i < 40 && used.has(q)) continue; used.add(q); return [id, { q, a }]; } }));
}

/* ---------- 3: the gods' challenges ---------- */
/** Hercules: the plates on his rack, and three weights that a few of them make exactly. Each lift needs one more plate. */
export const PLATES = [25, 20, 15, 10, 8, 5, 3];
export const weigh = (on) => (Array.isArray(on) && on.length && new Set(on).size === on.length && on.every((i) => Number.isInteger(i) && PLATES[i]) ? on.reduce((s, i) => s + PLATES[i], 0) : null);
export function liftFor(turn, used = new Set(), r = Math.random) {
  for (;;) { const on = PLATES.map((_, i) => i).sort(() => r() - .5).slice(0, 2 + Math.min(turn, 2)).sort((a, b) => a - b), target = weigh(on); if (PLATES.includes(target) || used.has(target) || target % 5 === 0 || target < 18) continue; used.add(target); return { target, on }; }
}
/** Athena: a row of numbers with the last one missing, and what the trick was. Five kinds, harder and harder. */
const grow = (a, by) => by.reduce((l, d) => [...l, l[l.length - 1] + d], [a]);
const RIDDLES = [
  [(r) => { const d = one([3, 4, 6, 7, 8], r); return [grow(rnd(2, 12, r), Array(4).fill(d)), `Add ${d} every time.`]; }, (r) => { const d = one([3, 4, 6, 7], r); return [grow(rnd(48, 80, r), Array(4).fill(-d)), `Take away ${d} every time.`]; }],
  [(r) => { const a = one([3, 5, 6, 7, 9], r); return [[1, 2, 4, 8, 16].map((x) => x * a), "Double it every time."]; }, (r) => { const a = one([3, 5, 7, 9], r); return [[16, 8, 4, 2, 1].map((x) => x * a), "Halve it every time."]; }],
  [(r) => { const d = rnd(2, 5, r); return [grow(rnd(1, 9, r), [d, d + 1, d + 2, d + 3]), `Add ${d}, then ${d + 1}, then ${d + 2}, then ${d + 3}.`]; }, (r) => { const d = rnd(1, 4, r) * 2; return [grow(rnd(1, 6, r), [d, d + 2, d + 4, d + 6]), `Add ${d}, then ${d + 2}, then ${d + 4}, then ${d + 6}.`]; }],
  [(r) => { const n = rnd(2, 6, r); return [[0, 1, 2, 3, 4].map((k) => (n + k) ** 2), `${n} times ${n}, ${n + 1} times ${n + 1}, and so on.`]; }, (r) => { const a = rnd(2, 5, r), b = a + rnd(1, 4, r); return [[a, b, a + b, a + 2 * b, 2 * a + 3 * b], "Add the last two numbers together."]; }],
  [(r) => { const a = rnd(2, 5, r), l = [a]; while (l.length < 5) l.push(l[l.length - 1] * 2 + 1); return [l, "Double it and add 1."]; }, (r) => { const a = rnd(3, 6, r), l = [a]; while (l.length < 5) l.push(l[l.length - 1] * 2 - 1); return [l, "Double it and take away 1."]; }, (r) => { const a = one([1, 2, 4], r); return [[1, 3, 9, 27, 81].map((x) => x * a), "Times it by 3 every time."]; }],
];
export function riddleFor(turn, r = Math.random) { const [row, how] = one(RIDDLES[Math.min(turn, 4)], r)(r); return { row: row.slice(0, 4), a: row[4], how }; }
/** Poseidon: quick sums, all different, a touch harder as they go. Each is a step, [a, op, b]. */
export function floodSums(n = 40, r = Math.random) {
  const out = [], seen = new Set();
  for (let i = 0; out.length < n && i < 4000; i++) {
    const up = Math.min(4, out.length >> 1), op = one(["+", "−", "×", "×"], r); let s;
    if (op === "×") s = [rnd(2, 5 + up, r), op, rnd(3, 6 + up, r)]; else if (op === "+") s = [rnd(4, 14 + up * 6, r), op, rnd(3, 9 + up * 4, r)]; else { const b = rnd(2, 8 + up * 3, r); s = [b + rnd(2, 9 + up * 4, r), op, b]; }
    const k = s.join(""); if (!seen.has(k)) { seen.add(k); out.push(s); }
  }
  return out;
}
/** Aphrodite: couples that make 100. Nobody on the board could go with two others. */
export function couples(n, r = Math.random) { const l = []; while (l.length < n) { const a = rnd(11, 49, r); if (a % 10 && !l.some(([b]) => a === b)) l.push([a, 100 - a]); } return l; }
