// Five Dice, concept B, one full turn as a film: window.frame(t) draws the moment t seconds in (film.cjs steps it).
import { THREE, R, env } from "../r2/render.js";
import { die } from "./render.js";
import { playerChipSvg } from "/site/js/lib/chips.js";
export const LEN = 17.5;
const clamp = (x) => Math.min(1, Math.max(0, x)), out = (x) => 1 - (1 - clamp(x)) ** 3, seg = (t, a, d) => clamp((t - a) / d);
const pop = (x) => { x = clamp(x); return x === 0 ? 0 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }; // overshoots a little, then settles
const pl = [["Kevin", "#1f6fe5", "ring"], ["Ann", "#e0262f", "top"], ["Bea", "#8a3fd1", "saber"], ["Cal", "#e98a15", "flux"]], sans = "'Open Sans'";
const chip = (i, w) => `<span class="chip" style="width:${w}px;height:${w}px">${playerChipSvg(pl[i][1], pl[i][2])}</span>`;

/* ---- the script: when each die rolls, for how long, and what it lands on ---- */
const ROLLS = [
  { at: [1.84, 1.7, 1.56, 1.42, 1.3], dur: [1.5, 1.5, 1.5, 1.5, 1.5], to: [6, 2, 3, 6, 5] },
  { at: [null, 6.0, 6.1, null, 6.2], dur: [0, 1.35, 1.35, 0, 1.35], to: [6, 2, 6, 6, 5] },
  { at: [null, 9.6, null, null, 9.7], dur: [0, 1.4, 0, 0, 2.3], to: [6, 6, 6, 6, 6] },
];
const DONE = [3.4, 7.6, 12.05], KEEP = [4.2, null, 8.35, 4.65, null], PICK = 13.35, YAW = [20, -18, 8, -14, 12].map((d) => (d * Math.PI) / 180);
const X = (i) => -2.87 + 1.493 * i;

/* ---- dice ---- */
const TOP = { 3: [0, 0], 4: [Math.PI, 0], 1: [-Math.PI / 2, 0], 6: [Math.PI / 2, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2] };
const rest = (n, i) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), YAW[i]).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(TOP[n][0], 0, TOP[n][1])));
const scene = new THREE.Scene(); scene.environment = env;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: .34 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const sun = new THREE.DirectionalLight(0xfff4e2, 2.2); sun.position.set(-5, 13, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -5 }); scene.add(sun);
// (less shine than the still dice: tumbling faces would flash white)
const dice = [0, 1, 2, 3, 4].map(() => { const o = new THREE.Group(), g = die("cherry", 3, 0); g.position.y = 0; g.traverse((m) => { if (m.material) { m.material.envMapIntensity = .45; m.material.clearcoat = .35; m.material.emissiveIntensity *= 1.1; } }); o.add(g); scene.add(o); return o; });
const W = 1290, H = 510, PX = 135, UP = .7, cam = new THREE.OrthographicCamera(-W / 2 / PX, W / 2 / PX, H / 2 / PX + UP, -H / 2 / PX + UP, .1, 60);
cam.position.set(0, .5 + 20 * Math.sin(.9), 20 * Math.cos(.9)); cam.lookAt(0, .5, 0);
const under = (q) => { const m = new THREE.Matrix4().makeRotationFromQuaternion(q).elements; return (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9])) / 2; }; // how high a tilted die's middle sits
const hop = (u, h) => { let a = 0; for (const [len, k] of [[.42, 1], [.27, .34], [.18, .12], [.13, .03]]) { if (u < a + len) { const v = (u - a) / len; return 4 * v * (1 - v) * h * k; } a += len; } return 0; };
function poseDie(i, t) {
  const o = dice[i]; let r = -1; ROLLS.forEach((q, k) => { if (q.at[i] != null && t >= q.at[i]) r = k; });
  o.visible = r >= 0; if (r < 0) return;
  const q = ROLLS[r], u = clamp((t - q.at[i]) / q.dur[i]), e = 1 - (1 - u) ** 2.3, end = rest(q.to[i], i), turns = r === 0 ? 2.5 + i * .25 : 2 + (i % 3) * .5;
  const ax = r === 0 ? new THREE.Vector3(.18, 0, -1) : new THREE.Vector3(1, .3, i % 2 ? .7 : -.7); ax.normalize();
  o.quaternion.setFromAxisAngle(ax, -(1 - e) * turns * Math.PI * 2 * (r === 0 ? 1 : -1)).multiply(end);
  const last = r === 2 && i === 4 && u < 1 ? Math.sin(seg(t, q.at[i] + 1.15, 1.15) * Math.PI) * .34 : 0; // the last die teeters before it falls flat
  if (last) o.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), last * Math.cos(t * 9)));
  o.position.set(X(i) - (r === 0 ? (1 - e) * (8.4 + i * .5) : Math.sin(e * Math.PI) * .22), under(o.quaternion) + hop(u, r === 0 ? .85 : 1), r === 0 ? (1 - e) * (i % 2 ? .5 : -.4) : 0);
}

/* ---- the score board ---- */
const CATS = ["Ones", "Twos", "Threes", "Fours", "Fives", "Sixes", "Three of a kind", "Four of a kind", "Full house", "Small straight", "Large straight", "Five of a kind", "Chance"];
const HAVE = { 0: 3, 2: 9, 3: 12, 6: 22, 8: 25, 9: 30 }, COULD = [{ 1: 2, 4: 5, 5: 12, 12: 22 }, { 1: 2, 4: 5, 5: 18, 12: 25 }, { 5: 30, 7: 30, 11: 50, 12: 30 }], BEST = [5, 5, 11];
function cell(i, t) {
  const row = i < 6 ? 0 : 1, n = row ? 7 : 6, k = row ? i - 6 : i, gap = 16, w = (1290 - gap * (n - 1)) / n, x = 10 + k * (w + gap), y = 528 + row * 122;
  let on = -1; DONE.forEach((d, r) => { const next = [6.0, 9.6, PICK][r]; if (t >= d && t < next) on = r; });
  const picked = i === 11 && t >= PICK, lit = on >= 0 && COULD[on][i] != null, p = lit ? pop(seg(t, DONE[on] + k * .05 + row * .08, .35)) : 0, best = (lit && BEST[on] === i) || picked;
  const wave = on === 2 ? Math.max(0, 1 - Math.abs((t - DONE[2]) * 9 - (k + row * .5)) / 1.4) : 0, beat = best ? .5 + .5 * Math.sin((t - (picked ? PICK : DONE[Math.max(0, on)])) * 6) : 0;
  const v = picked ? 50 : HAVE[i] ?? (lit ? COULD[on][i] : ""), gold = picked || (lit && p > .3), sc = picked ? 1 + .14 * (1 - out(seg(t, PICK, .5))) : lit ? 1 + .07 * Math.max(0, p - 1) * 4 : 1;
  const st = gold ? `background:linear-gradient(${best ? "#fff3c0,#ffc93f" : "#ffe7a0,#e8a62c"});color:#3a1605;box-shadow:0 0 ${best ? 26 + 26 * beat : 18}px rgba(255,201,63,${best ? .85 : .4})` : HAVE[i] != null ? "background:#fff;color:#47207f" : "background:rgba(20,5,45,.5);color:#bfa3ea;box-shadow:inset 0 0 0 2px rgba(200,170,255,.28)";
  return `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:104px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:scale(${sc});${st};${best ? "z-index:3" : ""}"><div style="font:700 21px ${sans}">${CATS[i]}</div><div style="font:400 42px/1.15 Anton">${v === "" ? "&nbsp;" : v}</div>${wave ? `<div class="abs" style="inset:0;border-radius:14px;background:#fff2b8;opacity:${wave * .75}"></div>` : ""}</div>`;
}
const say = (t) => t < 1.3 ? ["Ann's roll", "Shake your phone to roll"] : t < DONE[0] ? ["Ann's roll", "First roll"] : t < 6 ? ["Two sixes", "Tap the dice to keep. Two rolls left"] : t < DONE[1] ? ["Ann's roll", "Second roll"] : t < 9.6 ? ["Three sixes", "One roll left"] : t < DONE[2] ? ["Ann's roll", "Last roll"] : ["Five sixes, Ann!", "Five of a kind"];

/* ---- the page ---- */
const tv = document.getElementById("tv");
tv.style.setProperty("--felt", "radial-gradient(ellipse 85% 80% at 44% 44%, #7a3fc4 0%, #47207f 55%, #1d0b3c 100%)");
tv.innerHTML = `<div class="abs" style="left:319px;top:10px;width:672px;height:672px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,190,255,.28),transparent)"></div><div class="abs" id="flash" style="left:55px;top:-250px;width:1200px;height:1200px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,220,120,.6),transparent)"></div><div id="cv"></div><div id="dyn"></div>
<div class="abs" style="left:0;right:0;top:0;height:82px;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,0))"></div>
<div class="top"><i class="bk"></i><img src="/site/brand/dice.svg"><span class="w">THE <b>GAMES ROOM</b></span><span class="g">FIVE DICE</span><span class="me">${playerChipSvg(pl[0][1], pl[0][2])}</span></div><div id="lead"></div>
<div class="rail"><div class="l">TURN 7 OF 13</div></div>`;
R.setPixelRatio(1); R.setSize(W, H); R.domElement.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; document.getElementById("cv").append(R.domElement);
const spark = Array.from({ length: 70 }, (_, k) => ({ a: k * 2.4, v: 260 + (k * 97) % 520, s: 5 + (k % 5) * 2, c: ["#ffd86b", "#fff3c0", "#ff5a6e", "#d9b3ff"][k % 4] }));
window.frame = (t) => {
  dice.forEach((_, i) => poseDie(i, t)); R.render(scene, cam);
  document.getElementById("flash").style.opacity = t < DONE[2] ? 0 : .75 * (1 - out(seg(t, DONE[2], 1.6))) + .12;
  const [a, b] = say(t), keeps = KEEP.map((k, i) => { if (k == null || t < k || t >= DONE[2]) return ""; return `<div class="abs" style="left:${655 + (159 + 252 * i - 655) - 52}px;top:474px;width:104px;text-align:center;background:#ffd86b;color:#3a1605;font:800 19px/32px ${sans};border-radius:16px;transform:scale(${pop(seg(t, k, .3))})">KEEP</div>`; }).join("");
  const plus = t >= PICK ? `<div class="abs" style="left:880px;top:60px;width:420px;text-align:right;font:400 112px/1 Anton;color:#ffd86b;transform-origin:100% 50%;transform:scale(${pop(seg(t, PICK, .45))})">+50</div>` : "";
  const st = t - DONE[2], sp = st > 0 && st < 2.2 ? spark.map((s) => { const d = s.v * (1 - Math.exp(-2.2 * st)); return `<i class="abs" style="left:${655 + Math.cos(s.a) * d * 1.25}px;top:${330 + Math.sin(s.a) * d * .6 + 190 * st * st}px;width:${s.s}px;height:${s.s}px;border-radius:50%;background:${s.c};opacity:${1 - st / 2.2}"></i>`; }).join("") : "";
  document.getElementById("dyn").innerHTML = `<div class="abs" style="inset:0;transform-origin:655px 424px;transform:scale(.8);width:1600px;height:900px"><div class="abs" style="left:10px;top:82px;display:flex;align-items:center;gap:20px">${chip(1, 74)}<div><div style="font:800 40px/1.1 ${sans}">${a}</div><div style="font:600 25px ${sans};color:#e2ccff">${b}</div></div></div>${CATS.map((_, i) => cell(i, t)).join("")}${keeps}${plus}${sp}</div>`;
  const go = out(seg(t, PICK + .9, .7)), ann = Math.round(101 + 50 * out(seg(t, PICK + .25, .8))), y = [go * 68, 68 - go * 68, 136, 204], n = [122, ann, 97, 88], hot = t >= PICK + .25;
  document.getElementById("lead").innerHTML = `<div class="lead" style="height:315px"><h4>LEADERS</h4>${[0, 2, 3, 1].map((i) => `<div class="cap" style="position:absolute;left:0;right:0;top:${38 + y[i]}px;${i === 1 && hot ? "background:linear-gradient(90deg,#a87a35,#e2c07f);color:#1d0b3c" : ""}"><span class="chip" style="width:40px;height:40px">${playerChipSvg(pl[i][1], pl[i][2])}</span>${pl[i][0]}<b ${i === 1 && hot ? 'style="color:#1d0b3c"' : ""}>${n[i]}</b></div>`).join("")}</div>`;
};
await document.fonts.load("400 40px Anton"); await document.fonts.load("800 40px 'Open Sans'"); window.LEN = LEN; frame(0); window.filmReady = true;
