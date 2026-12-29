// Broadside's fly-bys (Kevin 2026-12-29: "Just use a bunch"): a captain who is playing comes past over the board in a ride of their own, towing a sail with a remark on it, signed by them. About 6 seconds;
// a tap or OK sends them on their way. The board stays in view and alive behind them. Who rides what, and the words: data/bsrides.js. What moves is opacity and transform only.
import { h, shuffle } from "./util.js";
import { CAPTAIN } from "../data/bscaptains.js";
import { RIDE } from "../data/bsrides.js";
import { cloth, yard } from "./bsscene.js";
import { play as sound, mumble } from "./fx.js";
import { preload } from "./samples.js";

const DIR = "/brand/broadside/", PW = 2048, PH = 1360, W = 480, LONG = 6.2, calm = matchMedia("(prefers-reduced-motion: reduce)"), told = {}; // told: captain -> the remarks they still have
const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + "px"])), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Quick in, slowly across the middle, and off. */
const pass = (t, x0, x1, x2, x3) => (t < 1.5 ? x0 + (x1 - x0) * (1 - (1 - t / 1.5) ** 2.4) : t < LONG - 1.3 ? x1 + (x2 - x1) * (t - 1.5) / (LONG - 2.8) : x2 + (x3 - x2) * ((t - LONG + 1.3) / 1.3) ** 2.2);

/** The rides of one battle. after: the element they fly over. get(ids): fetches the pictures in good time. next(ids): who of these goes next: everybody once before anybody goes again, and rather somebody whose pictures are here. play(id): false if it can't. off(). */
export function rides(after) {
  const flown = new Set(), here = new Set(), pics = new Map(); let dead = false, stop = null;
  const pic = (n) => { if (!pics.has(n)) { const i = new Image(); i.src = DIR + n; pics.set(n, i); } return pics.get(n); }, need = (id) => [`rides/${id}.webp`, `scenes/sign-${id}.svg`, ...["-r", "", "-o"].map((x) => `scenes/${id}${x}.webp`)];
  return {
    async get(ids) { for (const id of ids) { if (dead) return; void preload(RIDE[id].hear.map(([s]) => s)); await Promise.all(need(id).map((n) => pic(n).decode().catch(() => {}))); here.add(id); } },
    next(ids) { if (dead) return null; if (ids.every((id) => flown.has(id))) ids.forEach((id) => flown.delete(id)); const left = ids.filter((id) => !flown.has(id)); return left.find((id) => here.has(id)) || left[0]; },
    async play(id) {
      if (dead) return false; const ok = await Promise.race([Promise.all(need(id).map((n) => pic(n).decode())).then(() => true, () => false), sleep(2500).then(() => false)]);
      if (!ok || dead || !after.isConnected) return false; flown.add(id); await fly(after, id, pic, (f) => { stop = f; }); stop = null; pics.delete(`rides/${id}.webp`); here.delete(id); return true;
    },
    off() { dead = true; stop?.(); pics.clear(); },
  };
}

function fly(after, id, pic, onStop) {
  const S = RIDE[id], k = S.k, el = (cls, style, ...kids) => h("div", { class: cls, style }, ...kids), copy = (n, cls) => { const i = pic(n).cloneNode(); i.alt = ""; i.decoding = "sync"; if (cls) i.className = cls; return i; };
  if (!told[id]?.length) told[id] = shuffle(S.says); const line = told[id].pop();
  const host = el("bsr", {}); host.style.left = getComputedStyle(document.body).paddingLeft; after.after(host);
  // the ride: the painting, the captain in it, and the parts of the painting in front of the captain
  const [cx, cy, r, lean = 0] = S.at, s = r / 290, looks = Object.fromEntries([["side", "-r"], ["us", ""], ["talk", "-o"]].map(([m, f]) => [m, copy(`scenes/${id}${f}.webp`)]));
  const man = el("bss-man", px({ left: cx - 520 * s, top: cy - 1560 * s, width: 1040 * s, height: 1800 * s }), ...Object.values(looks));
  const all = S.front.flat(), fx = Math.max(0, Math.min(...all.map((p) => p[0]))), fy = Math.min(...all.map((p) => p[1])), q = .7, front = h("canvas", { width: Math.ceil((PW - fx) * q), height: Math.ceil((PH - fy) * q), style: px({ left: fx, top: fy, width: PW - fx, height: PH - fy }) }), g = front.getContext("2d");
  g.scale(q, q); g.translate(-fx, -fy); g.beginPath(); for (const P of S.front) { P.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); } g.clip(); g.drawImage(pic(`rides/${id}.webp`), 0, 0, PW, PH);
  const craft = el("bsr-craft", { ...px({ left: -PW / 2, top: -PH / 2, width: PW, height: PH }) }, copy(`rides/${id}.webp`, "bss-paint"), man, front);
  // two ropes from the ride to the yard of the sail
  const rope = h("canvas", { width: 420, height: 170, style: px({ left: -470 - (S.gap || 0) / 2, top: -90, width: 420, height: 170 }) }), X = rope.getContext("2d"), ox = 470 + (S.gap || 0) / 2; X.translate(ox, 90); X.lineCap = "round";
  for (const [col, w] of [["#3b2614", 7], ["#c9a469", 3.4]]) for (const n of [-1, 1]) { X.strokeStyle = col; X.lineWidth = w; X.beginPath(); X.moveTo(-385 - (S.gap || 0), -66); X.quadraticCurveTo(-320, -40 + n * 10, -250 * k / .42, 10 + n * 30); X.stroke(); }
  const sign = copy(`scenes/sign-${id}.svg`, "bss-sign"), words = h("div", { class: "bss-words" }, h("p", {}, line), sign), sheet = el("bss-sheet", {}, words), sail = el(`bss-sail c-${id}`, px({ left: -640 - (S.gap || 0) - W / 2, top: -70, width: W }), sheet, yard(W, 14)); sign.alt = CAPTAIN[id].name; sail.setAttribute("role", "status");
  const group = el("bsr-all", {}, rope, sail, craft), stage = el("bsr-st", {}, group); host.append(stage);
  const fit = () => { const w = host.clientWidth, hh = host.clientHeight, z = Math.min(w / 1920, hh / 1080); stage.style.transform = `translate(${(w - 1920 * z) / 2}px, ${(hh - 1080 * z) / 2}px) scale(${z})`; return (w / z - 1920) / 2; }; let wide = fit(); const size = () => { wide = fit(); }; addEventListener("resize", size); // wide: how much more there is on each side
  const H = words.offsetHeight; sheet.style.height = H + "px"; sheet.prepend(cloth(W, H, CAPTAIN[id].col));
  const still = calm.matches; let was = "";
  const draw = (t) => {
    const x = still ? 1080 + S.sx * .2 : pass(t, -640 - wide, 1010 + S.sx * .2, 1180 + S.sx * .2, 2900 + wide + (S.gap || 0)), y = 430 + (S.dy || 0) + (still ? 0 : Math.sin(t * 2) * 14), m = t > 1.6 && t < 4 && Math.sin(t * 17) > -.2 ? "talk" : t < 1.4 ? "side" : "us";
    host.style.opacity = still ? Math.min(1, t / .3) * (1 - ease(LONG - .3, LONG, t)) : 1; group.style.transform = `translate(${x}px, ${y}px)`; craft.style.transform = `rotate(${S.tilt + (still ? 0 : Math.sin(t * 1.7) * .03)}rad) scale(${k})`;
    man.style.transform = `translateY(${still ? 0 : Math.sin(t * 3) * 6}px) rotate(${lean + (still ? 0 : Math.sin(t * 2.6) * .04)}rad)`; for (const [n, im] of Object.entries(looks)) im.style.visibility = n === m ? "visible" : "hidden";
    if (!still) sail.style.transform = `translateY(${Math.sin(t * 2 - .7) * 4}px) rotate(${Math.sin(t * 1.7 - .6) * .02}rad) skewX(${Math.sin(t * 2.3) * .7}deg)`; const cut = `inset(-20% ${Math.round(100 - ease(2, 3, t) * 100)}% -20% 0)`; if (cut !== was) sign.style.clipPath = was = cut;
  };
  draw(0); const hush = [mumble(CAPTAIN[id].mum, 2400, 1600), ...S.hear.map(([n, d, vol]) => sound(n, { delay: d, vol }))];
  return new Promise((done) => {
    const t0 = performance.now(); let from = 0, over = false; const now = () => (performance.now() - t0) / 1000 + from, quiet = () => hush.forEach((f) => f?.());
    const end = () => { if (over) return; over = true; removeEventListener("resize", size); removeEventListener("keydown", key, true); quiet(); host.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); host.remove(); done(); };
    const skip = () => { const t = now(); if (t > .6 && t < LONG - 1.3) { from += LONG - 1.3 - t; quiet(); } }, key = (e) => { if (["Enter", " "].includes(e.key) && !e.target.closest?.("button, a")) { e.preventDefault(); e.stopPropagation(); skip(); } };
    host.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); addEventListener("keydown", key, true); onStop(end); setTimeout(end, LONG * 1000 + 900);
    const step = () => { if (over) return; const t = Math.max(0, now()); if (t >= LONG || !host.isConnected) return end(); draw(t); requestAnimationFrame(step); }; step();
  });
}
