// Full House's sounds: the cage tumbling, a ball landing, the dabber and the little fanfares (made by tools/full-house/sounds.py).
import { audioOut, soundOn } from "./fx.js";
const FILES = ["cage", "drop", "dab", "deal", "right", "wrong", "line", "house"];
const EXT = typeof Audio !== "undefined" && new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";
const RAW = {}, BUF = {};
const raw = (f) => (RAW[f] ||= fetch(`/audio/fh/${f}.${EXT}`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
export const fhLoad = () => { FILES.forEach(raw); };
export function fhSfx(f) {
  if (!soundOn()) return;
  const o = audioOut(); if (!o) return;
  (BUF[f] ||= raw(f).then((d) => d && o.a.decodeAudioData(d.slice(0))).catch(() => null)).then((b) => {
    if (!b || !soundOn()) return;
    const s = o.a.createBufferSource(); s.buffer = b; s.connect(o.out); s.start();
  });
}
