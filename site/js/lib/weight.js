// MINE'S BIGGER, real weight (lib/dropstage.js; Kevin 2026-12-28: "if the tower would topple over in real life, it should in this game"): a small physics engine for one tower of stones. Each stone is a box that can tilt, slide and fall. Lengths are stage units (y points down), time in seconds.
// The joints give a little, like sand under a stone: weight on one side presses that side down, so a badly stacked tower leans, the lean moves the weight further out, and in the end it goes.
const G = 1500, SUB = 1 / 120, ITER = 20, FRICTION = 0.75, DAMP = 1.2;
export const GIVE = { k: 1200, rise: 800, c: 28, more: 0 }; // how firm a joint is, how much firmer for every stone resting on it, and how quickly a rock dies down

export const stone = (x, y, w, h, still = false) => ({ x, y, a: 0, vx: 0, vy: 0, va: 0, hw: w / 2, hh: h / 2, im: still ? 0 : 1e4 / (w * h), ii: still ? 0 : 12e4 / (w * h * (w * w + h * h)), above: 0 });
const corners = (b) => { const c = Math.cos(b.a), s = Math.sin(b.a), X = b.hw, Y = b.hh; return [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(([u, v]) => [b.x + u * c - v * s, b.y + u * s + v * c]); };
const NORMALS = (b) => { const c = Math.cos(b.a), s = Math.sin(b.a); return [[s, -c], [c, s], [-s, c], [-c, -s]]; }; // top, right, bottom, left

/** Where two stones touch: up to two points, the way out, and how deep. */
function touch(A, B) {
  const r = (A.r ??= Math.hypot(A.hw, A.hh)) + (B.r ??= Math.hypot(B.hw, B.hh)) + 2; if (Math.abs(A.x - B.x) > r || Math.abs(A.y - B.y) > r) return null;
  const pa = corners(A), pb = corners(B), na = NORMALS(A), nb = NORMALS(B);
  const best = (P, N, Q) => { let s = -1e9, f = 0; for (let i = 0; i < 4; i++) { let m = 1e9; for (const q of Q) m = Math.min(m, (q[0] - P[i][0]) * N[i][0] + (q[1] - P[i][1]) * N[i][1]); if (m > s) { s = m; f = i; } } return [s, f]; };
  const [sa, fa] = best(pa, na, pb); if (sa > 1) return null; const [sb, fb] = best(pb, nb, pa); if (sb > 1) return null;
  const flip = sb > sa + 0.4, P = flip ? pb : pa, Q = flip ? pa : pb, n = (flip ? nb : na)[flip ? fb : fa], M = flip ? na : nb, f = flip ? fb : fa;
  let j = 0, low = 9; for (let i = 0; i < 4; i++) { const d = M[i][0] * n[0] + M[i][1] * n[1]; if (d < low) { low = d; j = i; } }
  const p = P[f], q = P[(f + 1) % 4], len = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / len, ty = (q[1] - p[1]) / len;
  let u = Q[j], v = Q[(j + 1) % 4]; const along = (z) => (z[0] - p[0]) * tx + (z[1] - p[1]) * ty;
  for (const [lim, sgn] of [[0, 1], [len, -1]]) { const du = (along(u) - lim) * sgn, dv = (along(v) - lim) * sgn; if (du < 0 && dv < 0) return null; if (du < 0 || dv < 0) { const t = du / (du - dv), m = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; if (du < 0) u = m; else v = m; } }
  const pts = []; for (const z of [u, v]) { const s = (z[0] - p[0]) * n[0] + (z[1] - p[1]) * n[1]; if (s < 1) pts.push({ x: z[0], y: z[1], s, pn: 0, pt: 0 }); }
  return pts.length ? { nx: flip ? -n[0] : n[0], ny: flip ? -n[1] : n[1], pts } : null; // n points from A to B
}

/** One tower's world. bodies[0] is the floor it stands on. */
export class Weight {
  constructor() { this.bodies = []; this.old = new Map(); this.left = 0; }
  step(dt) { this.left = Math.min(this.left + dt, 0.05); while (this.left >= SUB) { this.left -= SUB; this.tick(SUB); } }
  tick(dt) {
    const L = this.bodies, C = [], now = new Map(); L.forEach((b, i) => { b.id ??= Weight.n = (Weight.n || 0) + 1; b.i = i; });
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const A = L[i], B = L[j]; if (!(A.im || B.im) || A.ghost || B.ghost) continue; const m = touch(A, B); if (!m) continue;
      const key = A.id + "-" + B.id, was = this.old.get(key); m.A = A; m.B = B; now.set(key, m); C.push(m);
      if (was) for (const p of m.pts) { let o = null, d = 64; for (const q of was.pts) { const e = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (e < d) { d = e; o = q; } } if (o) { p.pn = o.pn; p.pt = o.pt; } }
      else for (const [q, o] of [[B, A], [A, B]]) if (q.fall) { q.fall = 0; q.vy = Math.min(q.vy, 300); q.off = q.x - (o.x + o.hh * Math.sin(o.a)); }
    }
    this.old = now; for (const b of L) if (b.im) { b.vy += (b.fall ? 2600 : G) * dt; const f = 1 - DAMP * dt * 0.25; b.vx *= f; b.va *= 1 - DAMP * dt; }
    for (const m of C) {
      const { A, B, nx, ny } = m, load = Math.min(A.im ? A.above : 1e9, B.im ? B.above : 1e9), k = GIVE.k + GIVE.rise * load * (1 + load * GIVE.more), c = GIVE.c * Math.sqrt(k / GIVE.k);
      for (const p of m.pts) {
        p.ax = p.x - A.x; p.ay = p.y - A.y; p.bx = p.x - B.x; p.by = p.y - B.y; const ra = p.ax * ny - p.ay * nx, rb = p.bx * ny - p.by * nx, ta = p.ax * nx + p.ay * ny, tb = p.bx * nx + p.by * ny;
        const kn = A.im + B.im + A.ii * ra * ra + B.ii * rb * rb; p.g = p.s < 0 ? 1 / (dt * (c + dt * k)) : 0; p.b = p.s < 0 ? (k / (c + dt * k)) * p.s : p.s / dt; p.mn = 1 / (kn + p.g); p.mt = 1 / (A.im + B.im + A.ii * ta * ta + B.ii * tb * tb);
        push(A, B, p, nx * p.pn - ny * p.pt, ny * p.pn + nx * p.pt);
      }
    }
    for (let it = 0; it < ITER; it++) for (const m of C) { const { A, B, nx, ny } = m; for (const p of m.pts) {
      let dx = B.vx - B.va * p.by - A.vx + A.va * p.ay, dy = B.vy + B.va * p.bx - A.vy - A.va * p.ax; const o = p.pn; p.pn = Math.max(0, o - p.mn * (dx * nx + dy * ny + p.b + p.g * o)); push(A, B, p, nx * (p.pn - o), ny * (p.pn - o));
      dx = B.vx - B.va * p.by - A.vx + A.va * p.ay; dy = B.vy + B.va * p.bx - A.vy - A.va * p.ax; const q = p.pt, lim = FRICTION * p.pn; p.pt = Math.max(-lim, Math.min(lim, q - p.mt * (-dx * ny + dy * nx))); push(A, B, p, -ny * (p.pt - q), nx * (p.pt - q));
    } }
    for (const b of L) if (b.im) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; }
  }
}
function push(A, B, p, x, y) { A.vx -= A.im * x; A.vy -= A.im * y; A.va -= A.ii * (p.ax * y - p.ay * x); B.vx += B.im * x; B.vy += B.im * y; B.va += B.ii * (p.bx * y - p.by * x); }

/** Where the weight sits on every joint, the way a builder would work it out: the middle of everything above a joint against the bit of stone that holds it. 0 = dead centre, 1 = right on the edge, more = it has to fall.
 *  L = the standing stones from the ground up, L[0] is the floor. Returns the worst joint. */
export function weightOn(L) {
  let s = 0, m = 0, lean = 0, at = 0; const c = [];
  for (let i = L.length - 1; i > 0; i--) {
    const q = L[i], u = L[i - 1], w = q.hw * q.hh; s += q.x * w; m += w;
    const qx = q.x - q.hh * Math.sin(q.a), ux = u.x + u.hh * Math.sin(u.a), l = Math.max(qx - q.hw, ux - u.hw), r = Math.min(qx + q.hw, ux + u.hw); // the bottom of this one, the top of the one under it, and where they meet
    c[i] = (s / m - (l + r) / 2) / Math.max(4, (r - l) / 2); if (Math.abs(c[i]) > Math.abs(lean)) { lean = c[i]; at = i; }
  }
  return { lean, at, c };
}
/** Stones deep in a tower are at rest for as long as the weight on them sits well inside. That is only bookkeeping: the moment any joint gets near its edge, everything from there up moves again. */
export function rest(L, free = 9) {
  const { c } = weightOn(L); let from = Math.max(1, L.length - free); for (let i = 1; i < from; i++) if (Math.abs(c[i]) > EDGE) { from = i; break; }
  for (let i = 1; i < L.length; i++) { const q = L[i]; if (i < from) { if (q.im) { q.im0 = q.im; q.ii0 = q.ii; q.im = q.ii = q.vx = q.vy = q.va = 0; } } else if (!q.im) { q.im = q.im0; q.ii = q.ii0; } }
  return from;
}
export const EDGE = 0.86;
