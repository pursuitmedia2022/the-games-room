// The words and buttons over the 3D picture (TV and phone).
import { playerChipSvg } from "/site/js/lib/chips.js";
import { AVATARS } from "/site/js/data/avatars.js";
const av = (n) => AVATARS.find((a) => a.n === n)?.id;
export const PL = [["Kevin", "#1f6fe5", av("Shades")], ["Ann", "#e0262f", av("Poppy")]];
export const chip = (i) => playerChipSvg(PL[i][1], PL[i][2]);
const LEN = [5, 4, 3, 3, 2];
export const captain = (i, on, sunk = []) => `<div class="cp${on ? " on" : ""}"><span class="c">${chip(i)}</span><div><b>${PL[i][0]}</b><div class="fl">${LEN.map((n, k) => `<i class="${sunk.includes(k) ? "x" : ""}">${"<u></u>".repeat(n)}</i>`).join("")}</div></div></div>`;
export const at = (x, y, inner, st = "", id = "") => `<div class="abs" ${id ? `id="${id}"` : ""} style="left:${x}px;top:${y}px;${st}">${inner}</div>`;
export const labels = (g) => g ? g.cols.map(([x, y], i) => `<div class="lab" style="left:${x}px;top:${y}px">${i + 1}</div>`).join("") + g.rows.map(([x, y], i) => `<div class="lab" style="left:${x}px;top:${y}px">${"ABCDEFGHIJ"[i]}</div>`).join("") : "";
export const shell = (l, m, r) => `<div class="top"><i class="bk"></i><img src="/site/brand/dice.svg"><span class="w">THE <b>GAMES ROOM</b></span><span class="g">BROADSIDE</span><span class="me">${chip(0)}</span></div><div class="rail"><span>${l}</span><span>${m}</span><span>${r}</span></div>`;
const IC = { spy: `<g fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="13" cy="13" r="8.5"/><path d="M19.5 19.5 L27 27" stroke-linecap="round" stroke-width="4"/></g>`, row: `<g fill="currentColor">${[4, 11.5, 19, 26.5].map((x) => `<circle cx="${x}" cy="15" r="3.3"/>`).join("")}</g>`, chain: `<g fill="currentColor"><circle cx="6" cy="8" r="4.6"/><circle cx="24" cy="22" r="4.6"/><path d="M8 9.6 L22 20.4" stroke="currentColor" stroke-width="2.4" stroke-dasharray="3.5 2.4"/></g>` };
export const phone = (look, g) => { const bot = Math.max(...g.corners.map((p) => p[1])); return `<div class="pt"><img src="/site/brand/dice.svg"><i></i></div>` + at(30, 104, `<div class="k">YOUR SHOT</div><div class="pq">Take aim at Ann’s fleet</div>`) + (look === "table" ? "" : labels(g))
  + at(30, bot + 34, `<div class="k" style="margin-bottom:10px${look === "table" ? ";color:#3c1e0c" : ""}">BIG GUNS LOADED</div><div style="display:flex;gap:10px">${[["row", "Broadside"], ["spy", "Spyglass"], ["chain", "Chain shot"]].map(([k, t], i) => `<div class="sp${i ? "" : " on"}"><svg viewBox="0 0 31 30">${IC[k]}</svg>${t}</div>`).join("")}</div>`, "width:330px") + at(30, bot + 172, "FIRE!", "width:330px").replace('class="abs"', 'class="abs fire"'); };
