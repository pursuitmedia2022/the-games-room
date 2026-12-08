/* Shared drawing helpers for qpics.js and qpics2.js (same conventions as comic.js motifs). */
export const BASE = { red: "#e0402f", yellow: "#ffd23f", blue: "#3d7fd1", sky: "#9fd3f0", cream: "#fff6d8", green: "#3fae6a", orange: "#f28c28",
  purple: "#8a5cc7", pink: "#f27fb2", grey: "#b9b9be", dark: "#2a2a30", brown: "#9a6234", white: "#ffffff", gold: "#f2c23a", teal: "#2fb3a0" };
export const ring = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
export const star = (cx, cy, r, k = 5, inner = .45) => "M" + Array.from({ length: k * 2 }, (_, i) => { const a = Math.PI * i / k - Math.PI / 2, rr = i % 2 ? r * inner : r; return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(" L") + " Z";
export const twinkle = (x, y, k) => `M${x} ${y - k} l0 ${2 * k} M${x - k} ${y} l${2 * k} 0`;
export const T = (x, y, s, fill, txt, extra = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Open Sans','Segoe UI',Arial,sans-serif" font-weight="700" font-size="${s}" fill="${fill}" ${extra}>${txt}</text>`;

/* Scenes that fill a rectangle get cut to a soft oval instead (Kevin: no square edges). */
export const oval = (id, ln, body, rx = 128, ry = 106) => `<clipPath id="qo-${id}"><ellipse rx="${rx}" ry="${ry}"/></clipPath><g clip-path="url(#qo-${id})">${body}</g><ellipse rx="${rx}" ry="${ry}" ${ln(6)}/>`;
/* Shared little pieces */
export const leaf = (o, C, x, y, r, s = 1) => `<path d="M0 0 Q10 -12 24 0 Q10 12 0 0 Z" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" ${o(C.green, 3)}/>`;
export const crow = (o, C, x, y, s = 1, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})"><path d="M-24 4 L-56 20 L-52 8 L-58 2 Z" ${o(C.dark, 4)}/><ellipse cx="-4" cy="0" rx="26" ry="16" ${o(C.dark, 4)}/><path d="M-22 -4 Q0 -16 16 -4 Q4 10 -30 10 Z" ${o(C.grey, 3)}/>
  <circle cx="20" cy="-12" r="11" ${o(C.dark, 4)}/><path d="M29 -14 L42 -9 L29 -6 Z" ${o(C.gold, 3)}/><circle cx="23" cy="-14" r="2.6" fill="#fff"/><path d="M-6 16 L-8 28 M4 16 L4 28" ${o("none", 4)}/></g>`;
