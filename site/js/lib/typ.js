// Take Your Pick's pieces, shared by the TV (games/take-your-pick.js) and the phone (phone/takeyourpick.js): the five kinds of
// music, the guitar picks, the swaying banners and the sounds (art and sounds made by tools/take-your-pick/).
import { h } from "./util.js";
import { audioOut, soundOn } from "./fx.js";

export const KINDS = [
  { id: "rock", name: "Rock", ink: "#c81f2a" }, { id: "pop", name: "Pop", ink: "#1a5fd0" }, { id: "soul", name: "Soul & Jazz", ink: "#5b2496" },
  { id: "stage", name: "Stage & Screen", ink: "#c96a00" }, { id: "aussie", name: "Aussie", ink: "#12833c" }];

/** A cream guitar pick with its points on it. tag "button" when it can be chosen. */
export function pickEl(c, v, tag = "div") {
  const el = h(tag, { class: "tp-pk", style: { "--ink": KINDS[c].ink }, "data-c": String(c), "data-v": String(v) }, h("b", {}, String((v + 1) * 100)));
  if (tag === "button") { el.type = "button"; el.setAttribute("aria-label", `${KINDS[c].name} for ${(v + 1) * 100}`); }
  return el;
}

const DIR = "/brand/take-your-pick/", N = 8, LOOP = 2400, IMG = {};
const img = (n) => (IMG[n] ||= new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = `${DIR}${n}.webp`; }));
/** Loads the board first, and the single banners behind it. */
export const artReady = () => { const first = Promise.all([img("banners"), img("pick")]); first.then(() => KINDS.forEach((k) => img(k.id))); return first; };

/** A banner (or the row of five) moving in the breeze: eight drawings of one sway, each melting into the next. */
export function sway(name, w, hh) {
  const el = h("canvas", { width: w, height: hh, "aria-hidden": "true" }), g = el.getContext("2d");
  let pic = null, was = 0, seen = false;
  const frame = (i, a) => { g.globalAlpha = a; g.drawImage(pic, (i % 2) * w, (i >> 1) * hh, w, hh, 0, 0, w, hh); };
  const loop = (t) => {
    if (el.isConnected) seen = true; else if (seen) return; // taken off the screen
    requestAnimationFrame(loop);
    if (!pic || t - was < 45 || !el.offsetParent) return;
    was = t; const f = ((t % LOOP) / LOOP) * N, i = Math.floor(f);
    g.globalAlpha = 1; g.clearRect(0, 0, w, hh); frame(i, 1); frame((i + 1) % N, f - i);
  };
  img(name).then((p) => { pic = p; if (p) { frame(0, 1); requestAnimationFrame(loop); } });
  return el;
}

const FILES = ["open", "drop", "pick", "fly", "ask", "lock", "right", "wrong", "end"];
const EXT = typeof Audio !== "undefined" && new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";
const RAW = {}, BUF = {};
const raw = (f) => (RAW[f] ||= fetch(`/audio/typ/${f}.${EXT}`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
export const tpLoad = () => { FILES.forEach(raw); };
export function tpSfx(f) {
  if (!soundOn()) return;
  const o = audioOut(); if (!o) return;
  (BUF[f] ||= raw(f).then((d) => d && o.a.decodeAudioData(d.slice(0))).catch(() => null)).then((b) => {
    if (!b || !soundOn()) return;
    const s = o.a.createBufferSource(); s.buffer = b; s.connect(o.out); s.start();
  });
}
