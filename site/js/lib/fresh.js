// Fresh questions every game (Kevin, 2026-12-06: "I have seen some games start with the same set of questions").
// Each game already shuffles, but with no memory between games the same questions kept turning up early.
// This remembers, per device, which questions were shown and when, so a new game deals ones you haven't
// seen first, and only goes back to seen ones (oldest first) once the whole bank has been played through.
import { shuffle } from "./util.js";

const LS = "gamesroom:seen";
const CAP = 4000; // remembered keys across all kinds

function load() {
  try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; }
}
function save(all) {
  try {
    // Keep the newest CAP keys overall.
    const flat = Object.entries(all).flatMap(([kind, m]) => Object.entries(m).map(([k, t]) => [kind, k, t]));
    if (flat.length > CAP) {
      flat.sort((a, b) => b[2] - a[2]);
      all = {};
      for (const [kind, k, t] of flat.slice(0, CAP)) (all[kind] ||= {})[k] = t;
    }
    localStorage.setItem(LS, JSON.stringify(all));
  } catch { /* private mode or full: fall back to plain shuffling */ }
}

const keyOf = (x) => (typeof x === "string" ? x : x.q || x.s || x.e || (x.items && x.items.join(" ")) || x.a || JSON.stringify(x));

/** Items in play order: unseen ones shuffled, then seen ones from longest-ago to most recent. */
export function fresh(kind, items, key = keyOf) {
  const seen = load()[kind] || {};
  const mixed = shuffle(items);
  const unseen = mixed.filter((x) => !seen[key(x)]);
  const old = mixed.filter((x) => seen[key(x)]).sort((a, b) => seen[key(a)] - seen[key(b)]);
  return unseen.concat(old);
}

/** Remember that these items were shown (call as each one is played, or for the whole dealt deck). */
export function markSeen(kind, items, key = keyOf) {
  const all = load();
  const m = (all[kind] ||= {});
  let t = Date.now();
  for (const x of [].concat(items)) m[key(x)] = t++;
  save(all);
}

/** fresh() + markSeen() for games that deal a fixed deck up front. */
export function deal(kind, items, n, key = keyOf) {
  const out = fresh(kind, items, key).slice(0, n);
  markSeen(kind, out, key);
  return out;
}
