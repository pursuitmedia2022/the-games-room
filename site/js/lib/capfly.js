// CAPITALISM's comments fly past (Kevin 2026-12-28: "Could a plane fly a banner in with them and their comment across the screen?"): a plane
// towing a banner, a blimp with it on its side, a balloon lifting a sign and a helicopter with a banner hanging under it. They take turns.
// Whoever is talking sits in it. Drawn on a canvas over the board and under the side menu. Pictures: brand/capitalism/city/f-*.webp.
import { cityPic, tyBig } from "../data/capcast.js";
import { h } from "./util.js";

const { sin, cos, PI, min, max, pow, abs } = Math, clamp = (x, a = 0, b = 1) => max(a, min(b, x));
// nat: how wide the picture is in the units its cut-outs are measured in; w, h: the banner; f: the biggest its letters get; end: when it's gone; free: seconds before the end the game goes on
const CRAFT = {
  plane: { nat: 1300, w: 880, h: 196, f: 44, tail: true, end: 7, box: [-1240, -330, 1500, 660], pw: 430, fw: 460 * 430 / 1300, k: .7, cy: 470 },
  blimp: { nat: 1400, w: 790, h: 226, f: 45, bare: true, end: 8, box: [-630, -400, 1260, 800], pw: 1180, fw: 290 * 1180 / 1400, k: .64, cy: 520, wide: 1240 },
  balloon: { nat: 1034, w: 740, h: 190, f: 41, end: 7.4, box: [-440, -20, 880, 900], pw: 1034 * 590 / 1400, fw: 440 * 590 / 1400, k: .7, cy: 590, wide: 800 },
  heli: { nat: 1400, w: 800, h: 186, f: 41, end: 7.2, box: [-560, -240, 1060, 800], pw: 520, fw: 530 * 520 / 1400, k: .7, cy: 520, wide: 880 },
};
const FREE = 1.5, seen = {};
const image = (src) => (seen[src] ||= new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
const canvas = (w, hh) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(hh); return c; };
/** The same picture at exactly the size it is drawn, so no frame has to shrink a big one. */
const sized = (img, w) => { const k = w / img.width; if (k >= 1) return img; let c = img; for (let a = img.width; a > w; ) { a = max(w, a / 2); const n = canvas(a, img.height * a / img.width), x = n.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, n.width, n.height); c = n; } return c; };
export const flyPics = () => Object.keys(CRAFT).forEach((c) => image(cityPic("f-" + c)));
const plain = (t) => { const d = document.createElement("textarea"); d.innerHTML = t; return d.value; };

/** The banner: cream paper with a gold edge, the words as big as they fit in up to three rows, and who said it after the last one. */
function banner(v, text, name) {
  const Q = 1.5, { w: W, h: H } = v, bn = canvas(W * Q, H * Q), b = bn.getContext("2d"), tl = v.tail ? 1 : 0; b.scale(Q, Q);
  if (!v.bare) {
    const edge = (o, k) => { b.beginPath(); b.moveTo(tl ? o * k : o, o); b.lineTo(W - o, o); b.lineTo(W - o, H - o); b.lineTo(tl ? o * k : o, H - o); if (tl) b.lineTo(o * k + 48, H / 2); b.closePath(); };
    const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#efdfba"); edge(3, 1); b.fillStyle = g; b.fill(); b.strokeStyle = "#c48f33"; b.lineWidth = 6; b.stroke(); edge(14, 1.9); b.lineWidth = 1.6; b.stroke();
  }
  const sans = (f) => `700 ${f}px "Open Sans", sans-serif`, hand = (f) => `400 ${f + 5}px "Mr Dafoe", cursive`, room = W - (tl ? 170 : v.bare ? 70 : 120), words = text.split(" ");
  let f = v.f, rows, sw;
  for (; f > 20; f--) {
    b.font = hand(f); sw = b.measureText(name).width + 26; b.font = sans(f); rows = [];
    for (const w of words) { const l = rows.length - 1; if (l >= 0 && b.measureText(rows[l] + " " + w).width <= room) rows[l] += " " + w; else rows.push(w); }
    if (b.measureText(rows[rows.length - 1]).width + sw > room) rows.push("");
    if (rows.length <= 3 && rows.length * f * 1.28 <= H - (v.bare ? 20 : 34) && rows.every((r) => b.measureText(r).width <= room)) break;
  }
  const lw = rows.map((r) => b.measureText(r).width), last = rows.length - 1, all = max(...lw, lw[last] + sw), x = (tl ? 62 : 0) + (W - (tl ? 74 : 0) - all) / 2, lh = f * 1.28, y = (i) => H / 2 + (i - last / 2) * lh;
  b.textBaseline = "middle"; b.fillStyle = "#22170a"; rows.forEach((r, i) => b.fillText(r, x, y(i)));
  b.fillStyle = "#a86f14"; b.font = hand(f); b.translate(x + all - sw + 26, y(last) + f * .06); b.rotate(-.05); b.fillText(name, 0, 0);
  return bn;
}

/** Somebody flies past with something to say. box: the board's part of the screen inside el, { x, y, w, h, k } (k: one pixel of the 1920 x 1080 design).
 *  Resolves when the game can go on, which is just before the craft is gone. */
export async function flyPast(el, { text, name = "The Bank", who = "banker", box, craft, narrow = false }) {
  const v = CRAFT[craft], [whole, head] = await Promise.all([image(cityPic("f-" + craft)), image(tyBig(who)), document.fonts.load('700 50px "Open Sans"'), document.fonts.load('400 50px "Mr Dafoe"')]);
  if (!whole || !head || !el.isConnected) return;
  const line = plain(text), big = banner(v, line, name), BW = v.w, BH = v.h, slow = line.length > 60 ? .86 : 1, END = v.end; // a long one takes its time
  // The canvas is only as big as the craft and its banner, and the whole canvas is what flies. (It used to cover the screen and be drawn again for
  // every frame, which a TV couldn't keep up with.) What's inside, the cloth and the propeller, is drawn 30 times a second; the flying is as smooth as the screen.
  const cv = h("canvas", { class: "cc-fly", role: "img", "aria-label": `${line} ${name}` }), R = el.getBoundingClientRect(), D = min(devicePixelRatio || 1, 1920 / max(R.width, R.height), 2);
  const K = narrow ? min(box.w / v.wide, box.h / 900) : box.k * v.k, S = K * D, [ax, ay, aw, ah] = v.box, bn = sized(big, BW * S), pic = sized(whole, v.pw * S), chip = sized(head, v.fw * S);
  cv.width = Math.round(aw * S); cv.height = Math.round(ah * S); Object.assign(cv.style, { width: aw * K + "px", height: ah * K + "px" }); el.append(cv);
  const g = cv.getContext("2d");
  const face = (w, sq) => { const r = chip.height / chip.width; g.drawImage(chip, -w / 2, -w * r * sq, w, w * r); };
  const line2 = (pts, [c1, w1], [c2, w2], c3) => { g.lineCap = "round"; for (const [c, w] of [[c1, w1], [c2, w2], ...(c3 ? [c3] : [])]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); g.lineTo(pts[2], pts[3]); g.stroke(); } };
  const bar = (a, b, c, d, w = 9) => line2([a, b, c, d], ["#6f4a10", w + 2], ["#d9a441", w], ["#fff0c0", w * .28]), rope = (...p) => line2(p, ["#6f4a10", 4.5], ["#f0cd80", 2.5]);
  // cloth: strips of the banner moved up and down, then shaded by how each part leans
  const cl = canvas((BW + 20) * S, (BH + 200) * S), cx = cl.getContext("2d"), q = bn.width / BW, STEP = 10;
  const cloth = (dy) => {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cl.width, cl.height); const ys = []; for (let i = 0; i <= BW; i += STEP) ys.push(dy(i / BW)); const lean = ys.slice(1).map((y, i) => (y - ys[i]) / STEP);
    lean.forEach((sl, i) => { cx.setTransform(S, sl * S, 0, S, i * STEP * S, (100 + ys[i]) * S); cx.drawImage(bn, i * STEP * q, 0, STEP * q, bn.height, 0, 0, STEP + .7, BH); });
    cx.setTransform(S, 0, 0, S, 0, 0); cx.globalCompositeOperation = "source-atop";
    lean.forEach((sl, i) => { cx.fillStyle = sl > 0 ? `rgba(70,40,5,${min(.32, sl * .95).toFixed(3)})` : `rgba(255,255,255,${min(.4, -sl * .9).toFixed(3)})`; cx.fillRect(i * STEP, 0, STEP, BH + 200); });
    cx.globalCompositeOperation = "source-over"; return ys;
  };
  const across = (t, a, b, x0, x1, x2) => (t < a ? x0 + (x1 - x0) * (1 - pow(1 - t / a, 2.4)) : t < b ? x1 + (x2 - x1) * ((t - a) / (b - a)) : x2 + (x2 - x1) / (b - a) * (t - b) + 3300 * pow((t - b) / (END - b), 3));
  const inside = (path, draw) => { g.save(); g.beginPath(); path(); g.clip(); draw(); g.restore(); };
  const AT = { // where the craft is at t seconds, in the design's pixels
    plane: (t) => { const e = max(0, t - 5.3); return [across(t, 1.7, 5.3, -900, 1255, 1375), 505 + sin(t * 2.3) * 11 - e * e * 46 - (t < 1.7 ? pow(1.7 - t, 2) * 28 : 0)]; },
    blimp: (t) => [across(t, 2.4, 6.2, -1150, 740, 850), 560 + sin(t * 1.5) * 12 - (t > 6.2 ? pow(t - 6.2, 2) * 30 : 0)],
    balloon: (t) => { const inn = 1 - pow(1 - clamp(t / 2.3), 2.6), e = max(0, t - 5.5); return [785 + sin(t * 1.1) * 14, 112 + (1 - inn) * 1450 - pow(e / 1.9, 2.2) * 1750 + sin(t * 1.9) * 10]; },
    heli: (t) => { const e = max(0, t - 5.4); return [across(t, 1.9, 5.4, -1000, 745, 835), 330 + sin(t * 2.6) * 9 - e * e * 70 - (t < 1.9 ? pow(1.9 - t, 2) * 30 : 0)]; },
  };
  const DRAW = {
    plane(t) {
      const PW = 430, PH = PW * pic.height / pic.width, u = PW / v.nat, [x, y] = AT.plane(t), yb = sin(t * 2.3) * 11, e = max(0, t - 5.3), til = -.03 + cos(t * 2.3) * .03 - .09 * clamp(e);
      const X = (n) => n * u - PW / 2, Y = (n) => n * u - PH / 2, cs = cos(til), sn = sin(til), hx = x + X(20) * cs - Y(315) * sn, hy = y + X(20) * sn + Y(315) * cs, ph = t * 6.2;
      const ys = cloth((n) => { const s = 1 - n; return sin(ph - s * 7.4) * (6 + 22 * s) * min(1, s * 3 + .12) + sin(ph * .53 + 1 - s * 4) * 7 * s - yb * .5 * s; }), end = ys[ys.length - 1], bx = hx - 64 - BW, by = hy - BH / 2;
      rope(hx, hy, hx - 62, by + end + 3); rope(hx, hy, hx - 62, by + end + BH - 3); g.drawImage(cl, bx, by - 100, cl.width / S, cl.height / S); bar(hx - 62, by + end - 4, hx - 62, by + end + BH + 4);
      g.save(); g.translate(x, y); g.rotate(til); g.drawImage(pic, -PW / 2, -PH / 2, PW, PH);
      inside(() => { g.moveTo(X(-300), Y(-900)); g.lineTo(X(-300), Y(110)); g.lineTo(X(572), Y(125)); g.bezierCurveTo(X(585), Y(200), X(650), Y(196), X(700), Y(193)); g.bezierCurveTo(X(780), Y(188), X(812), Y(150), X(824), Y(118)); g.lineTo(X(1500), Y(60)); g.lineTo(X(1500), Y(-900)); },
        () => { g.translate(X(692), Y(48) + sin(t * 4.4 + 1) * 2.2); g.rotate(sin(t * 3.1) * .04); face(460 * u, .62); });
      inside(() => g.rect(X(822), Y(-5), 300 * u, 130 * u), () => g.drawImage(pic, -PW / 2, -PH / 2, PW, PH));
      g.translate(X(1232), Y(215)); g.fillStyle = "#ffe9b8"; for (let i = 0; i < 4; i++) { g.globalAlpha = .2; g.beginPath(); g.ellipse(0, 0, 5, abs(cos(t * 47 + i * 1.7)) * 104 + 6, 0, 0, 7); g.fill(); } g.globalAlpha = .16; g.beginPath(); g.ellipse(0, 0, 8, 110, 0, 0, 7); g.fill(); g.restore();
    },
    blimp(t) {
      const PW = 1180, u = PW / v.nat, PH = PW * pic.height / pic.width, [x, y] = AT.blimp(t), X = (n) => n * u - PW / 2, Y = (n) => n * u - PH / 2;
      g.save(); g.translate(x, y); g.rotate(cos(t * 1.5) * .014 - .012 * clamp(t - 6)); g.drawImage(pic, -PW / 2, -PH / 2, PW, PH); g.drawImage(bn, X(749) - BW / 2, Y(271) - BH / 2, BW, BH);
      inside(() => { g.moveTo(X(400), Y(330)); g.lineTo(X(400), Y(570)); g.lineTo(X(700), Y(570)); g.bezierCurveTo(X(705), Y(596), X(780), Y(599), X(868), Y(599)); g.bezierCurveTo(X(960), Y(599), X(1040), Y(596), X(1047), Y(566)); g.lineTo(X(1400), Y(560)); g.lineTo(X(1400), Y(330)); },
        () => { g.translate(X(866), Y(545) + sin(t * 3.3) * 2); g.rotate(sin(t * 2.6) * .05); face(290 * u, .62); }); g.restore();
    },
    balloon(t) {
      const PH = 590, u = PH / 1400, PW = v.nat * u, [x, y] = AT.balloon(t), X = (n) => x + (n - 517) * u, Y = (n) => y + n * u;
      g.drawImage(pic, x - PW / 2, y, PW, PH);
      inside(() => { g.moveTo(X(-200), Y(500)); g.lineTo(X(-200), Y(1130)); g.lineTo(X(312), Y(1130)); g.bezierCurveTo(X(340), Y(1160), X(430), Y(1167), X(517), Y(1167)); g.bezierCurveTo(X(610), Y(1167), X(700), Y(1160), X(724), Y(1130)); g.lineTo(X(1300), Y(1130)); g.lineTo(X(1300), Y(500)); },
        () => { g.translate(X(517), Y(1072) + sin(t * 3.6) * 2); g.rotate(sin(t * 2.4) * .05); face(440 * u, .62); });
      g.save(); g.translate(x, Y(1385)); g.rotate(sin(t * 1.9 + .6) * .022); const ty = 44 - sin(t * 1.9 + .3) * 3; rope(-70, -6, -BW * .36, ty); rope(70, -6, BW * .36, ty); g.drawImage(bn, -BW / 2, ty, BW, BH); bar(-BW / 2 - 8, ty, BW / 2 + 8, ty, 12); bar(-BW / 2 - 4, ty + BH, BW / 2 + 4, ty + BH, 8); g.restore();
    },
    heli(t) {
      const PW = 520, u = PW / v.nat, PH = PW * pic.height / pic.width, [x, y] = AT.heli(t), fast = (AT.heli(t + .05)[0] - AT.heli(t - .05)[0]) / .1, X = (n) => n * u - PW / 2, Y = (n) => n * u - PH / 2;
      const lag = clamp(fast / 5200, 0, .26) + sin(t * 2.1) * .02, ph = t * 5; g.save(); g.translate(x - 6, y + PH / 2 - 10); g.rotate(lag); rope(-105, 0, -BW * .38, 66); rope(105, 0, BW * .38, 66); cloth((n) => sin(ph - n * 8) * 5 + sin(ph * .6 - n * 3) * 3);
      g.save(); g.transform(1, 0, -lag * .22 + sin(ph * .5) * .012, 1, 0, 66); g.drawImage(cl, -BW / 2, -100, cl.width / S, cl.height / S); g.restore(); bar(-BW / 2 - 10, 66, BW / 2 + 10, 66, 11); g.restore();
      g.save(); g.translate(x, y); g.rotate(clamp(fast / 6500, 0, .2) + sin(t * 1.7) * .015); g.drawImage(pic, -PW / 2, -PH / 2, PW, PH);
      inside(() => g.ellipse(X(922), Y(516), 250 * u, 264 * u, -.12, 0, 7), () => { g.translate(X(922), Y(610) + sin(t * 4) * 2); g.rotate(sin(t * 2.8) * .05); face(530 * u, .62); });
      g.translate(X(822), Y(18)); for (let i = 0; i < 4; i++) { g.globalAlpha = .3; g.fillStyle = i % 2 ? "#e9c983" : "#2b2620"; g.beginPath(); g.ellipse(0, 0, abs(cos(t * 41 + i * PI / 4)) * 270 + 8, 6, 0, 0, 7); g.fill(); } g.globalAlpha = .2; g.fillStyle = "#fff1cc"; g.beginPath(); g.ellipse(0, 0, 276, 13, 0, 0, 7); g.fill();
      g.translate(X(67) - X(822), Y(367) - Y(18)); g.fillStyle = "#ffe9b8"; for (let i = 0; i < 3; i++) { g.save(); g.rotate(t * 33 + i * PI / 3); g.globalAlpha = .32; g.beginPath(); g.ellipse(0, 0, 46, 5, 0, 0, 7); g.fill(); g.restore(); } g.globalAlpha = .16; g.beginPath(); g.arc(0, 0, 47, 0, 7); g.fill(); g.restore();
    },
  };
  await new Promise((go) => {
    const t0 = performance.now(); let told = false, drawn = -1; const tell = () => { if (!told) { told = true; go(); } };
    const step = () => {
      const t = (performance.now() - t0) / 1000 * slow; if (t > END - FREE) tell(); if (t >= END || !cv.isConnected) { cv.remove(); tell(); return; }
      const [x, y] = AT[craft](t); cv.style.transform = `translate(${(box.x + box.w / 2 + (x + ax - 785) * K).toFixed(2)}px, ${(box.y + box.h / 2 + (y + ay - v.cy) * K).toFixed(2)}px)`;
      if (t - drawn > .03) { drawn = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(S, 0, 0, S, -(x + ax) * S, -(y + ay) * S); DRAW[craft](t); } requestAnimationFrame(step);
    };
    setTimeout(tell, (END - FREE) / slow * 1000 + 400); step(); // a tab in the background draws nothing; the game still goes on
  });
}
