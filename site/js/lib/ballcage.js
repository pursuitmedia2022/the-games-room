// The bingo ball machine for Full House. The stand, cage bars and crank are pre-drawn 3D pictures (tools/full-house/render.js);
// the balls between the back and front bars are drawn here, so the cage always holds exactly the numbers still in play.
// Nothing is redrawn while the cage is still, so slow TVs only work during a spin.
const W = 880, H = 848, CY = 3.7, RAD = 2.5, R = 0.53, LIM = RAD - 0.56;
const CAGE = [149, 65, 539], CRANK = [756, 224, 113, 222]; // where the cage and crank strips sit in the picture (pack.py prints these)
export const COLS = ["#e0262f", "#1f6fe5", "#18a04a", "#e98a15"];
export const colOf = (n) => Math.floor((n - 1) / 6);

const pics = {};
const pic = (n) => (pics[n] ||= (() => { const i = new Image(); i.src = `/brand/full-house/${n}.webp`; return i; })());
/** Loads the pictures and the ball font. */
export const cageReady = () => Promise.all([...["stand", "back", "front", "crank", "ball"].map((n) => pic(n).decode().catch(() => {})), document.fonts?.load("800 60px 'Open Sans'").catch(() => {})]);

const discs = {};
function disc(n) {
  if (discs[n]) return discs[n];
  const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = 200;
  x.fillStyle = "#fff"; x.beginPath(); x.arc(100, 100, 98, 0, 7); x.fill();
  x.fillStyle = "#1c1c22"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "800 116px 'Open Sans', sans-serif"; x.fillText(n, 100, 106);
  return (discs[n] = c);
}
const CA = Math.cos(0.68), SA = Math.sin(0.68); // the white spot covers this much of the ball
/** Draws ball n with radius r. f = the way its number faces, u = which way is up on it (unit vectors, x right, y up, z towards us). */
function drawBall(x, n, cx, cy, r, f, u) {
  x.save(); x.translate(cx, cy);
  x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = COLS[colOf(n)]; x.fill(); x.clip();
  for (const s of [1, -1]) {
    const fx = f[0] * s, fy = f[1] * s, fz = f[2] * s;
    if (fz < 0.06) continue;
    const rx = u[1] * fz - u[2] * fy, ry = u[2] * fx - u[0] * fz, q = (SA * r) / 100;
    x.save(); x.transform(rx * q, -ry * q, -u[0] * q, u[1] * q, fx * r * CA, -fy * r * CA); x.drawImage(disc(n), -100, -100); x.restore();
  }
  x.restore();
  const b = pic("ball"); if (!b.naturalWidth) return;
  x.drawImage(b, 0, 0, 360, 360, cx - r, cy - r, 2 * r, 2 * r); x.drawImage(b, 360, 0, 360, 360, cx - r, cy - r, 2 * r, 2 * r);
}
/** One ball on its own, facing us. */
export function ballEl(n, cls = "") {
  const c = document.createElement("canvas"); c.width = c.height = 320; c.className = "fh-ball " + cls; c.dataset.n = n;
  const paint = () => { const x = c.getContext("2d"); x.clearRect(0, 0, 320, 320); drawBall(x, n, 160, 160, 159, [0, 0.05, 0.9987], [0, 0.9987, -0.05]); };
  paint();
  if (!pic("ball").complete) pic("ball").addEventListener("load", paint, { once: true }); // a phone's first ball: shaded as soon as the picture is in
  return c;
}

// the camera the pictures were taken with
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const EYE = [0, 6.2, 26], FW = norm([0.2, 2.85 - 6.2, -26]), RT = norm(cross(FW, [0, 1, 0])), UP = cross(RT, FW), FOC = H / 2 / Math.tan((8.8 * Math.PI) / 180);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const project = (p) => { const v = [p[0] - EYE[0], p[1] - EYE[1], p[2] - EYE[2]], z = dot(v, FW); return [W / 2 + (dot(v, RT) / z) * FOC, H / 2 - (dot(v, UP) / z) * FOC, FOC / z, z]; };
const RING = [0, 0.86, 1.6]; // where a called ball lands
/** The landing spot as fractions of the picture, and the landed ball's width as a fraction of the picture's. */
export const LAND = (() => { const p = project(RING); return [p[0] / W, p[1] / H, (2 * 0.6 * p[2]) / W]; })();
const turn = (v, w, dt) => norm([v[0] + (w[1] * v[2] - w[2] * v[1]) * dt, v[1] + (w[2] * v[0] - w[0] * v[2]) * dt, v[2] + (w[0] * v[1] - w[1] * v[0]) * dt]);

export function ballCage(numbers) {
  const el = document.createElement("canvas"); el.width = W; el.height = H; el.className = "fh-cage"; el.setAttribute("aria-hidden", "true");
  const x = el.getContext("2d"), rnd = (a) => (Math.random() - 0.5) * a;
  let ang = 0, om = 0, out = null, raf = 0;
  const make = (n, y = 0) => { const f = norm([rnd(1.1), rnd(1.1), Math.random() < 0.75 ? 1 : 0.2]), s = cross(f, [rnd(0.8), 1, 0]); return { n, p: [rnd(2), y + rnd(1), rnd(2)], v: [0, 0, 0], w: [0, 0, 0], f, u: norm(cross(s, f)) }; };
  const balls = numbers.map((n) => make(n));

  function step(dt) {
    ang += om * dt;
    for (const b of balls) { b.o = b.p.slice(); b.v[1] -= 16 * dt; for (let i = 0; i < 3; i++) { b.v[i] *= 1 - 0.5 * dt; b.p[i] += b.v[i] * dt; } }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i].p, b = balls[j].p, dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], l2 = dx * dx + dy * dy + dz * dz;
        if (l2 >= 1.145 || !l2) continue;
        const l = Math.sqrt(l2), m = (1.07 - l) / l / 2;
        a[0] += dx * m; a[1] += dy * m; a[2] += dz * m; b[0] -= dx * m; b[1] -= dy * m; b[2] -= dz * m;
      }
      for (const b of balls) { const l = Math.hypot(...b.p); if (l > LIM) b.p = b.p.map((v) => (v * LIM) / l); }
    }
    for (const b of balls) {
      b.v = b.p.map((v, i) => (v - b.o[i]) / dt);
      const sp = Math.hypot(...b.v); if (sp > 9) b.v = b.v.map((v) => (v * 9) / sp);
      if (Math.hypot(...b.p) > LIM - 0.04) { const g = Math.min(1, dt * (om > 0.3 ? 9 : 5)), wall = [0, -om * b.p[2], om * b.p[1]]; b.v = b.v.map((v, i) => v + (wall[i] - v) * g); }
      if (om < 0.05) b.v = b.v.map((v) => v * (1 - 3 * dt));
      const want = [om * 0.6 + b.v[2] * 0.8, 0, -b.v[0]]; b.w = b.w.map((v, i) => v + (want[i] - v) * 0.1);
      b.f = turn(b.f, b.w, dt); b.u = turn(b.u, b.w, dt); const s = cross(b.u, b.f); b.u = norm(cross(b.f, s));
    }
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    if (pic("stand").naturalWidth) x.drawImage(pic("stand"), 0, 0);
    const k = Math.floor((((ang / (Math.PI / 12)) % 1) + 1) % 1 * 6), bars = (n) => pic(n).naturalWidth && x.drawImage(pic(n), k * CAGE[2], 0, CAGE[2], CAGE[2], CAGE[0], CAGE[1], CAGE[2], CAGE[2]);
    bars("back");
    for (const b of balls.map((o) => ({ o, s: project([o.p[0], o.p[1] + CY, o.p[2]]) })).sort((a, c) => c.s[3] - a.s[3])) {
      const [px, py, sc] = b.s, r = R * sc, g = x.createRadialGradient(px + 2, py + 6, r * 0.7, px + 2, py + 6, r * 1.18);
      g.addColorStop(0, "rgba(20,8,8,.5)"); g.addColorStop(1, "rgba(20,8,8,0)"); x.fillStyle = g; x.beginPath(); x.arc(px + 2, py + 6, r * 1.18, 0, 7); x.fill();
      drawBall(x, b.o.n, px, py, r, b.o.f, b.o.u);
    }
    bars("front");
    const c = Math.floor((((ang / (2 * Math.PI)) % 1) + 1) % 1 * 24);
    if (pic("crank").naturalWidth) x.drawImage(pic("crank"), c * CRANK[2], 0, CRANK[2], CRANK[3], CRANK[0], CRANK[1], CRANK[2], CRANK[3]);
    if (out) {
      const p = out.t, y = CY - RAD + (RING[1] - (CY - RAD)) * p * p, z = 0.6 + (RING[2] - 0.6) * p, s = project([0, y, z]), r = (0.3 + 0.3 * Math.min(1, p * 1.6)) * s[2], a = (1 - p) * 5;
      drawBall(x, out.n, s[0], s[1], r, norm([0, -Math.sin(a), Math.cos(a) + 0.001]), norm([0, Math.cos(a), Math.sin(a)]));
    }
  }
  const settle = () => { om = 0; for (let i = 0; i < 260; i++) step(1 / 144); };
  /** Runs fn(seconds so far, dt) every frame until it returns true. */
  const run = (fn) => new Promise((done) => {
    cancelAnimationFrame(raf);
    const t0 = performance.now(); let last = t0;
    const tick = () => {
      if (!el.isConnected) return done();
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      const end = fn((now - t0) / 1000, dt); draw();
      if (end) done(); else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  const simulate = (dt) => { const n = Math.max(1, Math.round(dt * 144)); for (let i = 0; i < n; i++) step(1 / 144); };
  settle();
  return {
    el, draw,
    has: (n) => balls.some((b) => b.n === n),
    /** Drops a ball back in at the top; it falls with the next spin. */
    put(n) { if (!this.has(n)) balls.push(make(n, 1.4)); },
    /** Turns the cage, then lets ball n fall out onto the gold ring. onDrop runs as it lands. */
    async spin(n, onDrop) {
      const T = 1.6;
      await run((t, dt) => { om = 7.5 * Math.min(1, t / 0.2) * Math.max(0, Math.min(1, (T - 0.4 - t) / 0.35)); simulate(dt); return t >= T - 0.28; });
      const i = balls.findIndex((b) => b.n === n); if (i >= 0) balls.splice(i, 1);
      out = { n, t: 0 }; om = 0;
      await run((t, dt) => { out.t = Math.min(1, t / 0.28); simulate(dt); return t >= 0.28; });
      onDrop?.();
      await run((t, dt) => { simulate(dt); return t >= 0.35; });
    },
    /** The called ball leaves the ring. */
    take() { out = null; draw(); },
  };
}
