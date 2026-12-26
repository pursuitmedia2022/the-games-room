// Balls Deep on the TV: The Parents Are Away (Kevin's picks 2026-12-26: the theme, and the pizza box along the bottom with masking tape names and crushed cups).
// A house party in the good front room. Red's cups are on the left of the dining table and Blue's on the right; every cup that goes down breaks something on that side
// of the room, and the headlights in the window get nearer every round. The stage is 1600 x 900 units, scaled to the screen; the painting runs past it, and the pizza box
// sits along the bottom of whatever shape the screen is (css/ballsdeep.css, tools/balls-deep/paint.py). The game itself is games/table/balls-deep.js.
import { h, shuffle } from "./util.js";
import { chipEl } from "./players.js";
import { play as sound } from "./fx.js";
import { RACK } from "./bpgames.js";

const P = "/brand/balls-deep/";
const pic = (n, cls = "") => h("img", { class: cls, src: `${P}${n}.webp`, alt: "", draggable: "false" });
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// What breaks: the picture, where it goes on the stage [x, y, w, h] (from paint.py, 24 up), what the pizza box says about it, and how it sounds.
const BREAK = {
  [-1]: [
    ["cat", [238, 88, 198, 220], "There goes the cat portrait", "Mum painted that herself.", "m-smash"],
    ["lamp", [78, 84, 158, 290], "The lamp's on fire", "It was ugly, but it was Grandma's.", "burn"],
    ["vase", [0, 380, 176, 296], "The vase. Again", "There isn't enough tape in the world.", "glass"],
    ["curtainl", [434, 48, 128, 330], "One curtain, ripped to bits", "Now the whole street can see in.", "tape"],
    ["gnome", [598, 338, 118, 78], "The gnome has lost his head", "He was only here to guard the window.", "snap"],
    ["sofal", [126, 360, 522, 200], "Not the good sofa!", "Nobody was ever allowed to sit on it.", "boing"],
  ],
  1: [
    ["bowl", [850, 314, 180, 104], "The goldfish bowl!", "Don't panic. He's in a party cup.", "glass"],
    ["curtainr", [1046, 48, 126, 330], "The other curtain caught fire", "It's out now. Mostly.", "burn"],
    ["palm", [1152, 170, 330, 240], "Dad's palm has snapped", "And whose bra is that?", "snap"],
    ["ball", [1476, -24, 124, 186], "Someone hit the disco ball", "It was hired. Bye bye, deposit.", "m-smash"],
    ["lampr", [1478, 212, 122, 148], "The other lamp blew up", "Call it mood lighting.", "power"],
    ["sofar", [972, 368, 528, 220], "That's the other sofa gone", "The stuffing is meant to stay inside.", "boing"],
  ],
};
/** Where the parents are, round by round. */
export const AWAY = ["Mum and Dad are still on the motorway.", "Mum and Dad have stopped for petrol.", "Dad has taken a wrong turn. Lucky you.", "Dad has finally asked for directions.", "Mum has texted: “Home soon! x”", "They're passing the bottle shop.",
  "They've turned into your street.", "They're waving at the neighbours.", "They're right outside!", "They're in the driveway! Last round."];

/** Every picture the TV needs, so nothing is half drawn when the room appears. */
export const partyReady = () => Promise.race([Promise.all(["room", "box", "tape", "cup", "crushed", "lid", ...["ref", "chad", "tina", "nanagin", "bouncer", "steve"].map((n) => `h-${n}`), ...Object.values(BREAK).flat().map((b) => `x-${b[0]}`)]
  .map((n) => load(`${P}${n}.webp`)).concat(["400 40px 'Permanent Marker'", "400 60px 'Bebas Neue'"].map((f) => document.fonts?.load(f).catch(() => {})))), new Promise((r) => setTimeout(r, 6000))]);

/* ---------- the table ---------- */
const CUP = { w: 54, h: 68, rim: 7 };
/** Where the foot of a cup is. u, d: its place in the rack (lib/bpgames.js); whoever throws at it has u = 1 on their right. */
const foot = (side, u, d) => ({ x: side < 0 ? 330 + 62 * (2 - d) : 1316 - 62 * (2 - d), y: 588 + 32 * u * side });
const rim = (side, u, d) => { const f = foot(side, u, d); return { x: f.x, y: f.y - CUP.h + CUP.rim, floor: f.y }; };
const SEAT = 378, GAP = 116;

export function partyStage(red, blue) {
  const ns = "http://www.w3.org/2000/svg", fly = document.createElementNS(ns, "svg");
  fly.setAttribute("viewBox", "0 0 1600 900"); fly.setAttribute("class", "bp-fly");
  const seats = new Map(), cast = h("div", { class: "bp-cast" }), cups = h("div", { class: "bp-cups" }), broken = h("div", { class: "bp-broken" });
  for (const t of [red, blue]) t.ps.forEach((p, i) => {
    const x = (t.side < 0 ? 386 : 1214) + (i - (t.ps.length - 1) / 2) * GAP, name = h("span", {}, p.name), el = h("div", { class: "bp-seat", style: { left: `${x}px`, top: `${SEAT}px` } }, chipEl(p, "bp-chip"), h("div", { class: "bp-tape" }, name));
    cast.append(el); seats.set(p, { el, x, name });
  });
  const car = h("div", { class: "bp-car", "aria-hidden": "true" }, h("i"), h("i"));
  const cam = h("div", { class: "bp-cam" }, ["", " bp-left", " bp-right"].map((c) => h("i", { class: "bp-room" + c })), h("div", { class: "bp-window" }, car), broken, cast, cups, fly);
  const lid = h("div", { class: "bp-lid", "aria-live": "polite" }), world = h("div", { class: "bp-world" }, cam), top = h("div", { class: "bp-world bp-top" }, lid); // top: over the room and the pizza box
  const score = (t) => { const icons = h("div", { class: "bp-icons" }), name = h("div", { class: "bp-side" }, t.name.replace("Team ", "")); return { el: h("div", { class: "bp-score " + (t.side < 0 ? "l" : "r") }, name, icons), icons, name }; };
  const sc = { [-1]: score(red), 1: score(blue) }, words = h("div", { class: "bp-mid", "aria-live": "polite" });
  const box = h("div", { class: "bp-box" }, pic("box"), pic("box"), pic("box"), sc[-1].el, words, sc[1].el);
  const count = h("div", { class: "bp-round" }), el = h("div", { class: "bp-party", id: "bp" }, world, box, top);
  el.addEventListener("scroll", () => el.scrollTo(0, 0)); // older TVs do not know overflow: clip, and a focused button could push the picture aside
  const todo = { [-1]: shuffle(BREAK[-1].slice()), 1: shuffle(BREAK[1].slice()) };
  let placed = false;

  const place = () => {
    if (!el.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    world.style.transform = top.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${(innerHeight - 900 * k) / 2}px) scale(${k})`;
    box.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight - 150 * k}px) scale(${k})`;
  };
  window.addEventListener("resize", place);
  const shrink = (node, max, min) => { let f = max; node.style.fontSize = f + "px"; while (node.scrollWidth > node.clientWidth && f > min) node.style.fontSize = --f + "px"; };

  return {
    el, top,
    mount() { place(); placed = true; this.names(); document.querySelector(".topbar > .top-actions")?.after(count); window.addEventListener("gamesroom:leave", this.destroy, { once: true }); },
    destroy() { window.removeEventListener("resize", place); count.remove(); },
    names() { for (const s of seats.values()) { s.name.classList.remove("two"); shrink(s.name, 23, 14); if (s.name.scrollWidth > s.name.clientWidth) { s.name.classList.add("two"); shrink(s.name, 15, 9); } } for (const s of Object.values(sc)) shrink(s.name, 32, 18); },
    /** Who is playing this round. */
    up(...ps) { for (const [p, s] of seats) s.el.classList.toggle("up", ps.includes(p)); },
    /** The cups on the table and on the pizza box. aim = { side, cup } lights one up. */
    cups(aim = null) {
      const all = [red, blue].flatMap((t) => t.left.map((i) => ({ i, side: t.side, ...foot(t.side, RACK[i].u, RACK[i].d) }))).sort((a, b) => a.y - b.y);
      cups.replaceChildren(...all.map((c) => { const e = pic("cup", aim && aim.side === c.side && aim.cup === c.i ? "aim" : ""); e.style.left = `${c.x - CUP.w / 2}px`; e.style.top = `${c.y - CUP.h}px`; return e; }));
      for (const t of [red, blue]) { sc[t.side].icons.replaceChildren(...[0, 1, 2, 3, 4, 5].map((i) => pic(i < t.left.length ? "cup" : "crushed", i < t.left.length ? "" : "x"))); sc[t.side].icons.setAttribute("aria-label", `${t.left.length} cups left`); }
    },
    /** What the pizza box says: a big line, and a small one under it. */
    say(big, small = "") { const b = h("b", {}, big); words.replaceChildren(b, h("span", {}, small)); shrink(b, 50, 24); shrink(words.lastChild, 23, 15); },
    /** Round 1 to 10: it says so in the top row, and the headlights come nearer. */
    round(r, of) { count.textContent = `Round ${r} of ${of}`; car.style.setProperty("--near", String(Math.pow(1.24, r - 1))); car.style.setProperty("--down", `${(r - 1) * 1.6}px`); },
    /** The pizza box lid with something on it; nothing = put it away. */
    lid(...kids) { kids = kids.flat().filter(Boolean); el.classList.toggle("open", !!kids.length); if (kids.length) lid.replaceChildren(h("div", { class: "bp-in" }, kids)); else lid.replaceChildren(); },
    /** The next thing on this side of the room gets broken, close up. */
    async smash(side) {
      const next = todo[side].shift(); if (!next) return;
      const [n, [x, y, w, hh], big, small, snd] = next, cx = x + w / 2, cy = y + hh / 2, k = Math.min(2.1, 620 / Math.max(w * .7, hh)), i = pic("x-" + n), dust = h("div", { class: "bp-dust", style: { left: `${cx}px`, top: `${cy}px` } }, [0, 1, 2, 3, 4, 5, 6, 7].map((d) => h("i", { style: { "--a": `${d * 45 + 12}deg`, "--l": `${50 + ((d * 37) % 50) + Math.min(w, hh) * .3}px` } })));
      Object.assign(i.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px` });
      // stay inside the painting, and keep the middle of the picture between the top row and the pizza box
      const tx = Math.max(1600 - k * 1880, Math.min(k * 280, 800 - k * cx)), ty = Math.max(900 - k * 1080, Math.min(k * 200, 400 - k * cy));
      el.classList.add("close"); cam.style.transform = `translate(${tx}px, ${ty}px) scale(${k})`; await wait(850);
      broken.append(i, dust); sound(snd); if (snd !== "glass") sound("m-smash", { vol: .35 }); this.say(big, small); cam.classList.add("shake"); await wait(1900);
      cam.classList.remove("shake"); cam.style.transform = ""; el.classList.remove("close"); dust.remove(); await wait(700);
    },
    /** The ball, from whoever throws it to { u, d } on the other rack. hit: it goes in; or it bounces off the table. */
    throwBall(p, side, land, hit) {
      const s = seats.get(p), a = { x: s.x, y: SEAT - 40 }, b = rim(side, land.u, land.d), qx = (a.x + b.x) / 2, qy = Math.min(a.y, b.y) - 330, r = 17;
      fly.innerHTML = `<defs><radialGradient id="bpball" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff3df"/><stop offset="1" stop-color="#b9a58c"/></radialGradient></defs><path class="bp-trail" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 17" opacity=".8"/><circle class="bp-ball" r="${r}" fill="url(#bpball)"/>`;
      const ball = fly.querySelector(".bp-ball"), trail = fly.querySelector(".bp-trail"), dir = Math.sign(b.x - a.x);
      const run = (ms, f) => new Promise((done) => { const t0 = performance.now(), end = setTimeout(done, ms + 1500); // a hidden tab pauses the drawing, so it also ends by the clock
        const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k < 1) requestAnimationFrame(step); else { clearTimeout(end); done(); } }; requestAnimationFrame(step); });
      return (async () => {
        await run(1050, (t) => {
          const m1x = a.x + (qx - a.x) * t, m1y = a.y + (qy - a.y) * t, x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * qx + t * t * b.x, y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * qy + t * t * b.y;
          trail.setAttribute("d", `M${a.x} ${a.y} Q${m1x} ${m1y} ${x} ${y}`); ball.setAttribute("transform", `translate(${x} ${y}) scale(${1 - t * .3})`);
        });
        if (hit) await run(240, (k) => { ball.setAttribute("transform", `translate(${b.x} ${b.y + k * 9}) scale(${.7 * (1 - k * .5)})`); ball.style.opacity = 1 - k; });
        else await run(800, (k) => { ball.setAttribute("transform", `translate(${b.x + dir * 230 * k} ${b.y + (b.floor + 14 - b.y) * k - Math.abs(Math.sin(k * Math.PI * 1.5)) * 90 * (1 - k * .5)}) scale(.7)`); ball.style.opacity = 1 - Math.max(0, k - .7) / .3; });
        await wait(200); fly.replaceChildren();
      })();
    },
    /** SUNK!, over everything. Returns a function that takes it away. */
    sunk(who, drinks, sips) {
      const o = h("div", { class: "bp-over" }, h("div", { class: "bp-sunkcup" }, h("i"), pic("cup")), h("h2", {}, "SUNK!"), h("p", {}, h("b", {}, who), ` ${drinks} `, h("span", {}, sips)));
      top.append(o); return async () => { o.classList.add("out"); await wait(350); o.remove(); };
    },
    /** The parents are home: headlights through the window, then the news. */
    async home(big, small) {
      el.classList.add("home"); sound("horn"); await wait(1500);
      const o = h("div", { class: "bp-over home" }, h("h2", { class: "long" }, "They're home!"), h("p", {}, h("b", {}, big)), h("p", { class: "less" }, small)); top.append(o); return async () => { o.classList.add("out"); await wait(350); o.remove(); };
    },
  };
}
