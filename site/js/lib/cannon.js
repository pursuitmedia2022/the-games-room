// Close Call's moving parts (games/close-call.js, phone/cannon.js, css/cannon.css): the cannons, the targets, the flights, the smoke and water, and the sounds.
// The pictures are 3D renders cut out by tools/close-call/pack.py. Each one is drawn at the size it has on the 1600 x 900 stage.
import { h } from "./util.js";
import { COLORS } from "./party.js";
import { chipEl } from "./players.js";
import { soundSet } from "./fx.js";

const P = "/brand/close-call/";
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
/** Every picture the TV needs, so nobody is fired out of a half-drawn cannon. */
export const circusReady = () => Promise.all(["ring", "hole", "kaboom", ...COLORS.map((_, i) => `can${i}`), ...[0, 1, 2, 3].flatMap((i) => [`tgt${i}`, `tgt${i}f`])].map((n) => load(`${P}${n}.webp`)));

/** A player's cannon, with the player sitting in the muzzle. The front of the muzzle is a second layer, over the chip. */
export function cannonEl(p, chip = chipEl(p, "cb-chip")) {
  const n = Math.max(0, COLORS.indexOf(p.color)), src = `${P}can${n}.webp`;
  return h("div", { class: "cb-can" }, h("img", { src, alt: "" }), h("div", { class: "cb-seat" }, chip), h("img", { class: "front", src, alt: "" }));
}
/** What everyone is aiming for. Whoever lands in it goes in .cb-in, between its back and its front. */
export function targetEl(t) {
  const seat = h("div", { class: "cb-in" });
  return { seat, el: h("div", { class: `cb-tgt t${t.id}` }, h("img", { src: `${P}tgt${t.id}.webp`, alt: "" }), seat, h("img", { class: "front", src: `${P}tgt${t.id}f.webp`, alt: "" })) };
}
export const picture = (n, cls = "") => h("img", { class: cls, src: `${P}${n}.webp`, alt: "" });

/** Spreads things out along the sand so nobody stands on anybody. items: [{ x, w, fixed }]; x moves, w is the room each one needs. */
export function spread(items, lo, hi) {
  const s = [...items].sort((a, b) => a.x - b.x || (a.fixed ? 1 : 0));
  for (let k = 0; k < 200; k++) {
    let moved = false;
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], need = (a.w + b.w) / 2 - (b.x - a.x); if (need <= 0.5) continue;
      moved = true;
      if (a.fixed) b.x += need; else if (b.fixed) a.x -= need; else { a.x -= need / 2; b.x += need / 2; }
    }
    for (const i of s) if (!i.fixed) { const x = Math.min(hi, Math.max(lo, i.x)); if (x !== i.x) { i.x = x; moved = true; } }
    if (!moved) break;
  }
  return items;
}

/* ---------- smoke, water and sand ---------- */
const soft = (rgb) => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${rgb},.9)`); r.addColorStop(.5, `rgba(${rgb},.45)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; };
/** One see-through layer over the stage. bang(x, y), splash(x, y, tea), dust(x, y): stage units. It only draws while something is moving. */
export function puffs() {
  const el = h("canvas", { class: "cb-fx", width: 1600, height: 900, "aria-hidden": "true" }), g = el.getContext("2d"), R = Math.random;
  const pic = { smoke: soft("238,228,216"), fire: soft("255,176,60"), sand: soft("222,176,108") };
  let bits = [], raf = 0, last = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, 1600, 900);
    bits = bits.filter((b) => (b.age += dt) < b.life);
    for (const b of bits) {
      if (b.age < 0) continue;
      b.vy += b.g * dt; b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const f = b.age / b.life; g.globalAlpha = Math.min(1, (1 - f) * 1.6) * b.a;
      if (b.pic) { const s = b.r * (1 + f * b.grow); g.drawImage(pic[b.pic], b.x - s, b.y - s, s * 2, s * 2); }
      else { g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * 1.35, Math.atan2(b.vx, -b.vy), 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(b.x - b.r * .3, b.y - b.r * .4, b.r * .3, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1; raf = bits.length && el.isConnected ? requestAnimationFrame(frame) : 0; if (!raf) g.clearRect(0, 0, 1600, 900);
  }
  const add = (n, make) => { for (let i = 0; i < n; i++) bits.push({ age: 0, life: 1, vx: 0, vy: 0, g: 0, drag: 0, a: 1, grow: 0, r: 10, ...make(i) }); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  return { el,
    bang(x, y, k = 1) {
      add(9, () => ({ x: x + (R() - .5) * 30 * k, y, vx: (R() - .5) * 200 * k, vy: -(120 + R() * 340) * k, drag: 2.6, life: .28 + R() * .2, pic: "fire", r: 34 * k, grow: .8 }));
      add(16, () => ({ x: x + (R() - .5) * 50 * k, y, vx: (R() - .5) * 240 * k, vy: -(40 + R() * 260) * k, drag: 2.2, life: .9 + R() * .8, pic: "smoke", r: 30 * k, grow: 1.7, a: .75 }));
    },
    splash(x, y, tea = false) { add(64, () => { const a = (R() - .5) * 1.7, v = 260 + R() * 620; return { x: x + (R() - .5) * 60, y, vx: Math.sin(a) * v * .62, vy: -Math.cos(a) * v, g: 1500, life: .9 + R() * .5, r: 3 + R() * 8, c: tea ? "rgba(176,98,40,.9)" : "rgba(150,224,255,.9)" }; }); },
    dust(x, y) { add(12, () => ({ x: x + (R() - .5) * 60, y: y + R() * 8, vx: (R() - .5) * 300, vy: -R() * 130, drag: 2.4, life: .5 + R() * .5, pic: "sand", r: 20, grow: 1.4, a: .8 })); } };
}

export const cannonSfx = soundSet({ ask: "slide", lock: "lockin", fire: "cannon", drum: "drum", splash: [["splash"], ["applause", 0.3, 0.7]], thud: [["slap", 0, 0.35]], roof: [["glass", 0, 0.5], ["gasp", 0.15, 0.9]], damp: [["boing", 0, 0.6]], miss: "awww", target: "ooh", win: [["victory"], ["applause", 0.3]] });
