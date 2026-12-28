// Small shared helpers: DOM building, shuffling, timers, scores.

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style" && typeof v === "object") {
      for (const [sk, sv] of Object.entries(v)) sk.startsWith("--") ? el.style.setProperty(sk, sv) : (el.style[sk] = sv);
    }
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pick = (arr, n) => shuffle(arr).slice(0, n);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Scores are always whole tens (matches The Collection's score rules).
export const tens = (n) => Math.max(0, Math.round(n / 10) * 10);

/** Shared clock for the table rail's timer ring: the latest countdown's time left, and a hook timer bars report to. */
export const clock = { left: 0, onBar: null, onSecond: null, paused: false }; // paused: a phone paused the game (party.js)

/** Countdown that calls onTick(remainingMs) and onDone(). Returns { stop, add(ms), left() }. */
export function countdown(ms, onTick, onDone) {
  let end = performance.now() + ms;
  let stopped = false;
  let raf, last = performance.now();
  const loop = () => {
    if (stopped) return;
    const now = performance.now();
    if (clock.paused) end += now - last; // the clock stands still while the game is paused
    last = now;
    const left = Math.max(0, end - performance.now());
    clock.left = left;
    onTick && onTick(left);
    if (left <= 0) { stopped = true; onDone && onDone(); return; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return {
    stop() { stopped = true; cancelAnimationFrame(raf); },
    add(delta) { end += delta; },
    left() { return Math.max(0, end - performance.now()); },
  };
}

/** Tracks whether the player is still on this game; stops tracked timers when they leave. */
export function lifecycle() {
  let alive = true;
  const timers = new Set();
  window.addEventListener("gamesroom:leave", () => { alive = false; timers.forEach((t) => t.stop()); }, { once: true });
  return {
    get alive() { return alive; },
    track(t) { timers.add(t); return t; },
  };
}

export function timerBar() {
  const fill = h("div");
  const bar = h("div", { class: "timer", role: "progressbar", "aria-label": "Time left" }, fill);
  let sec = 0;
  return {
    el: bar,
    set(frac) {
      fill.style.width = Math.max(0, Math.min(1, frac)) * 100 + "%";
      bar.classList.toggle("low", frac < 0.25);
      if (clock.onBar && bar.isConnected) clock.onBar(frac, clock.left);
      const s = frac < 0.6 ? Math.ceil(clock.left / 1000) : 9; // a tick for each of the last five seconds
      if (s !== sec) { sec = s; if (s > 0 && s <= 5 && bar.isConnected) clock.onSecond?.(s); }
    },
  };
}

/* ---------- Personal bests (this device) ---------- */
const KEY = "gamesroom:best:";
function store() { try { return window.localStorage; } catch { return null; } }

export function getBest(gameId) {
  try { return JSON.parse(store()?.getItem(KEY + gameId) || "null"); } catch { return null; }
}

/** Records a finished game. Returns { best, newBest, games }. */
export function recordScore(gameId, score) {
  const prev = getBest(gameId) || { best: 0, games: 0 };
  const rec = { best: Math.max(prev.best || 0, score), games: (prev.games || 0) + 1, at: Date.now() };
  try { store()?.setItem(KEY + gameId, JSON.stringify(rec)); } catch { /* private mode: fine */ }
  return { ...rec, newBest: score > (prev.best || 0) };
}

export function getPref(name, fallback) {
  try { return store()?.getItem("gamesroom:" + name) ?? fallback; } catch { return fallback; }
}
export function setPref(name, value) {
  try { store()?.setItem("gamesroom:" + name, value); } catch { /* ignore */ }
}

/** "#rrggbb" made see-through, a 0 to 1. Never write #rrggbbaa: the Android TV app can't read it (tests/colours.mjs). */
export const clear = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${a})`;
