// Odd One Overboard, one round on a clock: overboard.html?s=tv|p, then window.draw(seconds), &font=1..6 for the lettering. Pieces from over.py and clouds.py at /_r/.
import { playerChipSvg, answerChipSvg } from "/js/lib/chips.js";
const Q = new URLSearchParams(location.search), PH = Q.get("s") === "p", W = PH ? 390 : 1600, H = PH ? 844 : 900, T = document.getElementById("tv"); T.className = (PH ? "ph" : "tv") + " f" + (Q.get("font") || 1);
const PL = [["Ann", "--p1", "gauntlet"], ["Kevin", "--p2", "fin"], ["Cal", "--p3", "shield"], ["Bea", "--p4", "slipper"], ["Dot", "--p5", "tricorn"], ["Eli", "--p6", "vader"], ["Fran", "--p7", "saber"], ["Gus", "--p8", "hammer"]], A = ["Violin", "Cello", "Flute", "Viola"];
const chip = (i, w, st = "") => `<span class="chip" style="flex:none;width:${w}px;height:${w}px;${st}">${playerChipSvg(PL[i][1], PL[i][2])}</span>`, ach = (i, w) => `<span class="chip" style="flex:none;width:${w}px;height:${w}px">${answerChipSvg(i)}</span>`;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (s) => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const SKY = `radial-gradient(${PH ? "300px 260px at 30% 62%" : "760px 460px at 15.5% 62%"},rgba(255,250,225,.98) 4%,rgba(255,232,180,.75) 16%,rgba(255,206,160,.32) 50%,transparent),linear-gradient(#1d62bd,#4f97de 24%,#a4cdf0 44%,#ffe0c0 60%,#ffd3a6 64%)`;
// height above the water, in metres, against the page
const WATER = 724, yOf = (m) => 714 - m * .92;
const crate = (i, w) => `<img src="/_r/cratew.png"><div class="cl" style="left:0;width:100%;top:${w * .545 - w * .1}px;height:${w * .2}px;gap:${w * .035}px;font-size:${w * .1}px">${ach(i, w * .14)}${A[i]}</div>`;
const balloon = (i, h, o = "") => { const w = h * 520 / 900, c = h * .225; return `${o}<img src="/_r/balloon${i}.png"><div class="cc" style="position:absolute;left:${w / 2 - c / 2}px;top:${h * .672}px;clip-path:inset(-90% -60% 8% -60%)">${chip(i, c)}</div>`; };
const el = (h, c = "a", st = "") => { const d = document.createElement("div"); d.className = c; d.style.cssText = st; d.innerHTML = h; return d; };
const at = (d, x, y, r = 0, s = 1, o = 1) => { d.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; d.style.opacity = o; };
const cloudLayer = (L, blur = "") => L.map(([k, x, y, w, sp, o]) => { const d = el(`<img src="/_r/${k}.png">`, "a", `width:${w}px;opacity:${o};${blur}`); return { d, x, y, sp }; });
const M = 1.6; let draw;
const drop = document.createElement("canvas"); { drop.width = drop.height = 64; const x = drop.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(.4, "rgba(240,252,255,.35)"); g.addColorStop(1, "rgba(230,250,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
// water thrown up: a crown of drops and mist, all from one age, so any moment can be drawn
function splash(c, x, y, age, size, seed = 1) { if (age <= 0 || age > 1.9) return; const g = 900 * size;
  for (let i = 0; i < 70; i++) { const a = (rnd(seed + i) - .5) * 1.5, v = (240 + 330 * rnd(seed + i * 3.1)) * size, t = age * (.8 + .4 * rnd(i + 9)), px = x + (rnd(i * 7 + seed) - .5) * 90 * size + Math.sin(a) * v * t * .7, py = y - Math.cos(a) * v * t * .86 + g * t * t / 2, r = (12 + 34 * rnd(i * 5)) * size * (.7 + t); if (py > y + 8) continue; c.globalAlpha = cl(1 - age / 1.5) * .5; c.drawImage(drop, px - r, py - r * 1.15, r * 2, r * 2.3); }
  c.lineCap = "round"; for (let i = 0; i < 420; i++) { const a = (rnd(seed * 3 + i * 1.7) - .5) * 2, v = (170 + 480 * rnd(seed + i * 2.3) ** 1.3) * size, vx = Math.sin(a) * v * .75, px = x + (rnd(i * 11 + seed) - .5) * 110 * size + vx * age, vy = -Math.cos(a) * v + g * age, py = y - Math.cos(a) * v * age + g * age * age / 2; if (py > y + 6) continue; c.globalAlpha = cl(1.5 - age) * (.45 + .5 * rnd(i)); c.strokeStyle = rnd(i * 13) > .25 ? "#fff" : "#b8ecf4"; c.lineWidth = (.8 + 2.8 * rnd(i * 17) ** 3) * Math.max(.7, size); c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx * .016, py - vy * .016); c.stroke(); }
  c.globalAlpha = 1; }
// foam on the water: broken rings that spread and fade
function foam(c, x, y, r, k, seed, al = 1) { for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2 + rnd(i + seed) * .2, q = r * (.72 + .5 * rnd(i * 3 + seed)), s = (5 + 13 * rnd(i * 5 + seed)) * k; c.globalAlpha = al * (.16 + .4 * rnd(i * 7 + seed)); c.drawImage(drop, x + Math.cos(a) * q - s, y + Math.sin(a) * q * .2 - s * .3, s * 2, s * .6); } c.globalAlpha = 1; }
const line = (c, x, y, w, seed, t) => { for (let i = 0; i < 46; i++) { const u = rnd(i + seed), s = 6 + 16 * rnd(i * 3 + seed); c.globalAlpha = .5 * (1 - u) + .1; c.drawImage(drop, x - u * w - s, y + (rnd(i * 5 + seed) - .5) * (6 + 20 * u) - s * .22 + Math.sin(t * 5 + i) * 1.2, s * 2, s * .44); } c.globalAlpha = 1; };

if (!PH) {
  // who threw what: everybody but Cal, Eli and Gus found the flute
  const m0 = [165, 205, 128, 250, 268, 94, 225, 182], th = [2, 2, 0, 2, 2, 3, 2, 1], when = [3.1, 3.0, 3.35, 3.2, 2.9, 3.5, 3.3, 3.4], up = [110, 125, 0, 150, 170, 0, 130, 0], down = [0, 0, 74, 0, 0, 0, 0, 96], HB = 232, wB = HB * 520 / 900, X = (i) => 645 + i * 120;
  const height = (i, t) => { const s = m0[i] - 9 * Math.min(t, when[i]) + 3 * Math.sin(t * 1.3 + i * 1.9); if (t < when[i]) return s; const k = t - when[i]; if (i === 5) return Math.max(-60, s - 34 * k * k); return th[i] === 2 ? s + up[i] * ease(k / 2.6) : s - down[i] * ease(k / 1.8); };
  const HIT = 5.05, NEAR = 5.75; // Eli meets the water; a second shark has a go at Cal
  const sky = el("", "f", `background:${SKY}`), back = cloudLayer([["cday", 20, 392, 620, 3, .8], ["cday", 900, 402, 560, 3, .75], ["cday", 560, 430, 420, 2, .6], ["bday", 1290, 330, 360, 4, .85]]), mid = cloudLayer([["aday", -120, 170, 640, 8, 1], ["bday", 1230, 120, 430, 9, 1], ["aday", 700, 235, 520, 6, .92]]);
  const sea = el(`<img src="/_r/seaday.png">`, "f"), cvB = document.createElement("canvas"), cvF = document.createElement("canvas"); [cvB, cvF].forEach((c) => { c.className = "f"; c.width = W * M; c.height = H * M; });
  const haze = el("", "a", "width:1600px;height:46px;top:553px;background:linear-gradient(transparent,rgba(255,226,196,.85) 45%,transparent)");
  const lineD = el(`<div style="border-top:2px dashed rgba(255,255,255,.75);width:1010px;margin-left:590px"></div>`);
  const fins = [0, 1, 2].map(() => el(`<img src="/_r/fin.png">`, "a", "width:92px;-webkit-mask:linear-gradient(#000 74%,transparent 92%)"));
  const pool = (x) => el(`<div class="a sk" style="width:300px"><img src="/_r/shark.png"></div>`, "a", `left:${x}px;top:0;width:420px;height:${WATER}px;overflow:hidden;-webkit-mask:linear-gradient(#000 96%,transparent)`), s1 = pool(0), s2 = pool(0);
  const bl = PL.map((_, i) => el(balloon(i, HB), "a", `width:${wB}px`)), lab = PL.map((p) => el(`${p[0]}<br><span class="tag"></span>`, "lab")), cr = PL.map((_, i) => el(crate(th[i], 80), "a", "width:80px"));
  const swim = el(chip(5, 84), "a", "width:84px;height:84px;clip-path:inset(-90% -60% 16% -60%)");
  // the board down the left: a sign that says what is going on, and the four crates hanging under it
  const SX = 58, SY = 122, SW = 480, CW = 232, crX = [-2, 250], crY = [196, 366], ropes = [37, 437].map((x) => `<i style="position:absolute;left:${x}px;top:-300px;width:6px;height:322px;background:linear-gradient(90deg,#f0dcae,#a88a58)"></i>`).join("");
  const say = (t, p = "", big = 0) => el(`<div class="t${big ? " big" : ""}">${t}</div>${p && `<div class="p2">${p}</div>`}`, "say");
  const board = el(`${ropes}<img src="/_r/signl.png" style="position:relative">`, "a", `width:${SW}px`), says = [say("Which one goes overboard?", "", 1), say("It was the flute", "The other three have strings."), say("Eli’s gone swimming", "One right answer and they’re back in the air.")]; board.append(...says);
  const hang = A.map((_, i) => el(crate(i, CW), "a", `width:${CW}px;filter:drop-shadow(0 10px 12px rgba(6,40,80,.35))`));
  const row = el("", "row"), top = el(`<i></i><img src="/brand/dice.svg">ODD ONE OUT${chip(1, 46, "margin-top:4px")}`, "top");
  T.append(sky, ...back.map((c) => c.d), ...mid.map((c) => c.d), sea, haze, cvB, fins[0], fins[1], fins[2], lineD, ...cr, ...bl, swim, s1, s2, cvF, ...lab, hang[2], hang[3], hang[0], hang[1], board, top, row);
  draw = (t) => {
    for (const c of [...back, ...mid]) c.d.style.transform = `translate(${c.x + c.sp * t}px,${c.y}px)`;
    at(sea, 6 * Math.sin(t * .5), -14 + 3 * Math.sin(t * .9), 0, 1.03); at(lineD, 0, yOf(100), 0, 1, .85 * (1 - ease((t - 2.8) / .5)));
    const b = cvB.getContext("2d"), f = cvF.getContext("2d"); for (const c of [b, f]) { c.setTransform(M, 0, 0, M, 0, 0); c.clearRect(0, 0, W, H); }
    const eliX = X(5);
    // fins cruise about, then close in on Eli
    [[250, 700, 26, 1], [800, 664, -22, .74], [1345, 708, 30, 1.05]].forEach(([x, y, v, s], n) => { let px = x + v * t, py = y + 2.5 * Math.sin(t * 2.2 + n), dir = v > 0 ? 1 : -1, sc = s, op = 1; if (n && t > HIT + .5) { const k = ease((t - HIT - .5) / 1.3), a = (t - HIT) * 1.1 + (n - 1) * Math.PI, ox = eliX + Math.cos(a) * 158, oy = 712 + Math.sin(a) * 15; px = mix(px, ox, k); py = mix(py, oy, k); if (k > .5) dir = Math.sin(a) < 0 ? 1 : -1; sc = mix(s, .8, k); }
      fins[n].style.transform = `translate(${px - 46 * sc * dir}px,${py - 72 * sc}px) scale(${sc * dir},${sc})`; fins[n].style.opacity = op; line(b, px + (dir > 0 ? 34 : -34) * sc, py - 1, 150 * sc * dir, n * 31, t); });
    PL.forEach((p, i) => { const m = height(i, t), y = yOf(m), k = t - when[i], fall = i === 5 && t > HIT; let r = 1.6 * Math.sin(t * 1.1 + i * 1.3) + (k > 0 && th[i] !== 2 ? 7 * Math.sin(k * 3) * Math.exp(-k * .7) : 0);
      if (fall) { const q = t - HIT; at(bl[i], X(i) - wB / 2 + 30 * q, y - HB + 10, 10 + 34 * ease(q / .8), 1, 1 - ease((q - .15) / .45)); } else at(bl[i], X(i) - wB / 2, y - HB, r);
      bl[i].style.transformOrigin = "50% 80%"; lab[i].style.left = X(i) - 80 + "px"; lab[i].style.top = (fall ? 728 : Math.min(724, y + 2)) + "px"; const tg = lab[i].querySelector(".tag"), mm = Math.max(0, Math.round(m)); tg.textContent = fall ? "Swimming" : `${mm} m`; tg.className = "tag" + (k > .3 ? th[i] === 2 ? " g" : " b" : m < 100 ? " b" : "");
      const kk = cl(k / .001) && k > 0 ? k : 0; if (k > 0 && k < 1.5) { const x0 = X(i) + 40 + 46 * k, y0 = yOf(m0[i] - 9 * when[i]) - 46 - 90 * k + 330 * k * k, sea0 = 726; at(cr[i], x0 - 37, y0 - 30, 60 * k, 1, y0 > sea0 - 14 ? 0 : 1); } else at(cr[i], 0, -400, 0, 1, 0);
      if (k > 0) { const y1 = yOf(m0[i] - 9 * when[i]) - 46, tt = (90 + Math.sqrt(8100 + 4 * 330 * (724 - y1))) / 660; splash(f, X(i) + 40 + 46 * tt, 728, k - tt, .34, i * 9); } });
    // the shark that gets Eli: up to meet the basket, then back down with a crash
    const leap = (d, x, t0, topY, dur, flip, sd) => { const q = (t - t0) / dur; if (q <= 0 || q >= 1.02) { d.style.opacity = 0; } else { const y = WATER - (WATER - topY) * 4 * q * (1 - q); d.style.opacity = 1; d.style.left = x - 210 + "px"; const s = d.firstChild; s.style.transform = `translate(60px,${y - 2}px) scale(${flip},1) rotate(${mix(-7, 17, q)}deg)`; s.style.transformOrigin = "50% 60%"; }
      foam(f, x, 728, 60 + 80 * cl((t - t0) * 1.3), 1.3, sd, t > t0 ? cl(2.6 - (t - t0)) : 0); splash(f, x, 730, t - t0, .72, sd); splash(f, x + 20, 730, t - t0 - dur * .86, .8, sd + 40); };
    leap(s1, eliX - 78, HIT - .7, 440, 1.3, 1, 3); leap(s2, X(2) - 92, NEAR, 520, 1.2, 1, 8); splash(f, eliX, 730, t - HIT, .7, 77);
    const w = t - HIT - .95; if (w > 0) { const by = 5 * Math.sin(t * 2.4); at(swim, eliX - 42, 652 + by + 50 * (1 - ease(w / .5)), 6 * Math.sin(t * 1.7), 1, cl(w * 4)); foam(f, eliX, 724 + by * .4, 58, 1, 5, cl(w * 2)); } else at(swim, 0, -400, 0, 1, 0);
    const sw = .35 * Math.sin(t * 1.2); at(board, SX, SY, sw); board.style.transformOrigin = "50% -300px"; const h1 = ease((t - 3.7) / .3), h2 = ease((t - 6.8) / .3); [1 - ease((t - 3.4) / .3), h1 * (1 - ease((t - 6.5) / .3)), h2].forEach((o, i) => { says[i].style.opacity = o; });
    // once the answer is out, its crate drops off the board and into the sea
    hang.forEach((d, i) => { const c = i % 2, r = i >> 1, x = SX + crX[c] - sw * (r ? 11 : 8), y = SY + crY[r], k = t - 3.75; if (i !== 2 || k < 0) at(d, x, y, sw * 1.6); else { const q = y + 900 * k * k; at(d, x, q, -16 * k, 1, q > 640 ? 0 : 1); } });
    splash(f, SX + crX[0] + CW / 2, 734, t - 4.18, .62, 21); foam(f, SX + crX[0] + CW / 2, 734, 60 + 60 * cl(t - 4.2), 1.2, 12, t > 4.18 ? cl(2.2 - (t - 4.18)) : 0);
    const left = Math.max(0, 8 - Math.floor(t * 1)); row.innerHTML = `<div>ROUND 6 OF 10</div><div class="m">${t < 3.6 ? "BELOW THE LINE, ONE MORE WRONG ANSWER AND YOU’RE IN" : t < 6.6 ? "RIGHT AND YOU CLIMB, WRONG AND YOU DROP" : "HIGHEST BALLOON AT THE END WINS"}</div><div class="r">${t < 3 ? `<u style="--p:${left * 5}%"></u>${left}` : ""}</div>`; };
} else {
  const sky = el("", "f", `background:${SKY}`), cs = cloudLayer([["aday", -170, 170, 430, 5, 1], ["bday", 210, 300, 260, 6, .95], ["cday", -60, 452, 330, 3, .75]]), sea = el(`<img src="/_r/seap.png">`, "f"), cv = document.createElement("canvas"); cv.className = "f"; cv.width = W * 2; cv.height = H * 2;
  const fin = el(`<img src="/_r/fin.png">`, "a", "width:74px;-webkit-mask:linear-gradient(#000 74%,transparent 92%)"), b = el(balloon(1, 342), "a", `width:${342 * 520 / 900}px`), cr = [0, 1, 3, 2].map((i) => el(crate(i, 172), "a", "width:172px;filter:drop-shadow(0 8px 10px rgba(6,40,80,.4))"));
  const gauge = el(`<div style="height:300px;width:12px;border-radius:6px;background:linear-gradient(rgba(255,255,255,.4) 72%,#d3263a 72%);box-shadow:0 2px 8px rgba(4,40,84,.5)"></div><div style="position:absolute;right:20px;top:92px;width:80px;text-align:right" class="p"><b style="font:800 21px 'Open Sans'">208 m</b></div><i style="position:absolute;left:-7px;top:96px;width:26px;height:26px;border-radius:50%;background:#fff;border:6px solid #1f6fe5;box-shadow:0 2px 8px rgba(0,0,0,.4)"></i><div class="p" style="position:absolute;right:20px;top:216px;width:70px;text-align:right;font:800 13px/1.15 'Open Sans'">Shark height</div>`);
  const head = el(`<div class="t" >You’re sinking!</div><div class="p" style="margin-top:4px">Swipe the odd one overboard.</div>`, "a", "left:20px;width:350px;text-align:center");
  T.append(sky, ...cs.map((c) => c.d), sea, cv, fin, b, ...cr, gauge, head, el(`<img src="/brand/dice.svg"><u></u>`, "ptop"));
  draw = (t) => { cs.forEach((c) => at(c.d, c.x + c.sp * t, c.y)); at(sea, 0, 0); const c = cv.getContext("2d"); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H); line(c, 226, 744, 90, 4, t); at(fin, 172, 690, 0, .75); at(b, 74, 140, 1.5); at(gauge, 346, 176); at(head, 0, 72); at(cr[0], 20, 508); at(cr[1], 198, 508); at(cr[2], 20, 648); at(cr[3], 216, 664, 11); }; }
await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => console.log("missing", i.src)))); window.draw = draw; draw(1.5); document.body.dataset.ready = 1;
