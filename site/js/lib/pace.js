// Weaker screens draw 30 times a second instead of 60 (Kevin 2026-12-28, yes to capping only those and leaving good TVs and computers smooth). Every game's
// drawing loop asks the browser for its next frame, so here that question is answered every other time. All of them go by the clock, not by counting
// frames, so a game runs at the same speed. The endless little movements (lib/cool.js) join the same beat, so the screen is drawn once for all of it.
// Short slides and fades in the stylesheets are left to the graphics chip, which keeps them going even while a game is loading.
//
// Who is weak: a small Android box on a TV from the start; anything else once it has shown that it can't keep up (most frames late, twice in a row).
// A TV remembers that for two weeks, a computer or phone only until the page is closed. Try it with ?fps=30, or ?fps=60 to switch it off.
const native = window.requestAnimationFrame.bind(window), nativeStop = window.cancelAnimationFrame.bind(window), KEY = "gamesroom:pace", DAYS = 14 * 864e5;
const TV = document.documentElement.classList.contains("tv"), asked = +new URLSearchParams(location.search).get("fps") || 0, ua = navigator.userAgent;
const box = TV && /Android/i.test(ua) && !/BRAVIA|SHIELD/i.test(ua) && navigator.deviceMemory <= 2;
const known = () => { try { return Date.now() - (+(TV ? localStorage : sessionStorage).getItem(KEY) || 0) < DAYS; } catch { return false; } };
let slow = asked ? asked < 60 : box || known();
/** This screen draws 30 times a second. */
export const paced = () => slow;

/* ---------- 30 a second ---------- */
const GAP = 26; // the first frame at least this long after the last one: every other one of 60
let jobs = new Map(), running = null, id = 0, flushed = -1e9, waiting = false; // running: so that one job can still call off another in the same frame
function flush(t) {
  waiting = false; flushed = performance.now();
  const now = jobs; jobs = new Map(); running = now;
  for (const [k, fn] of now) { now.delete(k); try { fn(t); } catch (e) { throwLater(e); } }
}
const throwLater = (e) => setTimeout(() => { throw e; });
function arm() {
  if (waiting) return; waiting = true;
  const left = GAP - (performance.now() - flushed);
  if (left > 0) setTimeout(() => native(flush), left); else native(flush);
}

/* ---------- can it keep up? ---------- */
const MANY = 120, LATE = 25; // frames looked at together; a frame that took longer than this (ms) was late
let last = 0, chained = false, inside = false, seen = 0, late = 0, bad = 0;
function look(t) {
  if (t === last) return;
  const gap = t - last; last = t;
  if (chained && gap < 400) { seen++; if (gap > LATE) late++; } // only a frame asked for in the one before it says how fast this screen is
  chained = false;
  if (seen < MANY) return;
  bad = late > seen / 2 ? bad + 1 : 0; seen = late = 0;
  if (bad < 2 || asked) return;
  slow = true; try { (TV ? localStorage : sessionStorage).setItem(KEY, Date.now()); } catch { /* it finds out again next time */ }
}

const OURS = 1e9; // our own numbers for frames, well away from the browser's
window.requestAnimationFrame = (fn) => {
  if (slow) { jobs.set(++id, fn); arm(); return OURS + id; }
  if (inside) chained = true;
  return native((t) => { look(t); inside = true; try { fn(t); } finally { inside = false; } });
};
window.cancelAnimationFrame = (n) => { if (n > OURS) { jobs.delete(n - OURS); running?.delete(n - OURS); } else nativeStop(n); };
