// CAPITALI$M in gold: concepts, each an SVG on the hub logo canvas (604 x 388, transparent).
const W = require("./word.json");
let uid = 0;
// The word as one group. x = centre, y = middle of the caps, w = width.
const word = (cx, cy, w, fill, extra = "") => {
  const k = w / W.w; // the $ line overhangs the caps by 13 of 100 and is 11 wide
  return `<g transform="translate(${cx - w / 2} ${cy - 50 * k}) scale(${k})" fill="${fill}" ${extra}><path d="${W.d}"/><rect x="${W.s - 5.5}" y="-14" width="11" height="128"/></g>`;
};
const grad = (id, stops, dir = "0 0 0 1") => { const [a, b, c, d] = dir.split(" "); return `<linearGradient id="${id}" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`; };
const DEF = (u) => [
  grad("foil" + u, [[0, "#fdebb9"], [.2, "#efcf88"], [.5, "#d2a354"], [.62, "#bd8a3e"], [.8, "#d9ae62"], [1, "#f3d898"]], "0 0 .35 1"),
  grad("front" + u, [[0, "#f6db98"], [.35, "#dcb163"], [.75, "#bb8638"], [1, "#a06d28"]]),
  grad("top" + u, [[0, "#d8ac5d"], [.45, "#fff3cd"], [.6, "#fbe5ac"], [1, "#dcb163"]], "0 .2 1 0"),
  grad("ink" + u, [[0, "#1d1003"], [1, "#3b2408"]]),
  grad("text" + u, [[0, "#fbe7b4"], [.45, "#e2c07f"], [.55, "#a87a35"], [1, "#f2d58e"]]),
  grad("rim" + u, [[0, "#fff1c4"], [.3, "#e0b667"], [.55, "#9c6d2b"], [.75, "#d9ac5c"], [1, "#fbe3a6"]], "0 0 1 1"),
  grad("coin" + u, [[0, "#fff4cc"], [.22, "#f4d892"], [.5, "#c99a4c"], [.72, "#9c7031"], [1, "#e3be74"]]),
  grad("pol" + u, [[0, "#fffbe8"], [.5, "#ffe9ae"], [1, "#f2cd7c"]]),
  grad("deep" + u, [[0, "#c9963f"], [.5, "#ab7829"], [1, "#8c5d1c"]]),
].join("");
// stamped into metal: a light lower lip, then the dark letters
const stamped = (cx, cy, w, u, lip = 1.7) => word(cx, cy + lip, w, "#ffeebc", 'opacity=".85"') + word(cx, cy, w, `url(#ink${u})`);
const svg = (body) => { const u = "g" + ++uid; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 604 388" width="604" height="388"><defs>${DEF(u)}</defs>${body(u)}</svg>`; };
// trapezoid ingot front with soft corners
const poly = (pts, rr) => pts.map((p, i) => { const r = rr[i]; const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; const to = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * r / d, p[1] + (q[1] - p[1]) * r / d]; }; const s = to(a), e = to(b); return `${i ? "L" : "M"}${s} Q${p} ${e}`; }).join(" ") + "Z";
const coins = (base, u, k = 1) => { // same five wobbly stacks as the live logo
  const cw = 56 * k, ch = 13 * k, st = 15.6 * k; let o = "";
  [[-141, 4], [-70, 7], [0, 5], [71, 9], [142, 6]].forEach(([x, n], s) => { for (let i = 0; i < n; i++) { const dx = i ? [2.6, -2.4, 1.4, -1.8][(i + s) % 4] * k : 0, X = 302 + x * k + dx - cw / 2, Y = base - ch - i * st;
    o += `<rect x="${X}" y="${Y}" width="${cw}" height="${ch}" rx="${4 * k}" fill="url(#coin${u})"/>`; for (let t = 1; t < 12; t++) o += `<rect x="${X + t * cw / 12 - .5}" y="${Y + 3 * k}" width="1.1" height="${ch - 6 * k}" fill="#6b4a1a" opacity=".8"/>`; } });
  return o; };
const cut = (x, y, w, h, r, cx, cy, ww, u) => `<mask id="m${u}"><rect width="604" height="388" fill="#fff"/>${word(cx, cy, ww, "#000")}</mask><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#foil${u})" mask="url(#m${u})"/>`;

const L = [
  ["The gold bar", "A real bullion bar, with the name stamped into the front.", (u) => {
    const T = 132, B = 288;
    return `<path d="${poly([[82, 90], [522, 90], [562, T + 1], [42, T + 1]], [6, 6, .1, .1])}" fill="url(#top${u})"/>
      <path d="${poly([[42, T], [562, T], [592, B], [12, B]], [.1, .1, 9, 9])}" fill="url(#front${u})"/>
      <path d="M43 ${T + .6}H561" stroke="#fff6d6" stroke-width="2.4" stroke-linecap="round"/>
      ${stamped(302, 211, 474, u)}`; }],
  ["The gold rectangle", "Flat gold foil with the name cut right out, like the dice in your main logo.", (u) => cut(16, 128, 572, 132, 10, 302, 194, 506, u)],
  ["The minted bar", "A collector's bar: raised rim, stamped name, small print.", (u) => {
    const t = (y, s, txt, ls) => `<text x="${302 + ls / 2}" y="${y}" text-anchor="middle" font-family="Open Sans" font-weight="700" font-size="${s}" letter-spacing="${ls}" fill="#2c1a05">${txt}</text>`;
    return `<rect x="16" y="86" width="572" height="216" rx="24" fill="url(#rim${u})"/><rect x="28" y="98" width="548" height="192" rx="15" fill="#7d5219"/><rect x="29.5" y="100.5" width="545" height="189" rx="14" fill="url(#foil${u})"/>
      ${stamped(302, 194, 484, u)}${t(135, 17, "THE BANK OF GREEDWICH", 5)}${t(269, 17, "999.9 FINE GREED", 5)}`; }],
  ["The gold frame", "The writing stays gold, exactly as it is, inside a gold border.", (u) =>
    `<rect x="16" y="122" width="572" height="144" rx="12" fill="url(#rim${u})"/><rect x="26" y="132" width="552" height="124" rx="6" fill="#0c0b0c"/><rect x="32" y="138" width="540" height="112" rx="3" fill="none" stroke="#c99a4c" stroke-width="1.6"/>${word(302, 194, 486, `url(#text${u})`)}`],
  ["Coins on the bar", "Your coin stacks stay, standing on the gold rectangle.", (u) => coins(209, u, 1) + cut(16, 212, 572, 124, 10, 302, 274, 506, u)],
  ["Raised gold letters", "Bright polished letters standing up off a deeper gold bar.", (u) =>
    `<rect x="16" y="122" width="572" height="144" rx="12" fill="url(#rim${u})"/><rect x="24" y="130" width="556" height="128" rx="7" fill="url(#deep${u})"/>${word(302, 198, 496, "#4a2c08", 'opacity=".9"')}${word(302, 194, 496, `url(#pol${u})`)}`],
];
module.exports = { L, svg, word, stamped, coins, cut, poly, grad };
