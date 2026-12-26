// Doodle Duel drawing helpers shared by the TV and the phones.
// Drawings live in a 1000 x 750 box (4:3). A stroke is { c: colour, w: width in box units, p: [x, y, x, y, ...] }.
export const BOX_W = 1000, BOX_H = 750;
export const PAPER = "#fdfbf4"; // a stroke in this colour is the rubber: it takes paint off, back to the bare wall
export const INKS = ["#241610", "#c4261a", "#e5650f", "#ffd21f", "#2f7d2b", "#1f5fae", "#7b2f8e", "#7a3f18", "#fff8e6"]; // charcoal, and pots of cave paint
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

const rub = (g, s) => { g.globalCompositeOperation = s.c === PAPER ? "destination-out" : "source-over"; };
/** Draws a whole stroke (smoothed through the midpoints). */
export function drawStroke(g, s) {
  const p = s.p;
  if (!p || p.length < 2) return;
  g.strokeStyle = s.c; g.fillStyle = s.c; g.lineWidth = s.w; rub(g, s);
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
  g.strokeStyle = s.c; g.lineWidth = s.w; rub(g, s);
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

/* ---------- the cave (Kevin's pick 2026-12-26: "Before Words") ---------- */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, "0")).join(""); };
let uid = 0;
/** A clay pot full of one colour of paint. */
export function potEl(c) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), id = "ddpot" + uid++;
  svg.setAttribute("viewBox", "0 0 60 62"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<defs><linearGradient id="${id}"><stop offset="0" stop-color="#d9874e"/><stop offset=".45" stop-color="#b4602f"/><stop offset="1" stop-color="#6b3216"/></linearGradient></defs>
    <path d="M9 14 C0 30 5 58 17 60 H43 C55 58 60 30 51 14 Z" fill="url(#${id})"/><path d="M6 33 Q30 42 54 33" fill="none" stroke="#6b3216" stroke-width="2.5" stroke-dasharray="4 4" opacity=".7"/>
    <ellipse cx="30" cy="14" rx="24" ry="9.5" fill="#8a4520"/><ellipse cx="30" cy="14" rx="20" ry="7" fill="${c}"/><path d="M12 15 C12 30 19 30 19 20 C21 38 30 36 29 21 L48 15 Q30 24 12 15 Z" fill="${c}"/><ellipse cx="25" cy="12" rx="8" ry="2.2" fill="${shade(c, .45)}" opacity=".8"/>`;
  return svg;
}
/** Round countdown drawn as a ring with the seconds inside. set(frac, msLeft). */
export function ringTimer() {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("class", "dd-ring"); svg.setAttribute("role", "timer");
  svg.innerHTML = `<circle cx="50" cy="50" r="40" stroke="rgba(64,32,15,.22)" stroke-width="7" fill="none"/><circle class="arc" cx="50" cy="50" r="40" stroke="#d2480f" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(-90 50 50)" pathLength="100" stroke-dasharray="100 100"/><text x="50" y="63" text-anchor="middle"></text>`;
  const arc = svg.querySelector(".arc"), txt = svg.querySelector("text");
  return { el: svg, set(frac, ms) { frac = Math.max(0, Math.min(1, frac)); arc.setAttribute("stroke-dasharray", `${frac * 100} 100`); txt.textContent = String(Math.ceil(Math.max(0, ms) / 1000)); svg.classList.toggle("low", frac < 0.25); } };
}
/** A grainy mask for drawing canvases (once per page): strokes look like paint on rough stone rather than flat marker. */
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
