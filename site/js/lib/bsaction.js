// Broadside's firing and sinking scenes (Kevin 2026-12-29: "lets design some great cut scenes", "these look great"): one captain in a painted scene on the sunset sea. When they fire, the gun really goes off:
// a flash, the fire bursts out, everything jumps. When their ship goes down, the scene rocks and drips. Then their joke unrolls on a sail beside it, signed. About 6 seconds; a tap or OK skips.
// Where things are and the words: data/bsactions.js. Pictures (brand/broadside/acts/) are made by tools/broadside/upgrade/actions_pack.py. The two-captain scenes are lib/bsscene.js.
import { h, shuffle } from "./util.js";
import { CAPTAIN } from "../data/bscaptains.js";
import { ACT, SAID, FIRE, DOWN } from "../data/bsactions.js";
import { cloth, yard } from "./bsscene.js";
import { play as sound, mumble } from "./fx.js";
import { preload } from "./samples.js";

const DIR = "/brand/broadside/", PW = 2048, PH = 1360, W = 480, BANG = 1.15, LONG = 6.4, SPILL = 200, calm = matchMedia("(prefers-reduced-motion: reduce)"), told = {}; // told: captain and scene -> what they still have to say
const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + "px"])), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, rnd = (i) => { const v = Math.sin(i * 127.1 + 3) * 43758.5; return v - Math.floor(v); };

/** The scenes of one battle, everyone once before any comes back. after: the element they lie on top of. get(kind): fetches the next one of fire or down in good time. ready(kind). play(kind, captain, title, sub): false if it can't. off(). */
export function actions(after) {
  const decks = { fire: shuffle(FIRE), down: shuffle(DOWN) }, here = new Set(), pics = new Map(); let dead = false, stop = null;
  const pic = (n) => { if (!pics.has(n)) { const i = new Image(); i.src = DIR + n; pics.set(n, i); } return pics.get(n); };
  const places = (n) => [`acts/${n}.webp`, ...(ACT[n].fire ? [`acts/${n}-fire.webp`] : []), ...(ACT[n].seaAt ? [`acts/${n}-sea.webp`] : [])], faces = (id) => [`scenes/sign-${id}.svg`, ...["-r", "", "-o"].map((x) => `scenes/${id}${x}.webp`)];
  const get = async (kind) => { const n = decks[kind][0]; if (dead || here.has(n)) return; void preload([...new Set(ACT[n].hear.map(([s]) => s))]); await Promise.all([...places(n), "scenes/bg-sky.webp"].map((x) => pic(x).decode())).then(() => here.add(n), () => { places(n).forEach((x) => pics.delete(x)); }); };
  return {
    get, ready: (kind) => !dead && here.has(decks[kind][0]),
    async play(kind, id, title, sub) {
      const n = decks[kind][0]; if (dead) return false;
      const ok = await Promise.race([Promise.all([get(kind), ...faces(id).map((x) => pic(x).decode()), document.fonts.load('44px "IM Fell English SC"').catch(() => {})]).then(() => here.has(n), () => false), sleep(1500).then(() => false)]);
      if (!ok || dead || !after.isConnected) return false; decks[kind].push(decks[kind].shift());
      await show(after, n, id, title, sub, pic, (f) => { stop = f; }); stop = null; places(n).forEach((x) => pics.delete(x)); here.delete(n); void get(kind); return true;
    },
    off() { dead = true; stop?.(); pics.clear(); },
  };
}

function show(after, n, id, title, sub, pic, onStop) {
  const S = ACT[n], key = `${id} ${n}`, el = (cls, style, ...kids) => h("div", { class: cls, style }, ...kids), copy = (src, cls = "", style = {}) => { const i = pic(src).cloneNode(); i.alt = ""; i.decoding = "sync"; i.className = cls; Object.assign(i.style, style); return i; };
  if (!told[key]?.length) told[key] = shuffle(SAID[id][n]); const line = told[key].pop();
  // the stage: 1920 x 1080 with the sail beside the scene, or 1080 x 1700 with it underneath on an upright screen
  const host = el("bss", {}); host.dataset.scene = n; host.style.left = getComputedStyle(document.body).paddingLeft; after.after(host); document.body.classList.add("bss-on");
  const tall = host.clientWidth < host.clientHeight * .95, SW = tall ? 1080 : 1920, SH = tall ? 1700 : 1080, k = tall ? .52 : .6, x0 = tall ? 540 : S.x, y0 = 130, cx = tall ? 540 : S.side < 0 ? 326 : 1594, foot = y0 + PH * k, moving = !calm.matches;
  // the captain, the painting, and what is in front of the captain
  const [mx, my, r, lean] = S.at, q = Math.min(r / 290, id === "wigglesworth" ? (my + 130) / 1480 : 1), // that wig has a ship on it: keep it all on the screen
     looks = { side: copy(`scenes/${id}-r.webp`), us: copy(`scenes/${id}.webp`), talk: copy(`scenes/${id}-o.webp`) }, man = el("bss-man", px({ left: mx - 520 * q, top: my - 1560 * q, width: 1040 * q, height: 1800 * q }), ...Object.values(looks));
  const box = ([x, y, w, hh]) => px({ left: x, top: y, width: w, height: hh }), fire = S.fire ? copy(`acts/${n}-fire.webp`, "", { ...box(S.fire), transformOrigin: `${S.muzzle[0] - S.fire[0]}px ${S.muzzle[1] - S.fire[1]}px`, willChange: "transform, opacity" }) : null, sea = S.seaAt ? copy(`acts/${n}-sea.webp`, "", box(S.seaAt)) : null;
  const body = el("bss-body", {}, copy(`acts/${n}.webp`, "bss-paint"), ...(fire ? [fire] : []), man), set = el("bss-set", px({ left: x0 - PW * k / 2, top: y0, width: PW, height: PH }), body, ...(sea ? [sea] : []));
  if (S.front) {
    const xs = S.front.map((p) => p[0]), ys = S.front.map((p) => p[1]), fx = Math.min(...xs), fy = Math.min(...ys), fw = Math.max(...xs) - fx, fh = Math.max(...ys) - fy, c = h("canvas", { width: fw, height: fh, style: box([fx, fy, fw, fh]) }), g = c.getContext("2d");
    g.beginPath(); S.front.forEach(([x, y], i) => (i ? g.lineTo(x - fx, y - fy) : g.moveTo(x - fx, y - fy))); g.clip(); g.drawImage(pic(`acts/${n}.webp`), -fx, -fy, PW, PH); body.append(c);
  }
  // sparks, drops, bubbles and embers, drawn small and shown big
  const z0 = .42, dots = S.fire || S.fx ? h("canvas", { width: (PW + 2 * SPILL) * z0, height: (PH + 2 * SPILL) * z0, style: box([-SPILL, -SPILL, PW + 2 * SPILL, PH + 2 * SPILL]) }) : null, X = dots?.getContext("2d"); if (dots) { X.scale(z0, z0); X.translate(SPILL, SPILL); set.append(dots); }
  const glow = el("bss-glow", { ...px({ left: x0 - 760, top: y0 + 680 * k - 760 }), background: "radial-gradient(closest-side, rgba(255,196,110,.42), rgba(255,196,110,0))" }), boom = S.fire ? el("bss-boom", px({ left: x0 + (S.muzzle[0] - PW / 2) * k - 900, top: y0 + S.muzzle[1] * k - 900 })) : null;
  const sign = copy(`scenes/sign-${id}.svg`, "bss-sign"), words = h("div", { class: "bss-words" }, h("p", {}, line), sign), rope = tall ? 70 : 300, sheet = el("bss-sheet", {}, words), sail = el(`bss-sail c-${id}`, px({ left: cx - W / 2, top: 268, width: W }), sheet, yard(W, rope)); sign.alt = CAPTAIN[id].name; sail.setAttribute("role", "status");
  const head = el("bss-ti", px({ left: x0 - 540, top: foot + (tall ? 8 : 4) }), title, sub ? h("small", {}, sub) : null), stage = el("bss-st", px({ width: SW, height: SH }), glow, set, ...(boom ? [boom] : []), head, sail); host.append(copy("scenes/bg-sky.webp", "bss-bg"), stage);
  const fit = () => { const w = host.clientWidth, hh = host.clientHeight, z = Math.min(w / SW, hh / SH); stage.style.transform = `translate(${(w - SW * z) / 2}px, ${(hh - SH * z) / 2}px) scale(${z})`; }; fit(); addEventListener("resize", fit);
  const H = words.offsetHeight; sheet.style.height = H + "px"; sheet.prepend(cloth(W, H, CAPTAIN[id].col)); sail.style.top = (tall ? foot + 225 : Math.max(200, 268 + Math.min(0, (560 - H) / 2))) + "px";
  const say = S.fire ? BANG + .95 : 1.3, end0 = LONG + Math.max(0, line.split(" ").length - 9) * .14 - (S.fire ? 0 : .5), ox = PW / 2 * k, oy = PH * .75 * k, [kx, ky, ka] = S.kick || [0, 0, 0]; let was = "";
  const spots = (t, b) => {
    X.clearRect(-SPILL, -SPILL, PW + 2 * SPILL, PH + 2 * SPILL); const dot = (x, y, rr, col, a) => { X.globalAlpha = a; X.fillStyle = col; X.beginPath(); X.arc(x, y, rr, 0, 7); X.fill(); };
    if (S.fire && b > 0 && b < 2) for (let i = 0; i < 46; i++) { const life = .5 + rnd(i + 90) * 1.3; if (b > life) continue; const a = S.notes ? -Math.PI / 2 + (rnd(i) - .5) * 1.7 : -.15 + (rnd(i) - .5) * 1.1, d = (500 + rnd(i + 50) * 1100) * (1 - Math.exp(-b * 1.8)) / 1.4; dot((S.notes ? 520 + rnd(i + 7) * 1000 : S.muzzle[0]) + Math.cos(a) * d, (S.notes ? 300 : S.muzzle[1]) + Math.sin(a) * d + 260 * b * b, 3.5 + rnd(i + 5) * 5, i % 3 ? "#ffd27a" : "#fff3cf", 1 - b / life); }
    if (S.fx && !(sea && b < 0)) for (let i = 0; i < 36; i++) {
      const [sx, sy] = S.src[i % S.src.length], p = (rnd(i) + t * (S.fx === "drops" ? .9 : .28)) % 1, w = rnd(i + 31) - .5, a = Math.sin(p * Math.PI);
      if (S.fx === "drops") { X.globalAlpha = .75 * a; X.fillStyle = "#cfeef5"; X.fillRect(sx + w * 90 - 3, sy + p * p * 260 - 8, 6, 16); } else if (S.fx === "bubbles") { X.globalAlpha = .85 * a; X.strokeStyle = "#e8fbff"; X.lineWidth = 4; X.beginPath(); X.arc(sx + w * 160 + Math.sin(t * 2 + i) * 14, sy - p * 620, 7 + rnd(i + 3) * 14, 0, 7); X.stroke(); } else dot(sx + w * 160 + Math.sin(t * 2 + i) * 24, sy - p * 380, 3 + rnd(i) * 3.5, i % 2 ? "#ffb347" : "#ffe09a", a);
    } X.globalAlpha = 1;
  };
  const draw = (t) => {
    const inn = ease(0, .5, t), out = 1 - ease(end0 - .4, end0, t), b = t - BANG, live = moving ? 1 : 0, hit = live && S.fire && b > 0 ? Math.exp(-b * 3.2) * (1 - Math.exp(-b * 40)) : 0, after1 = S.fire && b > 0 ? b : 0;
    host.style.opacity = Math.min(1, t / .3) * (1 - ease(end0 - .3, end0, t)); set.style.opacity = glow.style.opacity = inn * out;
    const buck = live && S.buck && after1 ? Math.sin(b * 7) * 3.2 * Math.exp(-b * .45) : 0, crouch = S.fire ? ease(BANG - .4, BANG - .05, t) * (1 - ease(BANG, BANG + .1, t)) : 0, rock = live * (S.swirl ? Math.sin(t * 1.5) * 1.5 : Math.sin(t * 1.3) * (S.fire ? .5 : .9));
    const x = kx * hit * 1.6 + Math.sin(t * 90) * hit * 16, y = live * ((1 - ease(0, .8, t)) * 60 + crouch * 14 + Math.sin(t * 1.7) * 5) + ky * hit * 1.6 + Math.cos(t * 77) * hit * 16;
    set.style.transform = `translate(${x + ox}px, ${y + oy}px) rotate(${rock + ka * hit * 1.5 + buck}deg) translate(${-ox}px, ${-oy}px) scale(${k})`;
    if (sea) { const up = !live ? 1 : b < 0 ? 0 : 1 - Math.exp(-b * 9) * Math.cos(b * 8); body.style.transform = `translateY(${265 * (1 - up)}px) rotate(${(1 - up) * 3}deg)`; } // the ship leaps out of the sea
    if (fire) { const f = 1 + live * (.16 * Math.exp(-after1 * 4) * Math.cos(after1 * 14) + Math.sin(t * 9) * .008), g = Math.max(.01, ease(-.02, .16, b)) * f; fire.style.opacity = b < 0 ? 0 : ease(0, .07, b); fire.style.transform = `scale(${g}, ${S.notes ? f * (.4 + .6 * ease(0, .2, b)) * (1 + live * .1 * Math.max(0, Math.sin(after1 * 8)) * Math.exp(-after1 * .5)) : g})`; boom.style.opacity = live && b > 0 ? Math.exp(-b * 6) * .9 : 0; }
    const m = t > say + .3 && t < say + 2.7 && Math.sin(t * 17) > -.2 ? "talk" : t > say - .15 && t < end0 - .8 ? "us" : "side"; for (const [w, i] of Object.entries(looks)) i.style.visibility = w === m ? "visible" : "hidden";
    man.style.transform = `translateY(${live * Math.sin(t * 2.1) * 3 - hit * 90 - (buck ? Math.abs(Math.sin(b * 7)) * 34 * Math.exp(-b * .5) : 0)}px) rotate(${lean + live * Math.sin(t * 2.1) * .024 - hit * .2 + (buck ? Math.sin(b * 7 + 1) * .1 * Math.exp(-b * .5) : 0)}rad)`;
    if (dots && live) spots(t, b); head.style.opacity = ease(S.fire ? BANG : .5, S.fire ? BANG + .3 : 1, t) * out;
    sail.style.opacity = ease(say - .45, say - .3, t) * out; sheet.style.transform = `scaleY(${Math.max(.02, ease(say - .35, say + .2, t))})`; if (live) sail.style.transform = `rotate(${Math.sin(t * 1.1) * .6 + hit * 2}deg) skewX(${Math.sin(t * 1.7) * .5}deg)`; words.style.opacity = ease(say + .05, say + .3, t);
    const cut = `inset(-20% ${Math.round(100 - ease(say + 1.4, say + 2.3, t) * 100)}% -20% 0)`; if (cut !== was) sign.style.clipPath = was = cut;
  };
  draw(0); const hush = [mumble(CAPTAIN[id].mum, 2300, say * 1000 + 350), ...S.hear.map(([s, d, vol]) => sound(s, { delay: d, vol }))];
  return new Promise((done) => {
    const t0 = performance.now(); let from = 0, over = false; const now = () => (performance.now() - t0) / 1000 + from, quiet = () => hush.forEach((f) => f?.());
    const end = () => { if (over) return; over = true; removeEventListener("resize", fit); removeEventListener("keydown", press, true); quiet(); host.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); host.remove(); document.body.classList.remove("bss-on"); done(); };
    const skip = () => { if (now() > .6 && now() < end0 - .4) { from += end0 - .4 - now(); quiet(); } }, press = (e) => { if (["Enter", " "].includes(e.key) && !e.target.closest?.("button, a")) { e.preventDefault(); e.stopPropagation(); skip(); } };
    host.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); addEventListener("keydown", press, true); onStop(end); setTimeout(end, end0 * 1000 + 900);
    const step = () => { if (over) return; const t = Math.max(0, now()); if (t >= end0 || !host.isConnected) return end(); draw(t); requestAnimationFrame(step); }; step();
  });
}
