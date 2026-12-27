// The close-up scenes of Double Bill's jungle race: what happens on a special stone, seen from up close with the player's own character in it (Kevin
// 2026-12-27: "a bunch of close up videos of more detailed settings on certain tiles"). Each is one painted backdrop and a few painted parts
// (brand/double-bill/close/, made by tools/double-bill/jungle/closepack.py) moved about by the browser, about four seconds long. A tap or OK ends it early.
// Places are given in the scene's own space: x to the right, y away from you, z up; at() turns that into the 1600 x 900 picture.
import { h, sleep } from "./util.js";
import { chipEl } from "./players.js";
import { CLOSE } from "../data/jungleclose.js";

const DIR = "/brand/double-bill/close/", SIZE = 2.05; // how big a character is in there
const files = (n) => ["", ...Object.keys(CLOSE[n].parts).map((k) => "-" + k)].map((k) => `${DIR}${n}${k}.webp`);
const got = new Map(); // scene -> its pictures, only while they are wanted: they are big, and a TV has little room (lib/tidy.js)
/** Fetches a scene's pictures ahead of time. Resolves to true when they are all there. */
export function closeReady(n) { if (!CLOSE[n]) return Promise.resolve(false); if (!got.has(n)) { const pics = files(n).map((src) => { const i = new Image(); i.src = src; return i; }); got.set(n, { pics, all: Promise.all(pics.map((i) => i.decode())).then(() => true, () => { got.delete(n); return false; }) }); } return got.get(n).all; }

const wave = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const mix = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);

/** Plays a scene over the board. me: the player it happens to. sfx: the game's sounds. leaving: called just before the board shows again. Resolves when it is over (false = it wasn't ready in time). */
export async function closeUp(stage, name, me, title, tone, sfx, leaving = () => {}) {
  if (!(await Promise.race([closeReady(name), sleep(900).then(() => false)]))) return false;
  const { cam, parts } = CLOSE[name], sign = h("b", { class: "jc-title " + tone + (["boulder", "darts", "axes", "room", "mask", "idol"].includes(name) ? " up" : "") }, title), el = (cls, ...kids) => h("div", { class: cls }, ...kids);
  const at = (x, y, z = 0) => { const p = [x - cam[9], y - cam[10], z - cam[11]], d = (i) => p[0] * cam[i] + p[1] * cam[i + 1] + p[2] * cam[i + 2], f = d(6), k = cam[12] / f; return [800 + d(0) * k, 450 - d(3) * k, k]; };
  const set = el("jc-set"), fit = el("jc-fit", set), box = el("jc", fit, sign), bg = h("img", { class: "jc-bg", src: `${DIR}${name}.webp`, alt: "", decoding: "sync" }); set.append(bg);
  const k = Math.max(stage.clientWidth / 1600, stage.clientHeight / 900); box.style.setProperty("--k", k); fit.style.transform = `translate(-50%, -50%) scale(${k})`;
  let over = false, end; const cut = new Promise((r) => (end = () => { over = true; r(); })); const live = [];
  /** One of the painted parts. o = the point it turns on. */
  const part = (n, o, into = set) => { const [x, y, w, hh] = parts[n], i = h("img", { class: "jc-part", src: `${DIR}${name}-${n}.webp`, alt: "", decoding: "sync", style: { left: x + "px", top: y + "px", width: w + "px", height: hh + "px" } }); if (o) i.style.transformOrigin = `${o[0] - x}px ${o[1] - y}px`; into.append(i); return i; };
  const run = (e, frames, ms, more = {}) => { if (over) return Promise.resolve(); const a = e.animate(frames, { duration: ms, fill: "both", easing: "linear", ...more }); live.push(a); return Promise.race([a.finished.catch(() => {}), cut, sleep(ms * (more.iterations || 1) + (more.delay || 0) + 300)]); };
  const wait = (ms) => (over ? Promise.resolve() : Promise.race([sleep(ms), cut]));
  const cue = (id) => { if (!over) sfx(id); };
  /** The player: x, y, z are the feet. go(): along f(u) = [x, y, z, turn, size]. */
  const man = (p = me, into = set) => { const chip = chipEl(p, "jc-chip"), body = el("jc-body", chip), shade = h("i", { class: "jc-shade" }), e = el("jc-man", shade, body); into.append(e); const m = { el: e, body, chip, shade, x: 0, y: 0, z: 0 };
    const tf = ([x, y, z, , s = 1]) => { const [X, Y, q] = at(x, y, z); return `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) scale(${(q * SIZE * s / 240).toFixed(4)})`; };
    m.put = (x, y, z = 0, s = 1) => { Object.assign(m, { x, y, z }); e.style.transform = tf([x, y, z, 0, s]); };
    m.go = (ms, f, n = 24) => { const F = wave(n, f), l = F[n]; Object.assign(m, { x: l[0], y: l[1], z: l[2] }); if (F.some((q) => q[3])) run(body, F.map((q) => ({ transform: `rotate(${q[3] || 0}deg)` })), ms); return run(e, F.map((q) => ({ transform: tf(q) })), ms); };
    m.hop = async (x, y, z = 0, ms = 330, high = .7) => { const a = [m.x, m.y, m.z]; cue("hop"); await m.go(ms, (u) => [mix(a[0], x, u), mix(a[1], y, u), mix(a[2], z, u) + high * 4 * u * (1 - u), 9 * Math.sin(u * 6.28)], 10); };
    m.shiver = (ms, deg = 6) => run(chip, [{ transform: `rotate(${-deg}deg)` }, { transform: `rotate(${deg}deg)` }], 80, { iterations: Math.ceil(ms / 80), direction: "alternate", fill: "none" });
    return m; };
  const shake = (ms, far = 12) => run(set, wave(12, (u) => ({ translate: `${((Math.random() - .5) * far * 2 * (1 - u)).toFixed(1)}px ${((Math.random() - .5) * far * 2 * (1 - u)).toFixed(1)}px` })), ms, { fill: "none" });
  const push = (ms, to = 1.07, o = "50% 50%") => { set.style.transformOrigin = o; void run(set, [{ scale: 1 }, { scale: to }], ms, { easing: "ease-in-out" }); };
  const bits = (x, y, cls, n, far = 160) => { if (over) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = far * (.35 + Math.random() * .8), b = h("i", { class: "jb-bit jc-bit " + cls }); set.append(b); run(b, [{ opacity: 1, transform: `translate(${x}px, ${y}px) scale(1)` }, { opacity: 1, transform: `translate(${x + Math.cos(a) * r}px, ${y + Math.sin(a) * r * .7 - 80}px) scale(2.2)`, offset: .5, easing: "ease-in" }, { opacity: 0, transform: `translate(${x + Math.cos(a) * r * 1.4}px, ${y + Math.sin(a) * r * .7 + 130}px) scale(1.6)` }], 650 + Math.random() * 350).then(() => b.remove()); } };
  const front = () => { if (parts.front) part("front").classList.add("jc-front"); };
  const flick = (n = 1) => { for (let i = 0; i < n; i++) { const g = el("jc-glow"); set.append(g); void run(g, wave(20, () => ({ opacity: .25 + Math.random() * .5 })), 1500, { iterations: 4 }); } };

  const S = {
    async bridge() {
      const E = at(-3.55, 0, 1), F = at(3.55, 0, 1), l = part("left", E), r = part("right", F), m = man(); front(); m.put(-4.7, 0, .8); push(3600, 1.1, "50% 60%");
      const creak = (d) => { void run(l, [{ transform: "none" }, { transform: `rotate(${d}deg)` }, { transform: "none" }], 300, { fill: "none" }); void run(r, [{ transform: "none" }, { transform: `rotate(${-d}deg)` }, { transform: "none" }], 300, { fill: "none" }); };
      for (const x of [-3.2, -2.0, -.9, .05]) { await m.hop(x, 0, 1 - .16 * (1 - (x / 3.55) ** 2)); creak(1.4); }
      await Promise.all([m.shiver(480), wait(480)]); cue("snap"); const c = at(0, 0, .8); bits(c[0], c[1], "wood", 16, 230); void shake(350);
      const swing = (e, q) => run(e, [0, 62, 88, 74, 82, 79].map((d) => ({ transform: `rotate(${d * q}deg)` })), 1300, { easing: "ease-out" }); void swing(l, 1); void swing(r, -1);
      m.shade.hidden = true; await m.shiver(420, 12); cue("snake"); await m.go(850, (u) => [0, u * 2.5, .84 - 8 * u * u, 620 * u, 1 - .35 * u]); cue("splash"); const w = at(0, 2.5, -7.1); m.el.style.visibility = "hidden"; bits(w[0], Math.min(870, w[1]), "water", 22, 240); await wait(650);
    },
    async snake() {
      const g = el("jc-group"), m = man(); set.append(g); part("neck", null, g); const heads = [0, 1, 2, 3, 4, 5, 6].map((k) => part("h" + k, null, g)); front(); m.put(-3, -.3, 0); // the king cobra: his head seven times, from mouth shut to wide open
      let now = 1; const show = (k) => { now = k; heads.forEach((e, i) => (e.style.visibility = i === k ? "" : "hidden")); }; show(1);
      const gape = async (to, ms) => { const from = now, n = Math.abs(to - from); for (let i = 1; i <= n && !over; i++) { await wait(ms / n); show(from + Math.sign(to - from) * i); } };
      g.style.transform = "translateX(900px)"; g.style.transformOrigin = "1600px 40%"; await m.hop(-1.9, -.3, 0); cue("hiss"); await run(g, [{ transform: "translateX(900px)" }, { transform: "translateX(-30px)", offset: .8 }, { transform: "translateX(0)" }], 700, { easing: "ease-out" });
      void m.shiver(1100, 5); await run(g, wave(12, (u) => ({ transform: `translateY(${Math.sin(u * 9.4) * 12}px)` })), 620);
      await gape(6, 240); await wait(330);
      const mouth = at(.95, -1.12, 2.12), a = at(m.x, m.y, .9), far = (1600 - a[0]) / (1600 - mouth[0]), bite = `translateY(${(a[1] - 360 - (mouth[1] - 360) * 1.04).toFixed(1)}px) scale(${far}, 1.04)`; void run(g, [{ transform: "none" }, { transform: "scaleX(.93)", offset: .3 }, { transform: bite }], 340, { easing: "ease-in" }); await wait(320);
      cue("chomp"); m.el.style.visibility = "hidden"; void shake(260); await gape(0, 90);
      await run(g, [{ transform: bite }, { transform: "translateY(0px) scale(1, 1) rotate(4deg)" }], 420, { easing: "ease-out" }); cue("snake");
      await run(g, wave(16, (u) => ({ transform: `translateY(${-Math.abs(Math.sin(u * 9.42)) * 34}px) rotate(${4 + Math.sin(u * 9.42) * 3}deg) scale(${1 + .04 * Math.abs(Math.sin(u * 9.42))})` })), 900); cue("burp"); const o = at(-.5, 0, 2.2); void gape(3, 130).then(() => wait(160)).then(() => gape(0, 200)); bits(o[0], o[1], "goo", 9, 120); await wait(650);
    },
    async boulder() {
      flick(); const [x, y, w, hh] = parts.rock, c = [x + w / 2, y + hh], r = el("jc-rock"), F0 = at(0, -1, 0); r.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px;background-image:url(${DIR}${name}-rock.webp);transform-origin:50% 100%`; set.append(r); const m = man();
      const rockAt = (d) => { const p = at(0, d, 0), s = p[2] / F0[2]; return `translate(${p[0] - c[0]}px, ${p[1] - c[1]}px) scale(${s})`; }; m.put(0, 9.5, 0); r.style.transform = rockAt(16); cue("rock"); void shake(2200, 7);
      void run(r, wave(24, (u) => ({ transform: rockAt(16 - 17.4 * u ** 1.5) })), 2250); await m.go(2050, (u) => [Math.sin(u * 7) * .7, 9.5 - 12 * u, .55 * Math.abs(Math.sin(u * 25)), Math.sin(u * 25) * 12], 60);
      m.go(200, (u) => [m.x, -2.5, 0, 0]); await wait(150); cue("squash"); void shake(420, 20); await run(m.chip, [{ transform: "none" }, { transform: "scale(1.45, .2)" }], 90, { fill: "forwards" }); const f = at(0, -2.4, 0); bits(f[0], f[1] - 30, "dust", 16, 300);
      await run(r, wave(16, (u) => ({ transform: rockAt(-1.4 - 6.6 * u) })), 420); r.hidden = true; await wait(480); await run(m.chip, [{ transform: "scale(1.45, .2)" }, { transform: "scale(.8, 1.2)", offset: .6 }, { transform: "none" }], 300, { fill: "forwards" }); await wait(260);
    },
    async trap() {
      const H = at(0, .5, 1.75), gum = el("jc-gum"), [lx, ly, lw] = parts.low; set.append(gum); gum.style.cssText = `left:${lx + lw * .09}px;top:${ly - 250}px;width:${lw * .82}px;height:330px`; const low = part("low", H), m = man(), lid = part("lid", H); front(); const open = "translateY(-330px) scaleY(.86)", ajar = "translateY(-300px) scaleY(.86) rotate(-3deg)"; lid.style.transform = open; m.put(-3.7, -1.2, 0);
      void run(lid, [{ transform: open }, { transform: ajar }], 420, { iterations: 4, direction: "alternate" }); await m.hop(-2.8, -1.2, 0); await wait(260); await m.hop(0, -.2, 1.35, 520, 1.1); await Promise.all([m.shiver(420, 4), wait(520)]);
      cue("chomp"); void shake(300); void run(gum, [{ transform: "none" }, { transform: "scaleY(.2)" }], 110, { easing: "ease-in" }); await run(lid, [{ transform: open }, { transform: "none" }], 110, { easing: "ease-in" }); m.el.style.visibility = "hidden";
      for (let i = 0; i < 3; i++) { if (i) cue("chomp"); void run(low, [{ transform: "none" }, { transform: "scale(1.05, .93)" }, { transform: "none" }], 300); bits(H[0], H[1] - 10, "goo", 4, 210); await run(lid, [{ transform: "none" }, { transform: `translateY(-40px) rotate(${i % 2 ? 4 : -4}deg)` }, { transform: "scale(1.05, .92)" }, { transform: "none" }], 330); }
      cue("burp"); m.el.style.visibility = ""; void run(gum, [{ transform: "scaleY(.2)" }, { transform: "none" }], 120); void run(lid, [{ transform: "none" }, { transform: open }], 120); set.append(m.el); m.shade.hidden = true; bits(H[0], H[1] - 60, "goo", 14, 280); await m.go(800, (u) => [-3.2 * u, -.4 - 6.6 * u, 1.5 + 3.4 * u - 1.6 * u * u, -900 * u]);
    },
    async darts() {
      flick(); const m = man(); m.put(0, 1.8, 0); await m.hop(0, .4, 0); await m.hop(0, -1.4, 0); await wait(200); const T = at(m.x, m.y, 1.0), Z = at(0, -1.4, 0)[2] * SIZE / 240, [, , w, hh] = parts.dart, D = T[2] * .72 + w * .36;
      const mouth = [at(-2.2, -.6, 1), at(2.2, -.6, 1)];
      for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, M = mouth[i % 2], dy = [-46, 30, 8, -20, 48, -4][i], d = h("img", { class: "jc-part", src: `${DIR}darts-dart.webp`, alt: "", decoding: "sync", style: { width: w + "px", height: hh + "px", left: -w / 2 + "px", top: -hh / 2 + "px" } }); set.append(d); cue("dart");
        await run(d, [{ transform: `translate(${M[0]}px, ${M[1]}px) scaleX(${-q})` }, { transform: `translate(${T[0] + q * D}px, ${T[1] + dy}px) scaleX(${-q})` }], 130); d.remove(); if (over) break;
        const s = d.cloneNode(); s.style.cssText += `;left:120px;top:140px;transform:translate(-50%, -50%) translate(${q * D / Z}px, ${dy / Z}px) scale(${-q / Z}, ${1 / Z})`; m.body.append(s); void run(m.chip, [{ transform: `translateX(${-q * 16}px) rotate(${-q * 7}deg)` }, { transform: "none" }], 150, { fill: "none" }); await wait(i > 3 ? 60 : 110); }
      await m.shiver(420, 4); cue("squash"); await m.go(620, (u) => [0, -1.4, u < .8 ? 0 : .12 * Math.sin((u - .8) * 15.7), u < .25 ? -12 * u * 4 : -12 + 98 * Math.min(1, (u - .25) / .55) ** 2]); const f = at(0, -1.4, 0); bits(f[0] + 60, f[1], "dust", 10, 220); await wait(600);
    },
    async sand() {
      const M = at(0, -.6, .2), pool = el("jc-group"), hole = el("jc-hole"); set.append(pool); const m0 = man(); m0.put(-4.2, -.6, .2); front(); await m0.hop(-3, -.6, .3); await m0.hop(0, -.6, .1, 560, 1.3); cue("sink"); m0.el.style.visibility = "hidden";
      const z = M[2] * SIZE / 240, m = man(me, hole); hole.style.cssText = `left:${M[0] - 260}px;top:${M[1] - 560}px;width:520px;height:590px`; pool.append(hole); m.el.style.transform = `translate(260px, 566px) scale(${z})`; m.shade.hidden = true; bits(M[0], M[1], "sand", 14, 170);
      const ring = (d) => { const r = h("i", { class: "jc-ring", style: { left: M[0] + "px", top: M[1] + 4 + "px" } }); pool.prepend(r); void run(r, [{ transform: "scale(.5)", opacity: .9 }, { transform: "scale(1.9)", opacity: 0 }], 1500, { delay: d, iterations: 2 }); }; ring(0); ring(500); ring(1000);
      void run(m.body, wave(16, (u) => ({ transform: `rotate(${Math.sin(u * 22) * 11}deg)` })), 2500); await run(m.el, [{ transform: `translate(260px, 566px) scale(${z})` }, { transform: `translate(260px, ${566 + 176 * z}px) scale(${z})` }], 2500, { easing: "cubic-bezier(.3,.2,.6,1)" }); cue("sink"); bits(M[0] + 70, M[1], "sand", 5, 60); await wait(250);
      await run(m.el, [{ transform: `translate(260px, ${566 + 176 * z}px) scale(${z})` }, { transform: `translate(260px, ${566 + 150 * z}px) scale(${z})` }, { transform: `translate(260px, ${566 + 176 * z}px) scale(${z})` }], 700); await wait(250);
    },
    async web() {
      const C = at(0, 0, 2.75), web = part("web", C), m = man(), over2 = part("web", C); over2.style.webkitMask = over2.style.mask = "radial-gradient(circle, transparent 10%, #000 13%, #000 20%, transparent 21%)"; const line = el("jc-line"), sp = part("spider"); front(); set.insertBefore(line, sp); m.shade.hidden = true; m.put(-1.8, -7, .4);
      const both = (f, ms, o) => { void run(over2, f, ms, o); return run(web, f, ms, o); }; sp.style.transform = "translateY(-900px)"; line.style.cssText = `left:${C[0] - 1}px;transform:scaleY(0)`; cue("swing"); await m.go(520, (u) => [-1.8 + 1.8 * u, -7 + 6.9 * u, .4 + 1.35 * u + 1.2 * u * (1 - u) * 2, 300 * u]);
      cue("web"); void m.go(900, (u) => [0, -.1 + .7 * Math.sin(u * 19) * (1 - u), 1.75, 300 + 60 * Math.min(1, u * 5)]); await both([1, 1.13, .94, 1.06, .98, 1].map((s) => ({ transform: `scale(${s})` })), 900); void m.shiver(560, 9); await both([{ transform: "rotate(1.6deg)" }, { transform: "rotate(-1.6deg)" }], 110, { iterations: 5, direction: "alternate", fill: "none" });
      cue("hiss"); const top = -900, by = -300, drop = [[top, 0], [by - 70, .55], [by + 25, .75], [by, 1]]; void run(line, drop.map(([y, offset]) => ({ transform: `scaleY(${Math.max(0, (parts.spider[1] + 40 + y) / 900)})`, offset })), 950); await run(sp, drop.map(([y, offset]) => ({ transform: `translateY(${y}px)`, offset })), 950); void m.shiver(1100, 4);
      await run(sp, wave(14, (u) => ({ transform: `translateY(${by + 26 * Math.sin(u * 9.4)}px) rotate(${Math.sin(u * 6.28) * 5}deg)` })), 1100); await wait(150);
    },
    async axes() {
      flick(); const P0 = at(0, -1, 4.6), D = [6.4, 2.7, -1], m = man(), A = D.map((d, i) => { const p = at(0, d, 4.6), s = p[2] / P0[2], e = part("axe", P0), w = el("jc-group"); w.append(e); w.style.cssText += `;transform:translate(${p[0] - P0[0]}px, ${p[1] - P0[1]}px) scale(${s});transform-origin:${P0[0]}px ${P0[1]}px`; set.append(w); const q = i % 2 ? 1 : -1;
        void run(e, wave(20, (u) => ({ transform: `rotate(${q * 42 * Math.cos(u * 6.283)}deg)` })), 1240, { iterations: 5 }); return w; }); // each blade crosses the middle at 310 and 930 of every 1240
      set.insertBefore(m.el, A[2]); set.append(A[2]); set.append(m.el); m.put(0, -4, 0); const beat = (n) => [310, 930, 1550, 2170, 2790, 3410][n], t0 = performance.now(), until = (t) => wait(Math.max(0, t - (performance.now() - t0))); for (const t of [1, 2, 3, 4]) setTimeout(() => cue("wall"), beat(t) - 60);
      await m.hop(0, -2.9, 0); void m.shiver(500, 4); await until(beat(1) + 90); await m.go(330, (u) => [0, -2.9 + 3.6 * u, .3 * Math.sin(u * 3.14), 0]); if (!over) set.insertBefore(m.el, A[2]); cue("hop"); await until(beat(2) + 90); await m.go(330, (u) => [0, .7 + 3.6 * u, .3 * Math.sin(u * 3.14), 0]); if (!over) set.insertBefore(m.el, A[1]); cue("hop");
      await until(beat(3) + 90); await m.go(330, (u) => [0, 4.3 + 3.2 * u, .3 * Math.sin(u * 3.14), 0]); if (!over) set.insertBefore(m.el, A[0]); cue("shield"); await m.go(520, (u) => [0, 7.5 + 1.2 * u, .5 * Math.abs(Math.sin(u * 6.28)), 0]); await wait(200);
    },
    async room() {
      flick(); const m = man(), wall = (n, q) => { const w = el("jc-group"), e = part(n, null, w), [x, , ww] = parts[n], f = e.cloneNode(); f.style.transformOrigin = `${q < 0 ? 0 : ww}px 50%`; f.style.transform = "scaleX(-1)"; w.append(f); set.append(w); void x; return w; }, L = wall("left", -1), R = wall("right", 1); m.put(0, -2.3, 0);
      const far = 1600 / 2 - parts.left[2] + 60, both = (a, b, ms, easing = "linear") => { void run(R, [{ transform: `translateX(${-a}px)` }, { transform: `translateX(${-b}px)` }], ms, { easing }); return run(L, [{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], ms, { easing }); };
      await m.shiver(300, 5); cue("wall"); cue("rock"); void shake(2300, 5); void both(0, far * .62, 1900); await wait(500); await m.go(1400, (u) => [Math.sin(u * 16) * .16, -2.3 + 4.5 * u, .3 * Math.abs(Math.sin(u * 19)), Math.sin(u * 19) * 10], 44);
      void run(m.chip, [{ transform: "none" }, { transform: "scale(.55, 1.12)" }], 200); void both(far * .62, far, 520, "ease-in"); await m.go(430, (u) => [0, 2.2 + 1.9 * u, .2 * Math.sin(u * 3.14), 0, 1 - .1 * u]); await wait(90); cue("squash"); void shake(400, 18); bits(800, 420, "dust", 22, 420); await wait(700);
    },
    async wall() {
      flick(); const M = at(0, 1.2, 2.2), P = el("jc-group"), p = part("panel", M, P), m = man(); P.style.transformOrigin = `${M[0]}px ${M[1]}px`; set.append(P); set.append(m.el); m.put(-4, -1, 0); void p; await m.hop(-2.6, -1, 0); await m.hop(-1.2, -.4, 0); await m.hop(0, .3, 0); void push(2800, 1.08);
      await run(m.body, [{ transform: "none" }, { transform: "rotate(-11deg)" }], 260); await wait(320); cue("wall"); void shake(500, 5); const turn = (a, b, ms) => wave(12, (u) => ({ transform: `scaleX(${Math.cos(mix(a, b, u)).toFixed(3)}) skewY(${(Math.sin(mix(a, b, u)) * 3).toFixed(2)}deg)` }));
      const X0 = M[0]; void run(m.el, wave(10, (u) => { const [x, y, q] = at(0, .3 + .9 * u, 0); return { transform: `translate(${x + 150 * Math.sin(u * 1.5)}px, ${y}px) scale(${Math.max(.02, Math.cos(u * 1.52)) * q * SIZE / 240}, ${q * SIZE / 240})` }; }), 480); void X0; await run(P, turn(0, 1.5), 480); if (!over) set.insertBefore(m.el, P); void run(m.body, [{ transform: "none" }, { transform: "none" }], 10);
      m.put(.95, 3.2, 0, .95); void run(m.el, [{ transform: m.el.style.transform }, { transform: m.el.style.transform }], 10); cue("relic"); await wait(100); await m.hop(.9, 3.2, 0, 340, .6); await m.hop(.8, 3.6, 0, 340, .6); cue("wall"); await run(P, turn(1.5, 0), 420); void shake(260, 9); bits(M[0], M[1] + 200, "dust", 12, 330); await wait(420);
    },
    async skull() {
      flick(); const c = at(0, 1, 3.2), g = el("jc-group"); set.append(el("jc-halo hex")); const halo = set.lastChild; halo.style.left = c[0] + "px"; halo.style.top = c[1] + "px"; const jaw = part("jaw", null, g); part("head", null, g); set.append(g); const m = man(); m.put(-5.2, -.8, 0); await m.hop(-4, -.8, 0); await m.hop(-2.7, -.8, 0); await wait(200); push(3000, 1.09, "50% 40%");
      cue("curse"); void run(halo, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], 700); await run(g, [{ transform: "none" }, { transform: "translateY(-60px) scale(1.12)" }], 700, { easing: "ease-out" }); void m.shiver(1500, 5); cue("hiss");
      void run(g, wave(20, (u) => ({ transform: `translate(${Math.sin(u * 12.6) * 14}px, ${-60 + Math.sin(u * 25) * 9}px) scale(1.12) rotate(${Math.sin(u * 12.6) * 4}deg)` })), 1500); await run(jaw, [{ transform: "none" }, { transform: "translateY(30px)" }], 125, { iterations: 12, direction: "alternate" });
      const wavey = h("i", { class: "jc-burst hex", style: { left: c[0] + "px", top: c[1] + "px" } }); set.append(wavey); cue("curse"); void shake(400, 10); bits(c[0], c[1], "hex", 20, 420); void m.hop(-3.8, -.9, 0, 380, .9); await run(wavey, [{ transform: "scale(.1)", opacity: 1 }, { transform: "scale(9)", opacity: 0 }], 800, { easing: "ease-out" });
    },
    async mask() {
      flick(); const c = at(0, 1, 3.65), halo = el("jc-halo charm"); set.append(halo); halo.style.left = c[0] + "px"; halo.style.top = c[1] + "px"; const m = man(), k0 = part("mask", c); m.put(-3.6, -1.7, 0); await m.hop(-2.2, -1.7, 0); await m.hop(-.9, -1.7, 0); cue("relic");
      void run(halo, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.1)", opacity: 1 }], 800); await run(k0, wave(16, (u) => ({ transform: `translateY(${-50 * Math.sin(u * 1.57) - 10 * Math.sin(u * 12)}px) rotate(${Math.sin(u * 9) * 4}deg)` })), 1000); void m.hop(0, -1.7, 0, 380, .8); await wait(420);
      sign.hidden = true; const f = at(0, -1.7, .92), w = parts.mask[2], s = f[2] * 1.7 / w; await run(k0, [{ transform: "translateY(-50px)" }, { transform: `translate(${f[0] - c[0]}px, ${f[1] - c[1]}px) scale(${s})` }], 480, { easing: "ease-in" }); cue("shield"); sign.hidden = false; const b = h("i", { class: "jc-burst charm", style: { left: f[0] + "px", top: f[1] + "px" } }); set.append(b); bits(f[0], f[1], "charm", 20, 380); void run(b, [{ transform: "scale(.1)", opacity: 1 }, { transform: "scale(7)", opacity: 0 }], 900, { easing: "ease-out" });
      if (!over) { k0.style.zIndex = 2; for (let i = 0; i < 2; i++) { const a = `translate(${f[0] - c[0]}px, ${f[1] - c[1]}px) scale(${s})`; void run(k0, wave(10, (u) => ({ transform: `translate(${f[0] - c[0]}px, ${f[1] - c[1] - .6 * f[2] * 4 * u * (1 - u)}px) scale(${s})` })), 380); void a; await m.hop(0, -1.7, 0, 380, .6); } } await wait(800);
    },
    async idol() {
      flick(); const c = at(0, 1.3, 3.48), rays = el("jc-rays"); rays.style.left = c[0] + "px"; rays.style.top = c[1] + "px"; set.append(rays); const gold = part("idol", c), m = man(); void run(rays, [{ transform: "rotate(0deg)" }, { transform: "rotate(60deg)" }], 5200); m.put(-3.8, -1.7, 0); await m.hop(-2.4, -1.7, 0); await m.hop(-1.1, -.9, .35); await m.hop(-.75, .3, 1); void push(2600, 1.08, "50% 40%");
      await m.shiver(380, 3); cue("relic"); const to = at(0, -1.6, 3.45), s = .62, tr = `translate(${to[0] - c[0]}px, ${to[1] - c[1]}px) scale(${s})`; void m.go(620, (u) => [-.75 + .75 * u, .3 - 1.9 * u, 1 - u + 1.6 * u * (1 - u), 0]); void run(rays, [{ translate: "0 0" }, { translate: `${to[0] - c[0]}px ${to[1] - c[1]}px` }], 620); if (!over) set.append(gold);
      await run(gold, [{ transform: "none" }, { transform: `translate(${(to[0] - c[0]) * .5}px, ${(to[1] - c[1]) * .5 - 90}px) scale(.8)` }, { transform: tr }], 620); cue("gold"); bits(to[0], to[1], "gold", 24, 380); for (let i = 0; i < 2; i++) { void run(gold, wave(10, (u) => ({ transform: `translate(${to[0] - c[0]}px, ${to[1] - c[1] - 90 * u * (1 - u) * 4}px) scale(${s})` })), 360); await m.hop(0, -1.6, 0, 360, .5); }
      cue("rumble"); void shake(900, 11); await m.shiver(800, 5);
    },
    async cart() {
      const second = bg.cloneNode(), road = el("jc-group"); second.style.cssText = "left:1599px;transform:scaleX(-1)"; road.append(bg, second); const third = bg.cloneNode(); third.style.left = "3198px"; road.append(third); set.append(road); flick(); const g = el("jc-group"), m = man(me, g); part("cart", null, g); const W = at(0, -.5, 1), W1 = at(-.62, -.5, 1), W2 = at(.62, -.5, 1); for (const w of [W1, W2]) { const e = part("wheel", W, g); e.style.left = parts.wheel[0] + w[0] - W[0] + "px"; void run(e, [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], 420, { iterations: 12 }); }
      set.append(g); m.put(0, .2, 2.15); m.shade.hidden = true; cue("cart"); void run(road, [{ transform: "translateX(0)" }, { transform: "translateX(-3198px)" }], 1650, { iterations: 3 }); void run(m.body, wave(20, (u) => ({ transform: `rotate(${Math.sin(u * 25) * 8}deg)` })), 900, { iterations: 5 });
      const j = (u) => Math.abs(Math.sin(u * 31)) * 9; await run(g, wave(20, (u) => ({ transform: `translate(${-900 + 760 * ease(u)}px, ${-j(u)}px)` })), 900); await run(g, wave(20, (u) => ({ transform: `translate(${-140 + 60 * u}px, ${-j(u)}px) rotate(${Math.sin(u * 14) * 1.5}deg)` })), 800); cue("swing");
      await run(g, wave(20, (u) => ({ transform: `translate(${-80 + 130 * u}px, ${-120 * 4 * u * (1 - u)}px) rotate(${-14 + 28 * u}deg)` })), 760); cue("rock"); const r = at(.3, -.3, .6); bits(r[0], r[1], "spark", 22, 330); void shake(300, 12); await run(g, wave(14, (u) => ({ transform: `translate(${50 + 40 * u}px, ${-j(u)}px)` })), 500); await run(g, wave(16, (u) => ({ transform: `translate(${90 + 1400 * u * u}px, ${-j(u)}px)` })), 620);
    },
    async swing() { // the monkey butts the swing across the river with the player on it
      const P = at(0, -.6, 7.4), g = el("jc-group"), A = 25, L = at(-5, -.6, .95), G = [L[0], L[1]], feet = at(0, -.6, 1.12); g.style.transformOrigin = `${P[0]}px ${P[1]}px`; g.style.transform = `rotate(${A}deg)`; set.append(g); part("swing", null, g);
      const r = man(me, g); r.shade.hidden = true; r.el.style.transform = `translate(${feet[0]}px, ${feet[1]}px) scale(${feet[2] * SIZE / 240})`; const mk = el("jc-group", part("monkey"), part("laugh")), [mad, ha] = mk.children; ha.style.visibility = "hidden"; mk.style.transformOrigin = `${G[0]}px ${G[1]}px`; set.append(mk); front();
      const an = (f, ms) => run(g, wave(24, (u) => ({ transform: `rotate(${f(u)}deg)` })), ms), hop = (dx0, dx1, high, ms, deg = 0) => run(mk, wave(12, (u) => ({ transform: `translate(${mix(dx0, dx1, u)}px, ${-high * 4 * u * (1 - u)}px) rotate(${deg * u}deg)` })), ms);
      void an((u) => A + 1.5 * Math.sin(u * 12.6), 1500); await hop(-330, -90, 70, 360); cue("hop"); await hop(-90, -90, 60, 300); cue("hop"); await hop(-90, -90, 60, 300); void r.shiver(500, 4); await run(mk, [{ transform: "translate(-90px, 0) rotate(0deg)" }, { transform: "translate(-190px, 0) rotate(-14deg)" }], 260, { easing: "ease-out" }); await wait(140);
      await hop(-190, 10, 25, 150, 16); cue("squash"); void shake(260, 10); bits(G[0] + 210, G[1] - 170, "dust", 9, 190); cue("swing"); void hop(10, -20, 40, 340); void run(r.body, wave(16, (u) => ({ transform: `rotate(${Math.sin(u * 14) * 14}deg)` })), 900); await an((u) => A * Math.cos(u * 3.1416) * (1 + .3 * u), 900);
      if (!over) { r.el.remove(); mad.style.visibility = "hidden"; ha.style.visibility = ""; const a = 1.3 * A * Math.PI / 180, X = 6.28 * Math.sin(a), Z = 7.4 - 6.28 * Math.cos(a), m = man(); m.put(X, -.6, Z); set.insertBefore(m.el, set.querySelector(".jc-front")); void an((u) => -1.3 * A * Math.cos(u * 6.28) * (1 - .4 * u), 2000); void run(mk, wave(20, (u) => ({ transform: `translate(-20px, ${-Math.abs(Math.sin(u * 18.8)) * 46}px) rotate(${Math.sin(u * 18.8) * 8}deg)` })), 1700);
        cue("relic"); await m.go(560, (u) => [mix(X, 5, u), -.6, mix(Z, .95, u) + 4 * u * (1 - u) * .9, 360 * u]); cue("hop"); await m.hop(5, -.6, .95, 320, .6); await m.hop(5, -.6, .95, 320, .6); } await wait(250);
    },
  };

  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } }; window.addEventListener("keydown", key, true); box.addEventListener("click", end);
  stage.append(box); await Promise.race([box.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }], { duration: 380, easing: "ease-in", fill: "none" }).finished.catch(() => {}), sleep(600)]);
  try { await S[name](); } finally { window.removeEventListener("keydown", key, true); over = true; leaving(); }
  await Promise.race([box.animate([{ clipPath: "circle(75% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }], { duration: 320, easing: "ease-out", fill: "both" }).finished.catch(() => {}), sleep(520)]);
  live.forEach((a) => a.cancel()); box.remove(); got.get(name)?.pics.forEach((i) => { i.src = ""; }); got.delete(name); return true;
}
