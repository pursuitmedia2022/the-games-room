// The Balls Deep table on the TV (Kevin's pick, concept A2 with the teams on the sides): a black table with gold
// lines seen from a raised broadcast camera, a rack of six Classic red party cups at each end drawn in SIDE VIEW
// (Kevin: "dont use the front on design, it looks weird"), and the ball's arc. Drawn in a 1920x1080 frame.
import { RACK } from "./bpgames.js";

const H = 1.25, D = 1.35, CX = 960, CY0 = 720, F = 720; // Kevin: "a bit more up in the middle" (was 840)
const P = (X, v, y = 0) => { const Z = D + v; return [CX + (F * X) / Z, CY0 + (F * (H - y)) / Z - (F * H) / D]; };
const L = 1.22, W = 0.61, SP = 0.16, CUPR = 0.074, CUPH = 1.55, TILT = 0.26;
const pt = (a) => a.map((n) => n.toFixed(1)).join(" ");
const quad = (x0, x1, v0, v1) => `M${pt(P(x0, v0))} L${pt(P(x1, v0))} L${pt(P(x1, v1))} L${pt(P(x0, v1))} Z`;
const rxOf = (v) => (F * CUPR) / (D + v);

/** World spot of a rack position on side (-1 left, 1 right). u across, d depth from the thrower (apex 0). */
export function spot(side, u, d) {
  const base = side * (L - 0.12);
  const r = 2 - d; // rows counted from the back of the table
  return { X: base - side * r * SP * 0.87, v: W / 2 - u * SP * side }; // the thrower faces the rack: their right is nearer the camera when throwing to the right
}

function cupSvg(cx, cy, rx, { glow = false } = {}) {
  const ry = rx * TILT, hh = rx * CUPH, bx = rx * 0.72, by = ry * 0.72;
  return `<ellipse cx="${cx}" cy="${cy + hh + by * 0.2}" rx="${bx * 1.25}" ry="${by * 1.1}" fill="rgba(0,0,0,.45)"/>
    <path d="M${cx - rx} ${cy} L${cx - bx} ${cy + hh} A${bx} ${by} 0 0 0 ${cx + bx} ${cy + hh} L${cx + rx} ${cy} Z" fill="url(#bpcupg)"/>
    ${[0.34, 0.5].map((t) => `<path d="M${cx - rx + (rx - bx) * t} ${cy + hh * t} A${rx - (rx - bx) * t} ${ry - (ry - by) * t} 0 0 0 ${cx + rx - (rx - bx) * t} ${cy + hh * t}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="${rx * 0.05}"/>`).join("")}
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f6f1e6"/>
    <ellipse cx="${cx}" cy="${cy + ry * 0.06}" rx="${rx * 0.88}" ry="${ry * 0.82}" fill="#b81c26"/>
    <ellipse cx="${cx}" cy="${cy + ry * 0.22}" rx="${rx * 0.8}" ry="${ry * 0.62}" fill="#e9a531"/>
    ${glow ? `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 1.2}" ry="${ry * 1.35}" fill="none" stroke="#f2d58e" stroke-width="${rx * 0.1}" class="bp-glow"/>` : ""}`;
}
const ghost = (cx, cy, rx) => { const by = rx * TILT * 0.72; return `<ellipse cx="${cx}" cy="${cy + rx * CUPH}" rx="${rx * 0.72}" ry="${by}" fill="none" stroke="rgba(226,192,127,.35)" stroke-width="${rx * 0.08}" stroke-dasharray="${rx * 0.25} ${rx * 0.18}"/>`; };

/** The static table. */
export function tableSvg() {
  let s = `<path d="${quad(-L - 0.02, L + 0.02, -0.02, W + 0.02)}" fill="rgba(0,0,0,.55)" transform="translate(0 22)" filter="url(#bpblur)"/>`;
  const [nlx, nly] = P(-L, 0), [nrx] = P(L, 0);
  s += `<path d="M${nlx} ${nly} L${nrx} ${nly} L${nrx} ${nly + 20} L${nlx} ${nly + 20} Z" fill="#0b0b0d"/>`;
  s += `<path d="${quad(-L, L, 0, W)}" fill="url(#bpslab)"/><path d="${quad(-L + 0.03, L - 0.03, 0.025, W - 0.025)}" fill="none" stroke="#d4b07a" stroke-width="2.4"/>`;
  s += `<path d="M${pt(P(0, 0.025))} L${pt(P(0, W - 0.025))}" stroke="rgba(212,176,122,.5)" stroke-width="2" stroke-dasharray="10 8"/>`;
  const [mx, my] = P(0, W / 2);
  s += `<g transform="translate(${mx} ${my}) scale(1 .62)"><text text-anchor="middle" y="22" font-family="Bebas Neue, Open Sans, sans-serif" font-size="78" letter-spacing="3" fill="none" stroke="rgba(255,46,126,.55)" stroke-width="2">BALLS DEEP</text></g>`;
  for (const side of [-1, 1]) {
    const base = side * (L - 0.12);
    const a = P(base + side * 0.08, W / 2 - 1.6 * SP), b = P(base + side * 0.08, W / 2 + 1.6 * SP), c = P(base - side * 2.55 * SP, W / 2);
    s += `<path d="M${pt(a)} L${pt(b)} L${pt(c)} Z" fill="none" stroke="rgba(212,176,122,.45)" stroke-width="2"/>`;
  }
  return `<defs><filter id="bpblur"><feGaussianBlur stdDeviation="14"/></filter>
    <linearGradient id="bpslab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1b20"/><stop offset=".55" stop-color="#0e0e11"/><stop offset="1" stop-color="#050506"/></linearGradient>
    <linearGradient id="bpcupg" x1="0" x2="1"><stop offset="0" stop-color="#7a0d14"/><stop offset=".28" stop-color="#e0303a"/><stop offset=".42" stop-color="#ff6a6e"/><stop offset=".6" stop-color="#c71f2a"/><stop offset="1" stop-color="#5a080e"/></linearGradient></defs>${s}`;
}

/** Both racks. left[side] = standing cup indexes for side -1 and 1. glow = { side, cup } to ring. */
export function cupsSvg(left, glow = null) {
  const all = [];
  for (const side of [-1, 1]) RACK.forEach((c, i) => { const w = spot(side, c.u, c.d); all.push({ ...w, side, i, up: left[side].includes(i) }); });
  all.sort((a, b) => b.v - a.v);
  return all.map((c) => { const [x, yb] = P(c.X, c.v, 0); const rx = rxOf(c.v); return c.up ? cupSvg(x, yb - CUPH * rx, rx, { glow: glow && glow.side === c.side && glow.cup === c.i }) : ghost(x, yb - CUPH * rx, rx); }).join("");
}

/** Screen point of the rim centre of a rack spot (or a landing spot). */
export function rimAt(side, u, d) {
  const w = spot(side, u, d);
  const [x, yb] = P(w.X, w.v, 0);
  return { x, y: yb - CUPH * rxOf(w.v), rx: rxOf(w.v), floor: yb };
}
/** Where a thrower stands: the near corner at their end, ball at shoulder height. */
export function handAt(side) { const [x, y] = P(side * (L - 0.3), W * 0.3, 0.35); return { x, y }; }

/**
 * Flies the ball from the thrower's end (side) to the target end. land = { u, d } on the target rack.
 * hit: drops into the cup; else bounces off the table and away. Resolves when it's done.
 */
export function flyBall(svg, fromSide, land, hit) {
  const g = svg.querySelector(".bp-fly");
  const a = handAt(fromSide);
  const b = rimAt(-fromSide, land.u, land.d);
  const qx = (a.x + b.x) / 2, qy = Math.min(a.y, b.y) - 260;
  const r0 = 15;
  g.innerHTML = `<path class="bp-trail" d="M${a.x} ${a.y} Q${qx} ${qy} ${b.x} ${b.y}" pathLength="1"/><g class="bp-ball"><circle r="${r0}" fill="#fffaf0"/><circle r="${r0 * 0.5}" cx="${-r0 * 0.3}" cy="${-r0 * 0.3}" fill="#fff" opacity=".9"/></g>`;
  const ball = g.querySelector(".bp-ball"), trail = g.querySelector(".bp-trail");
  const T = 1100;
  // a hidden tab pauses animation frames, so the throw also ends by the clock
  return new Promise((resolve) => {
    setTimeout(resolve, 3500);
    const t0 = performance.now();
    const fly = () => { const now = performance.now();
      const t = Math.min(1, (now - t0) / T);
      const x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * qx + t * t * b.x;
      const y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * qy + t * t * b.y;
      const s = 1 - t * 0.35;
      ball.setAttribute("transform", `translate(${x} ${y}) scale(${s})`);
      trail.style.strokeDashoffset = String(1 - t);
      if (t < 1) return requestAnimationFrame(fly);
      if (hit) {
        // drop into the beer
        const t1 = performance.now();
        const sink = () => { const n = performance.now(); const k = Math.min(1, (n - t1) / 260); ball.setAttribute("transform", `translate(${b.x} ${b.y + k * b.rx * 0.25}) scale(${0.65 * (1 - k * 0.6)})`); ball.style.opacity = String(1 - k); if (k < 1) requestAnimationFrame(sink); else resolve(); };
        requestAnimationFrame(sink);
      } else {
        // clip the rim or land short, bounce on the table, roll off the end
        const t1 = performance.now(), dir = -fromSide;
        const fx = b.x + dir * 260, fy = b.floor + 40;
        const bounce = () => { const n = performance.now();
          const k = Math.min(1, (n - t1) / 800);
          const x2 = b.x + (fx - b.x) * k;
          const y2 = b.y + (fy - b.y) * k - Math.sin(k * Math.PI) * 120 * (1 - k * 0.5);
          ball.setAttribute("transform", `translate(${x2} ${y2}) scale(.65)`);
          ball.style.opacity = String(1 - Math.max(0, k - 0.7) / 0.3);
          if (k < 1) requestAnimationFrame(bounce); else resolve();
        };
        requestAnimationFrame(bounce);
      }
    };
    requestAnimationFrame(fly);
  }).then(() => new Promise((r) => setTimeout(() => { g.innerHTML = ""; r(); }, 250)));
}
