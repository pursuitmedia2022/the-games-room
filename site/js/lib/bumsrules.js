// The rules and sums of Bums on Seats (games/table/bums-on-seats.js): no pictures here, so tests/bums.mjs can run them on their own.
export const CROWD = 100, COLS = 5; // seats in the studio, and categories on a board
/** The two boards: what each row is worth, and how many Golden Seats are hidden behind it. */
export const BOARDS = [{ name: "The Cheap Seats", pay: [2, 4, 6, 8], gold: 1 }, { name: "The Posh Seats", pay: [5, 10, 15, 20], gold: 2 }];
export const RISK = [5, 10, 20]; // on a Golden Seat
export const TIME = { board: 330000, pick: 14000, buzz: 9000, again: 6500, type: 15000, choose: 9000, risk: 13000, last: 26000 };
/** How long everybody reads before the buzzers come on. */
export const reading = (q) => Math.min(3600, 900 + q.length * 26);
/** What each player can risk on the last question: a full side of any size can win or lose about the same. */
export const lastRisks = (per) => RISK.map((n) => Math.max(1, Math.round(n * 2 / Math.max(2, per))));

/** Seats won: the empty ones first, then the other side's people get up and move. now = { L, R }. Gives back how many came from the other side. */
export function win(now, s, n) { const o = s === "L" ? "R" : "L", free = Math.min(n, CROWD - now.L - now.R), taken = Math.min(n - free, now[o]); now[s] += free + taken; now[o] -= taken; return taken; }
/** Seats lost: those people walk out. */
export function lose(now, s, n) { const k = Math.min(n, now[s]); now[s] -= k; return k; }

const SMALL = new Set("a an the my your our their his her some to in on at of its it is i im be being get getting go going and".split(" "));
const flat = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const one = (w) => (w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 4 && /(ch|sh|ss|x)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /[^su]s$/.test(w) ? w.slice(0, -1) : w);
/** The words that matter: no capitals, no "the", no plurals. */
export const words = (s) => { const all = flat(s).split(" ").filter(Boolean).map(one), few = all.filter((w) => !SMALL.has(w)); return few.length ? few : all; };
export const key = (s) => words(s).join(" ");
/** How many letters are different (a swap of two neighbours is one). Stops counting past max. */
export function apart(a, b, max = 3) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1); } p2 = p; p = r; }
  return p[b.length];
}
const slack = (n) => (n < 5 ? 0 : n < 9 ? 1 : 2);
/** Which of a question's answers this is, or -1. The same words first, then those words inside a longer answer, then a spelling mistake. */
export function match(q, said) {
  const g = words(said), k = g.join(" "), raw = flat(said); if (!k) return -1;
  const ways = (q.keys ||= q.a.map((a) => [a.text, ...a.say].map(words)));
  let hit = ways.findIndex((l) => l.some((w) => w.join(" ") === k)); if (hit >= 0) return hit;
  let best = 0; ways.forEach((l, i) => l.forEach((w) => { const size = w.join("").length; if ((size > 2 || /\d/.test(w[0])) && size > best && w.every((x) => g.includes(x))) { best = size; hit = i; } })); if (hit >= 0) return hit;
  if (q.a.length === 1 && raw && [q.a[0].text, ...q.a[0].say].some((t) => { const f = flat(t); return f[0] === raw[0] && apart(f, raw, 2) <= slack(Math.min(f.length, raw.length)); })) return 0;
  let near = 9; ways.forEach((l, i) => l.forEach((w) => { const t = w.join(" "), d = t.replace(/(.)\1/g, "$1") === k.replace(/(.)\1/g, "$1") ? 0 : apart(t, k, 2); if (t[0] === k[0] && d <= slack(Math.min(t.length, k.length)) && d < near) { near = d; hit = i; } })); return hit;
}
export const right = (q, said) => match(q, said) === 0;
