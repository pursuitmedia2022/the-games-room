// The rules and sums of Bums on Seats (games/table/bums-on-seats.js): no pictures here, so tests/bums.mjs can run them on their own.
export const CROWD = 100, SHOUTS = 2, HUNCHES = 2, VOTES = 2, PUSHES = 3, HUNCH_MAX = 3; // questions in each round, and how many answers you may type in Back a Hunch
export const TIME = { shout: 30000, hunch: 22000, pick: 14000, vote: 20000, push: 22000 };
export const ROOM = 40; // Read the Room: what a side gets if all of them guess right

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
  const g = words(said), k = g.join(" "); if (!k) return -1;
  const ways = (q.keys ||= q.a.map((a) => [a.text, ...a.say].map(words)));
  let hit = ways.findIndex((l) => l.some((w) => w.join(" ") === k)); if (hit >= 0) return hit;
  let best = 0; ways.forEach((l, i) => l.forEach((w) => { const size = w.join("").length; if (size > 2 && size > best && w.every((x) => g.includes(x))) { best = size; hit = i; } })); if (hit >= 0) return hit;
  let near = 9; ways.forEach((l, i) => l.forEach((w) => { const t = w.join(" "), d = t.replace(/(.)\1/g, "$1") === k.replace(/(.)\1/g, "$1") ? 0 : apart(t, k, 2); if (t[0] === k[0] && d <= slack(Math.min(t.length, k.length)) && d < near) { near = d; hit = i; } })); return hit;
}
/** A big push: how many of the crowd an answer drags over from the other side. */
export const pull = (n) => Math.max(1, Math.round(n / 3));
/** How many seats to light for each side when both can score on the same people (Back a Hunch counts double): never more than the crowd. */
export const seatsFor = (a, b) => { const t = a + b; return t <= CROWD ? [a, b] : [Math.round(a / t * CROWD), CROWD - Math.round(a / t * CROWD)]; };
/** Votes in, who the room picked: [their places, how many votes]. */
export const picked = (votes, n) => { const c = Array(n).fill(0); votes.forEach((v) => { if (v >= 0) c[v]++; }); const top = Math.max(...c); return { count: c, top: top ? c.flatMap((x, i) => (x === top ? [i] : [])) : [] }; };

/* what the computer players say */
const DAFT = ["Cheese", "My uncle", "A penguin", "Tuesday", "Gravy", "A trombone", "Nothing", "My knees", "A wheelbarrow", "Soup", "Bigfoot", "Bin night"];
/** Up to n answers, the popular ones more likely, and now and then a daft one. */
export function cpuSays(q, skill, n) {
  const out = [], left = q.a.map((a) => a); while (out.length < n && left.length) { if (Math.random() > .35 + skill * .5) { if (Math.random() < .25) out.push(DAFT[Math.floor(Math.random() * DAFT.length)]); else out.push(null); continue; } let r = Math.random() * left.reduce((s, a) => s + a.n, 0), i = 0; while ((r -= left[i].n) > 0 && i < left.length - 1) i++; out.push(left.splice(i, 1)[0].text); }
  return [...new Set(out.filter(Boolean))];
}
