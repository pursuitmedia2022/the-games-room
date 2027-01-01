// "One wrong and you're out" concepts to replace The Ladder: index.html?s=<chair1|chair2|chairp|pot..|roller..|throne..>. Worlds come from scenes.py, served at /_r/<name>.png + .json.
import { playerChipSvg, answerChipSvg } from "/site/js/lib/chips.js";
const S = new URLSearchParams(location.search).get("s"), G = S.slice(0, -1), PH = S.endsWith("p"), W = PH ? 390 : 1600, H = PH ? 844 : 900, T = document.getElementById("tv");
const P = await (await fetch(`/_r/${S}.json`)).json(), pt = (k) => [P[k][0] * W, P[k][1] * H];
const pl = [["Kevin", "#1f6fe5", "fin"], ["Ann", "#e0262f", "top"], ["Bea", "#8a3fd1", "steve"], ["Cal", "#e98a15", "nacho"], ["The House", "#17171c", "specs"]];
const chip = (i, w, st = "") => `<span class="chip" style="width:${w}px;height:${w}px;${st}">${playerChipSvg(pl[i][1], pl[i][2])}</span>`, ach = (i, w) => `<span class="chip" style="flex:none;width:${w}px;height:${w}px">${answerChipSvg(i)}</span>`;
const at = (x, y, w, h, st = "", c = "") => `<div class="a ${c}" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${st}">${h}</div>`;
const tag = (t, bg = "#fff", fg = "#111") => `<span class="tag" style="background:${bg};color:${fg}">${t}</span>`;
const stand = (i, x, y, w, t = "", st = "", nm = 1) => at(x - w * .52, y - w * .13, w * 1.04, "", `height:${w * .24}px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent)`) + at(x - w / 2, y - w, w, chip(i, w, st)) + (nm ? at(x - 120, y + 10, 240, `<div class="nm">${pl[i][0]}</div>${t}`, "text-align:center") : "");
const Q = "Which country has the most time zones?", A = ["Russia", "United States", "France", "China"];
const opts = (w = 46, c = "", out = []) => `<div class="${("o " + c).trim()}">${A.map((t, i) => `<div class="${out.includes(i) ? "x" : ""}">${ach(i, w)}${t}</div>`).join("")}</div>`;
const C = { chair: { rb: "rgba(3,34,38,.8)", ln: "rgba(255,185,90,.7)", rt: "#ffd9a0", ob: "rgba(4,40,45,.82)", ol: "rgba(255,185,90,.75)", f: "700 {}px/1 'Josefin Sans'", n: "THE BIG CHAIR" }, pot: { rb: "rgba(20,44,42,.82)", ln: "rgba(214,170,90,.8)", rt: "#f0e2bd", ob: "rgba(255,255,255,.1)", ol: "rgba(230,200,130,.6)", f: "900 {}px/.95 'Big Shoulders Display'", n: "THE LAST MILLION" },
  roller: { rb: "rgba(12,26,66,.84)", ln: "rgba(232,199,122,.7)", rt: "#f3dcae", ob: "#fff", ol: "#d9c9a6", f: "800 {}px/1.05 Sora", n: "HIGH ROLLER" }, throne: { rb: "rgba(84,8,20,.84)", ln: "rgba(240,200,110,.8)", rt: "#ffe2a8", ob: "rgba(255,255,255,.92)", ol: "#d8a640", f: "400 {}px/1.05 'Yeseva One'", n: "THE THRONE" } }[G];
const F = (n) => `font:${C.f.replace("{}", n)}`, row = (l, m, r, p) => `<div class="row"><div class="l">${l}</div><div class="m">${m}</div><div class="r">${r ? `<u style="--p:${p}%"></u>${r}` : ""}</div></div>`;
const ic = { room: '<circle cx="8" cy="9" r="3.4"/><circle cx="20" cy="9" r="3.4"/><path d="M2 23c0-6 3-8.500 6-8.500s6 2.500 6 8.500zM14 23c0-6 3-8.500 6-8.500s6 2.500 6 8.500z"/>', half: '<path d="M7 5l14 18M21 5L7 23" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>', friend: '<path d="M4 4h20v14H13l-6 6v-6H4z"/>', swap: '<path d="M4 10h17l-5-5M24 18H7l5 5" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>', life: '<path d="M14 24C5 17 2 13 2 9a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 4-3 8-12 15z"/>' };
const svg = (k, w, c) => `<svg width="${w}" height="${w}" viewBox="0 0 28 28" style="fill:currentColor;color:${c}">${ic[k]}</svg>`;
const disc = (k) => `<b style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(150deg,#ffd48a,#c98a34);box-shadow:0 6px 12px rgba(0,0,0,.4)">${svg(k, 28, "#0b3238")}</b>`;
const btn = (x, y, w, h, small, big, bg, fg = "#fff", n = 60) => at(x, y, w, `<small>${small}</small><b style="${F(n)};margin-top:6px">${big}</b>`, `height:${h}px;background:${bg};color:${fg}`, "btn");
let b = "", shade = "";

if (S === "chair1") {
  shade = "linear-gradient(90deg,rgba(2,18,21,.82),rgba(2,18,21,.62) 46%,transparent 62%)";
  b = at(84, 158, 800, `<div class="k" style="color:#ffc978">KEVIN IS PLAYING FOR</div><div style="${F(104)};color:#ffd48a;margin:10px 0 8px">100,000</div><div class="q" style="white-space:nowrap;font-size:40px">${Q}</div>${opts()}<div class="help"><span>${disc("room")}Ask the room</span><span>${disc("half")}Lose two</span><span class="u">${disc("friend")}Ask a friend</span></div>`);
  [[1, "Bets it’s right", "#ffd48a"], [2, "Bets it’s wrong", "#fff"], [3, "Bets it’s right", "#ffd48a"]].forEach(([i, t, c], n) => b += at(84 + n * 264, 694, 260, `<div style="display:flex;gap:14px;align-items:center">${chip(i, 66)}<div><div class="nm" style="text-align:left">${pl[i][0]}</div><div style="font:700 16px 'Open Sans';color:${c}">${t}</div></div></div>`));
  const [x, y] = pt("seat"); b += stand(0, x, y + 24, 168, "", "", 0) + row("QUESTION 7 OF 10", "ONE WRONG ANSWER AND THE CHAIR IS EMPTY", 21, 55);
}
if (S === "chair2") {
  shade = "linear-gradient(90deg,rgba(2,18,21,.8),rgba(2,18,21,.55) 36%,transparent 52%)";
  b = at(84, 196, 620, `<div class="k" style="color:#ffc978">FRANCE IS RIGHT</div><div style="${F(116)};color:#ffd48a;margin:16px 0 12px">100,000</div><p>It’s in the case. Take it and go,<br>or play for more and risk every cent.</p>`) + btn(84, 500, 244, 142, "Get up and keep", "100,000", "linear-gradient(#ffd48a,#d3963c)", "#0b2c31", 48) + btn(344, 500, 244, 142, "Stay seated for", "250,000", "linear-gradient(#d9662b,#9c3c12)", "#fff", 48);
  const [x, y] = pt("seat"); b += stand(0, x, y + 24, 188, "", "", 0) + row("QUESTION 7 OF 10", "ANN AND CAL BET ON KEVIN AND WON", "", 0);
}
if (S === "chairp") {
  shade = "linear-gradient(rgba(2,18,21,.86),rgba(2,18,21,.6) 34%,transparent 46%,transparent 62%,rgba(2,18,21,.85))";
  const [x, y] = pt("seat"); b = at(44, 96, 302, `<div class="k" style="font-size:13px;color:#ffc978">PLAYING FOR 100,000</div><div style="${F(50)};margin:14px 0 14px;color:#ffd48a">Are you<br>sure?</div><div style="display:flex;align-items:center;gap:12px;font:800 24px 'Open Sans'">${ach(2, 42)}France</div>`) + stand(0, x, y + 10, 84, "", "", 0)
    + btn(44, 640, 302, 68, "", "Lock it in", "linear-gradient(#ffd48a,#d3963c)", "#0b2c31", 30).replace("<small></small>", "").replace('class="a btn"', 'class="a btn" data-c') + btn(44, 722, 302, 62, "", "Change my mind", "rgba(4,40,45,.9)", "#ffd9a0", 24).replace("<small></small>", "").replace('class="a btn"', 'class="a btn" data-c');
}
if (G === "pot" && !PH) {
  const [x, y] = pt("top"), one = S === "pot1"; const pan = (h, top, hh) => at(84, top, 890, h, `min-height:${hh}px;padding:30px 40px 34px;border-radius:14px;background:linear-gradient(160deg,rgba(16,46,43,.95),rgba(8,28,27,.95));box-shadow:0 24px 44px rgba(10,30,28,.45),inset 0 0 0 2px #d6aa5a`);
  b = one ? pan(`<div class="k" style="color:#f0cf8a">RIGHT ANSWERS ADD 25,000 EACH</div><div class="q" style="margin-top:10px;font-size:39px;white-space:nowrap">${Q}</div>${opts()}`, 128, 0)
    : at(84, 122, 890, `<div class="k" style="color:#f0cf8a">CAL SAID RUSSIA, AND CAL IS OUT</div><div style="${F(100)};margin-top:8px">Who’s walking?</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:22px">${btn(0, 0, 0, 132, "Walk now with your third", "200,000", "linear-gradient(#f3d48c,#c9973f)", "#12302d", 64).replace('class="a btn"', 'class="btn"')}${btn(0, 0, 0, 132, "Last one left takes the lot", "600,000", "linear-gradient(#2f9a63,#15663c)", "#fff", 64).replace('class="a btn"', 'class="btn"')}</div>`, `padding:28px 40px 36px;border-radius:14px;background:linear-gradient(160deg,rgba(16,46,43,.95),rgba(8,28,27,.95));box-shadow:0 24px 44px rgba(10,30,28,.45),inset 0 0 0 2px #d6aa5a`);
  const st = one ? ["Locked in", "Locked in", "Thinking", "Locked in"] : ["Deciding", "Decided", "Decided", ""];
  [0, 1, 2, 3].forEach((i) => { const [u, v] = pt("p" + i); b += stand(i, u, v - 34, 118, st[i] ? tag(st[i], /ing$/.test(st[i]) ? "#fff" : "#f3d48c", "#12302d") : tag("Out", "#5b2020", "#fff"), i === 3 && !one ? "filter:grayscale(1) brightness(.75);transform:rotate(-14deg)" : ""); });
  const [cx, cy] = pt("cap"); b += at(cx - 170, cy - 118, 340, `<div style="${F(76)};color:#12302d;text-shadow:0 0 22px #fff,0 0 8px #fff">${one ? "200,000" : "600,000"}</div>`, "text-align:center") + row("QUESTION " + (one ? 3 : 6), one ? "ONE WRONG ANSWER AND YOU GET NOTHING" : "EVERYONE CHOOSES IN SECRET", one ? 14 : 8, 60);
}
if (S === "potp") b = at(44, 92, 302, `<div style="${F(58)}">Walk or stay?</div><p style="font-size:17px;margin-top:8px">Three of you left. Nobody can see what you pick.</p>`) + btn(44, 604, 302, 88, "Walk with", "200,000", "linear-gradient(#f3d48c,#c9973f)", "#12302d", 44) + btn(44, 706, 302, 88, "Stay for", "600,000", "linear-gradient(#2f9a63,#15663c)", "#fff", 44), shade = "linear-gradient(rgba(12,38,36,.92),rgba(12,38,36,.75) 22%,transparent 36%,transparent 62%,rgba(12,38,36,.8))";

const hc = (k, t, w, r = 0, u = 0) => `<div class="hc" style="width:${w}px;height:${w * 1.36}px;transform:rotate(${r}deg);${u ? "opacity:.45" : ""}">${svg(k, w * .42, "#a3182b")}${t}</div>`;
if (G === "roller" && !PH) {
  const [hx, hy] = pt("house"), one = S === "roller1", v = ["32,000", "32,000", "32,000", "32,000"];
  b = one ? at(290, 116, 1020, `<div class="q" style="font-size:40px;text-align:center">${Q}</div>${opts(44, "four").replace('class="o four"', 'class="o four" style="margin-top:20px;--or:12px"')}`, "padding:26px 34px 30px;border-radius:16px;background:#fff8ea;color:#2a1016;box-shadow:0 20px 40px rgba(0,0,0,.5),inset 0 0 0 6px #fff8ea,inset 0 0 0 8px #a3182b")
    : at(250, 120, 1100, `<div style="${F(76)};color:#ffd98c;text-shadow:0 6px 20px #000">The house takes it</div><p style="margin-top:12px;text-shadow:0 2px 8px #000">Ann said Russia and loses all 32,000. It was France.<br>Everyone else just doubled.</p>`, "text-align:center");
  b += stand(4, hx, hy + (one ? 26 : 26), 112, "", "", 0) + at(hx - 90, hy + 32, 180, `<div class="nm">The House</div>`);
  [0, 1, 2, 3].forEach((i) => { const [x, y] = pt("p" + i), out = !one && i === 1; b += stand(i, x - 10, y + 22, 116, out ? tag("Out", "#7a1020", "#fff") : tag(one ? v[i] : ["64,000", "", "64,000", "64,000"][i], "#f3dcae", "#1a1030"), out ? "filter:grayscale(1) brightness(.7);transform:rotate(-16deg)" : ""); });
  b += row("HAND 6 OF 10", one ? "RIGHT DOUBLES YOUR STACK, WRONG LOSES IT ALL" : "CASH IN NOW, OR LET IT RIDE?", one ? 17 : 9, 60);
}
if (S === "rollerp") { shade = "linear-gradient(rgba(14,8,16,.8),rgba(14,8,16,.35) 60%,rgba(8,14,40,.5))";
  b = at(38, 92, 314, `<div style="font:800 25px/1.2 'Open Sans'">${Q}</div>${opts(34).replace('class="o"', 'class="o" style="grid-template-columns:1fr;gap:9px;margin-top:16px;--or:12px;color:#2a1016"').replace(/<div class="">/g, '<div style="height:52px;font-size:19px;padding:0 10px">')}`) + at(38, 606, 314, "Play a card, once each", "text-align:center;font:700 16px 'Open Sans';color:#f3dcae") + [["half", "Lose two answers", -7, 40, 652], ["swap", "Swap the question", 0, 146, 642], ["life", "Second chance", 7, 252, 652]].map(([k, t, r, x, y]) => at(x, y, 0, hc(k, t, 98, r))).join(""); }

if (S === "throne1") {
  shade = "linear-gradient(90deg,rgba(74,8,20,.8),rgba(74,8,20,.66) 50%,transparent 66%)";
  b = at(84, 122, 800, `<div class="k" style="color:#ffd98c">KEVIN’S FOURTH QUESTION ON THE THRONE</div><div class="q" style="margin-top:12px;font-size:40px;white-space:nowrap">${Q}</div>${opts().replace('class="o"', 'class="o" style="color:#4a0814;--or:10px"')}`);
  const [x, y] = pt("seat"); b += stand(0, x, y + 6, 132, "", "", 0) + at(x + 122, 190, 230, `<div class="k" style="font-size:14px;color:#ffe2a8;text-shadow:0 1px 6px #400">IN KEVIN’S PURSE</div><div style="${F(54)};color:#ffd98c;text-shadow:0 3px 12px #400;margin-top:4px">84,000</div>`, "");
  [[1, "First in, 2.1s", "#ffd98c"], [2, "Locked in", "#fff"], [3, "Thinking", "#fff"]].forEach(([i, t, c], n) => { const [u, v] = pt("c" + n); b += stand(i, u, v - 10, 122, tag(t, c, "#4a0814")); });
  b += row("7 MINUTES LEFT", "IF KEVIN SLIPS, THE FASTEST RIGHT ANSWER TAKES OVER", 12, 50);
}
if (S === "throne2") {
  shade = "linear-gradient(90deg,rgba(74,8,20,.82),rgba(74,8,20,.6) 32%,transparent 44%)";
  b = at(84, 236, 500, `<div style="${F(76)};color:#ffd98c">Off with<br>Kevin!</div><p style="margin-top:20px">Kevin said Russia. It was France,<br>and Ann got there first.</p><p style="margin-top:14px;color:#ffd98c">Kevin’s 84,000 now belongs to Ann.</p>`);
  const [x, y] = pt("seat"); b += stand(1, x, y + 6, 132, "", "", 0); const [u, v] = pt("tum"); b += at(u - 66, v - 116, 132, chip(0, 132, "transform:rotate(128deg)")) + `<svg class="a" style="left:0;top:0" width="1600" height="900" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M${u - 92} ${v - 142} q-22 -18 -50 -22 M${u - 70} ${v - 168} q-14 -24 -40 -34 M${u - 104} ${v - 106} q-22 -6 -44 0"/></svg>`;
  [[2, "c1"], [3, "c2"]].forEach(([i, k]) => { const [m, n] = pt(k); b += stand(i, m, n - 10, 118, ""); });
  b += row("6 MINUTES LEFT", "KEVIN IS BACK IN THE CROWD, WITH NOTHING", "", 0);
}
if (S === "thronep") { shade = "linear-gradient(rgba(74,8,20,.94),rgba(74,8,20,.85) 48%,rgba(74,8,20,.2) 62%,transparent)";
  b = at(38, 92, 314, `<div style="${F(34)};color:#ffd98c">Steal the throne</div><p style="font-size:16px;margin-top:8px">Be right, and be fastest, when Kevin gets one wrong.</p><div style="font:800 23px/1.2 'Open Sans';margin-top:18px">${Q}</div>${opts(32).replace('class="o"', 'class="o" style="grid-template-columns:1fr;gap:8px;margin-top:14px;--or:10px;color:#4a0814"').replace(/<div class="">/g, '<div style="height:48px;font-size:18px;padding:0 10px">')}`); const [x, y] = pt("seat"); b += stand(0, x, y + 4, 70, "", "", 0); }

T.className = PH ? "ph" : ""; T.style.cssText = `--rb:${C.rb};--ln:${C.ln};--rt:${C.rt};--ob:${C.ob};--ol:${C.ol}`;
T.innerHTML = `<img class="bg" src="/_r/${S}.png"><div class="sh" style="background:${shade || "none"}"></div>` + b + (PH ? `<div class="ptop"><img src="/site/brand/dice.svg"><u></u></div>` : `<div class="top"><div><i></i><img src="/site/brand/dice.svg">${C.n}${chip(0, 50)}</div></div>`);
T.querySelectorAll("[data-c]").forEach((e) => { e.style.alignItems = "center"; e.querySelector("b").style.margin = "5px 0 0"; });
await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); document.body.dataset.ready = 1;
