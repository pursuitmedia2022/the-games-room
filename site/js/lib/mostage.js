// Motive on the TV: the Grand Hotel with its front off (Kevin 2026-12-25 picked "Dolls' House with Lights Out"). Everything is a picture
// rendered in 3D ahead of time (tools/motive), moved about with transforms, so a slow TV can keep up. Laid out on a 1600 x 900 stage and
// scaled to the screen. The torches in the dark are drawn on one canvas: a dark picture, and the lit one showing through the beams.
import { h, shuffle, countdown, clock } from "./util.js";
import { chipEl } from "./players.js";
import { soundSet, loop } from "./fx.js";
import { ART } from "../data/motiveart.js";
import { BY, ROOMS, person, src, tile, caseBoard, theoryLine } from "./motivecast.js";

export const moSfx = soundSet({
  thunder: [["boom", 0, .8]], power: "power", lights: "lights", run: "march", arrive: "press", ask: "slide", clue: "tile", found: "bonus", nothing: "awww",
  dun: "dun", gasp: "gasp", ooh: "ooh", tension: "tension", drum: "drum", solved: [["solved"], ["applause", .8]], wrong: "wrong", cellar: [["trapdoor"], ["fall", .12]], heart: "heart", crack: "caught", walk: "getaway",
  salmon: [["slap"]], cigar: [["boom"]], trifle: [["splat"]], chandelier: [["glass"]], swordfish: [["swipe"], ["boing", .12]], piano: [["lc-kaboom"]], bell: "bell",
});
const stopAnims = (el) => el.getAnimations?.().forEach((a) => a.cancel());
/** Plays an animation and leaves the thing where it ends. */
export const anim = (el, frames, o) => el.animate(frames, { duration: 400, easing: "ease-out", fill: "both", ...o }).finished.catch(() => {});
const pic = (name) => { const i = new Image(); i.decoding = "async"; i.src = src(name); return i; };
const PICS = {};
const image = (name) => (PICS[name] ||= pic(name));
/** Fetched while the lobby is up. */
export function loadMotive() { ["hotel", "cell", "desk", ...ROOMS.map((r) => "r-" + r.id), ...Object.keys(ART.who).flatMap((w) => [w, w + "-t"]), ...Object.keys(ART.weapon)].forEach(image); }

export function stage(life) {
  /* ---------- the hotel ---------- */
  const rooms = {}, men = new Map(), chips = new Map(); // men: suspect -> token, chips: player -> token
  const H = ART.hotel, layer = h("div", { class: "mo-people" });
  for (const r of ROOMS) {
    const [x, y, w, hh] = H[r.id], who = h("div", { class: "mo-rn" }, r.name);
    rooms[r.id] = h("div", { class: "mo-rm", "data-room": r.id, style: { left: x + "px", top: y + "px", width: w + "px", height: hh + "px" } }, h("i", { class: "mo-dk" }), who);
  }
  const [sx, sy, sx1] = ART.sign, flash = h("i", { class: "mo-flash" }), hotel = h("div", { class: "mo-hotel" }, h("img", { class: "mo-bg", src: src("hotel"), alt: "" }), h("i", { class: "mo-rain", "aria-hidden": "true" }), flash, h("div", { class: "mo-neon", style: { left: sx - 20 + "px", top: sy - 6 + "px", width: sx1 - sx + 40 + "px" } }, "THE GRAND"), Object.values(rooms), layer);
  const left = h("div", { class: "mo-left" }), scene = h("div", { class: "mo-scene" }), over = h("div", { class: "mo-over" }), acts = h("div", { class: "mo-acts" });
  const el = h("div", { class: "mo-stage" }, hotel, left, scene, over, acts), far = h("img", { class: "mo-far", src: src("hotel"), alt: "" });
  scene.hidden = true;
  let K = 1, X = 0, Y = 0, placed = false;
  const place = () => {
    if (placed && !el.isConnected) return window.removeEventListener("resize", place);
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    K = lp ? Math.min(w / 1600, (innerHeight - 36) / 732) : Math.min(w / 1600, innerHeight / 900); X = x0 + w / 2 - 800 * K; Y = lp ? (innerHeight - 36) / 2 - 440 * K : innerHeight / 2 - 450 * K; // no header on a phone, and a thin bottom row
    el.style.transform = `translate(${X}px, ${Y}px) scale(${K})`;
  };
  window.addEventListener("resize", place); requestAnimationFrame(() => { place(); placed = true; });

  /** Waits, standing still while the game is paused. After the player leaves it never comes back, so nothing plays on. skip: a click or Enter moves on. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } }, t = life.track(countdown(ms, null, () => end()));
    function end() { t.stop(); window.removeEventListener("keydown", key); el.removeEventListener("click", end); if (life.alive) done(); }
    if (skip) setTimeout(() => { if (!life.alive) return; window.addEventListener("keydown", key); el.addEventListener("click", end); }, 400);
  });

  /* ---------- thunder ---------- */
  function thunder(loud = 1) { anim(flash, [{ opacity: 0 }, { opacity: .8, offset: .08 }, { opacity: .1, offset: .2 }, { opacity: .6, offset: .28 }, { opacity: 0 }], { duration: 900 }); if (loud) moSfx("thunder"); }
  const storm = setInterval(() => { if (!life.alive || !el.isConnected) return clearInterval(storm); if (scene.hidden && !document.hidden && !clock.paused && Math.random() < .5) thunder(0); }, 11_000);

  /* ---------- who stands where ---------- */
  const at = new Map(); // token -> [x, y]
  function spots(where, whoList) { // where: Map(id -> room)
    const out = new Map();
    for (const r of ROOMS) {
      const [, , , , f0, f1, fy] = H[r.id], s = whoList.s.filter((id) => where.get(id) === r.id), p = whoList.p.filter((q) => where.get(q.id) === r.id);
      const row = (list, y, gap, shift) => { const g = Math.min(gap, (f1 - f0) / Math.max(1, list.length - 1)); list.forEach((k, i) => out.set(k, [(f0 + f1) / 2 + shift + (i - (list.length - 1) / 2) * g, y])); };
      row(s, fy - 9, 82, p.length && s.length < 3 ? -34 : 0); row(p.map((q) => q.id), fy + 8, 54, s.length && s.length < 3 ? 46 : 0);
    }
    return out;
  }
  const token = (id) => men.get(id) || chips.get(id);
  /** Everybody walks to their place. Steps through a little hop each time so it looks like running. */
  function settle(where, list, ms = 1100) {
    const to = spots(where, list), jobs = [];
    for (const [id, m] of [...men, ...chips]) m.hidden = !to.has(id);
    for (const [id, [x, y]] of to) {
      const m = token(id), o = at.get(id); if (!m) continue;
      at.set(id, [x, y]); const T = (a, b) => `translate(${a}px, ${b}px)`; m.style.zIndex = Math.round(y);
      if (!o || !ms) { stopAnims(m); m.style.transform = T(x, y); if (!o) anim(m.firstChild, [{ transform: "scale(0)" }, { transform: "scale(1.15)", offset: .7 }, { transform: "none" }], { duration: 420 }); continue; }
      if (Math.hypot(o[0] - x, o[1] - y) < 2) continue;
      const d = Math.hypot(o[0] - x, o[1] - y) > 90 ? ms : ms / 2, n = d > 700 ? 6 : 3, f = [];
      for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2); f.push({ transform: T(o[0] + (x - o[0]) * t, o[1] + (y - o[1]) * t - (i % 2 ? 16 : 0)) }); }
      m.style.transform = T(x, y); jobs.push(m.animate(f, { duration: d, easing: "linear" }).finished.catch(() => {}));
    }
    if (jobs.length) moSfx("run");
    return Promise.all(jobs);
  }
  function people(suspects, players) {
    layer.replaceChildren(); men.clear(); chips.clear(); at.clear();
    for (const id of suspects) { const m = h("div", { class: "mo-tk" }, person(id, 58)); men.set(id, m); layer.append(m); }
    for (const p of players) { const m = h("div", { class: "mo-tk you", style: { "--c": `var(${p.color})` } }, chipEl(p, "mo-chip")); chips.set(p.id, m); layer.append(m); }
  }
  const dark = (ids) => { for (const r of ROOMS) rooms[r.id].classList.toggle("dark", ids.includes(r.id)); };
  /** One room loses its lights: they flicker, then go. */
  async function blackout(id) {
    const d = rooms[id].firstChild; moSfx("power"); rooms[id].classList.add("dark");
    await anim(d, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: .1, offset: .3 }, { opacity: 1, offset: .45 }, { opacity: .3, offset: .6 }, { opacity: 1 }], { duration: 900, fill: "none" });
  }
  /** Which rooms can be clicked: resolves with the one that was picked. */
  function pickRoom(ids, more = []) {
    return new Promise((done) => {
      const end = (v) => { for (const b of bs) b.remove(); acts.replaceChildren(); if (life.alive) done(v); };
      const bs = ids.map((id) => { const [x, y, w, hh] = H[id]; return h("button", { type: "button", class: "mo-go", "data-room": id, "aria-label": BY[id].name, style: { left: x + "px", top: y + "px", width: w + "px", height: hh + "px" }, onclick: () => { moSfx("arrive"); end(id); } }); });
      hotel.append(...bs); acts.className = "mo-acts l"; acts.replaceChildren(...more.map(([id, t, cls]) => h("button", { type: "button", class: "mo-btn " + (cls || ""), onclick: () => end(id) }, t)));
      bs[0]?.focus({ preventScroll: true });
    });
  }

  /* ---------- words: they float, without boxes ---------- */
  function talk(man, ms) { if (!man) return; man.classList.add("talk"); const t = life.track(countdown(ms, null, () => man.classList.remove("talk"))); return t; }
  /** Words in the middle of x. by: a small gold name under them. */
  function words(text, { x = 800, y = 120, w = 900, size = 46, by = "", cls = "" } = {}) {
    const e = h("div", { class: "mo-say " + cls, style: { left: x - w / 2 + "px", top: y + "px", width: w + "px", fontSize: size + "px" } }, h("p", {}, text), by ? h("small", {}, by) : null); return e;
  }
  /** Inspector Hunch says something at the side of the hotel. */
  const hunch = person("hunch", 0, "mo-hunch"), quote = h("div", { class: "mo-quote", "aria-live": "polite" });
  let qt = null;
  function inspector(text, ms = 2600) { quote.replaceChildren(h("p", {}, text), h("small", {}, "Inspector Hunch")); quote.classList.remove("go"); void quote.offsetWidth; quote.classList.add("go"); qt?.stop(); hunch.classList.remove("talk"); qt = talk(hunch, Math.min(ms, 700 + text.length * 38)); }

  /* ---------- a room, close up ---------- */
  function close(name, { dim = false } = {}) {
    over.replaceChildren(); scene.className = "mo-scene" + (dim ? " dim" : ""); scene.replaceChildren(h("img", { class: "mo-bg", src: src(name.startsWith("r-") || !BY[name] ? name : "r-" + name), alt: "" }), h("i", { class: "mo-shade" }));
    scene.hidden = false; anim(scene, [{ opacity: 0, transform: "scale(1.06)" }, { opacity: 1, transform: "none" }], { duration: 420 });
  }
  /** Back to the whole hotel. */
  function home() { over.replaceChildren(); acts.replaceChildren(); if (scene.hidden) return Promise.resolve(); return anim(scene, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(() => { scene.hidden = true; scene.replaceChildren(); stopAnims(scene); }); }
  /** Stands somebody in the close-up: x = the middle, y = where the chip meets the floor. */
  function stand(who, x, y, size, enter = 0) {
    const m = typeof who === "string" ? person(who, size) : chipEl(who, "mo-man mo-big"); m.style.setProperty("--z", size + "px"); m.style.left = x - size / 2 + "px"; m.style.top = y - size + "px";
    const sh = h("i", { class: "mo-shadow", style: { left: x - size * .55 + "px", top: y - size * .1 + "px", width: size * 1.1 + "px", height: size * .2 + "px" } }); scene.append(sh, m); m._shadow = sh;
    if (enter) { anim(m, [{ transform: `translateX(${enter}px) rotate(${enter / 6}deg)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.3,1.2,.5,1)" }); anim(sh, [{ opacity: 0 }, { opacity: 1 }], { duration: 650 }); }
    return m;
  }
  const floor = (room) => ART.floor[room] || 720;

  /* ---------- a theory, acted out ---------- */
  function weapon(id, w) { const [a, b] = ART.weapon[id], e = h("img", { class: "mo-weapon", src: src(id), alt: "", style: { width: w + "px", height: w * b / a + "px" } }); scene.append(e); e._h = w * b / a; return e; }
  const puff = (x, y, n, c) => { for (let i = 0; i < n; i++) { const s = 60 + Math.random() * 110, a = Math.random() * 6.3, d = 60 + Math.random() * 150, e = h("i", { class: "mo-puff", style: { left: x - s / 2 + "px", top: y - s / 2 + "px", width: s + "px", height: s + "px", background: `radial-gradient(closest-side, ${c}, transparent)` } }); scene.append(e); anim(e, [{ transform: "scale(.2)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 60}px) scale(1.5)`, opacity: 0 }], { duration: 700 + Math.random() * 600 }).then(() => e.remove()); } };
  const shake = () => anim(scene, [0, 1, 2, 3, 4, 5].map((i) => ({ transform: `translate(${i % 2 ? 9 : -9}px, ${i % 3 ? 6 : -6}px)` })).concat({ transform: "none" }), { duration: 380 });
  /** What the weapon does to Sir Monty. x, y = his feet. */
  async function strike(id, man, x, y, z) {
    const top = y - z, fall = (dir, ms = 520) => anim(man, [{ transform: "none" }, { transform: `translate(${dir * z * .5}px, 0) rotate(${dir * 90}deg)` }], { duration: ms, easing: "cubic-bezier(.5,0,.9,.6)" }).then(() => anim(man, [{ transform: `translate(${dir * z * .5}px, 0) rotate(${dir * 90}deg)` }, { transform: `translate(${dir * z * .5}px, -14px) rotate(${dir * 86}deg)` }, { transform: `translate(${dir * z * .5}px, 0) rotate(${dir * 90}deg)` }], { duration: 200 }));
    man.style.transformOrigin = "50% 50%";
    const go = (e, f, o) => anim(e, f.map(([a, b, r = 0, s = 1]) => ({ transform: `translate(${a}px, ${b}px) rotate(${r}deg) scale(${s})` })), o);
    if (id === "salmon") { const e = weapon(id, 400); await go(e, [[x - 720, top - 30, -20], [x - 640, top - 90, -70]], { duration: 500 }); const p = go(e, [[x - 640, top - 90, -70], [x - 380, top + 20, 18]], { duration: 170, easing: "ease-in" }); await p; moSfx(id); shake(); fall(1); await go(e, [[x - 380, top + 20, 18], [x - 470, top + 40, -14], [x - 440, top + 30, 4]], { duration: 420 }); }
    if (id === "cigar") { const e = weapon(id, 250); await go(e, [[x - 700, top + z * .35, 0, .5], [x - 235, top + z * .56, 0, 1]], { duration: 650 }); for (let i = 0; i < 3; i++) await go(e, [[x - 235, top + z * .56, 0, 1], [x - 235, top + z * .56, 0, 1.08], [x - 235, top + z * .56, 0, 1]], { duration: 210 }); moSfx(id); shake(); e.remove(); puff(x, top + z * .5, 9, "rgba(255,170,40,.95)"); puff(x, top + z * .4, 14, "rgba(60,54,60,.95)"); man.classList.add("burnt"); await hold(700); await fall(1, 700); }
    if (id === "trifle") { const e = weapon(id, 300); await go(e, [[x - 900, y - e._h - 6], [x - 430, y - e._h - 6]], { duration: 700 }); await go(e, [[x - 430, y - e._h - 6], [x - 330, top - 60, 50], [x - 260, top - 20, 105]], { duration: 460, easing: "ease-in" }); moSfx(id); man.classList.add("green"); puff(x, top + z * .4, 9, "rgba(255,250,235,.95)"); puff(x, top + z * .5, 5, "rgba(120,240,90,.9)"); go(e, [[x - 260, top - 20, 105], [x - 520, y - e._h * .8, 200]], { duration: 500, easing: "ease-in" }); await anim(man, [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: `rotate(${i % 2 ? 7 : -7}deg)` })), { duration: 700 }); await fall(1); }
    if (id === "chandelier") { const e = weapon(id, 440); await go(e, [[x - 220, -e._h - 20], [x - 220, -90, 3], [x - 220, -110, -3], [x - 220, -100, 2]], { duration: 900 }); await go(e, [[x - 220, -100, 2], [x - 220, y - e._h + 22, 0]], { duration: 260, easing: "ease-in" }); moSfx(id); shake(); puff(x, y - 60, 8, "rgba(255,226,150,.9)"); man.style.transformOrigin = "50% 100%"; anim(man, [{ transform: "none" }, { transform: "scale(1.25,.5)" }], { duration: 120 }); man._shadow.after(e); await hold(500); }
    if (id === "swordfish") { const e = weapon(id, 560); await go(e, [[x - 1300, top - 10, 0], [x - 900, top - 30, -4]], { duration: 520 }); await go(e, [[x - 900, top - 30, -4], [x - 960, top - 20, -4]], { duration: 260 }); await go(e, [[x - 960, top - 20, -4], [x - 560, top + 20, 0]], { duration: 130, easing: "ease-in" }); moSfx(id); shake(); anim(man, [{ transform: "none" }, { transform: "translate(200px,-260px) rotate(300deg)", offset: .5 }, { transform: `translate(${z * .5 + 60}px, 0) rotate(450deg)` }], { duration: 900, easing: "ease-in-out" }); await hold(950); }
    if (id === "piano") { const e = weapon(id, 520); const sh = h("i", { class: "mo-shadow", style: { left: x - 240 + "px", top: y - 40 + "px", width: "480px", height: "80px" } }); scene.append(sh); await anim(sh, [{ transform: "scale(.1)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 800 }); await go(e, [[x - 250, -e._h - 60, -5], [x - 250, y - e._h + 34, 0]], { duration: 260, easing: "ease-in" }); moSfx(id); shake(); man.style.visibility = "hidden"; man._shadow.style.visibility = "hidden"; puff(x, y - 40, 12, "rgba(220,200,170,.9)"); await hold(500); }
  }
  /** Plays out "s, with w, in r". Resolves with what is on the scene so the caller can carry on. */
  async function theory({ s, w, r }, title) {
    close(r); const fy = Math.min(778, floor(r) + 20), z = 270; moSfx("dun");
    const killer = stand(s, 430, fy, z, -520), monty = stand("monty", 1090, fy, z, 520); over.append(h("i", { class: "mo-top" }), words(theoryLine({ s, w, r }), { x: 860, y: 100, w: 1080, size: 44, by: title }));
    await hold(1300); talk(killer, 500); await strike(w, monty, 1090, fy, z); anim(killer, [{ transform: "none" }, { transform: "translateY(-26px)" }, { transform: "none" }], { duration: 300, iterations: 2 }); return { killer, monty };
  }

  /* ---------- everybody in a line, one spotlight ---------- */
  async function lineup(name, accused, suspects) {
    close("r-lobby", { dim: true }); moSfx("drum");
    const row = suspects.map((id, i) => { const m = stand(id, 175 + i * 178.5, 700, 138); m.classList.add("shade"); return m; }), lamp = h("i", { class: "mo-spot" }); scene.append(lamp);
    over.append(words(`${name} says it was...`, { x: 800, y: 104, size: 44 }));
    const xs = suspects.map((_, i) => 175 + i * 178.5), hit = suspects.indexOf(accused), path = shuffle(xs.map((_, i) => i)).slice(0, 5).concat(hit), f = path.map((i) => ({ transform: `translateX(${xs[i]}px)` }));
    await anim(lamp, f, { duration: 2300, easing: "ease-in-out" }); row[hit].classList.remove("shade"); moSfx("lights"); return row[hit];
  }

  /* ---------- the dark ---------- */
  /** Torches. draw(lit canvas, dark canvas) puts the scene on both. beams: Map(player id -> { x, y, tx, ty }). tick(dt) runs every frame. */
  function torches(name, { beams, tick, desk = false, sprites = () => [] }) {
    const W = 1200, HH = 675, q = W / 1600, cv = h("canvas", { width: W, height: HH, class: "mo-dark" }), c = cv.getContext("2d"), mk = h("canvas", { width: W, height: HH }), m = mk.getContext("2d"), bd = h("canvas", { width: W, height: HH }), b = bd.getContext("2d");
    const disc = h("canvas", { width: 400, height: 400 }), d = disc.getContext("2d"), g = d.createRadialGradient(200, 200, 90, 200, 200, 200); g.addColorStop(0, "#000"); g.addColorStop(.72, "rgba(0,0,0,.92)"); g.addColorStop(1, "transparent"); d.fillStyle = g; d.fillRect(0, 0, 400, 400);
    const bg = image(name), front = image("desk"); let base = false, stop = false, last = performance.now();
    const full = (x, i) => i.complete && i.naturalWidth && x.drawImage(i, 0, 0, W, HH);
    const put = (x, s) => { const i = image(s.pic); if (!i.complete || !i.naturalWidth) return; x.save(); x.translate(s.x * q, s.y * q); if (s.r) x.rotate(s.r); x.drawImage(i, s.l * q, s.t * q, s.w * q, s.h * q); x.restore(); };
    const paint = () => {
      if (stop || !cv.isConnected) return; const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now; if (!clock.paused) tick(dt);
      if (!base && bg.complete && bg.naturalWidth && (!desk || front.complete)) { base = true; full(b, bg); if (desk) full(b, front); b.globalCompositeOperation = "multiply"; b.fillStyle = "#1b2550"; b.fillRect(0, 0, W, HH); b.globalCompositeOperation = "source-over"; b.fillStyle = "rgba(4,5,18,.42)"; b.fillRect(0, 0, W, HH); }
      const list = sprites();
      m.globalCompositeOperation = "source-over"; m.clearRect(0, 0, W, HH); for (const p of beams.values()) { p.x += (p.tx - p.x) * Math.min(1, dt * 11); p.y += (p.ty - p.y) * Math.min(1, dt * 11); m.drawImage(disc, (p.x - 185) * q, (p.y - 185) * q, 370 * q, 370 * q); }
      m.globalCompositeOperation = "source-in"; full(m, bg); m.globalCompositeOperation = "source-atop"; for (const s of list) put(m, s); if (desk) full(m, front);
      m.fillStyle = "rgba(255,236,190,.10)"; m.fillRect(0, 0, W, HH);
      c.drawImage(bd, 0, 0); for (const s of list) if (s.ghost) { c.globalAlpha = s.ghost; put(c, s); c.globalAlpha = 1; } c.drawImage(mk, 0, 0);
      for (const p of beams.values()) { c.strokeStyle = p.col; c.globalAlpha = .8; c.lineWidth = 3; c.beginPath(); c.arc(p.x * q, p.y * q, 150 * q, 0, 7); c.stroke(); if (p.fill) { c.globalAlpha = 1; c.lineWidth = 9; c.strokeStyle = "#ffe7a0"; c.beginPath(); c.arc(p.x * q, p.y * q, 150 * q, -1.57, -1.57 + p.fill * 6.283); c.stroke(); } c.globalAlpha = 1; }
      requestAnimationFrame(paint);
    };
    scene.replaceChildren(cv); requestAnimationFrame(paint);
    // the TV's own torch: mouse, finger or the arrow keys
    const keys = new Set(), me = [...beams.values()].find((p) => p.me), pt = (e) => { me.tx = Math.max(0, Math.min(1600, (e.clientX - X) / K)); me.ty = Math.max(60, Math.min(860, (e.clientY - Y) / K)); }, kd = (e) => { if (/^Arrow/.test(e.key)) { keys.add(e.key); e.preventDefault(); e.stopPropagation(); } }, ku = (e) => keys.delete(e.key);
    let kt = 0;
    if (me) { el.addEventListener("pointermove", pt); el.addEventListener("pointerdown", pt); window.addEventListener("keydown", kd, true); window.addEventListener("keyup", ku, true); kt = setInterval(() => { const v = 17; if (keys.has("ArrowLeft")) me.tx -= v; if (keys.has("ArrowRight")) me.tx += v; if (keys.has("ArrowUp")) me.ty -= v; if (keys.has("ArrowDown")) me.ty += v; me.tx = Math.max(0, Math.min(1600, me.tx)); me.ty = Math.max(60, Math.min(860, me.ty)); }, 25); }
    const off = () => { stop = true; clearInterval(kt); el.removeEventListener("pointermove", pt); el.removeEventListener("pointerdown", pt); window.removeEventListener("keydown", kd, true); window.removeEventListener("keyup", ku, true); window.removeEventListener("gamesroom:leave", off); };
    window.addEventListener("gamesroom:leave", off);
    return { off, cv };
  }
  /** How a character is drawn on the torch canvas. */
  const actor = (id, x, y, z, extra = {}) => { const [l, t, w, hh] = ART.who[id]; return { pic: id, x, y, l: (l - .5) * z, t: (t - 1) * z, w: w * z, h: hh * z, ...extra }; };
  const thing = (id, x, y, w, extra = {}) => { const [a, b] = ART.weapon[id]; return { pic: id, x, y, l: -w / 2, t: -w * b / a / 2, w, h: w * b / a, ...extra }; };

  /** A row of things somebody has just crossed off. */
  const ruled = (ids, text) => h("div", { class: "mo-ruled" }, h("small", {}, text), h("div", {}, ids.map((id) => tile(id, { out: true, fresh: true }))));

  let wet = null;
  return { el, far, left, over, acts, scene, hotel, rooms, hold, thunder, settle, people, dark, blackout, pickRoom, words, talk, inspector, hunch, quote, close, home, stand, floor, theory, lineup, torches, actor, thing, ruled, token, caseBoard, anim, shake, puff,
    rain() { wet?.(); wet = loop("rain", { vol: .5, fade: 2 }); return wet; }, dry() { wet?.(); wet = null; } };
}
