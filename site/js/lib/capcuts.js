// CAPITALISM's cut scenes (Kevin 2026-12-28): a painting in the middle of the dark, two of the tycoons in it. They look at each other, one turns to
// us, their comment comes up beside the scene and they sign it. 8 seconds; any press skips. The Banker has scenes of his own. All of them: data/capcuts.js.
// The chips are pictures turned 7 degrees at a time, lit to match on a canvas. What moves uses opacity and transform only.
import { CUTS } from "../data/capcuts.js";
import { TYCOON } from "../data/capcast.js";
import { h } from "./util.js";
import { loadSong, sing } from "./music.js";

const DIR = "/brand/capitalism/cuts/", LONG = 8, PW = 2048, PH = 1360, FW = 480, FH = 549;
const ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
const image = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const turns = (a) => { const n = []; for (let v = Math.abs(a); v >= 0; v -= 7) n.push(v && v * Math.sign(a)); return n; };
const frame = (ty, a) => `${DIR}${ty}${a < 0 ? "-l" : "-"}${Math.abs(a)}.webp`;

const BANKER = { name: "The Banker", col: "#ffd77a" };
const places = (id, s = CUTS[id]) => [`${DIR}${s.img || id}.webp`, ...(s.front ? [`${DIR}${s.img || id}-front.webp`] : [])];

/** Fetch what the scenes need, quietly, so none of them starts late. Nothing is unpacked until it is shown. only: just that scene.
 *  Otherwise the characters first, then the places one at a time with a rest between, so the game itself never waits for them. */
export async function cutFiles(tys, only = "", going = () => true) {
  const get = (f) => fetch(f).then((r) => r.blob()).catch(() => {});
  if (only) { const s = CUTS[only]; for (const f of [...places(only), ...turns(s.cast[0][1]).map((a) => frame(s.banker ? "banker" : tys[0], a))]) await get(f); return; }
  for (const ty of [...tys, "banker"]) for (const a of [...turns(35), ...turns(-35)]) { if (!going()) return; await get(frame(ty, a)); }
  for (const f of new Set(Object.keys(CUTS).flatMap((id) => places(id)))) { if (!going()) return; await get(f); await new Promise((r) => setTimeout(r, 1200)); }
}

// one turned chip in the scene's own light
function lit(img, tint) {
  const c = document.createElement("canvas"); c.width = FW; c.height = FH; const x = c.getContext("2d"); if (!img) return c;
  x.drawImage(img, 0, 0, FW, FH); x.globalCompositeOperation = "multiply";
  const g = x.createLinearGradient(0, 0, 0, FH); tint.forEach(([at, col]) => g.addColorStop(at, col)); x.fillStyle = g; x.fillRect(0, 0, FW, FH);
  x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0, FW, FH); return c;
}

/** Play a scene over the whole game. me, other: { ty, name } (in one of the Banker's scenes me is who he is talking about); amount: money
 *  already written out, or "". Resolves when it is over. */
export async function cutScene(el, id, { me, other = null, x = "", amount = "" }) {
  const s = CUTS[id], star = s.banker ? "banker" : me.ty, ty = s.banker ? BANKER : TYCOON[me.ty], shine = s.shine || CUTS[s.img]?.shine || [], fill = (t) => t.replaceAll("{p}", me.name).replaceAll("{o}", other ? other.name : "").replaceAll("{x}", x), cast = s.cast.filter(([w]) => w === "me" || other);
  const late = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
  const pics = await late(Promise.all([image(places(id)[0]), s.front ? image(places(id)[1]) : null, ...cast.map(([w, a]) => Promise.all((w === "me" ? turns(a) : [a]).map((v) => image(frame(w === "me" ? star : other.ty, v)))))]), 6000);
  if (!pics || !pics[0] || !el.isConnected) return false;
  const [paint, front, ...chips] = pics, song = await late(sing("cut" + id), 2500); if (!el.isConnected) return false;

  // the stage: 1920 x 1080 with the comment beside the scene, or 1080 x 1500 with it underneath
  const tall = el.classList.contains("cc-tall"), SW = tall ? 1080 : 1920, SH = tall ? 1500 : 1080, W = 960, Z = W / PW, H = PH * Z, L = tall ? 60 : s.side > 0 ? 190 : SW - 190 - W, T = tall ? 250 : 205;
  const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? v + "px" : v]));
  const sc = h("div", { class: "cu-sc", style: px({ left: L, top: T, width: W, height: H }) }), pop = [];
  paint.className = "cu-full"; sc.append(paint);
  cast.forEach(([w, , cx, by, pw, line = s.water], n) => {
    const cw = pw * Z, ch = cw * 823 / 720, x0 = cx * Z, y0 = by * Z, frames = chips[n].map((i) => lit(i, s.tint));
    if (s.shadow) sc.append(h("i", { class: "cu-shade", style: px({ left: x0 - cw * .25, top: y0 - cw * .045, width: cw * .5, height: cw * .09 }) }));
    const chip = h("div", { class: "cu-chip", style: px({ left: x0 - cw / 2, top: y0 - ch * .857, width: cw, height: ch }) }, frames);
    if (line) { // under the waterline only the rounded front of the chip shows
      const y = (line - 6) * Z, rx = cw * .21, curve = Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return `${(x0 + Math.cos(a) * rx).toFixed(1)}px ${(y + Math.sin(a) * 20 * Z).toFixed(1)}px`; });
      const clip = `polygon(0 0, ${W}px 0, ${W}px ${y}px, ${curve.join(", ")}, 0 ${y}px)`;
      sc.append(h("div", { class: "cu-full", style: { "clip-path": clip } }, chip), h("i", { class: "cu-foam", style: px({ left: x0 - cw * .29, top: (line - 14) * Z, width: cw * .58, height: 50 * Z }) }));
    } else sc.append(chip);
    pop.push({ chip, frames, talks: w === "me" });
  });
  if (front) { front.className = "cu-full"; sc.append(front); }
  const air = h("canvas", { class: "cu-full", width: W / 2, height: Math.round(H / 2) }), a = air.getContext("2d"); sc.append(air);
  const title = h("div", { class: "cu-ti", style: px({ left: L + W / 2, top: T + H + 52 }) }, h("div", {}, fill(s.title), amount ? h("i", {}, amount) : null));
  const words = [], say = h("p", {}); fill(s.lines[Math.floor(Math.random() * s.lines.length)]).split(" ").forEach((w) => { if (w === "|") return say.append(h("br")); const q = h("span", {}, w); words.push(q); say.append(q, " "); });
  const sign = h("em", { style: { color: ty.col } }, ty.name), note = h("div", { class: "cu-cm", style: px(tall ? { left: 220, top: 1050 } : { left: (s.side > 0 ? (L + W + 1880) / 2 : (40 + L) / 2) - 320, top: T }) }, say, h("div", {}, sign));
  const stage = h("div", { class: "cu-st", style: px({ width: SW, height: SH }) }, sc, title, note), box = h("div", { class: "cu", "data-cut": id, style: { "--glow": s.glow, "--gx": (L + W / 2) / SW * 100 + "%" } }, stage);
  const fit = () => { const b = el.getBoundingClientRect(), k = Math.min(b.width / SW, b.height / SH); stage.style.transform = `translate(${(b.width - SW * k) / 2}px, ${(b.height - SH * k) / 2}px) scale(${k})`; };
  el.append(box); fit(); if (!tall) note.style.top = T + H / 2 - note.offsetHeight / 2 + "px";
  const room = tall ? 1000 : 1080, tw = title.firstChild.offsetWidth; if (tw > room) title.firstChild.style.fontSize = 38 * room / tw + "px"; // long names
  window.addEventListener("resize", fit);

  let wet = -1; // steam, rain and glints: half size, half as often
  function weather(t, o) {
    if (t < LONG - .5 && t - wet < 1 / 32) return; wet = t; a.clearRect(0, 0, W, H); a.save(); a.scale(Z / 2, Z / 2);
    if (s.fx === "rain") { const [rl, rw, rt, rh] = s.rain || [110, 500, 210, 690]; a.strokeStyle = "rgba(190,215,255,.5)"; a.lineWidth = 3; for (let i = 0; i < 60; i++) { const X = rl + rnd(i) * rw, k = (rnd(i + 99) + t * 1.7) % 1, Y = rt + k * rh; a.globalAlpha = o * (1 - k * .5) * .8; a.beginPath(); a.moveTo(X, Y); a.lineTo(X - 4, Y + 34); a.stroke(); } }
    if (s.fx === "steam" || s.fx === "smoke") { const st = s.fx === "steam"; for (let i = 0; i < (st ? 16 : 7); i++) { const k = (rnd(i) + t * .16) % 1, X = st ? 640 + rnd(i + 9) * 840 : 950 + Math.sin(k * 6 + i) * 22, Y = (st ? 690 : 560) - k * 230, r = (st ? 60 : 26) + k * 70, g = a.createRadialGradient(X, Y, 0, X, Y, r); a.globalAlpha = o * Math.sin(k * Math.PI) * .2; g.addColorStop(0, "#eef6ff"); g.addColorStop(1, "rgba(238,246,255,0)"); a.fillStyle = g; a.fillRect(X - r, Y - r, 2 * r, 2 * r); } }
    a.fillStyle = "#fffbe8"; shine.forEach(([X, Y], i) => { a.globalAlpha = o * Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 2.3)), 6); for (const [rx, ry] of [[28, 2.6], [2.6, 28]]) { a.beginPath(); a.ellipse(X, Y, rx, ry, 0, 0, 7); a.fill(); } });
    a.restore();
  }
  function draw(t) {
    const inn = ease(0, .5, t), out = 1 - ease(LONG - .4, LONG, t), o = inn * out; box.style.opacity = Math.min(1, t / .3) * (1 - ease(LONG - .3, LONG, t));
    sc.style.opacity = o; sc.style.transform = `translateY(${(1 - inn) * 20}px) scale(${.96 + .04 * inn})`; title.style.opacity = ease(.3, .8, t) * out; note.style.opacity = out;
    pop.forEach(({ chip, frames, talks }, i) => {
      const talk = talks && t > 2.3 && t < 5 ? Math.abs(Math.sin(t * 9)) * .022 : 0, b = Math.sin(t * 2.1 + i * 1.7), f = Math.round(ease(1.5, 2.1, t) * (frames.length - 1));
      chip.style.transform = `translateY(${b * 2.3}px) rotate(${b * 1.1}deg) scale(${1 - talk * .5}, ${1 + talk})`; frames.forEach((c, j) => { c.style.visibility = j === f ? "visible" : "hidden"; });
    });
    words.forEach((w, i) => { const v = ease(2.3 + i * .16, 2.55 + i * .16, t); w.style.opacity = v; w.style.transform = `translateY(${(1 - v) * 16}px)`; });
    const w0 = 2.55 + words.length * .16; sign.style.clipPath = `inset(-20% ${100 - ease(w0, w0 + .8, t) * 100}% -20% 0)`; weather(t, o);
  }
  draw(0); const lag = song ? song.play() : 0;
  return new Promise((done) => {
    const t0 = performance.now() + Math.min(300, lag || 0); let from = 0, over = false;
    const stop = () => { if (over) return; over = true; window.removeEventListener("resize", fit); window.removeEventListener("keydown", key, true); if (song) song.stop(); box.remove(); done(true); };
    const now = () => (performance.now() - t0) / 1000 + from, skip = () => { if (now() > .6 && now() < LONG - .4) from += LONG - .4 - now(); };
    const key = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); skip(); } };
    box.addEventListener("click", skip); window.addEventListener("keydown", key, true);
    const step = () => { if (over) return; const t = Math.max(0, now()); if (t >= LONG || !box.isConnected) return stop(); draw(t); requestAnimationFrame(step); };
    setTimeout(stop, LONG * 1000 + 900); step();
  });
}
/** Fetch a scene's tune before it is needed. */
export const cutTune = (id) => loadSong("cut" + id);
