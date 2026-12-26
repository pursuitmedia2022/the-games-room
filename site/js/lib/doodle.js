// Doodle Duel drawing helpers shared by the TV and the phones.
// Drawings live in a 1000 x 750 box (4:3). A stroke is { c: colour, w: width in box units, p: [x, y, x, y, ...] }.
export const BOX_W = 1000, BOX_H = 750;
export const PAPER = "#fdfbf4"; // the sketch pad page (Kevin 2026-12-13 V2 sketch pad look)
export const INKS = ["#1d1d22", "#e23b3b", "#f08a24", "#f0c419", "#2fa84f", "#2f7de1", "#9b4de0", "#8a5a34", "#f48fb1"];
export const SIZES = [6, 14, 30];

/** Sizes a canvas to its box on screen (sharp on high-DPI), returns the 2D context scaled to the 1000 x 750 box. */
export function fitCanvas(cv) {
  const r = cv.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width * dpr)), hgt = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== hgt) { cv.width = w; cv.height = hgt; }
  const g = cv.getContext("2d");
  g.setTransform(w / BOX_W, 0, 0, hgt / BOX_H, 0, 0);
  g.lineCap = "round"; g.lineJoin = "round";
  return g;
}

/** Draws a whole stroke (smoothed through the midpoints). */
export function drawStroke(g, s) {
  const p = s.p;
  if (!p || p.length < 2) return;
  g.strokeStyle = s.c; g.fillStyle = s.c; g.lineWidth = s.w;
  if (p.length <= 3) { g.beginPath(); g.arc(p[0], p[1], s.w / 2, 0, Math.PI * 2); g.fill(); return; }
  g.beginPath(); g.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length - 2; i += 2) {
    const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2;
    g.quadraticCurveTo(p[i], p[i + 1], mx, my);
  }
  g.lineTo(p[p.length - 2], p[p.length - 1]);
  g.stroke();
}

/** Draws the tail of a stroke from point index `from` (used while points stream in). */
export function drawTail(g, s, from) {
  const p = s.p;
  g.strokeStyle = s.c; g.lineWidth = s.w;
  g.beginPath();
  const st = Math.max(0, from - 2);
  g.moveTo(p[st], p[st + 1]);
  for (let i = st + 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  g.stroke();
}

export function redraw(g, strokes) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  for (const s of strokes) drawStroke(g, s);
}

/* ---------- guesses ---------- */
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
const sing = (s) => (s.length > 3 && s.endsWith("s") ? s.slice(0, -1) : s);
export const answers = (word) => word.split("|").map((x) => sing(norm(x)));
export const shown = (word) => word.split("|")[0];

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** "yes" | "close" | "no" */
export function check(guess, word) {
  const g = sing(norm(guess));
  if (!g) return "no";
  const ok = answers(word);
  if (ok.includes(g)) return "yes";
  for (const a of ok) {
    const slack = a.length >= 9 ? 2 : a.length >= 5 ? 1 : 0;
    if (slack && lev(g, a) <= slack) return a.length >= 5 && lev(g, a) <= 1 && a.length >= 7 ? "yes" : "close";
  }
  return "no";
}

/** The word as blanks, with the letters at `open` indexes showing. Spaces and punctuation always show. */
export function mask(word, open = new Set()) {
  return [...shown(word)].map((ch, i) => (/[a-z0-9]/i.test(ch) ? (open.has(i) ? ch.toUpperCase() : "_") : ch === " " ? "  " : ch)).join(" ").replace(/ {3,}/g, "   ");
}

/* ---------- the sketch pad look (Kevin 2026-12-13: V2 "sketch pad + sticky notes", Kalam handwriting) ---------- */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, "0")).join(""); };
let uid = 0;
/** A wax crayon pointing left in an L x W box: worn cone tip, paper wrapper with wavy bands and an oval label, wax shine. SVG markup. */
export function crayonSvg(c, L = 220, W = 28, label = "") {
  const id = "ddcr" + uid++, t = W * 1.05, dk = shade(c, -0.28), lt = shade(c, 0.35);
  const wav = (x) => `M${x} 0 ${Array.from({ length: 6 }, (_, i) => `Q${x + (i % 2 ? 2.4 : -2.4)} ${(i + 0.5) * W / 6} ${x} ${(i + 1) * W / 6}`).join(" ")}`;
  const w0 = t + 16, w1 = L - 12;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".3" stop-color="${c}"/><stop offset=".75" stop-color="${c}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs>
    <path d="M${t} 1 L5 ${W / 2 - 3.5} Q1.5 ${W / 2} 5 ${W / 2 + 3.5} L${t} ${W - 1} Z" fill="url(#${id})"/>
    <rect x="${t - 1}" y="0" width="${L - t + 1}" height="${W}" rx="3" fill="url(#${id})"/><rect x="${t - 1}" y="0" width="5" height="${W}" fill="${dk}" opacity=".35"/>
    <path d="${wav(w0)}" stroke="#141414" stroke-width="2.4" fill="none"/><path d="${wav(w0 + 6)}" stroke="#141414" stroke-width="1.2" fill="none"/>
    <path d="${wav(w1)}" stroke="#141414" stroke-width="2.4" fill="none"/><path d="${wav(w1 - 6)}" stroke="#141414" stroke-width="1.2" fill="none"/>
    ${label ? `<ellipse cx="${(w0 + w1) / 2}" cy="${W / 2}" rx="${Math.min(W * 1.6, (w1 - w0) * 0.3)}" ry="${W * 0.34}" fill="#141414"/><text x="${(w0 + w1) / 2}" y="${W / 2 + W * 0.14}" text-anchor="middle" font-family="Open Sans,sans-serif" font-weight="800" font-size="${W * 0.36}" letter-spacing="1" fill="${lt}">${label}</text>` : `<rect x="${(w0 + w1) / 2 - W * 0.5}" y="${W * 0.3}" width="${W}" height="${W * 0.4}" rx="${W * 0.2}" fill="#141414" opacity=".85"/>`}
    <rect x="${t + 2}" y="${W * 0.14}" width="${L - t - 8}" height="${W * 0.1}" rx="${W * 0.05}" fill="#fff" opacity=".28"/>`;
}
/** A crayon element, tip left (or tip up with up=true). */
export function crayonEl(c, L, W, { up = false, label = "", cls = "" } = {}) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", cls);
  svg.setAttribute("aria-hidden", "true");
  if (up) { svg.setAttribute("viewBox", `0 0 ${W} ${L}`); svg.innerHTML = `<g transform="translate(${W} 0) rotate(90)">${crayonSvg(c, L, W, label)}</g>`; }
  else { svg.setAttribute("viewBox", `0 0 ${L} ${W}`); svg.innerHTML = crayonSvg(c, L, W, label); }
  return svg;
}
/** The spiral binding along the top of the pad. */
export function spiralEl() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "dd-spiral"); svg.setAttribute("aria-hidden", "true");
  const id = "ddsp" + uid++;
  svg.innerHTML = `<defs><pattern id="${id}" width="30" height="40" patternUnits="userSpaceOnUse"><ellipse cx="15" cy="20" rx="7" ry="15" fill="none" stroke="#8d939b" stroke-width="4.5"/><ellipse cx="15" cy="18" rx="7" ry="15" fill="none" stroke="#eef0f3" stroke-width="1.6"/></pattern></defs><rect width="100%" height="40" fill="url(#${id})"/>`;
  return svg;
}
/** Round countdown drawn like a crayon circle with the seconds inside. set(frac, msLeft). */
export function ringTimer() {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("class", "dd-ring"); svg.setAttribute("role", "timer");
  svg.innerHTML = `<circle cx="50" cy="50" r="40" stroke="#ddd" stroke-width="7" fill="none"/><circle class="arc" cx="50" cy="50" r="40" stroke="#e23b3b" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(-90 50 50)" pathLength="100" stroke-dasharray="100 100"/><text x="50" y="63" text-anchor="middle"></text>`;
  const arc = svg.querySelector(".arc"), txt = svg.querySelector("text");
  return { el: svg, set(frac, ms) { frac = Math.max(0, Math.min(1, frac)); arc.setAttribute("stroke-dasharray", `${frac * 100} 100`); txt.textContent = String(Math.ceil(Math.max(0, ms) / 1000)); svg.classList.toggle("low", frac < 0.25); } };
}
/** A grainy wax mask for drawing canvases (once per page): strokes look like crayon rather than flat marker. */
let wax = null;
export function waxMask(el) {
  if (!wax) {
    const c = document.createElement("canvas"); c.width = c.height = 96;
    const g = c.getContext("2d"), img = g.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) { const r = Math.random(); img.data[i + 3] = r < 0.07 ? 40 : r < 0.25 ? 170 : 255; }
    g.putImageData(img, 0, 0);
    wax = `url(${c.toDataURL()})`;
  }
  el.style.webkitMaskImage = el.style.maskImage = wax;
  el.style.webkitMaskSize = el.style.maskSize = "96px 96px";
}
