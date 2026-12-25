// Full House's bingo hall on the TV (games/full-house.js), done up like a jukebox: the room, Dotty and her girl group, Sir Reginald's wrecking ball and what it does to the wall.
// The pictures are made by tools/full-house/hall.py: hall0 (untouched) to hall5 (hanging on), hall-down, the ball and four bricks.
// Everything sits on the game's 1600 x 900 stage; the room itself is 2000 x 1125 so other screen shapes are covered too.
import { h } from "./util.js";

const P = "/brand/full-house/", STAGES = 5, HOLE = [1180, 300], RADIUS = [0, 62, 108, 157, 200, 254]; // where the ball comes through, and how big the hole is at each stage
const img = (n) => { const i = new Image(); i.src = `${P}${n}.webp`; return i; };
const pics = {}, pic = (n) => (pics[n] ||= img(n));
const ROOMS = [0, 1, 2, 3, 4, 5].map((i) => "hall" + i).concat("hall-down");
/** Loads the whole hall, so no picture is missing when the ball lands. */
export const hallReady = () => Promise.all([...ROOMS, "wrecker", "bricks", "dotty", "diva2", "diva3", "reg"].map((n) => pic(n).decode().catch(() => {})));

/** Dotty Dabber ("dotty") or Sir Reginald Wreckham ("reg"). The box is their chip; hair and hats stick out past it. */
export const hostEl = (id, cls = "") => h("span", { class: "fh-host " + cls, "aria-hidden": "true" }, h("img", { src: `${P}${id}.webp`, alt: "" }));

/** Dotty between her two backing singers. */
export const trioEl = () => h("div", { class: "fh-trio" }, ["diva2", "dotty", "diva3"].map((n) => hostEl(n)));

/** Which picture shows this much damage. The first hit always shows, and only the last one brings the hall down. */
export const stageOf = (hits, of) => (hits <= 0 ? 0 : Math.max(1, Math.min(STAGES, Math.ceil((hits / Math.max(1, of - 1)) * STAGES))));

/** The hall. back goes behind the players, front over them. sfx(name) plays swing, crash and down; wait(ms) stands still while the game is paused. */
export function hall(sfx, wait) {
  const room = h("canvas", { class: "fh-room", width: 1800, height: 1012, "aria-hidden": "true" }), rx = room.getContext("2d"); // a canvas changes picture in one go, where a new img src can blink
  const ball = h("div", { class: "fh-wrecker" }, h("img", { src: `${P}wrecker.webp`, alt: "" }), hostEl("reg", "ride")), gap = h("div", { class: "fh-gap", "aria-hidden": "true" }, ball);
  const cv = h("canvas", { class: "fh-debris", width: 1600, height: 900, "aria-hidden": "true" }), dust = h("i", { class: "fh-dust", "aria-hidden": "true" });
  const back = h("div", { class: "fh-hall" }, room), front = h("div", { class: "fh-crash" }, gap, cv, dust);
  const x = cv.getContext("2d");
  let at = 0, bits = [], raf = 0, last = 0;
  ball.style.left = HOLE[0] - 175 + "px"; ball.style.top = HOLE[1] - 533 + "px";

  // one soft puff, drawn once and stamped many times
  const puff = document.createElement("canvas"); puff.width = puff.height = 128;
  { const p = puff.getContext("2d"), g = p.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(240,204,214,.55)"); g.addColorStop(1, "rgba(240,204,214,0)"); p.fillStyle = g; p.fillRect(0, 0, 128, 128); }
  function frame() {
    const now = performance.now(), dt = Math.min(0.2, (now - last) / 1000); last = now; // real time, so a slow TV sees fewer frames and not a longer mess
    x.clearRect(0, 0, 1600, 900);
    bits = bits.filter((b) => {
      b.t += dt; if (b.t > b.life || b.y > 1000) return false;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.k < 0) { b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.6 * dt; b.s += 110 * dt; x.globalAlpha = Math.max(0, 1 - b.t / b.life) * 0.7; x.drawImage(puff, b.x - b.s / 2, b.y - b.s / 2, b.s, b.s); return true; }
      b.vy += 1500 * dt; b.r += b.vr * dt; b.s *= 1 + b.near * dt;
      x.globalAlpha = 1; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.drawImage(pic("bricks"), b.k * 160, 0, 160, 160, -b.s / 2, -b.s / 2, b.s, b.s); x.restore();
      return true;
    });
    x.globalAlpha = 1;
    raf = bits.length && cv.isConnected ? requestAnimationFrame(frame) : 0;
    if (!raf) x.clearRect(0, 0, 1600, 900);
  }
  /** Bricks and dust flying out of (cx, cy). */
  function burst(cx, cy, r, many) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < many; i++) {
      const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * r, v = rnd(160, 760);
      bits.push({ k: i % 4, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rnd(120, 420), r: rnd(0, 6), vr: rnd(-9, 9), s: rnd(46, 96), near: rnd(0, 0.9), t: 0, life: 1.9 });
    }
    for (let i = 0; i < 12; i++) { const a = rnd(0, 6.283); bits.push({ k: -1, x: cx + Math.cos(a) * r * 0.7, y: cy + Math.sin(a) * r * 0.7, vx: Math.cos(a) * rnd(40, 260), vy: Math.sin(a) * rnd(20, 160), s: rnd(130, 260), t: 0, life: rnd(1, 1.9) }); }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  const shake = (s) => back.animate([0, 1, -0.8, 0.6, -0.4, 0.2, 0].map((k, i) => ({ transform: `translate(${k * s}px, ${(i % 2 ? -k : k) * s * 0.6}px)` })), { duration: 520, easing: "ease-out" });
  const show = (n) => { at = n; room.dataset.at = n; rx.drawImage(pic(ROOMS[n]), 0, 0, 1800, 1012); };
  show(0);

  /** The ball swings in and the wall takes it. to = the picture it leaves behind (stageOf). */
  async function swing(to) {
    gap.style.clipPath = `circle(${RADIUS[Math.min(at, STAGES)]}px at ${HOLE[0]}px ${HOLE[1]}px)`; // it's still outside: only seen through the hole
    gap.classList.add("on"); sfx("swing");
    ball.animate([{ transform: "translate(150px, -60px) scale(.12) rotate(-14deg)" }, { transform: "scale(.5)" }], { duration: 620, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
    await wait(620);
    gap.style.clipPath = "none"; show(to); sfx("crash"); shake(16); burst(HOLE[0], HOLE[1], Math.max(80, RADIUS[to] * 0.8), 34);
    ball.animate([{ transform: "scale(.5)" }, { transform: "translate(-30px, 34px) scale(1.12) rotate(7deg)", offset: 0.22 }, { transform: "translate(12px, 0) scale(.96) rotate(-3deg)", offset: 0.55 }, { transform: "translate(-6px, 8px) scale(1) rotate(2deg)", offset: 0.8 }, { transform: "scale(.98)" }], { duration: 1500, easing: "ease-out", fill: "forwards" });
  }
  /** He pulls it back out for next time. */
  async function away() {
    ball.animate([{ transform: "scale(.98)", opacity: 1 }, { transform: "translate(120px, -190px) scale(.3) rotate(-16deg)", opacity: 1, offset: 0.8 }, { transform: "translate(150px, -260px) scale(.2) rotate(-18deg)", opacity: 0 }], { duration: 520, easing: "ease-in", fill: "forwards" });
    await wait(520); gap.classList.remove("on");
  }
  /** The last hit: everything goes, and when the dust clears there's a car park sign. */
  async function fall() {
    await swing(STAGES); await wait(700);
    for (const [cx, cy, ms] of [[420, 260, 260], [900, 160, 240], [260, 420, 200], [700, 380, 160]]) { sfx("crash"); shake(24); burst(cx, cy, 210, 26); await wait(ms); }
    dust.classList.add("on"); sfx("down"); await wait(650);
    gap.classList.remove("on"); show(STAGES + 1); await wait(500);
    dust.classList.remove("on"); await wait(900);
  }
  return { back, front, swing, away, fall, get down() { return at > STAGES; } };
}
