// Broadside's cut scenes (Kevin 2026-12-29: "Love the cut scenes", "I like the signatures"): a painted scene floating in the middle of the screen with two of the captains who are playing IN it. They look at
// each other, one turns to us and talks, and what they say unrolls on a sail beside the scene, signed by them. About 7 seconds; a tap or OK skips. Every scene comes up once a battle at most.
// Where the captains are in each painting, and the words: data/bsscenes.js. Pictures (brand/broadside/scenes/) are made by tools/broadside/upgrade/scenes_pack.py. What moves is opacity and transform only.
import { h, shuffle } from "./util.js";
import { CAPTAIN } from "../data/bscaptains.js";
import { SCENE, SAYS, WHEN } from "../data/bsscenes.js";
import { play as sound, mumble } from "./fx.js";
import { preload } from "./samples.js";

const DIR = "/brand/broadside/scenes/", PW = 2048, PH = 1360, calm = matchMedia("(prefers-reduced-motion: reduce)"), px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + "px"]));
const HEAR = { ship: [["ripple", 0, .5]], build: [["hammer", .2, .5]], nest: [["splash", 0, .6], ["sunk", .2, .4]], storm: [["boom", 0, .6], ["rain", .2, .45]], isle: [["ripple", 0, .5]], kraken: [["splash", 0, .7]], guns: [["cannon", 0, .8], ["cannon", .35, .6], ["cannon", .7, .7]], tea: [["ripple", 0, .6]] };
const ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), told = new Set(); // nobody says the same thing twice until they have said the other one

/** The scenes of one battle. after: the element they lie on top of. get(when, ids): fetches the pictures in good time. play(when, speaker, partner, caption): false if it can't. off(). */
export function scenes(after) {
  const used = new Set(), pics = new Map(), next = {}; let dead = false, stop = null;
  const pic = (n) => { if (!pics.has(n)) { const i = new Image(); i.src = DIR + n; pics.set(n, i); } return pics.get(n); };
  const pickOf = (when) => (next[when] && !used.has(next[when]) ? next[when] : (next[when] = shuffle(WHEN[when].filter((n) => !used.has(n)))[0]));
  const need = (name, a, b) => [`${name}.webp`, `bg-${SCENE[name].bg}.webp`, `sign-${a}.svg`, ...[a, b].flatMap((id) => ["-l", "-r", "", "-o"].map((x) => `${id}${x}.webp`))];
  return {
    /** Fetches what these moments need, one scene after the other, so a slow line isn't flooded. */
    async get(whens, ids) {
      for (const when of whens) { const name = pickOf(when); if (!name || dead) continue; void preload([...new Set(HEAR[name].map(([s]) => s))]); await Promise.all([`${name}.webp`, `bg-${SCENE[name].bg}.webp`].map((n) => pic(n).decode().catch(() => {}))); }
      for (const id of ids) { if (dead) return; await Promise.all(need("ship", id, id).slice(2).map((n) => pic(n).decode().catch(() => {}))); }
    },
    has: (when) => !dead && !!pickOf(when),
    async play(when, a, b, caption) {
      const name = pickOf(when); if (!name || dead || a === b) return false;
      const list = need(name, a, b).map(pic), ok = await Promise.race([Promise.all([...list.map((i) => i.decode()), document.fonts.load('44px "IM Fell English SC"')]).then(() => true, () => false), sleep(1800).then(() => false)]);
      if (!ok || dead || !after.isConnected) return false; used.add(name); next[when] = null;
      await show(after, name, a, b, caption, pic, (f) => { stop = f; }); stop = null; pics.delete(`${name}.webp`); return true;
    },
    off() { dead = true; stop?.(); pics.clear(); },
  };
}

/** The sail, 480 wide and as high as its words need: canvas, yard and laces, with the captain's colour along the foot. */
export function cloth(W, H, col) {
  const q = Math.min(2, Math.max(1, devicePixelRatio || 1)) * Math.min(1.4, Math.max(.7, innerHeight / 1080)), c = h("canvas", { width: Math.round((W + 120) * q), height: Math.round((H + 80) * q), style: px({ left: -60, top: -20, width: W + 120, height: H + 80 }) }), X = c.getContext("2d"), b = 5; X.scale(q, q); X.translate(W / 2 + 60, 20);
  const P = () => { X.beginPath(); X.moveTo(-W / 2 + 8, 8); X.lineTo(W / 2 - 8, 8); X.bezierCurveTo(W / 2 + 4 + b, H * .35, W / 2 - 26 + b, H * .7, W / 2 + 10, H); X.quadraticCurveTo(0, H - 34 + b, -W / 2 - 10, H); X.bezierCurveTo(-W / 2 + 26 + b, H * .7, -W / 2 - 4 + b, H * .35, -W / 2 + 8, 8); X.closePath(); };
  const wash = (x0, y0, x1, y1, ...s) => { const g = X.createLinearGradient(x0, y0, x1, y1); s.forEach(([at, v]) => g.addColorStop(at, v)); X.fillStyle = g; };
  X.save(); X.shadowColor = "rgba(0,0,0,.6)"; X.shadowBlur = 34 * q; X.shadowOffsetY = 16 * q; P(); X.fillStyle = "#efe2c2"; X.fill(); X.restore(); X.save(); P(); X.clip();
  wash(-W / 2, 0, W / 2, 0, [0, "rgba(120,84,40,.42)"], [.16, "rgba(255,250,230,.35)"], [.5, "rgba(255,252,238,.55)"], [.86, "rgba(230,206,160,.2)"], [1, "rgba(110,76,36,.45)"]); X.fillRect(-W, 0, 2 * W, H);
  wash(0, 0, 0, H, [0, "rgba(80,50,20,.4)"], [.14, "rgba(80,50,20,0)"], [.85, "rgba(80,50,20,0)"], [1, "rgba(80,50,20,.22)"]); X.fillRect(-W, 0, 2 * W, H);
  X.globalAlpha = .09; X.strokeStyle = "#5a3a16"; X.lineWidth = 1; for (let i = 0; i < H / 5; i++) { X.beginPath(); X.moveTo(-W / 2 - 20, i * 5 + rnd(i) * 3); X.lineTo(W / 2 + 20, i * 5 + rnd(i + 7) * 3); X.stroke(); } X.globalAlpha = 1;
  X.strokeStyle = "rgba(110,74,34,.3)"; X.lineWidth = 2; for (const s of [-.25, .25]) for (const [d, dash] of [[0, []], [6, [9, 7]]]) { X.setLineDash(dash); X.beginPath(); X.moveTo(W * s + d, 0); X.quadraticCurveTo(W * s + d + b * 2, H / 2, W * s + d, H); X.stroke(); } X.setLineDash([]);
  X.fillStyle = col; X.globalAlpha = .9; X.beginPath(); X.moveTo(-W / 2 - 30, H - 26); X.quadraticCurveTo(0, H - 60 + b, W / 2 + 30, H - 26); X.lineTo(W / 2 + 30, H + 30); X.lineTo(-W / 2 - 30, H + 30); X.fill(); X.restore();
  return c;
}
/** The pole it hangs from, with its ropes going up out of the picture. */
export function yard(W, rope) {
  const c = h("canvas", { width: W + 120, height: rope + 40, style: px({ left: -60, top: -rope, width: W + 120, height: rope + 40 }) }), X = c.getContext("2d"); X.translate(W / 2 + 60, rope); X.lineCap = "round";
  for (const s of [-1, 1]) for (const [col, w] of [["#3b2614", 7], ["#c9a469", 3.4]]) { X.strokeStyle = col; X.lineWidth = w; X.beginPath(); X.moveTo(s * W * .4, 6); X.lineTo(s * W * .17, -rope); X.stroke(); }
  const g = X.createLinearGradient(0, -12, 0, 14); g.addColorStop(0, "#b67a3c"); g.addColorStop(.5, "#7a4a20"); g.addColorStop(1, "#3a200c"); X.strokeStyle = g; X.lineWidth = 26; X.beginPath(); X.moveTo(-W / 2 - 21, 1); X.lineTo(W / 2 + 21, 1); X.stroke();
  X.strokeStyle = "#d9bb84"; X.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = -W / 2 + 16 + i * (W - 32) / 8; X.beginPath(); X.moveTo(x - 3, -14); X.quadraticCurveTo(x + 8, 0, x - 3, 17); X.stroke(); }
  return c;
}

function show(after, name, a, b, caption, pic, onStop) {
  const S = SCENE[name], lines = SAYS[a][name]; if (lines.every((_, i) => told.has(a + name + i))) lines.forEach((_, i) => told.delete(a + name + i));
  const n = shuffle([0, 1]).find((i) => !told.has(a + name + i)); told.add(a + name + n); const line = lines[n], W = 480;
  // the stage: 1920 x 1080 with the sail beside the scene, or 1080 x 1700 with it underneath on an upright screen
  const host = h("div", { class: "bss", "data-scene": name }); host.style.left = getComputedStyle(document.body).paddingLeft; after.after(host); document.body.classList.add("bss-on");
  const tall = host.clientWidth < host.clientHeight * .95, SW = tall ? 1080 : 1920, SH = tall ? 1700 : 1080, k = tall ? .53 : S.k, x0 = tall ? 540 : S.x, y0 = tall ? 130 : S.y, cx = tall ? 540 : S.side < 0 ? 326 : 1594, el = (cls, style, ...kids) => h("div", { class: cls, style }, ...kids);
  const paint = (cls = "bss-paint") => { const i = pic(`${name}.webp`).cloneNode(); i.className = cls; i.alt = ""; i.decoding = "sync"; return i; };
  const back = pic(`bg-${S.bg}.webp`).cloneNode(); back.className = "bss-bg"; back.alt = ""; back.decoding = "sync";
  const glow = el("bss-glow", { ...px({ left: x0 - 760, top: (tall ? 130 + 680 * k : 620) - 760 }), background: `radial-gradient(closest-side, rgba(${S.glow},.42), rgba(${S.glow},0))` });
  const set = el("bss-set", px({ left: x0 - PW * k / 2, top: y0, width: PW, height: PH }), paint()), who = shuffle([a, b]), men = who.map((id, i) => {
    const [x, y, r] = S.at[i], s = r / 290, side = i ? "-l" : "-r", looks = Object.fromEntries([["side", side], ["us", ""], ["talk", "-o"]].map(([m, f]) => { const im = pic(`${id}${f}.webp`).cloneNode(); im.alt = ""; im.decoding = "sync"; return [m, im]; }));
    if (!S.front) set.append(h("i", { class: "bss-shade", style: px({ left: x - r * 1.05, top: y - 6 - r * .2, width: r * 2.1, height: r * .4 }) }));
    const man = el("bss-man", px({ left: x - 520 * s, top: y - 1560 * s, width: 1040 * s, height: 1800 * s }), ...Object.values(looks)); set.append(man); return { man, looks, talks: id === a, i };
  });
  if (S.front) { // what is in front of them, cut out of the painting (a canvas: a clip-path on the whole picture sometimes lost a piece while it moved)
    const xs = S.front.map((p) => p[0]), ys = S.front.map((p) => p[1]), fx = Math.min(...xs), fy = Math.min(...ys), fw = Math.max(...xs) - fx, fh = Math.max(...ys) - fy, c = h("canvas", { width: fw, height: fh, style: px({ left: fx, top: fy, width: fw, height: fh }) }), g = c.getContext("2d"), i = pic(`${name}.webp`);
    g.beginPath(); S.front.forEach(([x, y], n) => (n ? g.lineTo(x - fx, y - fy) : g.moveTo(x - fx, y - fy))); g.clip(); g.drawImage(i, -fx, -fy, PW, PH); set.append(c);
  }
  const bits = S.fx === "bubbles" ? [...Array(16).keys()].map((i) => { const r = 8 + rnd(i + 2) * 20, e = h("i", { class: "bss-bubble", style: px({ left: 500 + rnd(i + 9) * 1050, top: 840, width: r, height: r }) }); set.append(e); return e; }) : [], flash = S.fx === "flash" ? h("i", { class: "bss-flash" }) : null; if (flash) set.append(flash);
  const sign = pic(`sign-${a}.svg`).cloneNode(); sign.className = "bss-sign"; sign.alt = CAPTAIN[a].name; const words = h("div", { class: "bss-words" }, h("p", {}, line), sign), rope = tall ? 70 : 300, sheet = el("bss-sheet", {}, words), sail = el(`bss-sail c-${a}`, px({ left: cx - W / 2, top: 268, width: W }), sheet, yard(W, rope)); sail.setAttribute("role", "status");
  const title = el("bss-ti", px({ left: x0 - 540, top: tall ? 130 + PH * k + 12 : 1010 }), caption), stage = el("bss-st", px({ width: SW, height: SH }), glow, set, title, sail); host.append(back, stage);
  const fit = () => { const w = host.clientWidth, hh = host.clientHeight, z = Math.min(w / SW, hh / SH); stage.style.transform = `translate(${(w - SW * z) / 2}px, ${(hh - SH * z) / 2}px) scale(${z})`; }; fit(); addEventListener("resize", fit);
  const H = words.offsetHeight; sheet.style.height = H + "px"; sheet.prepend(cloth(W, H, CAPTAIN[a].col)); sail.style.top = (tall ? 130 + PH * k + 175 : Math.max(200, 268 + Math.min(0, (560 - H) / 2))) + "px";
  const LONG = 6.8 + Math.max(0, line.split(" ").length - 9) * .14, moving = !calm.matches; let was = "";
  const draw = (t) => {
    const inn = ease(0, .5, t), out = 1 - ease(LONG - .4, LONG, t); host.style.opacity = Math.min(1, t / .3) * (1 - ease(LONG - .3, LONG, t)); set.style.opacity = glow.style.opacity = inn * out;
    set.style.transform = `translateY(${(1 - ease(0, .8, t)) * 60}px) scale(${k})`; title.style.opacity = ease(.7, 1.2, t) * out;
    for (const { man, looks, talks, i } of men) {
      const m = talks ? (t > 1.5 && t < 4 && Math.sin(t * 17) > -.2 ? "talk" : t > 1.15 ? "us" : "side") : t > 4.6 && t < 6 ? "us" : "side", b = moving ? Math.sin(t * 2.1 + i * 1.9) : 0, hop = moving ? (ease(.45 + i * .15, .7 + i * .15, t) - ease(.7 + i * .15, .95 + i * .15, t)) * 34 : 0;
      man.style.transform = `translateY(${b * 2.5 - hop}px) rotate(${b * 1.4}deg)`; for (const [n, im] of Object.entries(looks)) im.style.visibility = n === m ? "visible" : "hidden";
    }
    bits.forEach((e, i) => { const p = (rnd(i) + t * .16) % 1; e.style.transform = `translate(${Math.sin(t * 2 + i) * 12}px, ${-p * 640}px)`; e.style.opacity = .8 * Math.sin(p * Math.PI); }); if (flash && moving) flash.style.opacity = .7 * Math.max(0, Math.sin(t * 2.1)) ** 30;
    const o = ease(1.1, 1.65, t); sail.style.opacity = ease(1, 1.15, t) * out; sheet.style.transform = `scaleY(${Math.max(.02, o)})`; sail.style.transform = moving ? `rotate(${Math.sin(t * 1.1) * .6}deg) skewX(${Math.sin(t * 1.7) * .5}deg)` : ""; words.style.opacity = ease(1.5, 1.75, t);
    const cut = `inset(-20% ${Math.round(100 - ease(3, 4, t) * 100)}% -20% 0)`; if (cut !== was) sign.style.clipPath = was = cut;
  };
  draw(0); const hush = [mumble(CAPTAIN[a].mum, 2400, 1500), ...HEAR[name].map(([s, d, vol]) => sound(s, { delay: d, vol }))];
  return new Promise((done) => {
    const t0 = performance.now(); let from = 0, over = false; const now = () => (performance.now() - t0) / 1000 + from, quiet = () => hush.forEach((f) => f?.());
    const end = () => { if (over) return; over = true; removeEventListener("resize", fit); removeEventListener("keydown", key, true); quiet(); host.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); host.remove(); document.body.classList.remove("bss-on"); done(); };
    const skip = () => { if (now() > .6 && now() < LONG - .4) { from += LONG - .4 - now(); quiet(); } }, key = (e) => { if (["Enter", " "].includes(e.key) && !e.target.closest?.("button, a")) { e.preventDefault(); e.stopPropagation(); skip(); } };
    host.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); addEventListener("keydown", key, true); onStop(end); setTimeout(end, LONG * 1000 + 900);
    const step = () => { if (over) return; const t = Math.max(0, now()); if (t >= LONG || !host.isConnected) return end(); draw(t); requestAnimationFrame(step); }; step();
  });
}
