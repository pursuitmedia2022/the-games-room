// Uphill Battle's six skill tests (Kevin 2026-12-26: "every third turn insert a random skill based test on your phone... something hiking related").
// The same code runs on a phone (phone/slope.js) and, on your own, on the main screen (games/uphill-battle.js): touch, mouse or arrow keys and OK.
// Every picture is 585 x 1266, so everything drawn on top uses those units. Pictures: tools/slope/blender/phone.py. Look: css/slope.css (.hk).
import { h, clock } from "./util.js";

const SRC = "/brand/slope/hikes/";
export const HIKES = {
  boots: { name: "Lace Your Boots", how: "Tap the lace holes in order, left, right, left, right.", keys: "Press left, right, left, right.", rule: "Fastest finger wins.", pics: ["boots"] },
  fire: { name: "Light the Campfire", how: "Rub side to side, as fast as you can, until it catches.", keys: "Press left and right as fast as you can, until it catches.", rule: "First fire burning wins.", pics: ["firecold", "fire"] },
  tent: { name: "Pitch the Tent", how: "Tap when the ring closes on the peg.", keys: "Press OK when the ring closes on the peg.", rule: "Best timing wins.", pics: ["tent"] },
  log: { name: "Cross the Log", how: "Tilt your phone, or press either side, to stay balanced.", keys: "Press left and right to stay balanced.", rule: "First across wins.", pics: ["log"] },
  bear: { name: "Don’t Wake the Bear", how: "Hold to tiptoe. Let go the moment it stirs!", keys: "Hold OK to tiptoe. Let go the moment it stirs!", rule: "First past the bear wins.", pics: ["bear", "bearawake"] },
  compass: { name: "Find Your Way", how: "The needle swings. Tap to stop it on the right heading.", keys: "The needle swings. Press OK to stop it on the right heading.", rule: "Closest wins.", pics: ["compass"] },
};
export const HIKE_MS = 20_000, READY_MS = 3000;
/** Fetch a test's pictures ahead of time. */
export const warmHike = (kind) => HIKES[kind].pics.map((n) => { const i = new Image(); i.src = `${SRC}${n}.webp`; return i; });

const { max, min, abs, sin, cos, PI, hypot, random } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), secs = (t) => `${(t / 1000).toFixed(1)} seconds`;
const NS = "http://www.w3.org/2000/svg";
const s = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids); return e; };

/** Builds a test in `host` and starts it after a short "get ready". chip: the player's chip. feel: { tick, thunk, good, bad }. keys: it is played with a remote or keyboard.
 *  done({ s, t }) once: s = 0 to 1000, higher is better, t = how it went in words. Returns stop(). */
export function hike(host, kind, { chip, feel, keys = false, done }) {
  const what = HIKES[kind], pics = what.pics.map((n) => h("img", { src: `${SRC}${n}.webp`, alt: "" }));
  const svg = s("svg", { viewBox: "0 0 585 1266", "aria-hidden": "true" }), box = h("div", { class: "hk-box" }, pics, svg);
  const big = h("b", {}, "Get ready"), small = h("small", {}, what.rule), fill = h("i"), bar = h("div", { class: "hk-bar" }, fill), count = h("div", { class: "hk-count" }, "3");
  const back = h("div", { class: "hk-back", style: { backgroundImage: `url(${SRC}${what.pics[0]}.webp)` } });
  const el = h("div", { class: "hk", "data-kind": kind }, back, box, h("div", { class: "hk-top" }, h("h1", {}, what.name), h("p", {}, keys ? what.keys : what.how)), h("div", { class: "hk-plank", "aria-live": "polite" }, big, small, bar), count);
  const say = (a, b = "") => { if (big.textContent !== a) big.textContent = a; if (small.textContent !== b) small.textContent = b; };
  const part = (f) => { fill.style.width = clamp(f) * 100 + "%"; };
  /** The player's chip in the picture. x, y in picture units, w = how wide. */
  if (chip && ["log", "bear"].includes(kind)) { chip = h("div", { class: "hk-chip" }, chip); box.append(chip); }
  const stand = (x, y, w, turn = 0) => { if (chip?.classList?.contains("hk-chip")) chip.style.cssText = `left:${x / 5.85}%;top:${y / 12.66}%;width:${w / 5.85}%;transform:translate(-50%,-50%) rotate(${turn}deg)`; };

  let over = false, on = false, T = 0, raf = 0, last = 0;
  /** Finished, or out of time. */
  const end = (score, text) => {
    if (over) return; over = true; on = false; el.classList.add("done"); say(score > 0 ? text : "Out of time!", score > 0 ? "" : "Better luck on the next one"); score > 0 ? feel.good() : feel.bad();
    ending = setTimeout(() => done({ s: Math.round(clamp(score, 0, 1000) * 100) / 100, t: text }), 1300);
  };
  let ending = 0;
  /** A race: got there after T ms. */
  const home = (verb) => end(500 + 500 * (1 - T / HIKE_MS), `${verb} in ${secs(T)}`);
  const g = GAMES[kind]({ svg, box, pics, say, part, stand, feel, end, home, keys, now: () => T, live: () => on });
  if (!["boots", "fire", "log", "bear"].includes(kind)) bar.remove();

  /* ---------- fingers and keys ---------- */
  const at = (e) => { const r = box.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 585, (e.clientY - r.top) / r.height * 1266, e.clientX / innerWidth]; };
  const down = (e) => { if (e.target.closest("button")) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* it has gone already */ } if (on) g.down?.(...at(e)); };
  const move = (e) => { if (on && (e.buttons || e.pointerType === "touch")) g.move?.(...at(e)); };
  const up = () => g.up?.();
  const KEY = { ArrowLeft: "left", ArrowRight: "right", Enter: "ok", " ": "ok" };
  const kd = (e) => { const k = KEY[e.key]; if (!k) return; e.preventDefault(); e.stopPropagation(); if (on && (!e.repeat || k !== "ok")) k === "ok" ? (g.ok || g.down)?.(292, 600, .5) : e.repeat && kind !== "log" ? 0 : g.side?.(k === "left" ? -1 : 1); };
  const ku = (e) => { const k = KEY[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); k === "ok" ? g.up?.() : g.side?.(0); } };
  el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("keydown", kd, true); window.addEventListener("keyup", ku, true);

  /* ---------- the picture covers a phone; on a wide screen it stands in the middle with the words either side ---------- */
  const fit = () => {
    el.style.left = getComputedStyle(document.body).paddingLeft; // beside the menu strip of a phone that is the main screen
    const w = el.clientWidth, hh = el.clientHeight; if (!w) return;
    const wide = w > hh; el.classList.toggle("wide", wide);
    const bw = wide ? hh * .88 : max(w, hh * 585 / 1266), bh = bw * 1266 / 585;
    el.style.setProperty("--side", (w - bw) / 2 + "px"); el.style.setProperty("--u", min(w * .02, hh * .037) + "px");
    box.style.cssText = `width:${bw}px;height:${bh}px;left:${(w - bw) / 2}px;top:${wide ? hh * .5 - bh * .545 : min((hh - bh) / 2, hh - 105 - bh * .8)}px`;
  };
  window.addEventListener("resize", fit);

  const ready = performance.now(); let wait = READY_MS, n = 0; last = ready;
  const step = (t) => {
    if (over) return;
    const dt = clamp(t - last, 0, 60); last = t;
    if (!clock.paused) {
      if (wait > 0) { wait -= dt; const c = Math.ceil(wait / 1000); if (c !== n) { n = c; if (c > 0) { count.textContent = c; feel.tick(); } else { count.remove(); on = true; g.start?.(); } } }
      else { T += dt; if (T >= HIKE_MS) { end(g.late?.() || 0, g.lateText || "Not quite there"); return; } g.tick?.(dt / 1000); }
    }
    raf = requestAnimationFrame(step);
  };
  host.append(el); fit(); g.ready?.(el); raf = requestAnimationFrame(step);
  return () => { over = true; cancelAnimationFrame(raf); clearTimeout(ending); g.stop?.(); window.removeEventListener("keydown", kd, true); window.removeEventListener("keyup", ku, true); window.removeEventListener("resize", fit); el.remove(); };
}

const GAMES = {
  /* ---------- twelve lace holes, from the bottom up, left then right ---------- */
  boots({ svg, say, part, feel, home, live }) {
    const holes = [67.6, 60.4, 53.3, 46.3, 39.5, 32.8].flatMap((y, i) => [[(34.3 + i * .14) * 5.85, y * 12.66], [(65.7 - i * .14) * 5.85, y * 12.66]]);
    const laces = s("g", { fill: "none", "stroke-linecap": "round" }), ring = s("circle", { r: 42, class: "hk-ring" }); svg.append(laces, ring); let n = 0;
    const lace = (a, b) => { const d = `M${holes[a]}L${holes[b]}`; laces.append(s("path", { d, stroke: "#7c1610", "stroke-width": 21 }), s("path", { d, stroke: "#e8463a", "stroke-width": 14 }), s("path", { d, stroke: "#ff8d7c", "stroke-width": 3, "stroke-dasharray": "9 12" })); };
    const show = () => { ring.setAttribute("cx", holes[n][0]); ring.setAttribute("cy", holes[n][1]); part(n / 12); say("Tap the glowing ring", n > 1 ? `${n >> 1} of 6 rows done` : "Left first"); };
    show();
    const hit = () => { if (n === 1) lace(0, 1); if (n > 1) lace(n % 2 ? n - 3 : n - 1, n); n++; feel.tick(); part(n / 12); if (n === 12) { ring.remove(); home("Laced up"); } else show(); };
    return { late: () => 500 * n / 12, lateText: "Half laced", side: (d) => { if (d && live() && (d > 0) === (n % 2 === 1)) hit(); },
      down: (x, y) => { if (hypot(x - holes[n][0], y - holes[n][1]) < 66) hit(); } };
  },

  /* ---------- rub until it's warm enough; it cools whenever you stop ---------- */
  fire({ svg, pics, say, part, feel, home }) {
    let heat = 0, from = null, x = 292, side = 0, clicks = 0; pics[1].style.opacity = 0;
    const stick = s("g", {}, s("rect", { x: -16, y: -84, width: 32, height: 168, rx: 14, fill: "#5e3a1c" }), s("rect", { x: -9, y: -78, width: 7, height: 150, rx: 3, fill: "#94643a" }));
    const arrow = s("path", { d: "M110 935H475M154 893l-44 42 44 42M431 893l44 42-44 42", class: "hk-arrow" }); svg.append(arrow, stick);
    const put = () => stick.setAttribute("transform", `translate(${x} 800) rotate(${(x - 292) / 9})`); put(); say("Rub the stick!", "It cools when you stop");
    const rub = (d) => { heat += d * .085; clicks += d; if (clicks > .5) { clicks = 0; feel.tick(); } };
    return { late: () => 500 * heat, lateText: "Only smoke",
      down: (px, py, f) => { from = f; }, up: () => { from = null; }, move: (px, py, f) => { if (from == null) from = f; rub(min(.5, abs(f - from))); from = f; x = clamp(px, 120, 465); put(); },
      side: (d) => { if (d && d !== side) { side = d; rub(.38); x = 292 + d * 90; put(); } },
      tick: (dt) => { heat = max(0, heat - dt * .07); part(heat); pics[1].style.opacity = heat < .45 ? 0 : (heat - .45) * 1.1; say(heat > .7 ? "Nearly there!" : heat > .35 ? "Keep rubbing!" : "Rub the stick!", heat > .35 ? "I can smell smoke" : "It cools when you stop");
        if (heat >= 1) { pics[1].style.opacity = 1; stick.remove(); arrow.remove(); home("Fire lit"); } } };
  },

  /* ---------- three pegs, three rings, each quicker than the last ---------- */
  tent({ svg, say, feel, end, live }) {
    const PEGS = [[134, 734], [287, 734], [439, 734]], FAST = [1500, 1200, 950]; let n = 0, t = -900, sum = 0, rest = 0;
    const ring = s("circle", { class: "hk-ring" }), eye = s("circle", { r: 30, class: "hk-eye" }), mark = s("text", { class: "hk-say", "text-anchor": "middle" }); svg.append(ring, eye, mark); ring.style.opacity = 0;
    const aim = () => { for (const c of [ring, eye]) { c.setAttribute("cx", PEGS[n][0]); c.setAttribute("cy", PEGS[n][1]); } say("Wait for it…", `Peg ${n + 1} of 3`); }; aim();
    const hit = (off) => { const good = max(0, 1 - abs(off) / 380); sum += good; const word = good > .85 ? "WHACK!" : good > .55 ? "Good one!" : good > 0 ? (off < 0 ? "Too soon!" : "Too late!") : "Missed!";
      good > .5 ? feel.thunk() : feel.bad(); say(word, `${n + 1} of 3 pegs done`); mark.textContent = good > 0 ? `${Math.round(good * 100)}` : "0"; mark.setAttribute("x", PEGS[n][0]); mark.setAttribute("y", PEGS[n][1] - 70); rest = .75; };
    const next = () => { mark.textContent = ""; if (++n === 3) { n = 2; const p = Math.round(sum / 3 * 100); end(max(.01, sum / 3 * 1000), `Timing ${p} out of 100`); return; } t = -500 - random() * 700; aim(); };
    return { late: () => sum / 3 * 1000, down: () => { if (!live() || rest > 0 || t < 0) return; hit(t - FAST[n]); },
      tick: (dt) => { if (rest > 0) { rest -= dt; if (rest <= 0) next(); return; } t += dt * 1000; const f = t / FAST[n]; ring.style.opacity = t > 0 ? 1 : 0; ring.setAttribute("r", max(4, 30 + 130 * (1 - f))); if (t > FAST[n] + 380) hit(999); } };
  },

  /* ---------- a round chip on a round log ---------- */
  log({ svg, say, part, stand, feel, home, keys }) {
    let a = 0, v = 0, p = 0, press = 0, tilt = 0, off = 0, gust = 0, blow = 0, tilted = false;
    svg.append(s("path", { d: "M110 717A208 208 0 0 1 180 550M475 717A208 208 0 0 0 405 550M82 672l28 48 40-38M503 672l-28 48-40-38", class: "hk-arrow" }));
    const tip = keys ? "Left and right" : "Tilt, or press a side", put = () => stand(292 + a * 40, 741 - 224 * p - 42 * (1 - .4 * p), 128 * (1 - .42 * p), a * 42);
    put(); say("Easy does it…", tip);
    const lean = (e) => { if (e.gamma == null) return; tilted = true; const turn = screen.orientation?.angle ?? window.orientation ?? 0; tilt = clamp((turn === 90 ? e.beta : turn === 270 || turn === -90 ? -e.beta : e.gamma) / 24, -1, 1); };
    const listen = () => window.addEventListener("deviceorientation", lean), D = window.DeviceOrientationEvent;
    return { late: () => 500 * p, lateText: "Not quite across", stop: () => window.removeEventListener("deviceorientation", lean),
      ready: (el) => { if (keys || !D) return; if (typeof D.requestPermission !== "function") { listen(); return; } // an iPhone asks first, and only after a tap
        const b = h("button", { type: "button", class: "hk-tilt", onclick: () => { b.remove(); D.requestPermission().then((r) => r === "granted" && listen()).catch(() => {}); } }, "Turn on tilting"); el.append(b); setTimeout(() => b.remove(), 9000); },
      down: (x, y, f) => { press = f < .5 ? -1 : 1; }, up: () => { press = 0; }, side: (d) => { press = d; },
      tick: (dt) => {
        if (off > 0) { off -= dt; if (off <= 0) { a = v = 0; say("Back on the log", tip); } put(); return; }
        if ((blow -= dt) <= 0) { blow = .7 + random() * .8; gust = (random() < .5 ? -1 : 1) * (.5 + random() * .8); }
        v += (a * 3 + (press ? press * 3.4 : tilted ? tilt * 6 : 0) + gust) * dt - v * 1.3 * dt; a += v * dt; p += dt / 8 * (1 - .45 * abs(a)); part(p); put();
        if (p >= 1) { home("Across"); return; }
        if (abs(a) >= 1) { off = .9; p = max(0, p - .35); a = Math.sign(a) * 1.7; feel.bad(); say("Whoops!", "Climb back up"); put(); }
        else say(abs(a) > .55 ? (a > 0 ? "Lean left!" : "Lean right!") : p > .75 ? "Nearly there!" : "Easy does it…", tip);
      } };
  },

  /* ---------- grandmother's footsteps, with a bear ---------- */
  bear({ svg, pics, say, part, stand, feel, home, keys }) {
    let p = 0, held = false, nap = 1.4, up = 0, stop = 0, steps = 0; pics[1].style.visibility = "hidden";
    const z = s("text", { x: 400, y: 480, class: "hk-say big" }); z.append("Z", s("tspan", { "font-size": 44 }, "z"), s("tspan", { "font-size": 32 }, "z")); svg.append(z);
    const put = () => stand(70 + 445 * p, 930 - abs(sin(steps * 9)) * 14, 118, sin(steps * 9) * 7), wake = (on) => { pics[1].style.visibility = on ? "" : "hidden"; z.style.display = on ? "none" : ""; }; put(); say(keys ? "Hold OK to tiptoe" : "Hold to tiptoe", "Shhh…");
    return { late: () => 500 * p, lateText: "Still sneaking", down: () => { held = true; }, up: () => { held = false; },
      tick: (dt) => {
        stop = max(0, stop - dt);
        if (up > 0) { up -= dt; if (up <= 0) { wake(false); nap = .9 + random() * 1.7; } else if (held && up < .85 && !stop) { stop = up + .4; p = max(0, p - .3); feel.bad(); say("It saw you!", "Back you go"); } }
        else if ((nap -= dt) <= 0) { up = 1.25; wake(true); feel.tick(); say("FREEZE!", "Let go!"); }
        if (held && !stop && up <= 0) { p += dt / 6; steps += dt; say("Tiptoe…", "Shhh…"); } else if (up <= 0 && !stop) say(keys ? "Hold OK to tiptoe" : "Hold to tiptoe", "Shhh…");
        part(p); put(); if (p >= 1) home("Past the bear");
      } };
  },

  /* ---------- three headings; the needle swings a bit quicker each time ---------- */
  compass({ svg, say, feel, end }) {
    const NAMES = [["north", 0], ["north-east", 45], ["east", 90], ["south-east", 135], ["south", 180], ["south-west", 225], ["west", 270], ["north-west", 315]], C = [292, 623], R = [133, 125];
    const go = NAMES.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]); let n = 0, t = 0, sum = 0, rest = 0, ang = 0, shift = 0;
    const pt = (d, k, side = 0) => { const r = d * PI / 180; return `${(C[0] + sin(r) * R[0] * k + cos(r) * side).toFixed(1)} ${(C[1] - cos(r) * R[1] * k + sin(r) * side).toFixed(1)}`; };
    const arc = s("path", { class: "hk-arc" }), red = s("path", { fill: "#e23b3b" }), white = s("path", { fill: "#f4f6fa", stroke: "#8d97a8", "stroke-width": 2 }), hub = s("circle", { cx: C[0], cy: C[1], r: 11, fill: "#d9a441", stroke: "#6d4a12", "stroke-width": 3 }); svg.append(arc, white, red, hub);
    const put = () => { red.setAttribute("d", `M${pt(ang, .7)}L${pt(ang, 0, 13)}L${pt(ang, 0, -13)}Z`); white.setAttribute("d", `M${pt(ang + 180, .6)}L${pt(ang, 0, 13)}L${pt(ang, 0, -13)}Z`); };
    const aim = () => { const d = go[n][1]; arc.setAttribute("d", `M${[-16, -8, 0, 8, 16].map((k) => pt(d + k, 1.3)).join("L")}`); say(`Stop it on ${go[n][0]}!`, `Heading ${n + 1} of 3`); t = 0; shift = (random() < .5 ? -1 : 1) * (30 + random() * 50); }; aim(); put();
    return { late: () => sum / 3 * 1000, lateText: "Lost in the fog",
      down: () => { if (rest > 0 || t < .25) return; const off = abs((((ang - go[n][1]) % 360) + 540) % 360 - 180), good = max(0, 1 - off / 60); sum += good; good > .6 ? feel.thunk() : feel.bad(); say(off < 4 ? "Spot on!" : `${Math.round(off)} degrees off`, `Heading ${n + 1} of 3`); rest = .8; },
      tick: (dt) => { if (rest > 0) { rest -= dt; if (rest <= 0) { if (++n === 3) { n = 2; end(max(.01, sum / 3 * 1000), `Aim ${Math.round(sum / 3 * 100)} out of 100`); } else aim(); } return; }
        t += dt; ang = go[n][1] + shift * cos(t * 1.1) + 125 * sin(t * (2.3 + n * .5) + 1.2); put(); } };
  },
};
