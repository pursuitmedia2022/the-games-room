// What a TV was doing when it gave up. Kevin's Sony TV closed the app in the middle of a game (2026-12-28) and a closed app can't say why. So on a TV the
// step a game has got to is written down as it goes. If the app starts again and finds a game that never ended, that is where it died: it says so to the
// site (/api/trace, no names, only the TV's browser, the game and the step) and died(game) lets the game go easier on this TV for the next few days.
import { getPref, setPref } from "./util.js";

const TV = document.documentElement.classList.contains("tv"), KEY = "tv:step", DEAD = "tv:died", DAYS = 3 * 864e5, t0 = performance.now();
const read = (k) => { try { return JSON.parse(getPref(k, "") || "null"); } catch { return null; } };
let now = null, sent = 0;
/** One line to the site. */
function tell(what) {
  if (sent++ > 60) return;
  try { fetch("/api/trace", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ ...what, s: Math.round((performance.now() - t0) / 1000), mb: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6), ram: navigator.deviceMemory || 0 }) }).catch(() => {}); } catch { /* never mind */ }
}
const save = () => setPref(KEY, now ? JSON.stringify(now) : "");

if (TV) {
  const last = read(KEY);
  if (last && !last.away) { const all = read(DEAD) || {}; all[last.game] = { step: last.step, at: Date.now() }; setPref(DEAD, JSON.stringify(all)); tell({ game: last.game, step: last.step, what: "died" }); }
  setPref(KEY, "");
  const oops = (e) => now && tell({ ...now, what: "error", text: String(e?.stack || e?.message || e).slice(0, 400) });
  addEventListener("error", (e) => oops(e.error || e.message)); addEventListener("unhandledrejection", (e) => oops(e.reason));
  addEventListener("gamesroom:leave", () => { if (now) { tell({ ...now, what: "left" }); now = null; save(); } });
  addEventListener("pagehide", () => { now = null; save(); });
  document.addEventListener("visibilitychange", () => { if (now) { now.away = document.hidden; save(); } }); // put to sleep, or another app opened: not a crash
}
/** This game has got this far. */
export function step(game, name) { if (TV) { now = { game, step: name, away: document.hidden }; save(); tell({ ...now, what: "step" }); } }
/** The step this TV died at in this game, in the last few days ("" if it hasn't). */
export function died(game) { const d = TV && read(DEAD)?.[game]; return d && Date.now() - d.at < DAYS ? d.step : ""; }
