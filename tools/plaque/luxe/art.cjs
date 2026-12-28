// node art.cjs outdir : draws each plaque's gold inlay mask, colour map and engraving as pictures (340x220 units, 5 px a unit)
const { chromium } = require('playwright');
const W = 340, H = 220, S = 5, out = process.argv[2];
const P = Math.PI, r1 = (n) => n.toFixed(2);
const SUITS = { s: 'M50 8C38 30 14 42 14 62c0 13 11 21 22 21 6 0 10-2 12-5-1 7-4 12-9 16h22c-5-4-8-9-9-16 2 3 6 5 12 5 11 0 22-8 22-21C86 42 62 30 50 8z', h: 'M50 88C30 70 10 56 10 34 10 20 21 10 33 10c8 0 14 4 17 10 3-6 9-10 17-10 12 0 23 10 23 24 0 22-20 36-40 54z', d: 'M50 6L84 50 50 94 16 50z', c: 'M50 8a17 17 0 0 0-16 23 17 17 0 1 0 7 30c-1 9-4 16-9 22h36c-5-6-8-13-9-22a17 17 0 1 0 7-30A17 17 0 0 0 50 8z' };
const suit = (k, x, y, s, c = '#fff') => `<path d="${SUITS[k]}" fill="${c}" transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 100})"/>`;
const rr = (i, r, w) => `<rect x="${i}" y="${i}" width="${W - 2 * i}" height="${H - 2 * i}" rx="${r}" fill="none" stroke="#fff" stroke-width="${w}"/>`;
const ln = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const four = (g) => `${g}<g transform="translate(${W} 0) scale(-1 1)">${g}</g><g transform="translate(0 ${H}) scale(1 -1)">${g}</g><g transform="translate(${W} ${H}) scale(-1 -1)">${g}</g>`;
const mask = (id, inner) => `<mask id="${id}"><rect width="${W}" height="${H}" fill="#fff"/>${inner}</mask>`;
// points at even steps round a rounded rectangle, with the direction of travel
function ring(i, r, n) {
  const w = W - 2 * i, h = H - 2 * i, segs = [[w - 2 * r], [r * P / 2], [h - 2 * r], [r * P / 2], [w - 2 * r], [r * P / 2], [h - 2 * r], [r * P / 2]].map((s) => s[0]);
  const L = segs.reduce((a, b) => a + b), pts = [];
  for (let k = 0; k < n; k++) { let t = (k + .5) / n * L, j = 0; while (t > segs[j]) t -= segs[j++];
    const x0 = i, y0 = i, x1 = W - i, y1 = H - i, arc = (cx, cy, a0) => { const a = a0 + t / r; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, a + P / 2]; };
    pts.push([() => [x0 + r + t, y0, 0], () => arc(x1 - r, y0 + r, -P / 2), () => [x1, y0 + r + t, P / 2], () => arc(x1 - r, y1 - r, 0), () => [x1 - r - t, y1, P], () => arc(x0 + r, y1 - r, P / 2), () => [x0, y1 - r - t, -P / 2], () => arc(x0 + r, y0 + r, P)][j]()); }
  return pts;
}
// ---- frames
function deco() { // sunburst corners, stepped fans, chevrons
  let rays = ''; for (let a = 0; a <= 90; a += 11.25) { const c = Math.cos(a * P / 180), s = Math.sin(a * P / 180); rays += ln(`M${12 + c * 9} ${12 + s * 9}L${12 + c * 33} ${12 + s * 33}`, 1.5); }
  const corner = `<path d="M12 12h8a8 8 0 0 1-8 8z" fill="#fff"/>` + rays + ln('M45.500 12A33.500 33.500 0 0 1 12 45.500', 1.6);
  const fan = (x, y, rot) => { let g = ''; for (const r of [4, 7.5, 11]) g += ln(`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`, 1.15); return `<g transform="translate(${x} ${y}) rotate(${rot})">${g}<circle cy="-1" r="1.400" fill="#fff"/></g>`; };
  let f = ''; for (let k = 0; k < 9; k++) { const x = 66 + k * 26; f += fan(x, 25.5, 0) + fan(x, H - 25.5, 180); } 
  for (let k = 0; k < 4; k++) { const y = 71 + k * 26; f += fan(25.5, y, -90) + fan(W - 25.5, y, 90); }
  return rr(6, 14, 3) + rr(10, 11, .9) + four(corner) + f + `<path d="M47 27H${W - 47}V31H${W - 31}V47H${W - 27}V${H - 47}H${W - 31}V${H - 31}H${W - 47}V${H - 27}H47V${H - 31}H31V${H - 47}H27V47H31V31H47Z" fill="#000" stroke="#fff" stroke-width="2.200"/>`;
}
function vine() { // running leaf scroll between two gold lines
  const leaf = (x, y, a, s) => `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)}) scale(${s})" d="M0 0C2-4 7-5 11-1C7 2 3 3 0 0Z" fill="#fff"/>`;
  const run = (n, len) => { let d = 'M0 0', g = ''; const st = len / n; for (let k = 0; k < n; k++) { const u = k % 2 ? 1 : -1, x = k * st; d += `Q${r1(x + st / 2)} ${u * 7} ${r1(x + st)} 0`; const cx = x + st / 2;
    g += leaf(cx - 2, u * 3.2, u * 38, .75) + leaf(cx - 2, u * 3.2, u * -150 , .55) + ln(`M${r1(cx - 4)} ${u * 2.800}q5 ${-u * 6.500} 8 ${-u * 2}q.6 ${u * 3} -2.400 ${u * 1.800}`, .9) + `<circle cx="${r1(cx + 3)}" cy="${-u * 5}" r="1.150" fill="#fff"/>`; } return ln(d, 1.1) + g; };
  const top = `<g transform="translate(44 18.500)">${run(6, 106)}</g>`, side = `<g transform="translate(18.500 44) rotate(90)">${run(4, 66)}</g>`;
  const med = (x, y, k) => `<circle cx="${x}" cy="${y}" r="13" fill="#000"/><circle cx="${x}" cy="${y}" r="11.500" fill="none" stroke="#fff" stroke-width="1.700"/>${suit(k, x, y, 14)}`;
  const c = 24;
  return rr(5.5, 15, 2.800) + rr(27.500, 5, 1.800) + rr(30.500, 3, .7) + four(top) + four(side) + `<g>${[[c, c, 's'], [W - c, c, 'h'], [c, H - c, 'd'], [W - c, H - c, 'c']].map((a) => med(...a)).join('')}</g>`
    + [[W / 2, 18.5], [W / 2, H - 18.5]].map(([x, y]) => `<path d="M${x} ${y - 8}l5 8-5 8-5-8z" fill="#fff"/>`).join('') + [[18.5, H / 2], [W - 18.5, H / 2]].map(([x, y]) => `<path d="M${x - 8} ${y}l8-5 8 5-8 5z" fill="#fff"/>`).join('');
}
function rope() { // twisted rope rim, beads, crossed lattice band
  let g = ''; for (const [x, y, a] of ring(7.5, 13, 164)) g += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="4.300" ry="1.700" transform="rotate(${r1(a * 180 / P + 48)} ${r1(x)} ${r1(y)})" fill="#fff"/>`;
  for (const [x, y] of ring(26.5, 5, 118)) g += `<circle cx="${r1(x)}" cy="${r1(y)}" r="1.450" fill="#fff"/>`;
  const oct = (x, y, k) => `<g transform="translate(${x} ${y})"><path d="M-13-6L-6-13H6L13-6V6L6 13H-6L-13 6Z" fill="#fff"/><path d="M-10.800-5L-5-10.800H5L10.800-5V5L5 10.800H-5L-10.800 5Z" fill="#000"/></g>${suit(k, x, y, 15)}`;
  const c = 25;
  return g + rr(12.800, 9, 1) + rr(30, 3, 1.700) + [[c, c, 's'], [W - c, c, 'h'], [c, H - c, 'd'], [W - c, H - c, 'c']].map((a) => oct(...a)).join('');
}
function vegas() { // two gold rails for the bulbs to sit between, little stars at the inner corners
  const star = (x, y, s) => { let d = ''; for (let k = 0; k < 16; k++) { const r = k % 2 ? s * .2 : k % 4 ? s * .5 : s, a = k * P / 8 - P / 2; d += `${k ? 'L' : 'M'}${r1(x + Math.cos(a) * r)} ${r1(y + Math.sin(a) * r)}`; } return `<path d="${d}Z" fill="#fff"/>`; };
  return rr(5.500, 15, 3) + rr(25.500, 7, 3) + rr(29.500, 4, .8) + '';
}
// calmer black and red ones (Kevin 2026-12-28: the first was "a little too detailed")
const STEP = `<path d="M47 23H${W - 47}V29H${W - 29}V47H${W - 23}V${H - 47}H${W - 29}V${H - 29}H${W - 47}V${H - 23}H47V${H - 29}H29V${H - 47}H23V47H29V29H47Z" fill="none" stroke="#fff" stroke-width="2.200"/>`;
const calmfans = () => { let g = ''; for (const a of [0, 22.5, 45, 67.5, 90]) { const c = Math.cos(a * P / 180), s = Math.sin(a * P / 180); g += ln(`M${14 + c * 7} ${14 + s * 7}L${14 + c * 24} ${14 + s * 24}`, 1.8); } return rr(6, 14, 3) + four(g + ln('M38 14A24 24 0 0 1 14 38', 1.8)) + ln(`M46 20H${W - 46}M46 ${H - 20}H${W - 46}M20 46V${H - 46}M${W - 20} 46V${H - 46}`, 1.8); };
const calmstep = () => rr(6, 14, 3) + STEP;
const calmline = () => { // thin frame with nested square corners, a small sunburst breaking the top and bottom line
  let g = ''; for (const a of [-60, -30, 0, 30, 60]) { const c = Math.sin(a * P / 180), k = Math.cos(a * P / 180); g += ln(`M${c * 6} ${-k * 6}L${c * 14.5} ${-k * 14.5}`, 1.8); }
  const sun = (y, r) => `<g transform="translate(${W / 2} ${y}) rotate(${r})">${g}<path d="M-4 0A4 4 0 0 1 4 0Z" fill="#fff"/></g>`;
  return rr(6, 14, 3) + four(ln(`M${W / 2 - 24} 20H40V29H29V40H20V${H / 2}M29 29H20V20H29V29`, 1.9)) + sun(27, 0) + sun(H - 27, 180); };
const FRAME = { calmfans, calmstep, calmline, lacquer: deco, pearl: vine, enamel: rope, vegas };
// ---- the middle of the lower plaque: a value on a sunburst
const value = (font, w = 800, calm = false) => { let g = ''; for (let a = 0; a < 360; a += 7.5) { const c = Math.cos(a * P / 180), s = Math.sin(a * P / 180), t = Math.min(138 / Math.abs(c || 1e-6), 78 / Math.abs(s || 1e-6)); g += ln(`M${170 + c * 30} ${110 + s * 30}L${r1(170 + c * t)} ${r1(110 + s * t)}`, .9); }
  if (calm) return `<path d="M84 110L104 82H236L256 110L236 138H104Z" fill="none" stroke="#fff" stroke-width="2.200"/><text x="170" y="123" text-anchor="middle" font-family="${font}" font-weight="${w}" font-size="37" letter-spacing="1.500" fill="#fff">5,000</text>`;
  return `<g mask="url(#hole)">${g}</g><path d="M84 110L104 82H236L256 110L236 138H104Z" fill="none" stroke="#fff" stroke-width="2.200"/><path d="M91 110L107.500 87H232.500L249 110L232.500 133H107.500Z" fill="none" stroke="#fff" stroke-width=".8"/><text x="170" y="123" text-anchor="middle" font-family="${font}" font-weight="${w}" font-size="37" letter-spacing="1.500" fill="#fff">5,000</text>`; };
const HOLE = `<defs>${mask('hole', '<path d="M80 110L102 78H238L260 110L238 142H102Z" fill="#000"/>')}</defs>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: S });
  const fs = require('fs'), font = (n) => `@font-face{font-family:${n};src:url(data:font/woff2;base64,${fs.readFileSync(`${__dirname}/../../../site/fonts/${n}.woff2`).toString('base64')})}`;
  for (const [n, f] of Object.entries(FRAME)) for (const kind of ['top', 'under']) {
    await p.setContent(`<style>${font('cinzel-numbers')}${font('montserrat-black')}*{margin:0}body{background:#000}</style><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${HOLE}${f()}${kind === 'under' ? value(n === 'vegas' ? 'montserrat-black' : 'cinzel-numbers', 800, n.startsWith('calm')) : ''}</svg>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/${n}-${kind}.png` });
  }
  await b.close();
})();
