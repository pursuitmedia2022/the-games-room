// One Take story concepts: index.html?s=<stunt1|stunt2|stuntp|train1|...|reelp>. Pictures come from scenes.py and are served at /_r/<name>.png + .json.
import { playerChipSvg, answerChipSvg } from "/site/js/lib/chips.js";
const S = new URLSearchParams(location.search).get("s"), G = S.slice(0, -1), N = S.slice(-1), PH = N === "p", W = PH ? 390 : 1600, H = PH ? 844 : 900, T = document.getElementById("tv");
const P = await (await fetch(`/_r/${S}.json`)).json(), pt = (k) => [P[k][0] * W, P[k][1] * H];
const pl = [["Kevin", "#1f6fe5", "fin"], ["Ann", "#e0262f", "top"], ["Bea", "#8a3fd1", "steve"], ["Cal", "#e98a15", "nacho"]];
const chip = (i, w, st = "") => `<span class="chip" style="width:${w}px;height:${w}px;${st}">${playerChipSvg(pl[i][1], pl[i][2])}</span>`, ach = (i, w) => `<span class="chip" style="flex:none;width:${w}px;height:${w}px">${answerChipSvg(i)}</span>`;
const at = (x, y, w, h, st = "") => `<div class="a" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${st}">${h}</div>`;
// a chip standing on a spot, with its shadow, name and an optional tag under it
const stand = (i, x, y, w, o = {}) => at(x - w * .52, y - w * .13, w * 1.04, "", `height:${w * .24}px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.62),transparent)`) + at(x - w / 2, y - w - (o.up || 0), w, chip(i, w, `transform:rotate(${o.r || 0}deg);${o.f || ""}`)) + (o.n === 0 ? "" : at(x - 90, y + 10, 180, `<div class="nm">${pl[i][0]}</div>${o.t ? `<span class="tag" style="display:inline-block;margin-top:5px;${o.ts || ""}">${o.t}</span>` : ""}`, "text-align:center"));
const opts = (a, w) => `<div class="o">${a.map((t, i) => `<div>${ach(i, w)}${t}</div>`).join("")}</div>`;
const Q = "Who wrote ‘Romeo and Juliet’?", A = ["Charles Dickens", "Christopher Marlowe", "Jane Austen", "William Shakespeare"];
const R = { stunt: ["rgba(58,16,48,.66)", "rgba(255,196,120,.7)", "#ffd9a0"], train: ["rgba(96,34,16,.66)", "rgba(255,226,170,.75)", "#ffe6b8"], live: ["rgba(24,10,72,.66)", "rgba(255,130,200,.75)", "#ffd2ec"], reel: ["rgba(16,20,44,.64)", "rgba(226,192,127,.75)", "#f3dcae"] }[G];
const row = (l, m, r, p) => `<div class="row" style="--rb:${R[0]};--ln:${R[1]};--rt:${R[2]};--p:${p || 0}%"><div class="l">${l}</div><div class="m">${m}</div><div class="r">${r ? `<u></u>${r}` : ""}</div></div>`;
let b = "";

if (S === "stunt1") {
  b = at(280, 98, 1040, `<div class="k" style="color:#ffcf8f;margin-bottom:6px">STUNT 4: THE ROOFTOP JUMP</div><h2>${Q}</h2>${opts(A, 48)}`, "").replace('class="a"', 'class="a sq"');
  const [x, y] = pt("me"), fee = "background:#ffd257;color:#3a1230";
  [[3, x - 330, y + 34], [2, x - 215, y + 34], [1, x - 100, y + 34]].forEach(([i, u, v]) => b += stand(i, u, v, 84, { t: i === 2 ? "Thinking" : "Locked in", ts: i === 2 ? "background:#fff;color:#3a1230" : fee }));
  b += stand(0, x + 28, y - 12, 100, { r: 8, n: 0 }) + at(x - 62, y + 44, 180, `<div class="nm">Kevin</div><span class="tag" style="display:inline-block;margin-top:5px;background:#fff;color:#3a1230">Thinking</span>`, "text-align:center");
  const [X, Y] = pt("x"); b += `<svg class="a" style="left:0;top:0" width="1600" height="900"><path d="M${x + 95} ${y - 90} Q${(x + X) / 2 + 20} ${y - 175} ${X} ${Y - 30}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 15" stroke-linecap="round" opacity=".9"/></svg>`;
  b += row("STUNT 4 OF 10", "LAND IT AND 400 BECOMES 800", 9, 45);
}
if (S === "stunt2") {
  b = at(96, 118, 640, `<div class="big">Nailed it!</div><p style="font:700 25px/1.4 'Open Sans';margin-top:16px;text-shadow:0 2px 8px rgba(40,0,30,.8)">Three landed it, so 800 each. Cal hit the airbag.</p>`);
  b += at(96, 322, 330, `<h3>Take the money</h3><b>800</b><p>Walk off set. It’s yours to keep.</p>`, "background:linear-gradient(#1f9a5a,#0f6a3c);height:236px").replace('class="a"', 'class="a card"') + at(448, 322, 330, `<h3>One more stunt</h3><b>1,600</b><p>Ring of fire. Miss it and you lose the lot.</p>`, "background:linear-gradient(#f0592a,#b8231c);height:236px").replace('class="a"', 'class="a card"');
  const [rx, ry] = pt("ring"); b += at(rx - 200, ry - 280, 400, `<img src="ring-fire.png" style="width:400px;display:block">`, "filter:drop-shadow(0 0 40px rgba(255,120,30,.8))");
  const [x, y] = pt("me"), tg = { 0: ["Deciding", "#fff"], 2: ["Decided", "#ffd257"], 1: ["Decided", "#ffd257"] };
  [[2, x - 330], [1, x - 130], [0, x + 70]].forEach(([i, u]) => b += stand(i, u, y + 14, i ? 84 : 104, { t: tg[i][0], ts: `background:${tg[i][1]};color:#2a1020` }));
  b += row("STUNT 5 OF 10", "TAKE THE MONEY, OR GO AGAIN?", 6, 60);
}
if (S === "stuntp") b = at(34, 92, 322, `<div style="font:900 italic 62px/.95 'Saira Extra Condensed';text-shadow:0 4px 0 #a02a3a,0 8px 18px rgba(30,0,30,.7)">Nailed it!</div><p style="font:700 17px/1.4 'Open Sans';margin-top:8px;text-shadow:0 1px 6px #000">Your fee is 800. Keep it, or risk it?</p>`)
  + stand(0, pt("x")[0], pt("x")[1] + 4, 70, { n: 0 })
  + [["Take the money", "800", "Safe. You’re done.", "#1f9a5a,#0f6a3c", 568], ["One more stunt", "1,600", "Miss and it’s gone.", "#f0592a,#b8231c", 686]].map(([t, n, p, c, y]) => at(34, y, 322, `<span style="text-align:left"><b style="display:block;font:800 italic 32px/1 'Saira Extra Condensed'">${t}</b><small style="font:600 14px 'Open Sans'">${p}</small></span><b style="margin-left:auto;font:900 italic 50px/1 'Saira Extra Condensed'">${n}</b>`, `height:102px;padding:0 22px;background:linear-gradient(${c});box-shadow:0 10px 22px rgba(0,0,0,.45)`).replace('class="a"', 'class="a pb"')).join("");

if (S === "train1") {
  b = at(300, 106, 1000, `<div class="k" style="color:#a8432a;margin-bottom:8px">5 QUESTIONS TO THE BRIDGE</div><h2>${Q}</h2>${opts(A, 44)}`).replace('class="a"', 'class="a tq"');
  [[0, "c0"], [2, "c1"], [1, "c1", 1], [3, "c2"]].forEach(([i, k, o]) => { const [x, y] = pt(k), u = x + (k === "c1" ? (o ? 66 : -66) : 0); b += stand(i, u, y, 88, { n: 0 }) + at(u - 90, y + 14, 180, `<div class="nm">${pl[i][0]}</div>`); });
  const [x, y] = pt("c3"); b += at(x - 150, y - 58, 300, `<span class="tag" style="background:#c42a1c;color:#fff;font-size:18px;padding:6px 16px">Next to go</span>`, "text-align:center");
  b += row("4 STILL ON BOARD", "RIGHT: JUMP FORWARD A CARRIAGE", 11, 55);
}
if (S === "train2") {
  b = at(796, 116, 720, `<div style="font:400 74px/1.02 'Alfa Slab One';color:#fff3d6;text-shadow:0 5px 0 #8a2a16,0 12px 26px rgba(80,20,0,.5)">The bridge is out!</div><p style="font:700 26px/1.4 'Roboto Slab';color:#3a1c10;margin-top:20px;background:rgba(251,238,210,.93);border-radius:8px;padding:14px 20px">Kevin is one jump from the brake.<br>One right answer saves everyone still on board.</p>`);
  const [x, y] = pt("c0"), [X, Y] = pt("c1"), [g, h] = pt("gap"); b += stand(0, x + 48, y, 100, { n: 0 }) + at(x - 42, y + 14, 180, `<div class="nm">Kevin</div>`) + stand(1, x - 90, y, 88, { n: 0 }) + at(x - 180, y + 14, 180, `<div class="nm">Ann</div>`);
  const [e, f] = pt("eng"); b += at(e - 100, f - 84, 200, `<span class="tag" style="background:#c42a1c;font-size:18px;padding:6px 16px">The brake</span><svg width="26" height="24" style="display:block;margin:4px auto 0"><path d="M13 20 L3 6 H23Z" fill="#c42a1c"/></svg>`, "text-align:center");
  b += at(g - 78, h - 195, 156, `<svg viewBox="0 0 156 150" style="display:block;width:156px;overflow:visible;filter:drop-shadow(0 8px 10px rgba(60,10,0,.4))"><path d="M4 70 Q8 4 78 4 Q148 4 152 70 Q134 54 116 70 Q98 54 78 70 Q58 54 40 70 Q22 54 4 70Z" fill="#fff3d6"/><path d="M40 70 Q44 18 78 4 Q112 18 116 70 Q98 54 78 70 Q58 54 40 70Z" fill="#e0452a"/><path d="M4 70 L70 150 M40 70 L74 150 M116 70 L82 150 M152 70 L86 150" stroke="#4a2a1a" stroke-width="2"/></svg>`) + at(g - 36, h - 57, 72, chip(3, 72, "transform:rotate(-10deg)")) + at(g + 50, h - 34, 0, `<div class="nm">Cal was too slow</div>`);
  b += row("2 STILL ON BOARD", "LAST QUESTION BEFORE THE DROP", 5, 30);
}
if (S === "trainp") { const [x, y] = pt("c0"); b = at(34, 94, 322, `<div style="font:400 46px/1 'Alfa Slab One';color:#fff3d6;text-shadow:0 3px 0 #8a2a16,0 8px 16px rgba(80,20,0,.5)">Right! Jump!</div><p style="font:700 17px/1.4 'Roboto Slab';color:#3a1c10;margin-top:12px;background:rgba(251,238,210,.92);border-radius:8px;padding:12px 16px">Flick yourself to the next carriage before this one drops off.</p>`)
  + stand(0, x + 6, y + 2, 84, { n: 0, r: 8 }) + `<svg class="a" style="left:0;top:0" width="390" height="844"><path d="M${x + 60} ${y - 60} Q${x + 130} ${y - 120} ${x + 205} ${y - 40}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/><path d="M${x + 186} ${y - 46} L${x + 206} ${y - 36} L${x + 210} ${y - 60}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  + at(34, 700, 322, `<span style="font:700 18px/1.4 'Roboto Slab'"><b style="font:400 34px/1.1 'Alfa Slab One';display:block;color:#ffe3a0">2 carriages</b>between you and the brake</span>`, "height:104px;background:rgba(96,34,16,.86);box-shadow:inset 0 0 0 2px rgba(255,226,170,.7)").replace('class="a"', 'class="a pb"'); }

const crowd = (o) => { let s = ""; for (let i = 0; i < 24; i++) { const x = i * 70 - 20 + (i % 3) * 9, r = 30 + (i * 7) % 9; s += `<circle cx="${x}" cy="${806 + (i * 13) % 14}" r="${r}"/>`; } return `<svg class="a" style="left:0;top:0" width="1600" height="900" fill="#0c0628">${s}</svg>` + o; };
const onair = (n) => at(52, 118, 318, `<span class="tag" style="background:#ff2f4a;font-size:20px;letter-spacing:.16em;padding:6px 16px">LIVE</span><div style="font:400 50px/1.05 Righteous;margin-top:18px">${n}</div><div style="font:700 19px Outfit;color:#ffb9e2;margin-top:4px">people watching</div>`, "background:rgba(14,6,48,.82);border-radius:16px;padding:20px 22px 22px;box-shadow:inset 0 0 0 2px rgba(255,130,200,.5)");
if (G === "live" && !PH) {
  const [a, c] = pt("sTL"), [d, e] = pt("sBR"), scr = (h, st) => at(a + 4, c + 4, d - a - 8, h, `height:${e - c - 8}px;display:flex;flex-direction:column;justify-content:center;` + (st || "")).replace('class="a"', 'class="a lq"');
  if (N === "1") { b = scr(`<h2>${Q}</h2>${opts(A, 46)}`) + onair("8,240,000"); [0, 1, 2, 3].forEach((i) => { const [x, y] = pt("p" + i); b += stand(i, x, y + 4, 112, { n: 0 }) + at(x - 90, y + 14, 180, `<div class="nm" style="font-size:19px">${pl[i][0]}</div>`); });
    b = crowd(b) + row("QUESTION 6", "ONE WRONG ANSWER OPENS THE TRAPDOOR", 7, 35); }
  else { b = scr(`<div style="font:400 74px/1 Righteous;color:#ffc65c">Off the air!</div><p style="font:700 27px/1.35 Outfit;margin-top:16px">Ann said Jane Austen.<br>It was William Shakespeare.</p><p style="font:600 21px/1.35 Outfit;margin-top:16px;color:#ffb9e2">900,000 people just switched on to see that.</p>`, "text-align:center") + onair("9,140,000");
    [0, 2, 3].forEach((i) => { const [x, y] = pt("p" + i); b += stand(i, x, y + 4, 112, { n: 0 }) + at(x - 90, y + 14, 180, `<div class="nm" style="font-size:19px">${pl[i][0]}</div>`); });
    const [x, y] = pt("p1"); b += at(x - 90, y - 150, 180, `<div style="position:absolute;left:34px;top:84px">${chip(1, 112, "transform:rotate(-18deg)")}</div>`, "height:158px;overflow:hidden;clip-path:ellipse(88px 158px at 50% 0)") + `<svg class="a" style="left:0;top:0" width="1600" height="900" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M${x - 40} ${y - 176} V${y - 206} M${x} ${y - 176} V${y - 222} M${x + 40} ${y - 176} V${y - 206}"/></svg>` + at(x - 90, y + 18, 180, `<div class="nm" style="font-size:19px">Ann</div>`);
    b = crowd(b) + row("QUESTION 6", "ANN JOINS THE CROWD, WITH TOMATOES", ""); }
}
const tomato = (w) => `<svg viewBox="0 0 100 96" style="width:${w}px;display:block;overflow:visible"><defs><radialGradient id="tm" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".35" stop-color="#ea2f24"/><stop offset="1" stop-color="#93100f"/></radialGradient></defs><ellipse cx="50" cy="54" rx="46" ry="40" fill="url(#tm)"/><path d="M50 22 L30 14 L42 26 L26 34 L46 31 L50 46 L55 31 L75 34 L59 26 L70 13 L52 20 L55 4 L48 4Z" fill="#3f9a3c"/><ellipse cx="32" cy="40" rx="9" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 32 40)"/></svg>`;
if (S === "livep") b = at(34, 92, 322, `<div style="font:400 40px/1.05 Righteous;color:#ffc65c">You’re in the crowd now</div><p style="font:700 17px/1.4 Outfit;margin-top:10px">Pick someone and throw. A hit blurs their answers for three seconds.</p>`)
  + [[0, 78], [2, 195], [3, 312]].map(([i, x], n) => stand(i, x, 400, n === 1 ? 98 : 80, {})).join("") + `<svg class="a" style="left:0;top:0" width="390" height="844"><path d="M195 604 V462" stroke="#fff" stroke-width="5" stroke-dasharray="2 13" stroke-linecap="round"/><path d="M180 472 L195 454 L210 472" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>` + at(135, 620, 120, tomato(120), "filter:drop-shadow(0 14px 14px rgba(0,0,0,.5))") + at(34, 764, 322, "Flick to throw. 2 left.", "text-align:center;font:700 18px Outfit;color:#ffb9e2");

const strip = (n, burnt) => `<span style="display:flex;gap:5px;padding:9px 8px;background:#0b0b10;border-radius:4px;box-shadow:inset 0 5px 0 -1px #0b0b10">${Array.from({ length: 10 }, (_, i) => `<i style="width:38px;height:28px;border-radius:3px;background:${[].concat(burnt).includes(i) ? "linear-gradient(120deg,#ff9a2e,#5a1408 60%)" : i < n ? ["#e2587a", "#3f9ad8", "#e9a83a", "#7a4fc0", "#3fae72"][i % 5] : "#33343f"}"></i>`).join("")}</span>`;
if (S === "reel1") {
  b = at(404, 118, 690, `<div class="stick" style="transform-origin:0 100%;transform:rotate(-2.6deg);margin-bottom:4px"></div><div class="stick" style="background:repeating-linear-gradient(65deg,#f4f6f8 0 52px,#1c242c 52px 104px)"></div><div class="slate"><div class="f"><div>FILM<b>Untitled</b></div><div>SCENE<b>5</b></div><div>TAKE<b>1</b></div></div><h2>${Q}</h2>${opts(A, 44)}</div>`);
  [0, 1, 2, 3].forEach((i) => { const [x, y] = pt("a" + i); b += stand(i, x + 24, y + 6, 96, { t: ["The hero", "The thief", "The robot", "The twin"][i], ts: "background:#f3dcae;color:#1c1c30" }); });
  const [x, y] = pt("reel"); b += at(x - 130, y - 200, 260, `<div class="nm" style="font-size:19px">6 minutes of film left</div>`);
  b += row("SCENE 5 OF 10", strip(4, 2), 12, 60);
}
if (S === "reel2") {
  const [a, c] = pt("mTL"), [d, e] = pt("mBR"), [f, g] = pt("oTL"), [h, i] = pt("oBR");
  b = at(a, c, d - a, `Shakespeare Steals the Moon`, `height:${e - c}px;display:grid;place-items:center;font:400 57px/1 Limelight;color:#a01022;white-space:nowrap`);
  b += at(f, g, h - f, `<img src="/_r/reel1.png" style="position:absolute;height:170%;left:-168%;top:-18%"><div style="position:absolute;inset:0;background:linear-gradient(rgba(20,8,50,.55),transparent 35%,transparent 55%,rgba(20,8,50,.9))"></div><div style="position:absolute;left:16px;top:120px">${chip(1, 92, "transform:rotate(-8deg)")}</div><div style="position:absolute;left:92px;top:142px">${chip(0, 126)}</div><div style="position:absolute;left:0;right:0;bottom:16px;text-align:center;font:700 17px/1.3 'Barlow Condensed';letter-spacing:.06em">KEVIN IS THE HERO<br>ANN IS THE THIEF</div>`, `height:${i - g}px;overflow:hidden`);
  const box = (x, t, n, s) => at(x, 150, 260, `<div class="k" style="color:#f3dcae;font-size:15px">${t}</div><div style="white-space:nowrap;font:400 46px/1.1 Limelight;margin-top:8px">${n}</div><p style="font:600 18px/1.4 'Open Sans';margin-top:8px">${s}</p>`, "text-shadow:0 2px 10px #000");
  b += box(52, "BOX OFFICE", "8.2 million", "Eight scenes made it. Two went up in smoke.") + box(1290, "BEST ACTOR", "Kevin", "Four scenes in a row without a mistake.");
  [0, 1, 2, 3].forEach((j) => { b += stand(j, [690, 912, 500, 1100][j], [782, 782, 768, 768][j], 112, { n: 0 }); });
  b += row("THE PREMIERE", strip(10, [2, 6]), "", 0);
}
if (S === "reelp") b = at(34, 92, 322, `<div class="k" style="color:#f3dcae;font-size:14px">YOUR ANSWER’S IN THE FILM</div><div style="font:400 32px/1.15 'Permanent Marker';margin-top:10px">William Shakespeare…</div><p style="font:600 17px/1.4 'Open Sans';margin-top:8px">You were first, so you write what happens next.</p>`)
  + stand(0, pt("a0")[0] - 6, pt("a0")[1] - 28, 80, { n: 0 }) + ["steals the moon", "falls for a robot", "opens a chip shop"].map((t, i) => at(34, 602 + i * 74, 322, t, `height:62px;font:400 22px 'Permanent Marker';color:${i ? "#fff" : "#1c242c"};background:${i ? "rgba(28,36,44,.9)" : "#ffd257"};border-radius:8px;box-shadow:inset 0 0 0 3px ${i ? "#e9eef2" : "#ffd257"},0 8px 16px rgba(0,0,0,.4)`).replace('class="a"', 'class="a pb"')).join("");

T.className = PH ? "ph" : ""; T.innerHTML = `<img class="bg" src="/_r/${S}.png">` + (PH ? `<div class="a" style="inset:0;background:${{ stunt: "linear-gradient(rgba(30,8,44,.88),rgba(30,8,44,.7) 24%,transparent 40%)", live: "linear-gradient(rgba(12,5,44,.9),rgba(12,5,44,.6) 60%,rgba(12,5,44,.35))", reel: "linear-gradient(rgba(14,14,34,.6),transparent 45%)", train: "none" }[G]}"></div>` : "") + b + (PH ? `<div class="ptop"><img src="/site/brand/dice.svg"><u></u></div>` : `<div class="top"><div><i></i><img src="/site/brand/dice.svg">ONE TAKE${chip(0, 50)}</div></div>`);
await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); document.body.dataset.ready = 1;
