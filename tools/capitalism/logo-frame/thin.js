// Scooped (3) and stepped (2) frames with a thinner outer border. b = border thickness (first round was 9).
const { svg, step, scoop, ink, T, R } = require("./frames.js"), { word } = require("./logos.js");
const gap = 8;
const sc = (b) => (u) => { const g = b + gap; return `${ink(u)}<path d="${scoop(16, 114, 572, 160, 26)}" fill="${R(u)}"/><path d="${scoop(16 + b, 114 + b, 572 - 2 * b, 160 - 2 * b, 26)}" fill="url(#blk${u})"/><path d="${scoop(16 + g, 114 + g, 572 - 2 * g, 160 - 2 * g, 26)}" fill="none" stroke="#c99a4c" stroke-width="1.8"/>${word(302, 194, 480, T(u))}`; };
const st = (b) => (u) => { const g = b + gap; return `${ink(u)}<path d="${step(16, 112, 572, 164, 12)}" fill="${R(u)}"/><path d="${step(16 + b, 112 + b, 572 - 2 * b, 164 - 2 * b, 12)}" fill="url(#blk${u})"/><path d="${step(16 + g, 112 + g, 572 - 2 * g, 164 - 2 * g, 12)}" fill="none" stroke="#c99a4c" stroke-width="1.8"/>${word(302, 194, 484, T(u))}`; };
module.exports = { svg, L: [
  ["3. Scooped, as you saw it", "The original thickness, for comparison.", sc(9)], ["2. Stepped, as you saw it", "The original thickness, for comparison.", st(9)],
  ["3A. Slightly thinner", "About a third off the outer border.", sc(6)], ["2A. Slightly thinner", "About a third off the outer border.", st(6)],
  ["3B. Thinner again", "Under half the original.", sc(4)], ["2B. Thinner again", "Under half the original.", st(4)]] };
