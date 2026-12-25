// Shared bits for the Sketchbook variation mocks (2026-12-13).
export const P = [{ n: "Ann", c: "#e23b3b" }, { n: "Bea", c: "#2f7de1" }, { n: "Cal", c: "#2fa84f" }, { n: "Dan", c: "#9b4de0" }, { n: "Eve", c: "#f08a24" }];
export const INKS = ["#1d1d22", "#e23b3b", "#f08a24", "#f0c419", "#2fa84f", "#2f7de1", "#9b4de0", "#8a5a34", "#f48fb1"];
export const pchip = (p, s = 40) => `<svg class="pc" width="${s}" height="${s}" viewBox="0 0 100 100" style="flex:none"><circle cx="50" cy="50" r="48" fill="${p.c}"/><circle cx="50" cy="50" r="42" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="13 9"/><circle cx="50" cy="50" r="31" fill="${p.c}" stroke="rgba(0,0,0,.35)" stroke-width="2"/><text x="50" y="62" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="34" fill="#fff">${p.n[0]}</text></svg>`;
export const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, "0")).join(""); };
let uid = 0;
/** A proper wax crayon pointing left: worn cone tip, paper wrapper with wavy bands + oval label, wax sheen. In a (L x W) box. */
export function crayon(c, L = 220, W = 28, label = "DOODLE") {
  const id = "cr" + uid++, t = W * 1.05, dk = shade(c, -0.28), lt = shade(c, 0.35);
  const wav = (x) => `M${x} 0 ${Array.from({ length: 6 }, (_, i) => `Q${x + (i % 2 ? 2.4 : -2.4)} ${(i + .5) * W / 6} ${x} ${(i + 1) * W / 6}`).join(" ")}`;
  const w0 = t + 16, w1 = L - 12;
  return `<g><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".3" stop-color="${c}"/><stop offset=".75" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></linearGradient>
    <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs>
    <path d="M${t} 1 L5 ${W / 2 - 3.5} Q1.5 ${W / 2} 5 ${W / 2 + 3.5} L${t} ${W - 1} Z" fill="url(#${id}t)"/>
    <path d="M5 ${W / 2 - 3.5} Q1.5 ${W / 2} 5 ${W / 2 + 3.5}" stroke="${dk}" stroke-width="1.4" fill="none"/>
    <rect x="${t - 1}" y="0" width="${L - t + 1}" height="${W}" rx="3" fill="url(#${id})"/>
    <rect x="${t - 1}" y="0" width="5" height="${W}" fill="${dk}" opacity=".35"/>
    <path d="${wav(w0)} L${w1} ${W} ${wav(w1).replace("M", "L").replace(/Q([\d.-]+) ([\d.]+) ([\d.-]+) ([\d.]+)/g, "Q$1 $2 $3 $4")} L${w1} 0 Z" fill="url(#${id})"/>
    <path d="${wav(w0)}" stroke="#141414" stroke-width="2.4" fill="none"/><path d="${wav(w0 + 6)}" stroke="#141414" stroke-width="1.2" fill="none"/>
    <path d="${wav(w1)}" stroke="#141414" stroke-width="2.4" fill="none"/><path d="${wav(w1 - 6)}" stroke="#141414" stroke-width="1.2" fill="none"/>
    <ellipse cx="${(w0 + w1) / 2}" cy="${W / 2}" rx="${Math.min(W * 1.5, (w1 - w0) * .3)}" ry="${W * .34}" fill="#141414"/>
    <text x="${(w0 + w1) / 2}" y="${W / 2 + W * .14}" text-anchor="middle" font-family="Open Sans" font-weight="800" font-size="${W * .36}" letter-spacing="1" fill="${lt}">${label}</text>
    <rect x="${t + 2}" y="${W * .14}" width="${L - t - 8}" height="${W * .1}" rx="${W * .05}" fill="#fff" opacity=".28"/>
  </g>`;
}
/** Free-standing crayon svg at x,y rotated r. */
export const crayonAt = (x, y, c, r = 0, L = 200, W = 28) => `<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${r}deg);filter:drop-shadow(0 6px 6px rgba(0,0,0,.45));overflow:visible" width="${L}" height="${W}" viewBox="0 0 ${L} ${W}">${crayon(c, L, W)}</svg>`;
/** Upright crayon (tip up) for a box. */
export const crayonUp = (c, L = 120, W = 28, on = false) => `<svg width="${W}" height="${L}" viewBox="0 0 ${W} ${L}" style="overflow:visible;display:block${on ? ";filter:drop-shadow(0 0 6px rgba(255,255,255,.9))" : ""}"><g transform="translate(${W} 0) rotate(90)">${crayon(c, L, W, "")}</g></svg>`;

export const S = [
  ["#2f7de1", 12, "M90 640 q45 -28 90 0 t90 0 t90 0 t90 0 t90 0 t90 0 t90 0 t90 0 t90 0"],
  ["#2f7de1", 10, "M150 700 q40 -22 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"],
  ["#8a5a34", 12, "M360 640 Q380 590 430 600 L580 600 Q630 585 650 640"],
  ["#1d1d22", 12, "M438 600 L462 262 L538 262 L562 600"],
  ["#e23b3b", 30, "M455 500 L545 500"], ["#e23b3b", 30, "M461 390 L539 390"],
  ["#1d1d22", 10, "M484 600 V548 Q500 530 516 548 V600"],
  ["#1d1d22", 12, "M448 262 V200 H552 V262"], ["#1d1d22", 12, "M436 200 L500 148 L564 200"],
  ["#f0c419", 22, "M468 230 H532"],
  ["#f0c419", 12, "M565 222 L770 160"], ["#f0c419", 12, "M565 240 L770 300"],
  ["#f0c419", 12, "M435 222 L230 160"], ["#f0c419", 12, "M435 240 L230 300"],
  ["#1d1d22", 6, "M760 96 q14 -14 28 0 q14 -14 28 0"], ["#1d1d22", 6, "M820 140 q10 -10 20 0 q10 -10 20 0"],
];
/** Crayon-textured strokes (rough wax edge) via an SVG turbulence filter. */
export const draw = (part = 1, crayony = true) => { const n = Math.round(S.length * part), id = "wx" + uid++;
  return `<svg viewBox="0 0 1000 750" style="position:absolute;inset:0;width:100%;height:100%">${crayony ? `<defs><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6"/><feComposite operator="in" in2="SourceGraphic" result="d"/></filter></defs>` : ""}
    <g ${crayony ? `filter="url(#${id})"` : ""}>${S.slice(0, n).map(([c, w, d]) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</g></svg>`; };
export const MASK = "_____H___E";
export const GUESS = [[1, "boat", ""], [2, "tower", "close"], [3, "candle", ""], [4, "lightouse", "close"], [1, "castle", ""]];
export const splat = (x, y, s, c, r = 0) => `<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)" width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 18 C60 4 70 24 78 20 C92 14 86 36 92 44 C100 56 80 60 84 72 C88 88 66 80 58 90 C48 100 44 82 32 86 C16 92 22 72 12 66 C0 58 18 50 12 38 C6 22 28 30 32 20 C36 8 44 26 50 18 Z" fill="${c}" opacity=".85"/><circle cx="96" cy="20" r="4" fill="${c}"/><circle cx="8" cy="88" r="5" fill="${c}"/></svg>`;
export const tape = (x, y, r, w = 110) => `<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;height:30px;background:rgba(244,232,190,.82);transform:rotate(${r}deg);box-shadow:0 1px 3px rgba(0,0,0,.2)"></div>`;
