// Six takes on "4. The gold frame" (gold writing on black inside a gold border)
const { svg, word, coins, poly, grad } = require("./logos.js");
const T = (u) => `url(#text${u})`, R = (u) => `url(#rim${u})`;
const ink = (u) => `<defs>${grad("blk" + u, [[0, "#1b191b"], [1, "#070607"]])}</defs>`;
// rectangle outlines, inset by d: stepped (deco) and scooped corners
const step = (x, y, w, h, s) => `M${x + 2 * s} ${y}H${x + w - 2 * s}V${y + s}H${x + w - s}V${y + 2 * s}H${x + w}V${y + h - 2 * s}H${x + w - s}V${y + h - s}H${x + w - 2 * s}V${y + h}H${x + 2 * s}V${y + h - s}H${x + s}V${y + h - 2 * s}H${x}V${y + 2 * s}H${x + s}V${y + s}H${x + 2 * s}Z`;
const scoop = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 0 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 0 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 0 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 0 ${x + r} ${y}Z`;
const L = [
  ["The clean frame", "One gold border, no inner line, and the biggest writing.", (u) => `${ink(u)}<rect x="16" y="117" width="572" height="154" rx="14" fill="${R(u)}"/><rect x="26" y="127" width="552" height="134" rx="6" fill="url(#blk${u})"/>${word(302, 194, 508, T(u))}`],
  ["Stepped corners", "Art deco steps in each corner, like a 1920s bank.", (u) => `${ink(u)}
    <path d="${step(16, 112, 572, 164, 12)}" fill="${R(u)}"/><path d="${step(25, 121, 554, 146, 12)}" fill="url(#blk${u})"/><path d="${step(33, 129, 538, 130, 12)}" fill="none" stroke="#c99a4c" stroke-width="2"/>${word(302, 194, 480, T(u))}`],
  ["Scooped corners", "Rounded bites out of the corners, like an old share certificate.", (u) => `${ink(u)}
    <path d="${scoop(16, 114, 572, 160, 26)}" fill="${R(u)}"/><path d="${scoop(25, 123, 554, 142, 25)}" fill="url(#blk${u})"/><path d="${scoop(33, 131, 538, 126, 25)}" fill="none" stroke="#c99a4c" stroke-width="2"/>${word(302, 194, 476, T(u))}`],
  ["The heavy frame", "A thick bevelled gold frame, lit from the top.", (u) => {
    const x = 16, y = 108, w = 572, h = 172, m = 11, b = 22, X = x + w, Y = y + h;
    const side = (a, c) => { // outer slope then inner slope on each side
      const q = (i, j) => ({ t: `${x + i} ${y + i}L${X - i} ${y + i}L${X - j} ${y + j}L${x + j} ${y + j}`, b: `${x + i} ${Y - i}L${X - i} ${Y - i}L${X - j} ${Y - j}L${x + j} ${Y - j}`, l: `${x + i} ${y + i}L${x + i} ${Y - i}L${x + j} ${Y - j}L${x + j} ${y + j}`, r: `${X - i} ${y + i}L${X - i} ${Y - i}L${X - j} ${Y - j}L${X - j} ${y + j}` });
      return Object.entries(q(a, a + m)).map(([k, d]) => `<path d="M${d}Z" fill="${c[k]}" stroke="${c[k]}" stroke-width=".6"/>`).join(""); };
    return `${ink(u)}${side(0, { t: "#fff0c2", l: "#ecca82", r: "#bd8a3e", b: "#96682a" })}${side(m, { t: "#a87633", l: "#bd8a3e", r: "#ecca82", b: "#f8e0a2" })}
      <rect x="${x + b}" y="${y + b}" width="${w - 2 * b}" height="${h - 2 * b}" fill="url(#blk${u})"/>${word(302, 194, 480, T(u))}`; }],
  ["The gold bar frame", "The frame takes the shape of a gold bar, a mix of ideas 1 and 4.", (u) => {
    const s = `fill="url(#blk${u})" stroke="${R(u)}" stroke-width="8" stroke-linejoin="round"`;
    return `${ink(u)}<path d="M88 94H516L558 136H46Z" ${s}/><path d="M46 136H558L586 286H18Z" ${s}/>${word(302, 213, 470, T(u))}`; }],
  ["Coins on the frame", "Your coin stacks stay, standing on top of the frame.", (u) => `${ink(u)}${coins(207, u)}
    <rect x="16" y="210" width="572" height="132" rx="11" fill="${R(u)}"/><rect x="25" y="219" width="554" height="114" rx="5" fill="url(#blk${u})"/>${word(302, 276, 496, T(u))}`],
];
module.exports = { L, svg, step, scoop, ink, T, R };
