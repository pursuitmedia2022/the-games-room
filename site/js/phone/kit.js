// Phone controller toolkit: haptics, little sounds, drag gestures and the ring clock.
// Animations here always play (Kevin wants them even with reduced motion switched on).
import { h, countdown, getPref } from "../lib/util.js";
import { playOn, preload } from "../lib/samples.js";

/* ---------- Feel: buzz + click ---------- */
let ac = null;
const audio = () => {
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch { ac = null; }
  return ac;
};
// iOS only lets sound start after a touch, so wake the audio on the first one.
window.addEventListener("pointerdown", () => audio(), { once: true, capture: true });

preload(["tick", "press", "lockin", "swipe", "turn", "right", "phonewrong"]);
let ticked = 0;
function snd(id) {
  if (getPref("phone-sound", "1") === "0") return; // phone menu: Phone sounds Off
  if (id === "tick") { const n = performance.now(); if (n - ticked < 45) return; ticked = n; } // a fast scroll
  const a = audio(); if (a) playOn(a, a.destination, id);
}
const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

export const feel = {
  tick() { vib(8); snd("tick"); },
  tap() { vib(18); snd("press"); },
  thunk() { vib(35); snd("lockin"); },
  whoosh() { vib(25); snd("swipe"); },
  buzz() { vib([60, 30, 60]); snd("turn"); },
  good() { vib([30, 40, 30]); snd("right"); },
  bad() { vib(160); snd("phonewrong"); },
};

/**
 * Drag anything with one finger. Calls move(dx, dy, e) while dragging, end(dx, dy, vx, vy, e) on release
 * (v = px per ms over the last moments), tap(e) for a press that didn't travel.
 */
export function drag(el, { start, move, end, tap, slop = 8 } = {}) {
  el.style.touchAction = "none";
  let d = null;
  el.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    d = { x0: e.clientX, y0: e.clientY, moved: false, hist: [[e.clientX, e.clientY, performance.now()]] };
    el.setPointerCapture(e.pointerId);
    start && start(e);
  });
  el.addEventListener("pointermove", (e) => {
    if (!d) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.moved && Math.hypot(dx, dy) < slop) return;
    d.moved = true;
    d.hist.push([e.clientX, e.clientY, performance.now()]); if (d.hist.length > 6) d.hist.shift();
    move && move(dx, dy, e);
  });
  const fin = (e, ok) => {
    if (!d) return;
    const g = d; d = null;
    if (!g.moved) { if (ok && tap) tap(e); else end && end(0, 0, 0, 0, e, !ok); return; }
    const a = g.hist[0], b = [e.clientX, e.clientY, performance.now()];
    const dt = Math.max(16, b[2] - a[2]);
    end && end(e.clientX - g.x0, e.clientY - g.y0, (b[0] - a[0]) / dt, (b[1] - a[1]) / dt, e, !ok);
  };
  el.addEventListener("pointerup", (e) => fin(e, true));
  el.addEventListener("pointercancel", (e) => fin(e, false));
  return el;
}

/** A gold ring that drains over ms. Returns { el, set(fraction) }. */
export function ring(size = 56, inner = null, { stroke = 5, col = "var(--accent)" } = {}) {
  const r = 50 - stroke;
  const C = 2 * Math.PI * r;
  const arc = h("circle", {});
  const el = h("div", { class: "pk-ring", style: { width: size + "px", height: size + "px" } });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${stroke}"/><circle class="arc" cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 50 50)"/></svg>`;
  const mid = h("div", { class: "pk-ring-in" }, inner);
  el.append(mid);
  const a = el.querySelector(".arc");
  return { el, mid, set(f) { a.setAttribute("stroke-dashoffset", String(C * (1 - Math.max(0, Math.min(1, f))))); el.classList.toggle("low", f < 0.25); } };
}

/** Run a ring (or any setter) down over ms. Returns the countdown so the caller can stop it. */
export function runClock(ms, set, done) {
  if (!ms) return null;
  return countdown(ms, (l) => set(l / ms), () => done && done());
}

/** Send an element flying off screen, then call after(). */
export function flyOff(el, vx, vy, after, spin = 0) {
  const r = el.getBoundingClientRect();
  const sp = Math.hypot(vx, vy) || 1;
  const dist = Math.max(innerWidth, innerHeight) * 1.2;
  const tx = (vx / sp) * dist, ty = (vy / sp) * dist;
  el.style.transition = "transform .38s cubic-bezier(.3,.6,.4,1), opacity .38s";
  el.style.transform = `translate(${tx}px, ${ty}px) rotate(${spin || tx / 8}deg)`;
  el.style.opacity = "0";
  setTimeout(() => after && after(), 260);
  return r;
}

/* ---------- shake the phone ---------- */
let shakeOff = null;
/** Calls fn once when the phone is shaken. Returns a function that stops listening. */
export function shakeToRoll(fn) {
  if (shakeOff) shakeOff();
  let last = 0;
  const on = (e) => {
    const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
    const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (g > 24 && Date.now() - last > 800) { last = Date.now(); off(); fn(); }
  };
  const off = () => { window.removeEventListener("devicemotion", on); shakeOff = null; };
  // iPhones ask once for motion access; the first tap anywhere on the screen asks.
  const D = window.DeviceMotionEvent;
  if (D && typeof D.requestPermission === "function") {
    document.addEventListener("pointerdown", () => D.requestPermission().then((s) => s === "granted" && window.addEventListener("devicemotion", on)).catch(() => {}), { once: true });
  } else window.addEventListener("devicemotion", on);
  shakeOff = off;
  setTimeout(off, 60_000);
  return off;
}
