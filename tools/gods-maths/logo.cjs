// Six logo ideas for Sum of the Gods. node logo.cjs <out folder> [n,n]   Letters become shapes, so no fonts are needed after this.
const fs = require("fs"), path = require("path"), ot = require("opentype.js"), { chromium } = require("playwright");
const F = Object.fromEntries(["cinzel", "deco", "caesar", "osw"].map((n) => [n, (() => { const b = fs.readFileSync(path.join(__dirname, n + ".ttf")); return ot.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); })()]));
const S = "/mnt/project-files/concepts/gods-maths/src/s/", b64 = (f) => "data:image/png;base64," + fs.readFileSync(S + f).toString("base64");
/** Letters as a path. x, y = middle of the baseline, w = how wide, h = how tall the capitals (either or both). */
const word = (t, f, { x, y, w, h, ls = 0 }) => {
  const font = F[f], p = font.getPath(t, 0, 0, 1000, { letterSpacing: ls }), b = p.getBoundingBox(), hb = font.getPath("H", 0, 0, 1000).getBoundingBox();
  const sy = h ? h / (hb.y2 - hb.y1) : w / (b.x2 - b.x1), sx = w ? w / (b.x2 - b.x1) : sy;
  return `<path transform="translate(${x - (b.x1 + b.x2) / 2 * sx} ${y}) scale(${sx} ${sy})" d="${p.toPathData(2)}" vector-effect="non-scaling-stroke"/>`; };
const arc = (t, f, cx, cy, r, size, step) => { const font = F[f], ad = [...t].map((c) => font.getAdvanceWidth(c, size) + step), tot = ad.reduce((a, b) => a + b, 0) - step; let at = -tot / 2; // along the top of a circle
  return [...t].map((c, i) => { const w = ad[i] - step, a = (at + w / 2) / r * 180 / Math.PI; at += ad[i]; return `<path transform="translate(${cx} ${cy}) rotate(${a}) translate(${-w / 2} ${-r})" d="${font.getPath(c, 0, 0, size).toPathData(2)}"/>`; }).join(""); };
/** Chunky lettering: outline, side, face and a light edge. */
const solid = (g, { face = "url(#gold)", side = "#7a4a10", out = "#0e1c46", d = 10, o = 16, edge = "#fff3c4", e = 2.5 } = {}) =>
  `<g stroke="${out}" stroke-width="${o}" stroke-linejoin="round" fill="${out}">${Array.from({ length: Math.ceil(d / 3) + 1 }, (_, i) => `<g transform="translate(0 ${Math.min(d, i * 3)})">${g}</g>`).join("")}</g>` +
  `<g fill="${side}">${Array.from({ length: d }, (_, i) => `<g transform="translate(0 ${d - i})">${g}</g>`).join("")}</g><g fill="${face}">${g}</g>${e ? `<g fill="none" stroke="${edge}" stroke-width="${e}" stroke-linejoin="round" opacity=".85">${g}</g>` : ""}`;
const bolt = (x, y, s, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M18-100 L-46 14 L-8 14 L-26 100 L48-24 L8-24 L40-100Z"/>`;
const key = (x0, x1, y, h) => { const n = Math.round((x1 - x0) / (h * 1.25)), u = (x1 - x0) / n; let d = ""; for (let i = 0; i < n; i++) { const a = x0 + i * u; d += `M${a} ${y + h}V${y}H${a + u * .82}V${y + h * .72}H${a + u * .36}V${y + h * .36}H${a + u * .58}M${a} ${y + h}H${a + u}`; } return `<path d="${d}" fill="none" stroke-linejoin="miter"/>`; };
const L = {
  1: () => { // the temple: the letters are the columns
    const st = 'fill="url(#marble)" stroke="#0e1c46" stroke-width="7" stroke-linejoin="round"';
    return `<g ${st}><path d="M342 26L632 168H52Z"/><rect x="66" y="168" width="552" height="58" rx="4"/><rect x="70" y="440" width="544" height="28" rx="4"/><rect x="44" y="468" width="596" height="32" rx="4"/></g>
    <path d="M342 56L548 156H136Z" fill="none" stroke="#c99a35" stroke-width="4"/><g fill="#0e1c46">${word("SUM", "cinzel", { x: 342, y: 150, h: 58, w: 190 })}${word("OF THE", "cinzel", { x: 342, y: 211, h: 28, ls: .1 })}</g>
    <g stroke="#c99a35" stroke-width="3">${key(82, 218, 184, 26)}${key(466, 602, 184, 26)}</g>
    ${solid(["G", "O", "D", "S"].map((c, i) => word(c, "cinzel", { x: 136 + i * 137, y: 430, h: 194, w: [122, 128, 122, 96][i] })).join(""), { d: 7, o: 13 })}`; },
  2: () => { // struck by lightning
    const t = word("SUM", "caesar", { x: 250, y: 178, h: 142 }) + word("GODS", "caesar", { x: 362, y: 448, h: 178 });
    return `<g fill="#0e1c46" stroke="#0e1c46" stroke-width="26" stroke-linejoin="round">${bolt(470, 250, 2.35, 14)}</g><g fill="url(#bolt)" stroke="#fffbe0" stroke-width="4">${bolt(470, 250, 2.35, 14)}</g>
    <g transform="rotate(-4 342 260)">${solid(t, { face: "url(#marble)", side: "#5b74b8", d: 11, o: 20, edge: "#fff" })}${solid(word("OF THE", "caesar", { x: 238, y: 246, h: 46 }), { d: 5, o: 14 })}</g>`; },
  3: () => `<g transform="translate(0 6)">${solid(word("SUM OF THE", "cinzel", { x: 342, y: 96, w: 520 }), { face: "url(#marble)", side: "#5b74b8", d: 7, o: 14, edge: "#fff" })}
    ${solid(word("G", "cinzel", { x: 112, y: 416, h: 196, w: 184 }) + word("DS", "cinzel", { x: 532, y: 416, h: 196, w: 268 }), { d: 13, o: 20 })}</g><image href="${b64("zeus.png")}" x="134" y="98" width="330" height="377"/>`,
  4: () => { // the sign mathematicians use for a sum is a Greek S
    const s = `<path d="M44 36H470L486 158H440C428 112 408 96 366 96H190L352 252L172 420H380C426 420 448 398 462 348H508L488 488H44V452L236 258L44 74Z"/>`;
    return solid(s, { d: 14, o: 20 }) + `<g>${solid(word("SUM", "cinzel", { x: 508, y: 220, h: 76 }) + word("GODS", "cinzel", { x: 492, y: 348, h: 76 }), { face: "url(#marble)", side: "#5b74b8", d: 8, o: 22, edge: "#fff" })}${solid(word("OF THE", "cinzel", { x: 500, y: 256, h: 24, ls: .12 }), { d: 0, o: 12, e: 0, face: "#fff3c4" })}</g>`; },
  5: () => { // written out like a sum at school, carved in marble
    const cut = (g) => `<g fill="#fff" transform="translate(0 3)">${g}</g><g fill="#14235a">${g}</g>`;
    return `<g transform="rotate(-3 342 262)"><rect x="70" y="42" width="544" height="452" rx="26" fill="#5b74b8" stroke="#0e1c46" stroke-width="9"/><rect x="70" y="30" width="544" height="448" rx="26" fill="url(#marble)" stroke="#0e1c46" stroke-width="9"/><rect x="90" y="50" width="504" height="408" rx="14" fill="none" stroke="#c99a35" stroke-width="5"/>
    ${cut(word("SUM", "cinzel", { x: 430, y: 164, h: 84 }))}${cut(word("OF THE", "cinzel", { x: 455, y: 222, h: 36, w: 232 }))}${cut(word("GODS", "cinzel", { x: 410, y: 338, h: 90, w: 322 }))}
    ${solid('<path d="M150 252h28v34h34v28h-34v34h-28v-34h-34v-28h34z"/>', { d: 5, o: 9 })}<path d="M116 366H570" stroke="#14235a" stroke-width="9" stroke-linecap="round"/><g fill="#0e1c46" stroke="#0e1c46" stroke-width="14" stroke-linejoin="round">${bolt(530, 412, .4, 8)}</g><g fill="url(#bolt)">${bolt(530, 412, .4, 8)}</g></g>`; },
  6: () => { // a gold coin that is also a poker chip
    const c = [342, 262], spots = Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45 + 22.5} ${c})" d="M312 24A240 240 0 0 1 372 24L366 66A198 198 0 0 0 318 66Z" fill="#fff8e2"/>`).join("");
    return `<circle cx="342" cy="272" r="244" fill="#0e1c46"/><circle cx="342" cy="262" r="244" fill="#0e1c46"/><circle cx="342" cy="262" r="238" fill="url(#blue)"/>${spots}<circle cx="342" cy="262" r="196" fill="url(#gold)" stroke="#7a4a10" stroke-width="4"/><circle cx="342" cy="262" r="180" fill="url(#navy)" stroke="#7a4a10" stroke-width="3"/>
    <g fill="url(#gold)">${arc("SUM OF THE", "cinzel", 342, 278, 134, 42, 3)}</g><g fill="url(#bolt)" stroke="#0e1c46" stroke-width="3">${bolt(342, 404, .32, 10)}</g>
    ${solid(word("GODS", "cinzel", { x: 342, y: 358, h: 122, w: 480 }), { d: 11, o: 20 })}`; },
};
const defs = `<defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0ae"/><stop offset=".42" stop-color="#f1c14b"/><stop offset=".55" stop-color="#d9992a"/><stop offset="1" stop-color="#f7d271"/></linearGradient><linearGradient id="marble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe3f1"/></linearGradient><linearGradient id="bolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7b0"/><stop offset="1" stop-color="#ffc21f"/></linearGradient><linearGradient id="blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b62c9"/><stop offset="1" stop-color="#1f3b93"/></linearGradient><radialGradient id="navy"><stop offset="0" stop-color="#2a4596"/><stop offset="1" stop-color="#13245c"/></radialGradient></defs>`;
(async () => { const out = process.argv[2], ids = (process.argv[3] || "1,2,3,4,5,6").split(","), b = await chromium.launch(); fs.mkdirSync(out, { recursive: true });
  for (const i of ids) { const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 684 524" width="684" height="524">${defs}${L[i]()}</svg>`; fs.writeFileSync(`${out}/${i}.svg`, svg);
    const p = await b.newPage({ viewport: { width: 684, height: 524 }, deviceScaleFactor: 2 }); await p.setContent(`<style>body{margin:0}</style>${svg}`); await p.waitForTimeout(200); await p.screenshot({ path: `${out}/${i}.png`, omitBackground: true }); await p.close(); }
  const p = await b.newPage({ viewport: { width: 1600, height: 1040 } }), N = ["", "The Temple", "Struck by Lightning", "Zeus is the O", "The Big Sigma", "Written Out", "The Gold Chip"];
  await p.setContent(`<style>body{margin:0;background:radial-gradient(circle at 50% 40%,#17694a,#0a3d2a);height:1040px;display:grid;grid-template-columns:repeat(3,1fr);padding:26px;gap:16px;box-sizing:border-box;font:700 24px "Open Sans",sans-serif;color:#fff;text-align:center}div{align-self:center}img{width:430px;display:block;margin:0 auto 10px}b{color:#f1c14b}</style>${[1, 2, 3, 4, 5, 6].map((i) => `<div><img src="data:image/png;base64,${fs.readFileSync(`${out}/${i}.png`).toString("base64")}"><b>${i}</b> ${N[i]}</div>`).join("")}`);
  await p.waitForTimeout(400); await p.screenshot({ path: `${out}/sheet.jpg`, type: "jpeg", quality: 90 }); await b.close(); })();
