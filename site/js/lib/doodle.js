// Doodle Duel drawing helpers shared by the TV and the phones.
// Drawings live in a 1000 x 750 box (4:3). A stroke is { c: colour, w: width in box units, p: [x, y, x, y, ...] }.
export const BOX_W = 1000, BOX_H = 750;
export const PAPER = "#fbf8ef";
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
