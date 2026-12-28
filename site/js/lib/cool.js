// Keeps computers and TVs cool (Kevin 2026-12-27: "make the game not melt down a computer"). The small movements that never end (glows, drifting
// clouds, shining logos) each made the graphics chip redraw the whole screen 60 times a second, for as long as the page was open. Here they all share
// one clock that moves them 30 times a second, which looks the same for about half the work. When nobody has touched anything for three minutes, on the
// screen or on a phone, they rest until somebody does. Moves that end by themselves (a card dealt, a counter sliding) are left alone, at full speed.
import { party } from "./party.js";
import { paced } from "./pace.js";

const STEP = 32, REST = +new URLSearchParams(location.search).get("rest") || 180_000; // ?rest=2000 tries the rest out
// Pictures that the stylesheet itself stops and starts: their own switch still counts.
const SWITCHED = ".rs-back img, .sg-air i";
const moving = new Map(); // animation -> has a switch
let timer = 0, last = 0, drawn = true, touched = performance.now();

/** Nobody has touched the screen or a phone for a while. */
export const resting = () => performance.now() - touched > REST;

function tick() {
  if (!drawn && !document.hidden) return; // the last move isn't on the screen yet: a slow computer isn't given more to do
  const now = performance.now(), gone = Math.min(250, now - last);
  last = now;
  if (document.hidden || resting()) return;
  drawn = false; requestAnimationFrame(() => { drawn = true; });
  for (const [a, switched] of moving) {
    if (a.playState === "idle" || !a.effect?.target?.isConnected) { moving.delete(a); continue; }
    if (a.playState !== "paused" || (switched && getComputedStyle(a.effect.target).animationPlayState === "paused")) continue; // somebody else runs it now
    a.currentTime += gone * a.playbackRate;
  }
  if (!moving.size) { if (timer !== -1) clearInterval(timer); timer = 0; }
}

// A weaker screen's clock beats with its frames (lib/pace.js), so that everything on it is drawn in one go.
function beat() { if (timer !== -1) return; tick(); if (timer === -1) requestAnimationFrame(beat); }
function run() { if (paced()) { clearInterval(timer); timer = -1; requestAnimationFrame(beat); } else tick(); }

function take(e) {
  const el = e.target;
  if (!el.getAnimations) return;
  for (const a of el.getAnimations({ subtree: !!e.pseudoElement })) {
    const t = a.effect.getTiming(); // quick shakes and bounces need every step, and never last long
    if (a.animationName === e.animationName && t.iterations === Infinity && t.duration >= 400) steady(a, el.matches(SWITCHED));
  }
}

/** Puts a movement that never ends on the shared clock. For one made in code: steady(el.animate(…, { iterations: Infinity })). */
export function steady(a, switched = false) {
  if (moving.has(a)) return a;
  a.pause();
  moving.set(a, switched);
  if (!timer) { last = performance.now(); timer = setInterval(run, STEP); }
  return a;
}

/** A moving picture (an SVG logo, or a webp with frames) runs its own clock, so while everything rests it is covered by a still copy of itself. */
const MOVING = /\.svg(\?|$)|-(snow|flag|smoke|moving)\.webp/, covered = new Set();
let asleep = false;
async function cover(img) {
  try {
    const k = 2, c = document.createElement("canvas"); c.width = Math.ceil(img.clientWidth * k); c.height = Math.ceil(img.clientHeight * k);
    const fit = getComputedStyle(img).objectFit === "contain" ? Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight) : 0;
    const w = fit ? img.naturalWidth * fit : c.width, h = fit ? img.naturalHeight * fit : c.height;
    c.getContext("2d").drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    const still = new Image(); still.src = c.toDataURL("image/png"); await still.decode();
    if (!asleep || !img.isConnected) return;
    img.style.content = `url(${still.src})`; covered.add(img);
  } catch { /* it just keeps moving */ }
}
function sleepCheck() {
  if (asleep || document.hidden || !resting()) return;
  asleep = true;
  for (const img of document.images) if (MOVING.test(img.currentSrc) && img.naturalWidth && img.clientWidth && img.clientHeight && /^(fill|contain)$/.test(getComputedStyle(img).objectFit)) cover(img);
}
function wakeUp() {
  touched = performance.now();
  if (!asleep) return;
  asleep = false;
  for (const img of covered) img.style.content = "";
  covered.clear();
}

/** Picks up the endless movements in here. The page itself is watched from the start; a shadow root keeps its events to itself. */
export const watchMoves = (root) => root.addEventListener("animationstart", take, true);

export function keepCool() {
  watchMoves(document);
  const wake = wakeUp;
  setInterval(sleepCheck, 5000);
  for (const t of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "hashchange"]) window.addEventListener(t, wake, { capture: true, passive: true });
  let room = null; // a phone counts too
  const hear = () => { if (party.room && party.room !== room) { room = party.room; room.addEventListener("from", wake); } };
  window.addEventListener("party:change", hear); hear();
}
