// Broadside shot effects, realistic version (Kevin 2026-12-06: round 1 looked cartoony / AI-made, wants it more real).
// One full-screen canvas over the table. Fire, smoke, spray and mist are soft noise-textured puffs (made once at
// start), fire drawn additively with a heat ramp (white-yellow core cooling through orange and red into soot),
// smoke drawn normally so it hides what's behind it. Sparks, timber splinters and droplets fly under gravity.
// A flash of firelight washes over the board. Three looks: "column" (fire column + black smoke, seen side-on),
// "powder" (period black-powder: short flash, big white-grey gunsmoke), "above" (seen from above like the chart:
// fireball and smoke spread out across the water, shock ring). Always plays; no reduced-motion skip (Kevin).
// Self-contained (no imports).

const R = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- textures ---------- */
function valueNoise(n, cells, seed) {
  // fractal value noise in [0,1], n x n
  let s = seed * 9973 + 7;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out = new Float32Array(n * n);
  let amp = 1, tot = 0;
  for (let o = 0; o < 4; o++, cells *= 2, amp *= .5) {
    const g = Array.from({ length: (cells + 1) * (cells + 1) }, rand);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / n * cells, fy = y / n * cells, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), i = iy * (cells + 1) + ix;
      const a = g[i] + (g[i + 1] - g[i]) * sx, b = g[i + cells + 1] + (g[i + cells + 2] - g[i + cells + 1]) * sx;
      out[y * n + x] += (a + (b - a) * sy) * amp;
    }
    tot += amp;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
function puffTex(n, seed, { edge = 2.2, grain = 1, cells = 3, detail = .5, dark = .25 } = {}) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d"), img = x.createImageData(n, n), nz = valueNoise(n, cells, seed), fine = valueNoise(n, cells * 3, seed + 50);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = (i + .5) / n * 2 - 1, dy = (j + .5) / n * 2 - 1, d = Math.sqrt(dx * dx + dy * dy);
    const v = nz[j * n + i], f = fine[j * n + i];
    // lumpy edge: noise eats into the falloff so puffs are billows, not discs
    let a = clamp((1 - (d + (v - .5) * .7 * grain)) * edge, 0, 1);
    a = a * a * (3 - 2 * a) * clamp(.55 + f * .7, 0, 1);
    // inner detail: lit from upper left, darker in the folds
    const lit = clamp(.62 + (v - .5) * detail * 1.4 + (f - .5) * detail * .8 - (dx + dy) * .16, .25, 1) * (1 - dark) / .75 + (dark - .25) / .75;
    const k = (j * n + i) * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = lit * 255; img.data[k + 3] = a * 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}
function tint(src, [r, g, b]) {
  const c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
  const x = c.getContext("2d");
  x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = "multiply"; x.drawImage(src, 0, 0);
  x.globalCompositeOperation = "destination-in"; x.drawImage(src, 0, 0);
  return c;
}
const lerp3 = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
function ramp(stops, steps) {
  return Array.from({ length: steps }, (_, k) => {
    const t = k / (steps - 1) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(t));
    return lerp3(stops[i], stops[i + 1], t - i);
  });
}
const FIRE_RAMP = ramp([[255, 250, 225], [255, 214, 120], [255, 150, 45], [235, 90, 22], [160, 45, 14], [70, 28, 14]], 14);
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const base = [0, 1, 2, 3].map((s) => puffTex(128, s + 1, { edge: 2.4, cells: 3, detail: .8 }));
  const flame = [0, 1, 2, 3].map((s) => puffTex(96, s + 21, { edge: 1.6, cells: 4, grain: 1.4, detail: 1.1 }));
  const wisp = [0, 1, 2].map((s) => puffTex(96, s + 11, { edge: 1.8, grain: 1.5, cells: 4, detail: .5, dark: .8 })); // white on the bright sea
  const cloud = [0, 1, 2, 3].map((s) => puffTex(128, s + 1, { edge: 2.4, cells: 3, detail: .8, dark: .62 }));
  TEX = {
    fire: FIRE_RAMP.map((col) => flame.map((b) => tint(b, col.map((v) => Math.min(255, v * 1.25))))),
    soot: ramp([[70, 58, 50], [38, 35, 34], [22, 22, 24]], 6).map((col) => base.map((b) => tint(b, col.map((v) => Math.min(255, v * 1.5))))),
    powder: ramp([[250, 246, 236], [226, 224, 218], [196, 196, 196]], 6).map((col) => cloud.map((b) => tint(b, col.map((v) => Math.min(255, v * 1.3))))),
    spray: [[240, 247, 252], [200, 222, 236]].map((col) => wisp.map((b) => tint(b, col.map((v) => Math.min(255, v * 1.2))))),
  };
  return TEX;
}

/* ---------- the canvas and the loop ---------- */
let cv = null, cx = null, parts = [], lights = [], extra = [], raf = 0, last = 0;
function ensure() {
  if (!cv || !cv.isConnected) {
    cv = document.createElement("canvas");
    Object.assign(cv.style, { position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 60 });
    document.body.append(cv); cx = cv.getContext("2d");
  }
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  textures();
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  cx.clearRect(0, 0, innerWidth, innerHeight);
  for (const f of extra) f.draw(cx, dt);
  extra = extra.filter((f) => !f.done);
  // firelight on the board
  cx.globalCompositeOperation = "lighter";
  for (const L of lights) {
    L.age += dt; const k = clamp(1 - L.age / L.life, 0, 1);
    if (k <= 0) continue;
    const g = cx.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
    g.addColorStop(0, `rgba(255,170,80,${.55 * k * k * L.a})`); g.addColorStop(.4, `rgba(255,120,40,${.22 * k * k * L.a})`); g.addColorStop(1, "rgba(255,90,20,0)");
    cx.fillStyle = g; cx.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
  }
  lights = lights.filter((L) => L.age < L.life);
  // particles, back to front by layer
  for (const layer of [0, 1, 2, 3]) {
    for (const p of parts) {
      if (p.layer !== layer || p.age < 0) continue;
      const t = p.age / p.life;
      const size = p.size * (1 + p.grow * Math.pow(t, .6));
      if (p.kind === "fire") {
        cx.globalCompositeOperation = "lighter";
        const ci = Math.min(FIRE_RAMP.length - 1, Math.floor((p.heat + t * (1 - p.heat)) * FIRE_RAMP.length));
        cx.globalAlpha = clamp(p.alpha * .55 * (t < .08 ? t / .08 : 1) * (1 - Math.pow(t, 1.5)), 0, 1);
        drawTex(TEX.fire[ci][p.v], p, size);
      } else if (p.kind === "soot" || p.kind === "powder" || p.kind === "spray") {
        cx.globalCompositeOperation = "source-over";
        const set = TEX[p.kind], ci = Math.min(set.length - 1, Math.floor(t * set.length));
        const fadeIn = p.fadeIn || .12;
        cx.globalAlpha = clamp(p.alpha * (t < fadeIn ? t / fadeIn : 1) * (1 - Math.pow(t, p.fadeOut || 1.4)), 0, 1);
        drawTex(set[ci][p.v % set[ci].length], p, size);
      } else if (p.kind === "spark") {
        cx.globalCompositeOperation = "lighter";
        const k = 1 - t, sp = Math.hypot(p.vx, p.vy), len = Math.min(26, sp * .022) + 1;
        cx.globalAlpha = clamp(k * 1.2, 0, 1);
        cx.strokeStyle = t < .4 ? "#fff2c8" : t < .7 ? "#ffb347" : "#e2581c"; cx.lineWidth = p.size; cx.lineCap = "round";
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx / sp * len, p.y - p.vy / sp * len); cx.stroke();
      } else if (p.kind === "drop") {
        cx.globalCompositeOperation = "source-over"; cx.globalAlpha = clamp((1 - t) * .95, 0, 1);
        const sp = Math.hypot(p.vx, p.vy) || 1, len = Math.min(10, sp * .012) + .5;
        cx.strokeStyle = "rgba(236,246,252,.95)"; cx.lineWidth = p.size; cx.lineCap = "round";
        cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx / sp * len, p.y - p.vy / sp * len); cx.stroke();
      } else if (p.kind === "chip") {
        cx.globalCompositeOperation = "source-over"; cx.globalAlpha = clamp((1 - t) * 3, 0, 1);
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
        cx.fillStyle = p.col; cx.fillRect(-p.size / 2, -p.size * .13, p.size, p.size * .26);
        cx.fillStyle = "rgba(255,200,140,.35)"; cx.fillRect(-p.size / 2, -p.size * .13, p.size, p.size * .07);
        cx.restore();
      } else if (p.kind === "ring") {
        cx.globalCompositeOperation = "source-over";
        const r = p.size * (1 + p.grow * (1 - Math.pow(1 - t, 3)));
        cx.globalAlpha = clamp(p.alpha * (1 - t), 0, 1);
        const g = cx.createRadialGradient(p.x, p.y, r * .82, p.x, p.y, r);
        g.addColorStop(0, p.col + "0)"); g.addColorStop(.75, p.col + ".9)"); g.addColorStop(1, p.col + "0)");
        cx.fillStyle = g; cx.save(); cx.translate(p.x, p.y); cx.scale(1, p.squash || 1); cx.translate(-p.x, -p.y);
        cx.beginPath(); cx.arc(p.x, p.y, r, 0, Math.PI * 2); cx.fill(); cx.restore();
      }
    }
  }
  cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
  for (const p of parts) {
    p.age += dt;
    if (p.age < 0) continue;
    p.vx += (p.ax || 0) * dt; p.vy += (p.ay || 0) * dt;
    if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.vr || 0) * dt;
    if (p.floor != null && p.y > p.floor) { p.y = p.floor; p.vy *= -.15; p.vx *= .5; p.vr *= .5; }
  }
  parts = parts.filter((p) => p.age < p.life);
  if (parts.length || lights.length || extra.length) raf = requestAnimationFrame(tick);
  else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
}
function drawTex(tex, p, size) {
  cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(1, p.squash || 1);
  cx.drawImage(tex, -size / 2, -size / 2, size, size); cx.restore();
}
function add(o) { parts.push({ age: 0, vx: 0, vy: 0, rot: R(0, 6.28), vr: R(-.6, .6), v: Math.floor(R(0, 4)), layer: 1, grow: 0, alpha: 1, ...o }); }
const flash = (x, y, r, life = .5, a = 1) => lights.push({ x, y, r, life, a, age: 0 });

/** Hides the fire and smoke while something else has the screen, and starts clean afterwards. */
export function veil(on) {
  if (!cv) return;
  cv.style.transition = "opacity .2s"; cv.style.opacity = on ? 0 : 1;
  if (!on) { parts = []; lights = []; }
}
/** Page position of cell i's centre inside a chart element (cell size s, label pad P). */
export function cellPage(chart, i, s, P) {
  const b = chart.getBoundingClientRect(), svg = chart.querySelector("svg"), sc = svg ? b.width / svg.viewBox.baseVal.width : 1;
  return { x: b.left + (P + (i % 10) * s + s / 2) * sc, y: b.top + (P + Math.floor(i / 10) * s + s / 2) * sc, s: s * sc };
}

/* ---------- hits ---------- */
/** Hit at page point (x, y), cell size s. look: column | powder | above. Resolves when the worst is over. */
export function hit(x, y, s, look = "column", { scale = 1 } = {}) {
  ensure();
  const k = s * scale;
  flash(x, y, k * 7, .7, 1);
  // sparks and splinters for every look
  for (let n = 0; n < 40 * scale; n++) {
    const a = look === "above" ? R(0, 6.28) : R(-Math.PI * .95, -Math.PI * .05), v = k * R(4, 13);
    add({ kind: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: look === "above" ? 0 : k * 9, drag: 1.4, size: R(1, 2.2), life: R(.35, .9), layer: 3 });
  }
  for (let n = 0; n < 16 * scale; n++) {
    const a = look === "above" ? R(0, 6.28) : R(-Math.PI * .9, -Math.PI * .1), v = k * R(2.5, 8);
    add({ kind: "chip", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: look === "above" ? 0 : k * 14, drag: look === "above" ? 3.2 : .6, size: k * R(.18, .42), vr: R(-14, 14), col: ["#3a2614", "#5a3a1e", "#2a1a0e", "#6b4724"][n % 4], life: R(.9, 1.5), layer: 3, floor: look === "above" ? null : y + k * R(.2, 1.2) });
  }
  if (look === "column") {
    // a fireball, then a rising column of fire that cools into thick black smoke
    for (let n = 0; n < 16; n++) add({ kind: "fire", x: x + R(-.25, .25) * k, y: y + R(-.2, .2) * k, vx: R(-1.8, 1.8) * k, vy: R(-2.6, .4) * k, drag: 2.2, size: k * R(1, 1.7), grow: .9, heat: R(.1, .3), life: R(.35, .6), alpha: .95, layer: 2 });
    for (let n = 0; n < 50; n++) {
      const d = R(0, .6);
      add({ kind: "fire", age: -d, x: x + R(-.3, .3) * k, y: y - R(0, .3) * k, vx: R(-.6, .6) * k, vy: -k * R(4, 7.5) * (1 - d * .6), ay: -k * 1.5, drag: 1.2, size: k * R(.7, 1.2), grow: 1.1, heat: R(.15, .4), life: R(.5, .9), alpha: .8, layer: 2 });
    }
    for (let n = 0; n < 46; n++) {
      const d = R(.08, .9);
      add({ kind: "soot", age: -d, x: x + R(-.35, .35) * k, y: y - R(.3, 1.2) * k, vx: R(-.7, .7) * k + k * .25, vy: -k * R(3, 5.5), ay: -k * .3, drag: .8, size: k * R(1, 1.6), grow: 1.8, life: R(2, 3), alpha: .95, fadeOut: 1.6, layer: 1 });
    }
    return wait(1100);
  }
  if (look === "powder") {
    // black powder: a sharp orange flash, then a big rolling cloud of white-grey gunsmoke that drifts
    for (let n = 0; n < 22; n++) add({ kind: "fire", x: x + R(-.2, .2) * k, y: y + R(-.2, .2) * k, vx: R(-3, 3) * k, vy: R(-3.5, .5) * k, drag: 4, size: k * R(.9, 1.6), grow: .6, heat: R(0, .25), life: R(.2, .4), alpha: 1, layer: 2 });
    for (let n = 0; n < 50; n++) {
      const a = R(-Math.PI, 0), v = k * R(1.5, 5.5), d = R(0, .35);
      add({ kind: "powder", age: -d, x: x + R(-.2, .2) * k, y: y + R(-.2, .2) * k, vx: Math.cos(a) * v + k * .4, vy: Math.sin(a) * v * .8, ay: -k * .4, drag: 2.2, size: k * R(1, 1.8), grow: 1.7, life: R(2, 3.2), alpha: .9, fadeIn: .05, fadeOut: 2, layer: 1 });
    }
    // a lick of fire left burning on the deck
    for (let n = 0; n < 24; n++) add({ kind: "fire", age: -R(.2, 1.2), x: x + R(-.2, .2) * k, y: y, vx: R(-.2, .2) * k, vy: -k * R(1, 2), drag: 1, size: k * R(.5, .8), grow: .5, heat: R(.2, .4), life: R(.4, .7), alpha: .7, layer: 2 });
    return wait(1100);
  }
  // seen from above: fireball spreads across the deck, shock ring over the water, smoke drifts downwind
  add({ kind: "ring", x, y, size: k * .4, grow: 6, life: .6, alpha: .35, col: "rgba(230,240,248," });
  for (let n = 0; n < 36; n++) {
    const a = R(0, 6.28), v = k * R(1, 5);
    add({ kind: "fire", x: x + Math.cos(a) * k * .1, y: y + Math.sin(a) * k * .1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3.6, size: k * R(.9, 1.6), grow: .8, heat: R(0, .2), life: R(.35, .75), alpha: .9, layer: 2 });
  }
  for (let n = 0; n < 44; n++) {
    const a = R(0, 6.28), v = k * R(.6, 3.2), d = R(.05, .8);
    add({ kind: "soot", age: -d, x: x + Math.cos(a) * k * .3, y: y + Math.sin(a) * k * .3, vx: Math.cos(a) * v + k * .9, vy: Math.sin(a) * v - k * .25, drag: 1.4, size: k * R(1, 1.6), grow: 2, life: R(1.8, 2.8), alpha: .75, fadeOut: 1.6, layer: 1 });
  }
  for (let n = 0; n < 16; n++) add({ kind: "fire", age: -R(.3, 1.4), x: x + R(-.25, .25) * k, y: y + R(-.25, .25) * k, vx: k * .3, vy: -k * .1, drag: 1, size: k * R(.5, .8), grow: .4, heat: R(.2, .45), life: R(.4, .7), alpha: .65, layer: 2 });
  return wait(1100);
}

/* ---------- misses ---------- */
export function miss(x, y, s, look = "column") {
  ensure();
  const k = s;
  if (look === "above") {
    add({ kind: "ring", x, y, size: k * .3, grow: 4, life: 1.3, alpha: .75, col: "rgba(236,246,252," });
    add({ kind: "ring", x, y, size: k * .25, grow: 2.6, life: 1.6, alpha: .5, col: "rgba(236,246,252,", age: -.25 });
    for (let n = 0; n < 34; n++) { const a = R(0, 6.28), v = k * R(1, 4.5); add({ kind: "spray", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, size: k * R(.6, 1.1), grow: 1.2, life: R(.7, 1.3), alpha: .7, v: n, layer: 1 }); }
    for (let n = 0; n < 50; n++) { const a = R(0, 6.28), v = k * R(3, 9); add({ kind: "drop", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3.5, size: R(1, 2), life: R(.4, .8), layer: 3 }); }
    for (let n = 0; n < 10; n++) add({ kind: "spray", age: -R(.1, .5), x: x + R(-.2, .2) * k, y: y + R(-.2, .2) * k, vx: 0, vy: 0, size: k * .9, grow: 1.5, life: R(1, 1.6), alpha: .45, v: n, layer: 0 });
    return wait(900);
  }
  // side-on: a tall white plume that climbs, hangs and collapses, with mist rolling out at the base
  const tall = look === "powder" ? .8 : 1;
  for (let n = 0; n < 70; n++) {
    const d = R(0, .25), spread = R(-1, 1);
    add({ kind: "spray", age: -d, x: x + spread * k * .25, y, vx: spread * k * .9, vy: -k * R(6, 11) * tall * (1 - Math.abs(spread) * .35), ay: k * 13, drag: .7, size: k * R(.5, .95), grow: 1, life: R(1, 1.5), alpha: .8, v: n, layer: 1, floor: y + k * .1 });
  }
  for (let n = 0; n < 70; n++) { const a = R(-Math.PI * .7, -Math.PI * .3), v = k * R(5, 12) * tall; add({ kind: "drop", x: x + R(-.2, .2) * k, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: k * 14, size: R(1, 2.2), life: R(.8, 1.4), layer: 3 }); }
  for (let n = 0; n < 16; n++) add({ kind: "spray", age: -R(.3, .9), x: x + R(-.4, .4) * k, y: y - R(0, .4) * k, vx: R(-1.6, 1.6) * k, vy: -R(0, .3) * k, drag: 1.5, size: k * R(.9, 1.4), grow: 1.4, life: R(1.2, 1.8), alpha: .45, v: n, layer: 0 });
  add({ kind: "ring", x, y, size: k * .3, grow: 3.5, life: 1.4, alpha: .6, squash: .45, col: "rgba(236,246,252,", age: -.1 });
  return wait(900);
}

/* ---------- the cannonball ---------- */
/** Fires from page point a to b over ms; muzzle blast of powder smoke at a, smoke trail, the ball in perspective. */
export function fire(a, b, s, ms = 1400) {
  ensure();
  const k = s;
  flash(a.x, a.y, k * 5, .4, .8);
  for (let n = 0; n < 14; n++) add({ kind: "fire", x: a.x, y: a.y, vx: (b.x > a.x ? 1 : -1) * k * R(2, 7), vy: R(-2, 1) * k, drag: 5, size: k * R(.6, 1.1), grow: .5, heat: R(0, .2), life: R(.15, .3), alpha: 1, layer: 2 });
  for (let n = 0; n < 30; n++) add({ kind: "powder", x: a.x, y: a.y, vx: (b.x > a.x ? 1 : -1) * k * R(1, 6), vy: R(-2.5, .8) * k, ay: -k * .3, drag: 2.4, size: k * R(.8, 1.3), grow: 1.8, life: R(1.6, 2.6), alpha: .85, fadeIn: .04, fadeOut: 2, layer: 1 });
  const peak = Math.min(a.y, b.y) - Math.max(140, Math.abs(b.x - a.x) * .3), qx = (a.x + b.x) / 2, qy = peak * 2 - (a.y + b.y) / 2;
  const at = (t) => { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * qx + t * t * b.x, y: u * u * a.y + 2 * u * t * qy + t * t * b.y }; };
  const t0 = performance.now(), d0 = Math.max(13, k * .36);
  let trail = 0;
  return new Promise((done) => {
    extra.push({ draw(c, dt) {
      const t = clamp((performance.now() - t0) / ms, 0, 1), p = at(t), lin = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, lift = lin.y - p.y, sc = 1 + lift / 380, d = d0 * sc;
      // shadow on the water
      c.globalCompositeOperation = "source-over"; c.globalAlpha = .35 / sc;
      c.fillStyle = "#020a14"; c.beginPath(); c.ellipse(lin.x, lin.y, d * .6 / sc, d * .25 / sc, 0, 0, 6.28); c.fill();
      // motion-blurred ball
      const q = at(Math.max(0, t - .025));
      for (let m = 3; m >= 0; m--) {
        const f = m / 4, bx = p.x + (q.x - p.x) * f, by = p.y + (q.y - p.y) * f;
        c.globalAlpha = m ? .18 : 1;
        const g = c.createRadialGradient(bx - d * .18, by - d * .2, d * .05, bx, by, d * .55);
        g.addColorStop(0, "#9aa0a6"); g.addColorStop(.35, "#3b3f44"); g.addColorStop(1, "#0b0c0e");
        c.fillStyle = g; c.beginPath(); c.arc(bx, by, d / 2, 0, 6.28); c.fill();
      }
      c.globalAlpha = 1;
      if ((trail += dt) > .03 && t < 1) { trail = 0; add({ kind: "powder", x: p.x, y: p.y, vx: 0, vy: -k * .2, size: k * .35 * sc, grow: 1.4, life: .9, alpha: .35, fadeIn: .02, layer: 0 }); }
      if (t >= 1) { this.done = true; done(); }
    } });
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  });
}

/* ---------- a ship going down ---------- */
/** Fires and smoke along every square of the ship (page points), heavy smoke lingering while the hull goes under. */
export function burn(points, s, look = "column") {
  ensure();
  points.forEach((p, n) => setTimeout(() => hit(p.x, p.y, s, look, { scale: .75 }), n * 180));
  // a long smouldering fire and smoke over the wreck while it sinks
  for (const p of points) {
    for (let n = 0; n < 12; n++) add({ kind: "fire", age: -R(.4, 2.2), x: p.x + R(-.3, .3) * s, y: p.y + R(-.2, .2) * s, vx: R(-.2, .2) * s, vy: look === "above" ? 0 : -s * R(1.2, 2.2), drag: 1, size: s * R(.6, 1), grow: .6, heat: R(.15, .35), life: R(.5, .8), alpha: .75, layer: 2 });
    for (let n = 0; n < 8; n++) add({ kind: look === "powder" ? "powder" : "soot", age: -R(.6, 2.4), x: p.x + R(-.3, .3) * s, y: p.y, vx: s * R(.2, .8), vy: look === "above" ? -s * .2 : -s * R(1.5, 3), drag: .8, size: s * R(.9, 1.4), grow: 1.8, life: R(1.8, 2.6), alpha: .7, fadeOut: 1.6, layer: 1 });
    for (let n = 0; n < 6; n++) add({ kind: "spray", age: -R(1.4, 2.8), x: p.x + R(-.3, .3) * s, y: p.y + R(-.3, .3) * s, vx: 0, vy: -s * .15, size: s * R(.25, .45), grow: .8, life: R(.6, 1), alpha: .7, v: n, layer: 3 });
  }
  return wait(points.length * 180 + 600);
}

export function shake(el, power = 1) {
  const p = 8 * power, f = [];
  for (let k = 0; k < 10; k++) { const d = 1 - k / 10; f.push({ transform: `translate(${R(-p, p) * d}px, ${R(-p, p) * d * .7}px)` }); }
  f.push({ transform: "none" });
  return el.animate(f, { duration: 450 + 200 * power, easing: "linear" }).finished;
}
/** Camera push-in on the chart being fired at (towards page point), then back. */
export function pushIn(el, pt, on = true) {
  const b = el.getBoundingClientRect();
  el.style.transformOrigin = `${pt.x - b.left}px ${pt.y - b.top}px`;
  return el.animate(on ? [{ transform: "scale(1)" }, { transform: "scale(1.12)" }] : [{ transform: "scale(1.12)" }, { transform: "scale(1)" }],
    { duration: on ? 1300 : 500, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).finished;
}
/**
 * A big gold call stamped over the table: "Two in a row", "Galleon sunk!". kind "sunk" is red-edged.
 * Sits centred over host (an element) for ms, then lifts away.
 */
export function call(host, text, { sub = "", ms = 1500, kind = "" } = {}) {
  const r = host.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "bsfx-call" + (kind ? " " + kind : "");
  Object.assign(el.style, { left: r.left + r.width / 2 + "px", top: r.top + r.height / 2 + "px" });
  el.innerHTML = `<i></i><b></b>${sub ? "<small></small>" : ""}<i></i>`;
  el.querySelector("b").textContent = text;
  if (sub) el.querySelector("small").textContent = sub;
  document.body.append(el);
  const a = el.animate([
    { transform: "translate(-50%,-50%) scale(1.6) rotate(-3deg)", opacity: 0 },
    { transform: "translate(-50%,-50%) scale(.96) rotate(-1.5deg)", opacity: 1, offset: .12 },
    { transform: "translate(-50%,-50%) scale(1) rotate(-1.5deg)", opacity: 1, offset: .2 },
    { transform: "translate(-50%,-50%) scale(1) rotate(-1.5deg)", opacity: 1, offset: .85 },
    { transform: "translate(-50%,-62%) scale(1.02) rotate(-1.5deg)", opacity: 0 },
  ], { duration: ms + 450, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
  return a.finished.then(() => el.remove());
}

function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }
