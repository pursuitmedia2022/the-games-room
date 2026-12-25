// Timeline "Stuck in the Past" concept: index.html?s=past1|past2|past3|pastp. Worlds from worlds.py at /_r/.
import { playerChipSvg, answerChipSvg } from "/js/lib/chips.js";
const S = new URLSearchParams(location.search).get("s"), PH = S === "pastp", RACE = S.startsWith("race-"), V = S.slice(5).replace(/-q$/, ""), ASK = S.endsWith("-q"), WORLD = S.replace(/-q$/, ""), W = PH ? 390 : 1600, H = PH ? 844 : 900, T = document.getElementById("tv");
const P = await fetch(`/_r/${WORLD}.json`).then((r) => r.json()), pt = (k) => [P[k][0] * W, P[k][1] * H];
const PL = [["Ann", "--p1", "gauntlet"], ["Kevin", "--p2", "fin"], ["Cal", "--p3", "shield"], ["Bea", "--p4", "slipper"], ["Dot", "--p5", "tricorn"], ["Eli", "--p6", "vader"], ["Fran", "--p7", "saber"], ["Gus", "--p8", "hammer"]];
const STOPS = ["2560 BC", "776 BC", "44 BC", "AD 79", "1066", "1215", "1492", "1666", "1789", "1912", "1969", "1989"];
const at = (x, y, w, h, st = "", c = "") => `<div class="a ${c}" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${st}">${h}</div>`;
const chip = (i, w) => `<span class="chip" style="width:${w}px;height:${w}px">${playerChipSvg(PL[i][1], PL[i][2])}</span>`, ach = (i, w) => `<span class="chip" style="flex:none;width:${w}px;height:${w}px">${answerChipSvg(i)}</span>`;
const EV = ["The Battle of Waterloo", "Live Aid", "The Norman conquest", "Ned Kelly is hanged"];
const seat = (i, k, w, year, hot = false) => { const [x, y] = pt(k); return at(x - w / 2, y - w * .96, w, chip(i, w)) + at(x - 90, y + w * .1, 180, `<div class="nm" style="font-size:${w > 80 ? 18 : 16}px">${PL[i][0]}</div><span class="yr${hot ? " hot" : ""}">${year}</span>`, "text-align:center"); };
const row = (l, m, r, p) => `<div class="row"><div>${l}</div><div class="m">${m}</div><div class="r">${r ? `<u style="--p:${p}%"></u>${r}` : ""}</div></div>`;
let b = "", sh = "none";
if (S === "past1") {
  b = at(290, 112, 1020, `<div style="display:flex;justify-content:space-between;align-items:baseline"><div class="t" style="font-size:calc(40px*var(--fk))">Which came first?</div><div class="k">OLDEST TO NEWEST, THEN PULL YOUR LEVER</div></div><div class="ev">${EV.map((e, i) => `<div>${ach(i, 34)}<p>${e}</p></div>`).join("")}</div>`, "", "pan");
  [2, 7, 3, 2, 9, 6, 5, 2].forEach((n, i) => { b += seat(i, "p" + i, 80, STOPS[n]); });
  b += row("ROUND 4 OF 10", "EVERY ONE YOU GET RIGHT IS A JUMP TOWARDS TODAY", 24, 60);
}
if (S === "past2") {
  sh = "radial-gradient(620px 330px at 270px 220px,rgba(20,6,52,.82),transparent)";
  b = at(150, 132, 460, `<div class="t" style="font-size:calc(52px*var(--fk))">Kevin’s one<br>stop from home</div><p style="margin-top:12px;width:370px;font-size:20px;font-weight:700">A perfect round jumps four stops, all the way from 1666. Bea got nothing right and slipped back one.</p>`);
  const to = [6, 11, 4, 1, 10, 8, 7, 3];
  STOPS.forEach((s, i) => { if (to.includes(i)) return; const [x, y] = pt("s" + i); b += at(x - 60, y + (i > 8 ? 20 : 32), 120, `<span class="yr dim">${s}</span>`, "text-align:center"); });
  to.forEach((n, i) => { b += seat(i, "s" + n, n > 7 ? 58 : 80, STOPS[n], i === 1); });
  b += at(690, 304, 160, `<span class="yr hot" style="font-size:20px;line-height:34px;padding:0 16px">Today</span>`, "text-align:center");
  b += row("ROUND 4 OF 10", "THE LAST JUMP HOME TAKES A PERFECT ROUND", "", 0);
}
if (RACE) { // one screen for the whole game: the line, the light, and whatever everyone's riding
  const to = [6, 11, 4, 1, 10, 8, 7, 3], tub = ["pod", "cart", "tub"].includes(V);
  sh = "radial-gradient(560px 330px at 330px 250px,rgba(20,6,52,.86),transparent)";
  b = ASK ? at(112, 122, 500, `<div class="t" style="font-size:calc(44px*var(--fk));white-space:nowrap">Which came first?</div><div class="ev" style="grid-template-columns:1fr 1fr;gap:12px;margin-top:18px">${EV.map((e, i) => `<div style="height:78px;padding:0 14px;display:flex;align-items:center;gap:12px;font-size:18px">${ach(i, 34)}<span>${e}</span></div>`).join("")}</div>`)
    : at(150, 132, 460, `<div class="t" style="font-size:calc(52px*var(--fk))">Kevin’s one<br>stop from home</div><p style="margin-top:12px;width:370px;font-size:20px;font-weight:700">A perfect round jumps four stops, all the way from 1666. Bea got nothing right and slipped back one.</p>`);
  STOPS.forEach((s, i) => { if (to.includes(i)) return; const [x, y] = pt("s" + i); b += at(x - 60, y + (i > 8 ? 20 : 32), 120, `<span class="yr dim">${s}</span>`, "text-align:center"); });
  to.forEach((n, i) => { const [x, y] = pt("a" + i), d = y - pt("b" + i)[1], w = Math.abs(d), top = y - w / 2, k = pt("k" + i)[1], ny = pt("n" + i)[1], nx = tub ? pt("n" + i)[0] : x, sm = w < 75;
    b += at(x - w / 2, top, w, chip(i, w), tub ? `clip-path:inset(-120% -80% ${Math.max(0, (top + w - k) / w * 100)}% -80%)` : "") + at(nx - 90, ny - (sm ? 20 : 25), 180, `<div class="nm" style="font-size:${sm ? 14 : 17}px">${PL[i][0]}</div><span class="yr${!ASK && i === 1 ? " hot" : ""}" style="${sm ? "font-size:13px;line-height:20px;padding:0 9px" : ""}">${STOPS[n]}</span>`, "text-align:center"); });
  b += at(728, 316, 160, `<div style="font:var(--fw) calc(38px*var(--fk))/1 var(--ff);color:#6a1a7a">Today</div>`, "text-align:center");
  b += ASK ? row("ROUND 5 OF 10", "PUT THEM IN ORDER ON YOUR PHONE", 24, 60) : row("ROUND 4 OF 10", "THE LAST JUMP HOME TAKES A PERFECT ROUND", "", 0);
}
if (S === "past3") {
  sh = "radial-gradient(640px 330px at 260px 230px,rgba(20,6,52,.8),transparent)";
  b = at(150, 132, 500, `<div class="t" style="font-size:calc(74px*var(--fk))">Kevin’s home</div><p style="margin-top:14px;width:380px;font-size:20px;font-weight:700">Out of the past in five rounds, and just in time for dinner. Everyone else is still back there.</p>`);
  [[0, "1666"], [2, "1492"], [3, "44 BC"], [4, "1989"], [5, "1969"], [6, "1912"], [7, "1066"]].forEach(([i, y]) => { b += seat(i, "p" + i, i === 3 ? 50 : i === 7 ? 60 : 74, y); });
  const [x, y] = pt("win"); b += at(x - 82, y - 158, 164, chip(1, 164)) + at(x - 120, y + 18, 240, `<div class="nm" style="font-size:23px">Kevin</div><span class="yr hot" style="font-size:21px;line-height:34px;padding:0 18px">Today</span>`, "text-align:center");
  b += row("ROUND 5 OF 10", "DOT WAS ONE STOP AWAY", "", 0);
}
if (PH) b = at(44, 92, 302, `<div class="k" style="font-size:14px">YOU’RE STUCK IN 1666</div><div class="t" style="font-size:calc(34px*var(--fk));margin-top:4px">Oldest first</div>` + [2, 0, 3, 1].map((e) => `<div class="pe">${ach(e, 32)}<span>${EV[e]}</span><i>≡</i></div>`).join("")) + at(pt("knob")[0] + 38, pt("knob")[1] - 24, 150, `<div style="font:800 19px/1.2 'Open Sans';text-shadow:0 2px 8px #000">Pull it when<br>you’re sure</div>`) + at(28, 780, 334, "5 stops from home", "text-align:center;font-weight:800;text-shadow:0 1px 6px #000");
// ?f=<font>|<weight>|<size factor> tries another heading font, ?t=<tile> another answer tile
const Q = new URLSearchParams(location.search), F = (Q.get("f") || "Gloock|400|1").split("|"); T.style.cssText = `--ff:"${F[0]}";--fw:${F[1]};--fk:${F[2]}`;
T.className = (PH ? "ph" : "") + (Q.get("t") ? " t-" + Q.get("t") : "");
T.innerHTML = `<img class="bg" src="/_r/${WORLD}.png"><div class="bg" style="background:${sh}"></div>${b}` + (PH ? `<div class="ptop"><img src="/brand/dice.svg"><u></u></div>` : `<div class="top"><i></i><img src="/brand/dice.svg">TIMELINE<b>${chip(1, 48)}</b></div>`);
await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => console.log("missing", i.src)))); await Promise.all([...document.querySelectorAll("image")].map((i) => { const m = new Image(); m.src = i.getAttribute("href"); return m.decode().catch(() => console.log("missing", m.src)); }));
document.body.dataset.ready = 1;
