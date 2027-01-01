// Concept mock: mock.html?s=<game>&r=1 (r = the answer moment). Real app chips and drawings, new stage per game.
import { playerChipSvg, answerChipSvg, chipSvg, ANSWER_COLORS } from "/site/js/lib/chips.js";
import { goldFoil } from "/site/js/lib/qcasino.js";
import { qpic } from "/site/js/lib/qpics.js";
import { motifSvg, pickMotif } from "/site/js/lib/comic.js";
const P = new URLSearchParams(location.search), S = P.get("s"), R = P.get("r") === "1";
const pl = [["Kevin", "#1f6fe5", "fedora"], ["Ann", "#e0262f", "ring"], ["Bea", "#8a3fd1", "steve"], ["Cal", "#e98a15", "nacho"]];
const pc = (i, w) => `<span class="chip" style="width:${w}px;height:${w}px">${playerChipSvg(pl[i][1], pl[i][2])}</span>`;
const ac = (i) => `<span class="chip">${answerChipSvg(i)}</span>`;
const pic = (t, s) => { const d = qpic(t) || ((o) => motifSvg(pickMotif(t, s), o)); return goldFoil(d, s); };
const box = (x, y, w, h, inner, extra = "") => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}">${inner}</div>`;
const svg = (w, h, inner, st = "") => `<svg class="abs" style="left:0;top:0;width:${w}px;height:${h}px;${st}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
let felt, rail, time = 55, tnum = 9, answered = [0, 2, 3], okay = [], leads = [140, 120, 90, 60], body = "", name = "", extraLead;

if (S === "timeline") {
  name = "TIMELINE"; felt = ["#5a3aa6", "#35206f", "#1a0d3d"]; rail = ["ROUND 3 OF 6", "HISTORY"]; okay = [1, 1, 0, 1];
  const ev = [["The Berlin Wall falls", 1989], ["The Titanic sinks", 1912], ["Humans first walk on the Moon", 1969], ["The first modern Olympics open in Athens", 1896]];
  const xs = [64, 372, 680, 988], ord = R ? [3, 1, 2, 0] : [0, 1, 2, 3], LY = 588;
  body = `<div class="tl-h"><small>OLDEST FIRST</small>${R ? "Here's how it happened" : "Put these in order"}</div>`;
  body += svg(1600, 900, `<defs><linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="#b79cff" stop-opacity="0"/><stop offset=".06" stop-color="#cdb9ff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#ffd98a"/></linearGradient><filter id="g" x="-5%" y="-900%" width="110%" height="1900%"><feGaussianBlur stdDeviation="9"/></filter></defs>
   <rect x="0" y="${LY - 4}" width="1290" height="8" fill="#a58bff" filter="url(#g)"/><rect x="0" y="${LY - 2.5}" width="1290" height="5" rx="2" fill="url(#l)"/><path d="M1284 ${LY - 13} L1306 ${LY} L1284 ${LY + 13}Z" fill="#ffd98a"/>
   ${xs.map((x) => `${R ? `<path d="M${x + 138} 528 V${LY}" stroke="#e6dbff" stroke-width="4"/>` : ""}<path d="M${x + 138} ${LY} V640" stroke="#cdb9ff" stroke-width="3"/><circle cx="${x + 138}" cy="${LY}" r="15" fill="#2a1759" stroke="#fff" stroke-width="4"/>${R ? `<circle cx="${x + 138}" cy="${LY}" r="7" fill="#ffd98a"/>` : ""}`).join("")}`);
  ord.forEach((k, n) => { const e = ev[k], tilt = R ? 0 : [-2.5, 1.6, -1.2, 2.2][n];
    body += `<div class="tl-c" style="left:${xs[n]}px;top:${R ? 236 : 226 + [8, -4, 10, 0][n]}px;transform:rotate(${tilt}deg)"><div class="pic"><div>${pic(e[0], "history")}</div></div><p>${ac(k)}<span>${e[0]}</span></p></div>`;
    const y = String(e[1]); body += `<div class="flap" style="left:${xs[n] + 22}px;top:632px">${[0, 1, 2, 3].map((d) => R ? `<i>${y[d]}</i>` : `<i class="e">–</i>`).join("")}</div>`; });
}
if (S === "one-take") {
  name = "ONE TAKE"; felt = ["#5f7d94", "#3a5266", "#1d2d3b"]; rail = [R ? "STILL IN 3" : "STILL IN 4", "GENERAL KNOWLEDGE"]; okay = [1, 1, 0, 1]; answered = [0, 1, 3]; tnum = 7; time = 40; leads = [310, 280, 190, 160];
  const c = "position:absolute;";
  body = `<div class="vf" style="left:46px;top:104px;border-right:0;border-bottom:0"></div><div class="vf" style="left:1262px;top:104px;border-left:0;border-bottom:0"></div><div class="vf" style="left:46px;top:716px;border-right:0;border-top:0"></div><div class="vf" style="left:1262px;top:716px;border-left:0;border-top:0"></div>
  <div class="ot-rec" style="left:1332px"><i style="width:17px;height:17px;border-radius:50%;background:${R ? "#8fa3b3" : "#ff3427"};${R ? "" : "box-shadow:0 0 14px #ff3427"}"></i>${R ? "CUT" : "REC"}</div>`;
  const open = R ? 0 : -2.5;
  body += `<div class="stick" style="top:164px;border-radius:5px 5px 0 0"></div>` .replace("top:164px", "top:204px") + `<div class="stick" style="top:${R ? 146 : 144}px;transform-origin:14px 50px;transform:rotate(${open}deg);background:repeating-linear-gradient(65deg,#f5f7f8 0 74px,#20272e 74px 148px)"></div>`;
  body += `<div class="slate"><div class="f" style="left:0;width:620px">SCENE<b>General knowledge</b></div><div class="f" style="left:620px;width:270px">TAKE<b>7</b></div><div class="f" style="left:890px;width:280px;border-right:0">POINTS<b style="color:#ffd257">x2</b></div>
  <div class="q">Who wrote ‘Romeo and Juliet’?</div>
  ${["Charles Dickens", "Christopher Marlowe", "Jane Austen", "William Shakespeare"].map((t, i) => `<div class="a" style="left:${i % 2 ? 585 : 0}px;width:585px;top:${242 + (i > 1 ? 113 : 0)}px;${i % 2 ? "border-left:4px solid #e9eef2;" : ""}${R && i !== 3 ? "color:rgba(255,255,255,.3)" : ""}"><span style="${R && i !== 3 ? "opacity:.35" : ""}">${ac(i)}</span>${t}</div>`).join("")}
  ${R ? `<svg class="abs" style="left:590px;top:348px;width:570px;height:122px" viewBox="0 0 570 122"><path d="M40 70 C30 18 250 2 420 12 C560 20 575 80 470 104 C330 126 60 124 34 82 C26 56 90 22 190 14" fill="none" stroke="#ff4a3a" stroke-width="7" stroke-linecap="round"/></svg>` : ""}</div>`;
}
if (S === "lie-detector") {
  name = "LIE DETECTOR"; felt = ["#1f8a8c", "#0f5a60", "#07343a"]; rail = ["CLAIM 6", "SCIENCE & NATURE"]; okay = [1, 0, 1, 1]; answered = [0, 1]; tnum = 8; extraLead = R ? [3, 1, 2, 3] : [3, 2, 2, 3];
  const trace = (i, w) => { let d = "", seed = i * 77 + 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const y = 226 + i * 46;
    for (let x = 0; x <= w; x += 7) { const base = Math.sin(x / (13 + i * 3)) * 6 + (rnd() - .5) * 5; const beat = Math.exp(-(((x + i * 60) % 210 - 60) ** 2) / 90) * -26; const wild = R && x > 640 ? Math.sin(x * 1.7 + i) * 30 * Math.min(1, (x - 640) / 90) * (0.5 + rnd() * .7) : 0; d += `${x ? "L" : "M"}${x} ${(y + base + beat + wild).toFixed(1)}`; } return `<path d="${d}" fill="none" stroke="${pl[i][1]}" stroke-width="3" stroke-linejoin="round"/>`; };
  body = `<div class="paper"><div class="holes" style="top:7px"></div><div class="holes" style="bottom:7px"></div>
   <svg class="abs" style="left:0;top:0;width:1290px;height:414px" viewBox="0 0 1290 414">${[0, 1, 2, 3].map((i) => trace(i, 1120)).join("")}
   ${[0, 1, 2, 3].map((i) => { const y = 226 + i * 46; return `<path d="M1290 ${y - 6} L1130 ${y - 2} L1118 ${y} L1130 ${y + 2} L1290 ${y + 6}Z" fill="#7d8b8c"/><path d="M1290 ${y - 6} L1130 ${y - 2} L1290 ${y - 1}Z" fill="#dfe8e8"/><circle cx="1121" cy="${y}" r="5" fill="${pl[i][1]}"/>`; }).join("")}</svg>
   <div class="cl"><small>Statement no. 6</small>Goldfish have a three-second memory.</div>${R ? `<div class="stamp" style="right:64px;top:26px;color:#c8202b;font-size:88px;line-height:1.1">LIE</div>` : ""}</div>`;
  const ang = R ? 48 : -8;
  body += `<div class="lamp" style="left:60px;${R ? "filter:saturate(.35) brightness(.62)" : ""}"><div style="background:linear-gradient(#37c871,#0d8a45)">TRUTH</div></div>
  <svg class="abs" style="left:500px;top:548px;width:290px;height:182px" viewBox="0 0 290 182"><rect width="290" height="182" rx="22" fill="#9fadad"/><rect x="12" y="12" width="266" height="158" rx="12" fill="#fbf5e2"/><path d="M45 104 A122 122 0 0 1 245 104" fill="none" stroke="#2b2a26" stroke-width="3"/><path d="M45 104 A122 122 0 0 1 106 63" fill="none" stroke="#159a4d" stroke-width="13"/><path d="M184 63 A122 122 0 0 1 245 104" fill="none" stroke="#d3212c" stroke-width="13"/>
   ${[-50, -30, -10, 10, 30, 50].map((a) => `<path d="M145 47 V58" stroke="#2b2a26" stroke-width="3" transform="rotate(${a} 145 170)"/>`).join("")}<path d="M145 160 V48" stroke="#d3212c" stroke-width="4" stroke-linecap="round" transform="rotate(${ang} 145 160)"/><circle cx="145" cy="160" r="15" fill="#2b2a26"/><text x="34" y="142" font-family="Special Elite" font-size="17" fill="#2b2a26">true</text><text x="225" y="142" font-family="Special Elite" font-size="17" fill="#2b2a26">false</text></svg>
  <div class="lamp" style="left:812px;${R ? "box-shadow:0 0 70px rgba(255,60,60,.75),0 14px 26px rgba(0,0,0,.45)" : ""}"><div style="background:${R ? "radial-gradient(circle,#ff8d84,#f0202c 70%)" : "linear-gradient(#ee4b50,#ad1420)"}">LIE</div></div>`;
  if (R) body += `<div class="abs" style="left:66px;top:252px;font:400 26px 'Special Elite';color:#a33a30">They can remember things for months.</div>`;
}
if (S === "double-bill") {
  name = "DOUBLE BILL"; felt = ["#8c2352", "#5a1236", "#2e071b"]; rail = ["ROUND 4 OF 12", "GEOGRAPHY"]; okay = [1, 1, 0, 1]; answered = [1, 2]; tnum = 10;
  let b = ""; const bw = 990, bh = 176, st = 30; let n = 0;
  const bulb = (x, y) => { const on = n++ % 2; b += `<circle cx="${x}" cy="${y}" r="7.5" fill="${on ? "#fff6d6" : "#ffcf66"}" filter="url(#bg)"/>`; };
  for (let x = 15; x <= bw - 14; x += (bw - 30) / 32) { bulb(x, 15); } for (let x = 15; x <= bw - 14; x += (bw - 30) / 32) bulb(x, bh - 15); for (let y = 15 + st; y < bh - 20; y += st) { bulb(15, y); bulb(bw - 15, y); }
  body = `<div class="mq"><svg class="abs" style="left:0;top:0" viewBox="0 0 990 176"><defs><filter id="bg" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="2" y="2" width="986" height="172" rx="13" fill="none" stroke="#f1d79c" stroke-width="4"/>${b}</svg><div class="lb">Which city is further south?</div></div>`;
  const rays = (c1, c2, cx, cy) => Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180, z = a + 7.5 * Math.PI / 180; return `<path d="M${cx} ${cy} L${cx + 900 * Math.cos(a)} ${cy + 900 * Math.sin(a)} L${cx + 900 * Math.cos(z)} ${cy + 900 * Math.sin(z)}Z" fill="${c2}"/>`; }).join("");
  const A = `<svg viewBox="0 0 394 406"><rect width="394" height="406" fill="#f3b13c"/>${rays("", "#e98e24", 197, 250)}<circle cx="197" cy="250" r="96" fill="#fff0c4"/><g fill="#8c1f3a"><path d="M0 406V300h34v-46h40v60h18v-96h30v-30l12-22 12 22v30h10v82h30V196h44v110h20v-66h38v48h26v-70l18-16 18 16v64h44v118Z"/></g><g fill="#f3b13c">${Array.from({ length: 46 }, (_, i) => `<rect x="${12 + (i * 83) % 372}" y="${318 + (i * 37) % 74}" width="6" height="9"/>`).join("")}</g></svg>`;
  const B = `<svg viewBox="0 0 394 406"><rect width="394" height="406" fill="#12355f"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 394}" cy="${(i * 53) % 190}" r="${1 + i % 3 * .7}" fill="#dff3ff"/>`).join("")}<path d="M-10 150 C80 80 140 190 230 110 S380 120 410 70 V150 C330 200 270 170 200 210 S60 190 -10 230Z" fill="#46d6a4" opacity=".55"/><path d="M0 330 L70 262 L128 226 L176 196 L214 190 L262 214 L322 262 L394 310 V406 H0Z" fill="#0a1d3a"/><path d="M128 226 L176 196 L214 190 L262 214 L240 222 L216 208 L196 228 L172 214Z" fill="#eaf7ff"/><path d="M0 352 H394 V406 H0Z" fill="#1d6a8f"/><path d="M90 366h70l-12 14h-46Z M124 364V322l28 40Z" fill="#fff"/></svg>`;
  [[170, A, "Melbourne", 0, "#8c1f3a", "Limelight", 60, 18], [742, B, "HOBART", 1, "#fff", "Anton", 92, 14]].forEach(([x, art, t, i, col, f, fs, ty]) => {
    const win = i === 1, dim = R && !win;
    body += `<div class="poster" style="left:${x}px;${R && win ? "box-shadow:0 0 90px rgba(255,214,130,.75),0 22px 36px rgba(0,0,0,.5);transform:scale(1.03)" : ""}${dim ? "filter:grayscale(.75) brightness(.55)" : ""}"><div class="in">${art}<div class="t" style="top:${ty}px;font:400 ${fs}px/1.15 '${f}';color:${col}">${t}</div></div>
    <span class="chip abs" style="width:70px;height:70px;left:-36px;top:-36px">${answerChipSvg(i)}</span></div>`;
    if (R) body += `<div class="abs" style="left:${x - 14}px;top:${win ? 610 : 606}px;width:446px;height:66px;transform:rotate(-7deg);background:${win ? "linear-gradient(#ffe5a1,#e2ab46)" : "#efe9dc"};color:#2e071b;font:400 44px/70px 'Bebas Neue';letter-spacing:.14em;text-align:center;box-shadow:0 8px 16px rgba(0,0,0,.4)">${win ? "NOW SHOWING" : "CANCELLED"}</div>`;
  });
  body += `<div class="neon" style="left:626px;top:462px">or</div>`;
  if (R) body = body.replace(/<div class="neon".*?<\/div>/, "");
}
if (S === "odd-one-out") {
  name = "ODD ONE OUT"; felt = ["#f0b43c", "#dc9626", "#a9650f"]; rail = ["ROUND 5 OF 10", "SCIENCE & NATURE"]; okay = [1, 1, 1, 0]; answered = [3]; tnum = 14; time = 70;
  const xs = [194, 500, 806, 1112], names = ["Mercury", "Venus", "Pluto", "Mars"], hs = [340, 312, 372, 324], FL = 628;
  let w = ""; for (let i = 0; i < 9; i++) { const y = 196 + i * 48; w += `<path d="M0 ${y}H1310" stroke="#6b3a04" stroke-width="${i % 2 ? 1.5 : 3.5}" opacity="${i % 2 ? .28 : .45}"/>`; if (i % 2 === 0) w += `<text x="18" y="${y - 8}" font-family="Archivo Black" font-size="21" fill="#6b3a04" opacity=".75">${6 - i / 2}</text>`; }
  body = svg(1600, 900, `<defs><linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3bd" stop-opacity=".25"/></linearGradient><linearGradient id="fl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8a4c0b"/><stop offset="1" stop-color="#5f3206"/></linearGradient></defs>${w}<rect x="0" y="${FL}" width="1600" height="280" fill="url(#fl)"/>`); window.WALL = body; body = svg(1600, 900, `
  ${(R ? [2] : [0, 1, 2, 3]).map((i) => `<path d="M${xs[i] - 26} -260 H${xs[i] + 26} L${xs[i] + 142} ${FL + 24} H${xs[i] - 142}Z" fill="url(#b)" opacity="${R ? .95 : .38}"/>`).join("")}
  ${xs.map((x, i) => `<ellipse cx="${x}" cy="${FL + 26}" rx="112" ry="17" fill="#2b1500" opacity=".38"/>`).join("")}`);
  body += `<div class="abs" style="left:0;width:1310px;top:104px;text-align:center;font:400 50px/1 'Archivo Black';color:#331a02">${R ? "It was Pluto" : "Which one doesn’t belong?"}</div>`;
  const eye = [["M-14 -4", 0], [0, 0]];
  xs.forEach((x, i) => { const lit = R && i === 2, d = R && !lit, sz = lit ? 268 : 236, top = FL + 30 - sz - (lit ? -10 : 0);
    const mood = R ? (lit ? 1 : 2) : [0, 3, 1, 2][i];
    const face = `<g fill="#fff"><circle cx="39" cy="43" r="4.6"/><circle cx="61" cy="43" r="4.6"/></g><g fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round">${["M32 34h13M55 34h13M42 60h16", "M32 31l12 5M68 31l-12 5M41 62q9 -7 18 0", "M33 35q6 -5 12 0M55 35q6 -5 12 0M40 56q10 9 20 0", "M32 34h12M56 30l12 -2M43 59q8 5 15 -2"][mood].split("M").slice(1).map((p) => `<path d="M${p}"/>`).join("")}</g>`;
    body += `<div class="abs" style="left:${x - sz / 2}px;top:${top - 88}px;width:${sz}px;height:${sz}px;filter:drop-shadow(0 12px 14px rgba(60,30,0,.45)) ${d ? "brightness(.6) saturate(.6)" : ""}">${chipSvg(ANSWER_COLORS[i], face)}</div>
    <svg class="abs" style="left:${x - 118}px;top:${FL - 92}px;width:236px;height:60px" viewBox="0 0 236 60"><path d="M22 54 L70 6M214 54 L166 6" stroke="#f5ead0" stroke-width="3" opacity=".9"/></svg>
    <div class="plac" style="left:${x - 118}px;top:${FL - 44}px;${lit ? "background:#c8202b;transform:scale(1.08)" : d ? "filter:brightness(.65)" : ""}">${names[i]}<small>SUSPECT ${"ABCD"[i]}</small></div>`; });
  if (R) body += `<div class="abs" style="left:0;width:1310px;top:166px;text-align:center;font-weight:700;font-size:23px;color:#4a2703">The rest are planets; Pluto is a dwarf planet.</div>`;
}
if (S === "close-call") {
  name = "CLOSE CALL"; felt = ["#2c68c9", "#164392", "#0a2456"]; rail = ["ROUND 2 OF 8", "HISTORY"]; okay = [1, 1, 0, 0]; answered = [0, 2, 3]; tnum = 18; time = 62;
  const cx = 965, cy = 436, r = 318, rings = [["#f7f4ea", 1], ["#1b1f2b", .8], ["#2f86d8", .6], ["#d9252e", .4], ["#ffcf3f", .2]];
  body = svg(1600, 900, `<defs><filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="20" stdDeviation="18" flood-color="#04102c" flood-opacity=".6"/></filter></defs><g filter="url(#ds)">${rings.map(([c, k]) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="${c}"/>`).join("")}</g>${[.9, .7, .5, .3, .1].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="${i === 1 ? "#fff" : "#1b1f2b"}" stroke-width="1.5" opacity=".45"/>`).join("")}
   ${R ? [[20, .9], [15, .7], [10, .5], [5, .3]].map(([t, k]) => `<text x="${cx}" y="${cy + r * k + 6}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="16" fill="${k === .9 ? "#1b1f2b" : "#fff"}">${t}</text>`).join("") : ""}
   <g stroke="#ff3b30" stroke-width="5" fill="none"><circle cx="${cx}" cy="${cy}" r="30"/><path d="M${cx - 54} ${cy}h38M${cx + 16} ${cy}h38M${cx} ${cy - 54}v38M${cx} ${cy + 16}v38"/></g>`);
  if (!R) {
    body += `<div class="cc-q">In what year was the Eiffel Tower completed?</div>` + svg(1600, 900, `<g transform="translate(70 470)"><path d="M0 40H500" stroke="#fff" stroke-width="4"/>${Array.from({ length: 31 }, (_, i) => `<path d="M${i * 500 / 30} 40v${i % 10 ? 12 : 30}" stroke="#fff" stroke-width="${i % 10 ? 2 : 4}"/>`).join("")}${[1800, 1850, 1900, 1950].map((y, i) => `<text x="${i * 500 / 3}" y="106" text-anchor="${i ? i === 3 ? "end" : "middle" : "start"}" font-family="Anton" font-size="34" fill="#ffcf3f">${y}</text>`).join("")}</g>`) + `<div class="why" style="left:70px;top:612px;width:500px">Dial in your year on your phone.</div>`;
  } else {
    body += `<div class="cc-q" style="font-size:30px;width:500px">In what year was the Eiffel Tower completed?</div><div class="cc-n" style="top:262px">1889</div><div class="why" style="left:70px;top:494px;width:470px"><b style="font-size:27px">Ann was closest, one year off.</b></div>`;
    [[1, 1890, 1, 205], [0, 1885, 4, -20], [3, 1900, 11, 128], [2, 1872, 17, -130]].forEach(([i, y, off, a]) => { const d = r * (off / 20 * .8 + .1), x = cx + d * Math.cos(a * Math.PI / 180), yy = cy + d * Math.sin(a * Math.PI / 180);
      body += `<div class="abs" style="left:${x - 33}px;top:${yy - 33}px;z-index:3">${pc(i, 66)}</div><div class="tagc" style="${i === 1 ? `right:${1600 - x + 26}px;padding-right:18px` : `left:${x + 26}px;padding-left:18px`};top:${yy - 18}px;z-index:2">${y}</div>`; });
  }
}
// Kevin 2026-12-23: the stage was crowding the screen, so it sits smaller with empty space round it. Leaders unchanged.
const K = { timeline: [.82, 655, 452], "one-take": [.8, 681, 440], "lie-detector": [.8, 645, 432], "double-bill": [.8, 665, 440], "odd-one-out": [.8, 653, 628], "close-call": [.8, 677, 437] }[S];
body = (S === "odd-one-out" ? window.WALL : "") + `<div class="abs" style="inset:0;transform-origin:${K[1]}px ${K[2]}px;transform:scale(${K[0]})">${body}</div>`;
document.getElementById("tv").style.setProperty("--felt", `radial-gradient(ellipse 85% 80% at 44% 44%, ${felt[0]} 0%, ${felt[1]} 55%, ${felt[2]} 100%)`);
document.getElementById("tv").innerHTML = `<svg class="grain"><filter id="nz"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .9 0 0 0 0"/></filter><rect width="1600" height="900" filter="url(#nz)" opacity=".5"/></svg>${body}
<div class="abs" style="left:0;right:0;top:0;height:82px;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,${S === "odd-one-out" ? ".5" : "0"}))"></div>
<div class="top"><i class="bk"></i><img src="/site/brand/dice.svg"><span class="w">THE <b>GAMES ROOM</b></span><span class="g">${name}</span><span class="me">${playerChipSvg(pl[0][1], pl[0][2])}</span></div>
<div class="lead"><h4 ${S === "odd-one-out" ? 'style="color:#331a02"' : ""}>LEADERS</h4>${leads.map((v, i) => `<div class="cap" ${S === "odd-one-out" ? 'style="background:rgba(45,22,0,.78)"' : ""}>${pc(i, 40)}${pl[i][0]}${extraLead ? `<span class="lv" style="width:auto;height:auto">${[0, 1, 2].map((k) => `<i class="${k < extraLead[i] ? "" : "d"}"></i>`).join("")}</span>` : `<b>${v}</b>`}</div>`).join("")}</div>
<div class="rail"><div class="l">${rail[0]}</div><div class="m">${rail[1]}</div><div class="r">${R ? "" : `<i style="--p:${time}%"></i>${tnum}`}</div></div>
<div class="who">${pl.map((_, i) => `<span class="${R || answered.includes(i) ? "" : "off"}">${playerChipSvg(pl[i][1], pl[i][2])}${R ? `<u class="${okay[i] ? "" : "x"}">${okay[i] ? "✓" : "✕"}</u>` : ""}</span>`).join("")}</div>`;
document.fonts.ready.then(() => (document.body.dataset.ready = 1));
