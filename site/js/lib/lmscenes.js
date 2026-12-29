// The Last Million's cut scenes (Kevin 2026-12-30: "keep it on this background"): the players' piles and paddles make way, and the scene plays on the same marble floor.
//   delivery: somebody doubled up, a forklift brings the second pile. clean: somebody lost a lot, a giant vacuum has it. lamp: a new leader comes down on a chandelier.
//   gavel: the old leader gets the auctioneer's gavel. rare: somebody nearly broke, their last cent under glass. nobody: nobody was right, an empty wallet and a moth.
// Everything is drawn on one canvas; the words are on the page. Units: 1600 x 900, the floor is at y = 742.
import { h, clock } from "./util.js";
import { playerChipCanvas } from "./chips.js";
import { PILE, pilesFor } from "./vault.js";

const DIR = "/brand/last-million/", G = DIR + "gallery/", F = 742, L = 5.6;
const { sin, cos, abs, min, max, PI } = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), sm = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); }, inn = (a, b, t) => cl((t - a) / (b - a)) ** 2, rnd = (i) => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const spring = (a, b, t) => { t = cl((t - a) / (b - a)); return t >= 1 ? 1 : 1 - 2 ** (-9 * t) * cos(t * 13); };
const image = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const PROPS = { delivery: ["forklift"], clean: ["vacuum"], lamp: ["lamp"], gavel: ["gavel", "auct-sly", "auct", "auct-shock"], rare: ["case", "auct", "auct-flat"], nobody: ["wallet", "moth", "auct", "auct-flat"] };
const MOODS = { delivery: ["shock", "sly"], clean: ["shock", "flat"], lamp: ["sly"], gavel: ["shock", "flat"], rare: ["shock", "flat"], nobody: [] }, OTHERS = { lamp: ["flat"], nobody: ["flat"] };
/** Fetches the pictures while people play. */
export async function warmScenes(alive) { for (const n of [...new Set(Object.values(PROPS).flat())]) { if (!alive()) return; await fetch(`${G}${n}.webp`).then((r) => r.blob()).catch(() => {}); } }

/**
 * Plays one on the stage. cast = { who, others, from, to }: who it is about, everybody else who is in it, and what they had and have now. title and sum stand at the top; say = the comment (a line each).
 * go(name): plays that sound. Resolves when it is over, or at once if its pictures can't be had.
 */
export async function playScene(kind, { who, others = [], from = 0, to = 0, title, sum, say = [] }, { stage, go = () => {}, alive = () => true }) {
  const face = (p, mood) => playerChipCanvas(p.color, p.icon, 400, 467, [-30, -70, 160, 186.7], mood), late = new Promise((r) => setTimeout(r, 4000)), I = {}, get = async (k, src) => { I[k] = await image(src); };
  const p1 = pilesFor(from)[0].pic, p2 = pilesFor(to)[0].pic, crowd = OTHERS[kind] ? others.slice(0, kind === "lamp" ? 4 : 8) : [];
  const got = await Promise.race([Promise.all([...PROPS[kind].map((n) => get(n, `${G}${n}.webp`)), ...new Set([p1, p2, 1, 2, 3])].map((x) => (typeof x === "number" ? get("pile" + x, `${G}pile${x}.webp`) : x)).concat([0, 1, 2, 5].map((n, i) => get("note" + i, `${DIR}note${n}.webp`)),
    who ? [face(who).then((c) => { I.who = c; }), ...MOODS[kind].map((m) => face(who, m).then((c) => { I[m] = c; }))] : [], crowd.map((p, i) => face(p).then((c) => { I["o" + i] = c; })), crowd.map((p, i) => face(p, OTHERS[kind][0]).then((c) => { I["f" + i] = c; })))).then(() => true, () => false), late]);
  if (!got || !alive()) return false;
  const at0 = stage.getBoundingClientRect(), K = min(1, max(.6, at0.width / 1600)), UP = Math.ceil(cl(at0.top / at0.width * 1600, 0, 700)), cv = document.createElement("canvas"), X = cv.getContext("2d"), bg = stage.querySelector(".lm-bg"); cv.width = 1600 * K; cv.height = (900 + UP) * K; cv.className = "lm-paint"; cv.style.cssText = `top:${-UP}px;height:${900 + UP}px`; // UP = how much wall there is above the stage on a tall screen

  /* what there is to draw with. Everything stands on the middle of its bottom edge */
  const pic = (k, x, y, w, r = 0, sx = 1, sy = 1) => { const im = I[k], hh = w * im.height / im.width; X.save(); X.translate(x, y); X.rotate(r * PI / 180); X.scale(sx, sy); X.drawImage(im, -w / 2, -hh, w, hh); X.restore(); };
  const chip = (k, x, y, d, r = 0, sy = 1) => { const im = I[k], u = d / 100; X.save(); X.translate(x, y); X.rotate(r * PI / 180); X.scale(1, sy); X.drawImage(im, -80 * u, -170 * u, 160 * u, 186.7 * u); X.restore(); };
  const shade = (x, w, y = F - 2) => { X.save(); X.translate(x, y); X.scale(1, 30 / w); const g = X.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, "rgba(0,13,8,.72)"); g.addColorStop(1, "rgba(0,13,8,0)"); X.fillStyle = g; X.fillRect(-w / 2, -w / 2, w, w); X.restore(); };
  const pile = (n, x, y, hh, r = 0) => pic("pile" + n, x, y, hh * PILE[n][3], r);
  const note = (i, x, y, w, r, f = 1) => { const im = I["note" + i % 4], hh = w * im.height / im.width; X.save(); X.translate(x, y); X.rotate(r * PI / 180); X.scale(1, f); X.drawImage(im, -w / 2, -hh / 2, w, hh); X.restore(); };
  /** Somebody on top of a pile: draws both, whoever is in front last. */
  const onPile = (n, k, x, y, hh, d, r = 0, j = 0, cr = 0) => { const [top, dx, over] = PILE[n], c = () => chip(k, x + dx * hh, y - hh * top + d * .06 - j, d, cr); if (over) { pile(n, x, y, hh, r); c(); } else { c(); pile(n, x, y, hh, r); } };
  const tall = (n) => [0, 120, 210, 270, 300, 320, 330][n], shake = (v) => { bg.style.translate = v ? `0 ${v.toFixed(1)}px` : ""; };

  const D = {
    delivery(t) {
      const x = -420 + sm(.2, 2.1, t) * 990, fx = x - inn(2.7, 4.6, t) * 1150, b = t - 2.05, j = b > 0 && b < 1 ? abs(sin(b * PI * 2.5)) * 70 * (1 - b) : 0, wob = b > 0 && b < 1.4 ? sin(b * 16) * 5 * (1 - b / 1.4) : 0, hh = tall(p1); shake(b > 0 && b < .35 ? sin(b * 70) * 7 : 0);
      shade(880, 240); onPile(p1, t < 1.1 ? "who" : t < 2.9 ? "shock" : "sly", 880, F, hh, 122, wob * .6, j, j / 8);
      shade(fx, 520); pic("forklift", fx, F + 8, 520, sin(t * 30) * .35); shade(x + 190, 200); pile(p1, x + 190, t < 2.7 ? F - 8 : F, hh, t < 2.05 ? sin(t * 9) * 1.6 : wob);
      if (b > 0 && b < 1.1) for (let i = 0; i < 16; i++) note(i, 800 + (rnd(i) - .5) * 640 * b * 1.6, F - hh - b * 300 * rnd(i + 9) + b * b * 420, 80, i * 50 + t * 200);
    },
    clean(t) {
      const x = -420 + sm(.2, 1.3, t) * 910, k = sm(1.6, 3.9, t), a = tall(p1), z = p1 === p2 ? a * .62 : min(tall(p2), a * .7), hh = a + (z - a) * k, n = k < .9 ? p1 : p2, on = t > 1.4 && t < 4.1, s = on ? sin(t * 60) * 3 : 0, px = 1010 + (on ? sin(t * 47) * 4 : 0);
      shade(1010, 260); onPile(n, t < 1.3 ? "who" : t < 4.1 ? "shock" : "flat", px, F, hh, 125, on ? -3 - sin(t * 5) * 2 : 0, 0, on ? -14 + sin(t * 40) * 3 : 0);
      shade(x, 520); pic("vacuum", x + s, F + 6, 620, s * .15, 1, 1 + (on ? .03 * sin(t * 22) : 0));
      if (on) for (let i = 0; i < 26; i++) { const u = (t * 1.25 + rnd(i)) % 1, q = u * u, sx = px + (rnd(i + 3) - .5) * 70, sy = F - 40 - rnd(i + 7) * hh * .8; note(i, sx + (x + 300 - sx) * q, sy + (F - 70 - sy) * u - sin(u * PI) * 90, 82 * (1 - u * .65), i * 70 + t * 300); }
    },
    lamp(t) {
      const d = spring(.5, 2.2, t), y = (d - 1) * (640 + UP), a = sin(t * 2.1) * 4.5 * cl(t - 1.2);
      crowd.forEach((p, i) => { const right = i % 2, x = right ? 1430 - (i >> 1) * 200 : 170 + (i >> 1) * 200, n = 2 + (i >> 1) % 2, hh = [70, 95][n - 2]; shade(x, 150); onPile(n, (t < 1.6 ? "o" : "f") + i, x, F, hh, 98, 0, 0, (right ? -7 : 7) * d); });
      X.save(); X.translate(800, y - 310); X.rotate(a * PI / 180); X.fillStyle = "#b9862c"; X.fillRect(-5, -700, 10, 1200); X.fillStyle = "#ffe08a"; for (let i = 0; i < 58; i++) X.fillRect(-5, -700 + i * 20, 10, 9); X.translate(0, 300); const hh = 410 * I.lamp.height / I.lamp.width; X.drawImage(I.lamp, -205, 180, 410, hh); chip(t < 2.4 ? "who" : "sly", 0, 352, 122); X.restore();
      if (t > 1) for (let i = 0; i < 20; i++) { const u = (t * .55 + rnd(i)) % 1; if (t < 5) note(i, 560 + rnd(i + 4) * 480, 480 + u * 290, 70, i * 60 + t * 160, cos(t * 6 + i)); }
    },
    gavel(t) {
      const b = t - 2.2, H = b > 0, a = 26 - 36 * inn(2, 2.22, t) + (H ? min(14, b * 30) : 0), hh = tall(p1) * .8; shake(H && b < .5 ? sin(b * 60) * 14 * (1 - b * 2) : 0);
      shade(620, 300); if (!H) onPile(p1, t > 1.4 ? "shock" : "who", 620, F, hh, 125); else { pile(1, 620, F, 78); chip(b < 1 ? "shock" : "flat", 620, F - 56, 136, 0, b < 1.3 ? .34 + .05 * sin(b * 30) * max(0, 1 - b) : .34 + .66 * spring(1.3, 2, b)); }
      if (H && b < 1.6) for (let i = 0; i < 30; i++) { const v = rnd(i) * PI, k = 520 + rnd(i + 5) * 420; note(i, 620 + cos(v) * k * b, F - 80 - sin(v) * k * b * 1.1 + 900 * b * b * .55, 85, i * 40 + t * 400); }
      shade(1290, 220); pic(t < 2 ? "auct-sly" : t < 2.8 ? "auct-shock" : "auct", 1290, F, 215, sin(t * 3) * 2);
      const gh = 760 * I.gavel.height / I.gavel.width; X.save(); X.globalAlpha *= 1 - sm(3.2, 3.6, t); X.translate(430 + 699, (H ? F - 420 : F - 590 - (560 + UP) * (1 - sm(.3, 1.5, t))) + gh * .62); X.rotate(a * PI / 180); X.drawImage(I.gavel, -699, -gh * .62, 760, gh); X.restore();
    },
    rare(t) {
      const y = (1 - spring(.4, 1.6, t)) * (-700 - UP), g = X.createLinearGradient(0, -UP, 0, F); g.addColorStop(0, "rgba(255,244,192,.2)"); g.addColorStop(1, "rgba(255,244,192,.03)"); X.fillStyle = g; X.beginPath(); X.moveTo(752, -UP); X.lineTo(848, -UP); X.lineTo(1100, F); X.lineTo(500, F); X.fill();
      shade(800, 330); pic("case", 800, F + y, 235); shade(420, 200); chip(t < 1.7 ? "who" : t < 3 ? "shock" : "flat", 420, F, 140, t > 1.7 ? 6 : 0); shade(1200, 200); pic(t > 2.2 ? "auct" : "auct-flat", 1200, F, 230, sin(t * 3) * 2);
    },
    nobody(t) {
      const n = crowd.length, left = Math.ceil(n / 2), gap = min(150, 500 / left); crowd.forEach((p, i) => { const l = i < left, x = l ? 560 - (left - 1 - i) * gap : 1040 + (i - left) * gap; shade(x, 140); chip("f" + i, x, F - (i % 2 ? 0 : 14), 96, (l ? 2 : -2) * sin(t * 1.4 + i)); });
      if (t > 1.9) pic(t > 3.4 ? "auct-flat" : "auct", 800, F - 40 - 210 * spring(1.9, 2.8, t), 180);
      shade(800, 330); pic("wallet", 800, F, 340, 0, 1, .2 + .8 * spring(.5, 1.3, t));
      const u = cl((t - 1.4) / 3.4); if (t > 1.4) { const im = I.moth, mx = 800 + sin(u * 9) * 230 * u + u * 60, my = F - 330 - u * 150 + sin(t * 9) * 16; X.save(); X.translate(mx, my); X.rotate(sin(t * 7) * .3); X.scale(.55 + .45 * abs(sin(t * 24)), 1); X.drawImage(im, -45, -40, 90, 80); X.restore(); }
    },
  };
  const at = { delivery: [1235, 360], clean: [1330, 390], lamp: [1240, 400], gavel: [1290, 340], rare: [1330, 370] }[kind], tx = { lamp: 330, gavel: 1130 }[kind] || 800;
  const text = h("div", { class: "lm-label", style: { left: `${tx - (tx === 800 ? 600 : 270)}px`, width: `${tx === 800 ? 1200 : 540}px` } }, h("b", {}, title), h("span", {}, sum)), said = h("div", { class: "lm-said", style: at ? { left: `${at[0] - 230}px`, top: `${at[1]}px` } : null }, say.map((x) => h("span", {}, x)));
  const host = h("div", { class: "lm-gallery", "data-scene": kind }, cv, text, said); stage.append(host); stage.classList.add("away"); go(kind);
  const cues = [[.15, () => text.classList.add("on")], [{ delivery: 3, clean: 2.2, lamp: 2.5, gavel: 2.7, rare: 2.3, nobody: 2.8 }[kind], () => said.classList.add("on")], [L - .45, () => { text.classList.remove("on"); said.classList.remove("on"); stage.classList.remove("away"); }]];
  await new Promise((done) => {
    let t = -.25, last = performance.now(), drawn = -1, over = false;
    const end = () => { if (over) return; over = true; removeEventListener("keydown", key, true); removeEventListener("gamesroom:leave", end); stage.classList.remove("away"); shake(0); cv.width = 0; host.remove(); done(); };
    const skip = () => { if (t > .6 && t < L - .45) { while (cues.length > 1) cues.shift(); t = L - .45; } }, key = (e) => { if (["Enter", " "].includes(e.key)) { e.preventDefault(); e.stopPropagation(); skip(); } };
    host.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); addEventListener("keydown", key, true); addEventListener("gamesroom:leave", end);
    const step = () => {
      if (over) return; const now = performance.now(); if (!clock.paused) t += min(.25, (now - last) / 1000); last = now; if (t >= L || !alive()) return end(); while (cues.length && t >= cues[0][0]) cues.shift()[1]();
      if (t > 0 && t - drawn > .028) { drawn = t; X.setTransform(K, 0, 0, K, 0, UP * K); X.clearRect(0, -UP, 1600, 900 + UP); X.imageSmoothingQuality = "high"; X.globalAlpha = min(sm(0, .3, t), 1 - sm(L - .4, L - .05, t)); D[kind](t); }
      requestAnimationFrame(step);
    };
    step();
  });
  return true;
}
