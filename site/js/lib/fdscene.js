// Five Dice's jackpot moments (Kevin 2026-12-29: "the jackpot things and the effects ... needs some love", then "yep love all of this"). A WANTED poster of whoever rolled is nailed up, trembles and
// bursts, and a painted scene comes out of the torn paper with them in it. Beside it they send a TELEGRAM (every line ends in STOP), signed with their own signature. About 8 seconds; any press skips.
// The scenes are in picture places (2048 x 1360) and lie in the middle of a 1920 x 1080 stage; WHO is in them is whoever is playing. Pictures: brand/five-dice/scenes/ (tools/five-dice/scenes.py).
// When each one comes up: games/table/five-dice.js. What moves uses opacity and transform only, plus one small canvas for the coins, steam and sand.
import { h, shuffle } from "./util.js";
import { playerChipCanvas } from "./chips.js";
import { AVATAR_BY_ID } from "../data/avatars.js";
import { play as sound } from "./fx.js";

const DIR = "/brand/five-dice/scenes/", PW = 2048, PH = 1360, WIDE = 1010, Z = WIDE / PW, CY = 520, BOOM = 1.35, CPS = 24;
// at: who = the one who rolled, pal = somebody else. x, y = the middle of the chip's foot, wide = how wide, lean. front: pieces of the painting that go over them. {pal} in the words = the other one's name.
export const SCENES = {
  bank: { c: "255,180,60", side: 1, fx: "coins", at: [["who", 800, 1000, 403, -4], ["pal", 1290, 1000, 368, 5]], hear: [["m-vault", 1.3, .7], ["coins", 1.7, .6]], say: ["Made a small\nwithdrawal STOP\nAll of it STOP", "Bank asked for ID\nSTOP Showed them\nthe dynamite STOP", "Opened an account\nSTOP Used a\ncrowbar STOP"] },
  train: { c: "255,120,50", side: -1, fx: "steam", at: [["pal", 785, 665, 299, -5, "shock"], ["who", 1075, 500, 347, 4]], front: [[[600, 560], [720, 585], [800, 602], [985, 620], [985, 760], [600, 760]]], hear: [["ride", 1.5, .7], ["ride", 4.6, .4]], say: ["Train going well STOP\nCannot find how to\nSTOP STOP", "Found the brake STOP\nIt came off STOP\nLovely view STOP", "Nobody is driving\nSTOP Thought it\nwas {pal} STOP"] },
  outhouse: { c: "255,170,70", side: 1, fx: "flies", at: [["more", 1130, 640, 262, 6], ["pal", 935, 660, 262, -8], ["who", 1040, 835, 330, 0]], front: [[[1255, 320], [1480, 300], [1480, 1100], [1255, 1010]]], hear: [["g-burp", 2, 1], ["m-flush", 4.8, .5]], say: ["Full house STOP\n{pal} had\nthe beans STOP", "Room for one more\nSTOP Bring\na peg STOP", "In here an hour\nSTOP Send\npaper STOP"] },
  oil: { c: "255,190,80", side: -1, fx: "oil", at: [["who", 800, 1015, 361, -5], ["pal", 1285, 1015, 347, 5]], front: [[[560, 908], [620, 922], [700, 930], [790, 928], [880, 912], [960, 890], [1050, 858], [1050, 1160], [560, 1160]], [[1065, 862], [1130, 900], [1200, 925], [1300, 935], [1400, 930], [1510, 905], [1510, 1170], [1065, 1170]]], hear: [["splash", 1.7, .9], ["rain", 1.6, .4], ["coins", 5.4, .3]], say: ["Struck oil STOP\nWas only washing\nmy hair STOP", "Pulled the plug out\nSTOP Found a\nfortune STOP", "Very rich now STOP\nVery slippery STOP\nSend a towel STOP"] },
  sand: { c: "255,110,40", side: 1, fx: "sand", at: [["who", 1010, 945, 472, 0]], front: [[[560, 860], [700, 812], [800, 806], [900, 822], [1010, 830], [1120, 822], [1230, 806], [1330, 815], [1450, 860], [1450, 1100], [560, 1100]]], hear: [["awww", 1.9, .8], ["laugh", 5.8, .4]], say: ["Met two locals STOP\nVery friendly STOP\nBrought cutlery STOP", "Nice beach STOP\nStill looking for\nthe water STOP", "Feeling a bit low\nSTOP The birds have\nbeen so kind STOP"] },
  jail: { c: "90,130,230", side: -1, fx: "dust", at: [["pal", 1060, 690, 326, 0], ["who", 985, 1050, 389, -5]], front: [[[790, 930], [850, 965], [930, 985], [1010, 975], [1060, 940], [1120, 900], [1300, 960], [1300, 1190], [790, 1190]]], hear: [["m-wreck", 1.35, .7], ["laugh", 5.8, .5]], say: ["Dug nine years STOP\nDoor was open STOP", "Tunnel finished STOP\nCame up in the\nnext cell STOP", "Broke out STOP\nForgot my hat STOP\nGoing back STOP"] },
};
const { sin, cos, PI, max, min, abs, floor, exp } = Math, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, spring = (t) => { t = clamp(t); return 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; };
const rnd = (i) => { const s = sin(i * 127.1 + 31.7) * 43758.5453; return s - floor(s); }, px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, `${v}px`]));
const image = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const told = new Map(); // nothing is said twice until everything has been said

/** Brings the pictures into the browser's cache, one at a time, while people play. They are only unpacked when a scene is on. */
export async function warmScenes(alive) { for (const n of ["dusk", ...Object.keys(SCENES)]) { if (!alive()) return; await fetch(`${DIR}${n}.webp`).then((r) => r.blob()).catch(() => {}); } }

/** Plays one. cast = { who, pal, more }: players. title and sum go under it. Resolves when it is over (at once if its pictures can't be had). */
export async function playScene(name, cast, title, sum, alive = () => true) {
  const S = SCENES[name], late = new Promise((r) => setTimeout(r, 4000)), pic = AVATAR_BY_ID[cast.who.icon]?.pic;
  const got = await Promise.race([Promise.all([image(`${DIR}${name}.webp`), image(`${DIR}dusk.webp`), pic ? image(`/brand/signatures/${pic}.svg`) : null, ...S.at.map(([w, , , , , mood]) => playerChipCanvas(cast[w].color, cast[w].icon, 540, 562.5, [-22, -33, 144, 150], mood)), playerChipCanvas(cast.who.color, cast.who.icon, 432, 450, [-22, -33, 144, 150])]).catch(() => null), late]);
  await Promise.race([Promise.all([document.fonts.load('40px "Bevan West"'), document.fonts.load('38px "Special Elite"')]).catch(() => {}), late]);
  if (!got || !alive()) return;
  let bag = told.get(name); if (!bag?.length) told.set(name, bag = shuffle(S.say.map((_, i) => i)));
  const [paint, dusk, sign, ...chips] = got, face = chips.pop(), words = S.say[bag.pop()].replaceAll("{pal}", cast.pal.name.split(" ")[0]);
  const cx = S.side > 0 ? 700 : 1220, el = (cls, style, ...kids) => h("div", { class: cls, style }, ...kids);
  // the scene: the painting, the characters, and what stands in front of them
  paint.className = "fj-paint"; paint.alt = ""; dusk.className = "fj-dusk"; dusk.alt = "";
  const men = S.at.map(([, x, y, w, lean], i) => { const d = w / 500 * 720, c = chips[i]; c.style.cssText = "display:block;width:100%"; return { lean, el: el("fj-man", px({ left: x - d / 2, top: y - d * 665 / 720, width: d }), c) }; });
  const set = el("fj-set", px({ left: cx - PW / 2, top: CY - 748 }), paint, S.front ? null : S.at.map(([, x, y, w]) => h("i", { class: "fj-shade", style: px({ left: x - w * .4, top: y - w * .08, width: w * .8, height: w * .15 }) })), men.map((m) => m.el), (S.front || []).map((f) => {
    const xs = f.map((p) => p[0]), ys = f.map((p) => p[1]), x = min(...xs), y = min(...ys), w = max(...xs) - x, hh = max(...ys) - y, k = paint.naturalWidth / PW, c = h("canvas", { width: Math.round(w * k), height: Math.round(hh * k), style: px({ left: x, top: y, width: w, height: hh }) }), g = c.getContext("2d");
    g.scale(k, k); g.beginPath(); f.forEach(([a, b]) => g.lineTo(a - x, b - y)); g.clip(); g.drawImage(paint, -x, -y, PW, PH); return c; }));
  const cuts = ["0 0,52% 0,46% 30%,54% 52%,0 47%", "52% 0,100% 0,100% 55%,54% 52%,46% 30%", "0 47%,54% 52%,44% 74%,50% 100%,0 100%", "54% 52%,100% 55%,100% 100%,50% 100%,44% 74%"], faceUrl = face.toDataURL();
  const rips = cuts.map((c) => h("div", { class: "fj-rip", style: { clipPath: `polygon(${c})` } }, "WANTED", h("img", { src: faceUrl, alt: "" }))), poster = el("fj-poster", px({ left: cx - 260, top: CY - 313 }), rips);
  const heat = el("fj-heat", { ...px({ left: cx - 800, top: CY - 560 }), background: `radial-gradient(closest-side, rgba(${S.c},.42), rgba(${S.c},0))` }), flash = el("fj-flash", {}), cv = h("canvas", { class: "fj-bits", width: 1280, height: 720 }), X = cv.getContext("2d");
  const ti = el("fj-title", px({ left: cx - 600, top: 888 }), title, sum ? h("b", {}, sum) : null);
  // the telegram, one letter at a time
  const letters = [], line = h("p", {}); words.split(/(STOP|\n)/).forEach((bit) => { if (bit === "\n") return line.append(h("br")); const box = bit === "STOP" ? h("u") : h("span"); for (const c of bit) { const s = h("span", {}, c); letters.push(s); box.append(s); } line.append(box); });
  if (sign) { sign.className = "fj-sign"; sign.alt = cast.who.name; } const wire = el("fj-wire", px({ left: S.side > 0 ? 1310 : 110 }), h("h2", {}, "TELEGRAM"), h("hr"), line, sign || h("em", {}, cast.who.name)), signed = wire.lastChild; wire.setAttribute("role", "status");
  const stage = el("fj-stage", {}, heat, set, poster, cv, flash, ti, wire), host = h("div", { class: "fj", "data-scene": name }, dusk, stage); document.body.append(host);
  const fit = () => { const l = parseFloat(getComputedStyle(document.body).paddingLeft) || 0; host.style.left = `${l}px`; const w = innerWidth - l, k = min(w / 1920, innerHeight / 1080); stage.style.transform = `translate(${(w - 1920 * k) / 2}px, ${(innerHeight - 1080 * k) / 2}px) scale(${k})`; }; fit(); addEventListener("resize", fit);
  for (let size = 38; line.scrollWidth > line.clientWidth && size > 24; size -= 2) line.style.fontSize = `${size}px`;
  wire.style.top = `${CY - wire.offsetHeight / 2}px`;

  const LONG = max(7.4, BOOM + .75 + .5 + letters.length / CPS + .7 + 2.2), typed = BOOM + .75 + .4, P = (x, y) => [cx + (x - 1024) * Z, CY + (y - 748) * Z];
  const balls = {}, dot = (x, y, r, c, a) => { const s = (balls[c] ||= (() => { const b = h("canvas", { width: 64, height: 64 }), g = b.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${c},1)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return b; })()); const was = X.globalAlpha; X.globalAlpha = was * clamp(a); X.drawImage(s, x - r, y - r, r * 2, r * 2); X.globalAlpha = was; };
  const coin = (x, y, r, a) => { X.save(); X.translate(x, y); X.rotate(a * .3); X.scale(max(.14, abs(cos(a))), 1); for (const [c, dy, k] of [["#8a5208", 2, 1], [cos(a) > 0 ? "#ffd24d" : "#e8a51e", 0, 1], ["#fff0b0", -r * .28, .34]]) { X.fillStyle = c; X.beginPath(); X.arc(k < 1 ? -r * .25 : 0, dy, r * k, 0, 7); X.fill(); } X.restore(); };
  const note = (x, y, w, a) => { X.save(); X.translate(x, y); X.rotate(a * .4); X.scale(1, max(.2, abs(cos(a)))); X.fillStyle = "#93a56a"; X.fillRect(-w / 2, -w / 4, w, w / 2); X.strokeStyle = "#44562c"; X.lineWidth = w * .04; X.strokeRect(-w * .44, -w * .19, w * .88, w * .38); X.fillStyle = "#44562c"; X.beginPath(); X.arc(0, 0, w * .13, 0, 7); X.fill(); X.restore(); };
  /** What flies about, b seconds after the poster burst. */
  const FX = {
    coins(b, T) { const [x0, y0] = P(1010, 560); for (let i = 0; i < 46; i++) { const c = (b * .55 + rnd(i)) % 1; if (b < .2 && b * .55 + rnd(i) < 1) continue; const t = c * 1.9, x = x0 + (rnd(i + 4) - .5) * 700 * t, y = y0 - (420 + rnd(i + 7) * 380) * t + 620 * t * t; if (y < 880) coin(x, y, 9 + rnd(i + 2) * 9, T * 9 + i); } },
    steam(b, T) { let [x0, y0] = P(1490, 215); for (let i = 0; i < 26; i++) { const c = (b * .8 + i / 26) % 1; dot(x0 - c * 620 + sin(i * 3) * 20, y0 - 150 * c ** .5 + sin(i + T) * 10, 36 + 110 * c, "236,222,214", .34 * (1 - c)); } [x0, y0] = P(1560, 1000); for (let i = 0; i < 36; i++) { const c = (b * 1.9 + rnd(i)) % 1; X.fillStyle = `rgba(255,${Math.round(190 - 90 * c)},60,${(1 - c).toFixed(2)})`; X.fillRect(x0 - c * (260 + rnd(i + 1) * 330), y0 - rnd(i + 2) * 120 * c + 140 * c * c, 7, 3); } [x0, y0] = P(1330, 900); for (let i = 0; i < 14; i++) { const c = (b * 1.2 + i / 14) % 1; dot(x0 - c * 260, y0 - 30 * c, 30 + 70 * c, "240,226,214", .3 * (1 - c)); } },
    oil(b, T) { const [x0, y0] = P(1130, 130); for (let i = 0; i < 70; i++) { const c = (b * .8 + rnd(i)) % 1, t = c * 1.5, x = x0 + (rnd(i + 4) - .5) * 520 * t, y = y0 - (230 + rnd(i + 7) * 200) * t + 620 * t * t; if (y > 870) continue; X.fillStyle = "#120b08"; X.beginPath(); X.ellipse(x, y, 5 + rnd(i + 2) * 8, 8 + rnd(i + 2) * 14, rnd(i + 4) - .5, 0, 7); X.fill(); X.fillStyle = "rgba(255,210,150,.5)"; X.fillRect(x - 2, y - 6, 2, 5); } for (let i = 0; i < 12; i++) { const c = (b * .28 + rnd(i + 20)) % 1, y = y0 - 140 * sin(c * PI) + c * 640; if (y < 860) note(x0 + (rnd(i + 22) - .5) * 820 * c + sin(T * 2 + i) * 30, y, 46, T * 4 + i); } },
    sand(b, T) { X.fillStyle = "rgba(232,186,110,.85)"; for (let i = 0; i < 90; i++) { const c = (b * .9 + rnd(i)) % 1, [x, y] = P([470, 690, 1330, 1640][i % 4] + rnd(i + 3) * 90, 1210); X.fillRect(x, y + c * c * 120, 3, 4); } for (let i = 0; i < 36; i++) { const c = (b * .35 + rnd(i + 9)) % 1; X.fillStyle = `rgba(255,214,150,${(.55 * sin(c * PI)).toFixed(2)})`; X.fillRect(cx - 420 + c * 840, CY - 60 + rnd(i) * 320 + sin(T * 2 + i) * 14, 3, 2); } },
    flies(b, T) { for (let i = 0; i < 9; i++) { const [x0, y0] = P(1000 + rnd(i) * 300, 420 + rnd(i + 3) * 420), x = x0 + sin(T * (3 + i * .4) + i) * 70 + sin(T * 11 + i) * 9, y = y0 + cos(T * (2.4 + i * .3) + i * 2) * 50; X.fillStyle = "#120c0a"; X.beginPath(); X.ellipse(x, y, 4, 3, 0, 0, 7); X.fill(); X.fillStyle = "rgba(255,255,255,.35)"; X.beginPath(); X.ellipse(x - 3, y - 4, 4, 2, sin(T * 60 + i), 0, 7); X.ellipse(x + 3, y - 4, 4, 2, -sin(T * 60 + i), 0, 7); X.fill(); } const [x0, y0] = P(1060, 900); for (let i = 0; i < 10; i++) { const c = (b * .5 + i / 10) % 1; dot(x0 + sin(i * 4 + T) * 60, y0 - c * 230, 40 + 60 * c, "150,190,70", .2 * sin(c * PI)); } },
    dust(b, T) { for (let i = 0; i < 46; i++) { const c = (b * .22 + rnd(i)) % 1, [x, y] = P(700 + rnd(i + 3) * 800, 300 + c * 700); X.fillStyle = `rgba(190,210,255,${(.6 * sin(c * PI)).toFixed(2)})`; X.fillRect(x + sin(T + i) * 16, y, 3, 3); } const [x, y] = P(518, 690); dot(x, y, 130 + sin(T * 9) * 8 + sin(T * 23) * 5, "255,170,60", .28); },
  };
  let typedN = 0, cut = "";
  function draw(T) {
    const b = T - BOOM, out = 1 - ease((T - LONG + .4) / .35), k = b < 0 ? 0 : 1; host.style.opacity = ease(T / .25) * ease((LONG - T) / .3);
    const land = clamp((T - .2) / .16), z = mix(1.9, 1, land ** 3), tr = T > .75 && b < 0 ? ease((T - .75) / .5) * 7 : 0; poster.style.opacity = T < .2 || b > .75 ? 0 : 1; poster.style.transform = `translate(${sin(T * 83) * tr}px, ${cos(T * 71) * tr}px) rotate(${-2 + sin(T * 61) * tr * .25}deg) scale(${z * (1 + tr / 7 * .09)})`;
    if (b < .8) rips.forEach((q, i) => { if (b < 0) return; q.style.transform = `translate(${(i % 2 ? 1 : -1) * (900 + i * 90) * b * 1.7}px, ${(i > 1 ? 1 : -1) * 500 * b + 900 * b * b}px) rotate(${(i % 2 ? 1 : -1) * b * 400}deg) scale(${1 + b})`; q.style.opacity = 1 - clamp(b / .7); });
    flash.style.opacity = k * max(0, .95 - b * 2.6); heat.style.opacity = k * ease(b / .4) * out;
    const jolt = b > 0 && b < .5 ? (1 - b / .5) * 22 : 0, rum = name === "train" && k ? 3.2 : 0; set.style.opacity = k * out; set.style.transform = `translate(${sin(T * 95) * jolt + sin(T * 43) * rum}px, ${cos(T * 80) * jolt + sin(T * 51) * rum + sin(T * 1.1) * 4}px) scale(${Z * (k ? mix(.45, 1, spring(b / .42)) : .3) * (1 + max(0, b) * .006)}) rotate(${sin(T * .8) * .35}deg)`;
    men.forEach((m, i) => { const u = b - .12 - i * .12, up = spring(u / .4), hop = u > .4 ? abs(sin((u - .4) * 3.1 + i)) * 13 : 0; m.el.style.opacity = u < 0 ? 0 : 1; m.el.style.transform = `translateY(${(1 - up) * (["sand", "oil", "jail"].includes(name) ? 260 : -420) - hop}px) rotate(${m.lean + sin(T * 2.1 + i * 2) * 3}deg)`; });
    ti.style.opacity = clamp((b - .35) / .1) * out; ti.style.transform = `scale(${mix(1.7, 1, ease((b - .35) / .18))})`;
    const v = b - .75; wire.style.opacity = clamp(v / .12) * out; wire.style.transform = `translateY(${(1 - spring(v / .45)) * -300}px) rotate(${S.side * 1.6 + sin(T * 1.3) * .5}deg)`;
    for (const n = min(letters.length, floor((T - typed) * CPS)); typedN < n; typedN++) letters[typedN].style.opacity = 1;
    const c = `inset(-10% ${Math.round(100 - ease((T - typed - .15 - letters.length / CPS) / .6) * 100)}% -10% -10%)`; if (c !== cut) signed.style.clipPath = cut = c;
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, 1280, 720); if (!k || !out) return; X.scale(2 / 3, 2 / 3); X.globalAlpha = out;
    if (b < 1.3) for (let i = 0; i < 26; i++) { const a = rnd(i) * 2 * PI, d = (120 + rnd(i + 9) * 520) * (1 - exp(-b * 3.2)); dot(cx + cos(a) * d, CY + sin(a) * d * .7, 60 + 90 * b + rnd(i + 5) * 60, "222,180,120", .26 * (1 - b / 1.3)); }
    if (b < 1.2) for (let i = 0; i < 34; i++) { const a = rnd(i + 50) * 2 * PI, s = 300 + rnd(i + 60) * 900, w = 14 + rnd(i + 3) * 30; X.save(); X.translate(cx + cos(a) * s * b, CY + sin(a) * s * b * .8 - 200 * b + 900 * b * b); X.rotate(b * 36 * (rnd(i) - .5)); X.fillStyle = ["#e4c48c", "#c99a58", "#f0dcae"][i % 3]; X.beginPath(); X.moveTo(-w, -w * .4); X.lineTo(w * .7, -w * .6); X.lineTo(w, w * .3); X.lineTo(-w * .5, w * .6); X.fill(); X.restore(); }
    FX[S.fx](b, T);
  }
  draw(0); const hush = [["hammer", .25, .9], ["boom", BOOM, .8], ["typing", typed, .5], ["stamp", typed + .15 + letters.length / CPS, .7], ...S.hear].map(([s, delay, vol]) => sound(s, { delay, vol })), typing = setTimeout(() => hush[2]?.(), (typed + letters.length / CPS) * 1000);
  await new Promise((done) => {
    let t0 = performance.now(), last = -1, over = false; const now = () => (performance.now() - t0) / 1000, quiet = () => { clearTimeout(typing); hush.forEach((f) => f?.()); };
    const end = () => { if (over) return; over = true; removeEventListener("resize", fit); removeEventListener("keydown", key, true); removeEventListener("gamesroom:leave", end); quiet(); host.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); host.remove(); done(); };
    const skip = () => { const t = now(); if (t > .6 && t < LONG - .4) { t0 -= (LONG - .4 - t) * 1000; quiet(); } }, key = (e) => { if (["Enter", " "].includes(e.key)) { e.preventDefault(); e.stopPropagation(); skip(); } };
    host.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); addEventListener("keydown", key, true); addEventListener("gamesroom:leave", end); setTimeout(end, LONG * 1000 + 900);
    const step = () => { if (over) return; const t = now(); if (t >= LONG || !alive()) return end(); if (t - last > .03) { last = t; draw(t); } requestAnimationFrame(step); }; step();
  });
}
