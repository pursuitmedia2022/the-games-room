// Wrong-answer effect concepts (to replace the rain cloud). Each concept is a pure function of time:
// frame(x, t, s) draws onto a full-screen canvas and may set styles on s.target; sound(a, out, t0) schedules Web Audio.
// Deterministic (seeded) so the same frames can be captured for video and run live.

/* ---------- helpers ---------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t) => t * t * (3 - 2 * t);

// Tileable value noise -> fbm grid, sampled bilinearly with wrap.
function makeNoise(seed, N = 256) {
  const r = rng(seed), L = 64, lat = Array.from({ length: L * L }, r), g = new Float32Array(N * N);
  const vn = (x, y, p) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const at = (i, j) => lat[((j % p + p) % p) * L + ((i % p + p) % p)];
    return (at(X, Y) * (1 - sx) + at(X + 1, Y) * sx) * (1 - sy) + (at(X, Y + 1) * (1 - sx) + at(X + 1, Y + 1) * sx) * sy; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let v = 0, amp = 0.5, f = 4;
    for (let o = 0; o < 5; o++) { v += amp * vn(i / N * f, j / N * f, f); amp *= 0.5; f *= 2; }
    g[j * N + i] = v / 0.97;
  }
  const s = (x, y) => { x = ((x % 1) + 1) % 1 * N; y = ((y % 1) + 1) % 1 * N; const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, X1 = (X + 1) % N, Y1 = (Y + 1) % N;
    return (g[Y * N + X] * (1 - fx) + g[Y * N + X1] * fx) * (1 - fy) + (g[Y1 * N + X] * (1 - fx) + g[Y1 * N + X1] * fx) * fy; };
  return s;
}
let NOISE = null; const noise = () => NOISE || (NOISE = makeNoise(7));
function noiseCanvas(w, h, seed, tint) {
  const n = makeNoise(seed), c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"), d = x.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = clamp((n(i / w, j / h * h / w) - 0.35) * 2.2), k = (j * w + i) * 4;
    d.data[k] = tint[0]; d.data[k + 1] = tint[1]; d.data[k + 2] = tint[2]; d.data[k + 3] = v * 255; }
  x.putImageData(d, 0, 0); return c;
}
function subLine(x, s, text, y, alpha, color = "#f0d9a8", size = 0.026) {
  if (!text || alpha <= 0) return;
  x.save(); x.globalAlpha = alpha; x.font = `700 ${Math.round(s.h * size)}px "Open Sans", Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
  try { x.letterSpacing = "0.16em"; } catch {}
  x.shadowColor = "rgba(0,0,0,.9)"; x.shadowBlur = 18; x.fillStyle = color; x.fillText(text.toUpperCase(), s.w / 2, y); x.restore();
}

/* ---------- sound pieces ---------- */
let NB = null;
function nbuf(a) { if (!NB || NB.sampleRate !== a.sampleRate) { const n = a.sampleRate * 2; NB = a.createBuffer(1, n, a.sampleRate); const d = NB.getChannelData(0); const r = rng(3); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; } return NB; }
function env(g, t, peak, atk, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function nz(a, out, t, dur, type, f0, f1, peak, q = 0.8, atk = 0.004) {
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = nbuf(a); s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, peak, atk, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, (t * 0.37) % 1.5); s.stop(t + dur + 0.05); return g;
}
function tone(a, out, type, f0, f1, t, dur, peak, atk = 0.01) {
  const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, peak, atk, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05); return o;
}
function boom(a, out, t, v = 0.7) { tone(a, out, "sine", 110, 32, t, 1.6, v, 0.005); nz(a, out, t, 0.5, "lowpass", 700, 60, v * 0.5); }
/* A low string-section "dun" in a minor key, through a lowpass. */
function strings(a, out, notes, t, dur, v = 0.05) {
  const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(900, t + 0.4); lp.frequency.linearRampToValueAtTime(350, t + dur); lp.connect(out);
  for (const n of notes) for (const d of [-7, 0, 7]) { const o = tone(a, lp, "sawtooth", n, 0, t, dur, v, 0.12); o.detune.value = d; }
}

/* ======================= CONCEPTS ======================= */
export const CONCEPTS = {};

/* A. Film burn: the projector stutters, the frame catches in the gate and burns through from the middle
   (white-hot hole, orange edge, brown scorch), then the film snaps to black and the picture comes back. */
CONCEPTS.filmburn = {
  name: "Film burn", T: 2.9,
  frame(x, t, s) {
    if (!s.fb) { const r = rng(11); s.fb = { px: s.w * (0.5 + (r() - 0.5) * 0.12), py: s.h * 0.45, GW: 480, GH: 270, off: document.createElement("canvas"), seeds: 0 };
      s.fb.bub = Array.from({ length: 4 }, () => { const a = r() * 6.283, d = 0.12 + r() * 0.1; return [s.fb.px / s.w + Math.cos(a) * d * 0.6, s.fb.py / s.h + Math.sin(a) * d, 0.35 + r() * 0.6]; });
      s.fb.off.width = s.fb.GW; s.fb.off.height = s.fb.GH; s.fb.img = s.fb.off.getContext("2d").createImageData(s.fb.GW, s.fb.GH); }
    const F = s.fb, n = noise(), snap = 1.75, back = 2.0;
    // projector stutter on the page itself
    if (s.target) {
      const j = t < snap ? Math.sin(t * 157) * (t < 0.45 ? 3 : 1.5) + (Math.floor(t * 24) % 5 === 0 ? 4 : 0) : 0, fl = t < snap ? 1 + 0.07 * Math.sin(t * 71) + (Math.floor(t * 24) % 7 === 0 ? -0.12 : 0) : 1;
      s.target.style.transform = t < snap ? `translateY(${j.toFixed(1)}px)` : ""; s.target.style.filter = t < snap ? `brightness(${fl.toFixed(3)}) sepia(${(clamp(t / 0.4) * 0.35).toFixed(2)})` : "";
    }
    if (t < snap) {
      // warm projector vignette + grain + scratches
      const g = x.createRadialGradient(s.w / 2, s.h / 2, s.h * 0.3, s.w / 2, s.h / 2, s.w * 0.75); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(20,8,0,${0.55 * clamp(t / 0.3)})`); x.fillStyle = g; x.fillRect(0, 0, s.w, s.h);
      const fr = Math.floor(t * 24), r = rng(fr * 31 + 5); x.fillStyle = "rgba(255,240,210,.5)";
      for (let i = 0; i < 2; i++) { const sx = r() * s.w; x.globalAlpha = 0.25 * r(); x.fillRect(sx, 0, 1.5, s.h); }
      x.globalAlpha = 1; for (let i = 0; i < 26; i++) { x.fillStyle = r() < 0.5 ? "rgba(0,0,0,.6)" : "rgba(255,245,220,.5)"; const rr = 0.6 + r() * 2.2; x.beginPath(); x.arc(r() * s.w, r() * s.h, rr, 0, 6.283); x.fill(); }
      // the burn
      const bt = t - 0.4;
      if (bt > 0) {
        const R = Math.pow(bt / (snap - 0.4), 1.5) * 0.62 + 0.02, d = F.img.data, GW = F.GW, GH = F.GH, asp = s.w / s.h, cx = F.px / s.w, cy = F.py / s.h;
        for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
          const u = i / GW, v = j / GH, dx = (u - cx) * asp, dy = v - cy, dist = Math.sqrt(dx * dx + dy * dy);
          const nn = n(u * 1.7 + 0.13, v * 1.7 * GH / GW + 0.4) * 0.75 + n(u * 6 + t * 0.15, v * 6 * GH / GW) * 0.25;
          let val = dist / R + (nn - 0.5) * 0.9; const k = (j * GW + i) * 4;
          for (const [bx2, by2, bd] of F.bub) { const tb = bt - bd; if (tb <= 0) continue; const ddx = (u - bx2) * asp, ddy = v - by2, rb = Math.min(0.09, tb * 0.12); val = Math.min(val, Math.sqrt(ddx * ddx + ddy * ddy) / rb + (nn - 0.5) * 0.7); }
          let c = [0, 0, 0], al = 0;
          if (val < 0.8) { c = [255, 236, 200]; al = 255 * (0.85 + 0.15 * Math.sin(t * 50)); }
          else if (val < 0.86) { const f = (val - 0.8) / 0.06; c = [255, 250 - 60 * f, 236 - 170 * f]; al = 255; }
          else if (val < 0.93) { const f = (val - 0.86) / 0.07; c = [255 - 120 * f, 190 - 150 * f, 66 - 50 * f]; al = 255; }
          else if (val < 1.02) { const f = (val - 0.93) / 0.09; c = [135 - 95 * f, 40 - 25 * f, 16 - 10 * f]; al = 255 * (1 - f * 0.15); }
          else if (val < 1.3) { const f = (val - 1.02) / 0.28; c = [70, 34, 8]; al = 200 * (1 - f) * (1 - f); }
          d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = al;
        }
        F.off.getContext("2d").putImageData(F.img, 0, 0);
        x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(F.off, 0, 0, s.w, s.h);
        // heat glow round the edge
        x.save(); x.globalCompositeOperation = "lighter"; x.filter = "blur(14px)"; x.globalAlpha = 0.35; x.drawImage(F.off, 0, 0, s.w, s.h); x.restore();
      }
    } else if (t < back) {
      // film snaps: black with a last white flash
      x.fillStyle = "#000"; x.fillRect(0, 0, s.w, s.h);
      if (t < snap + 0.05) { x.fillStyle = "rgba(255,250,236,.85)"; x.fillRect(0, 0, s.w, s.h); }
    } else {
      const a = 1 - clamp((t - back) / 0.35); x.fillStyle = `rgba(0,0,0,${a})`; x.fillRect(0, 0, s.w, s.h);
      x.fillStyle = `rgba(0,0,0,${0.55 * (1 - clamp((t - s.T + 0.35) / 0.35))})`; x.fillRect(0, 0, s.w, s.h);
    }
    if (t > back) subLine(x, s, s.sub, s.h * 0.5, clamp((t - back) / 0.25) * (1 - clamp((t - this.T + 0.3) / 0.3)));
  },
  sound(a, out, t) {
    // projector clatter
    for (let i = 0; i < 42; i++) nz(a, out, t + i / 24, 0.018, "bandpass", 2200 + (i % 2) * 600, 0, 0.12, 3);
    const hum = tone(a, out, "sawtooth", 96, 0, t, 1.75, 0.025, 0.05); hum.frequency.setValueAtTime(96, t + 0.4); hum.frequency.exponentialRampToValueAtTime(58, t + 1.75);
    // the burn: crackle and sizzle
    nz(a, out, t + 0.4, 1.35, "highpass", 3000, 6000, 0.08, 0.7, 0.4);
    const r = rng(9); for (let i = 0; i < 40; i++) nz(a, out, t + 0.5 + r() * 1.2, 0.012, "highpass", 1500 + r() * 3000, 0, 0.1 + r() * 0.15, 1);
    // snap + flap-flap of loose film, then a low string hit
    nz(a, out, t + 1.75, 0.05, "bandpass", 1200, 0, 0.6, 1.5);
    for (let i = 0; i < 8; i++) nz(a, out, t + 1.8 + i * 0.06 * (1 + i * 0.12), 0.025, "bandpass", 900, 0, 0.25 * (1 - i / 9), 2);
    boom(a, out, t + 1.77, 0.45); strings(a, out, [98, 116.54, 146.83], t + 2.0, 1.1, 0.04);
  },
};

/* B. Wax seal: a deep oxblood wax seal with a gold-leaf X drops and presses onto the screen with a heavy thud. */
function drawSeal(R) {
  const S = Math.ceil(R * 2.6), c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"), C = S / 2, n = noise(), r = rng(21);
  // outline: wobbly disc with spilled lobes
  const lobes = Array.from({ length: 6 }, () => [r() * 6.283, 0.06 + r() * 0.1, 0.18 + r() * 0.25]);
  const rad = (a) => { let v = 1 + (n(Math.cos(a) * 0.15 + 0.5, Math.sin(a) * 0.15 + 0.5) - 0.5) * 0.16; for (const [la, h, w] of lobes) { const d = Math.atan2(Math.sin(a - la), Math.cos(a - la)); v += h * Math.exp(-(d * d) / (w * w * 0.2)); } return R * v; };
  const path = (k = 1, dx = 0, dy = 0) => { x.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * 6.283, rr = rad(a) * k; x.lineTo(C + dx + Math.cos(a) * rr, C + dy + Math.sin(a) * rr); } x.closePath(); };
  // body
  path(); let g = x.createRadialGradient(C - R * 0.35, C - R * 0.4, R * 0.1, C, C, R * 1.25); g.addColorStop(0, "#c2343e"); g.addColorStop(0.45, "#8c1520"); g.addColorStop(1, "#3e0509"); x.fillStyle = g; x.fill();
  // rim lighting: light top-left, shade bottom-right
  x.save(); path(); x.clip();
  x.lineWidth = R * 0.16; x.filter = `blur(${R * 0.05}px)`; path(1, R * 0.05, R * 0.05); x.strokeStyle = "rgba(255,170,160,.35)"; x.stroke(); path(1, -R * 0.05, -R * 0.05); x.strokeStyle = "rgba(20,0,0,.55)"; x.stroke(); x.filter = "none";
  // the pressed well
  const W = R * 0.7; g = x.createRadialGradient(C + W * 0.2, C + W * 0.25, 0, C, C, W); g.addColorStop(0, "#9a1b26"); g.addColorStop(1, "#5c0a12"); x.fillStyle = g; x.beginPath(); x.arc(C, C, W, 0, 6.283); x.fill();
  x.lineWidth = R * 0.05; x.strokeStyle = "rgba(25,0,2,.7)"; x.filter = `blur(${R * 0.02}px)`; x.beginPath(); x.arc(C - R * 0.015, C - R * 0.015, W, Math.PI * 0.8, Math.PI * 1.8); x.stroke();
  x.strokeStyle = "rgba(255,150,140,.45)"; x.beginPath(); x.arc(C + R * 0.015, C + R * 0.015, W, -Math.PI * 0.2, Math.PI * 0.8); x.stroke(); x.filter = "none";
  // ring of text round the well
  x.font = `700 ${R * 0.085}px "Open Sans", Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
  const txt = "THE GAMES ROOM  ·  NOT THIS TIME  ·  ", tr = W * 0.84; let ang = -Math.PI / 2 - 1.0;
  const tot = [...txt].reduce((a, ch) => a + x.measureText(ch).width, 0), gap = (6.283 * tr - tot) / txt.length;
  for (const ch of txt) { const cw = x.measureText(ch).width + gap; ang += cw / tr / 2; x.save(); x.translate(C + Math.cos(ang) * tr, C + Math.sin(ang) * tr); x.rotate(ang + Math.PI / 2);
    x.fillStyle = "rgba(30,0,4,.6)"; x.fillText(ch, -1, -1); x.fillStyle = "rgba(255,170,160,.35)"; x.fillText(ch, 1, 1); x.fillStyle = "#7a1019"; x.fillText(ch, 0, 0); x.restore(); ang += cw / tr / 2; }
  x.lineWidth = R * 0.012; x.strokeStyle = "rgba(40,0,4,.6)"; x.beginPath(); x.arc(C, C, W * 0.7, 0, 6.283); x.stroke();
  // gold-leaf X, raised
  const X = (dx, dy) => { x.beginPath(); const k = W * 0.36; x.moveTo(C - k + dx, C - k + dy); x.lineTo(C + k + dx, C + k + dy); x.moveTo(C + k + dx, C - k + dy); x.lineTo(C - k + dx, C + k + dy); };
  x.lineCap = "square"; x.lineWidth = W * 0.17; X(R * 0.02, R * 0.03); x.strokeStyle = "rgba(25,0,2,.7)"; x.filter = `blur(${R * 0.02}px)`; x.stroke(); x.filter = "none";
  g = x.createLinearGradient(C - W * 0.4, C - W * 0.4, C + W * 0.4, C + W * 0.4); g.addColorStop(0, "#fff3cf"); g.addColorStop(0.3, "#e8c66a"); g.addColorStop(0.55, "#b88a3e"); g.addColorStop(0.75, "#f0d9a8"); g.addColorStop(1, "#8a6224");
  X(0, 0); x.strokeStyle = g; x.stroke();
  x.lineCap = "butt"; x.lineWidth = W * 0.035; X(-W * 0.045, -W * 0.045); x.strokeStyle = "rgba(255,248,225,.25)"; x.stroke(); X(W * 0.045, W * 0.045); x.strokeStyle = "rgba(70,40,5,.35)"; x.stroke();
  // gold flecks
  for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = W * (0.15 + r() * 0.8); x.fillStyle = `rgba(240,217,168,${0.2 + r() * 0.4})`; x.fillRect(C + Math.cos(a) * d, C + Math.sin(a) * d, 1 + r() * 2, 1 + r() * 2); }
  // waxy speculars + grain
  x.globalCompositeOperation = "screen"; for (const [hx, hy, hr, ha] of [[-0.55, -0.55, 0.22, 0.22], [-0.78, -0.15, 0.1, 0.18]]) {
    g = x.createRadialGradient(C + hx * R, C + hy * R, 0, C + hx * R, C + hy * R, hr * R); g.addColorStop(0, `rgba(255,220,215,${ha})`); g.addColorStop(1, "rgba(255,220,215,0)"); x.fillStyle = g; x.fillRect(0, 0, S, S); }
  x.globalCompositeOperation = "source-over"; x.globalAlpha = 0.18; x.drawImage(noiseCanvas(256, 256, 5, [30, 0, 4]), 0, 0, S, S); x.restore();
  return c;
}
CONCEPTS.waxseal = {
  name: "Wax seal", T: 2.6,
  frame(x, t, s) {
    const R = s.h * 0.2; if (!s.seal) s.seal = drawSeal(R * 1.5);
    const fade = 1 - clamp((t - this.T + 0.4) / 0.4), hit = 0.3;
    if (s.target) { const k = t > hit && t < hit + 0.3 ? Math.sin((t - hit) * 60) * 7 * (1 - (t - hit) / 0.3) : 0; s.target.style.transform = k ? `translate(${(k * 0.4).toFixed(1)}px,${k.toFixed(1)}px)` : ""; }
    x.fillStyle = `rgba(0,0,0,${0.62 * clamp(t / 0.25) * fade})`; x.fillRect(0, 0, s.w, s.h);
    const cx = s.w / 2, cy = s.h * 0.43;
    let sc, lift; if (t < hit) { const p = t / hit; sc = 1.9 - 0.9 * p * p; lift = 1 - p * p; } else { const p = t - hit; sc = 1 - 0.05 * Math.exp(-p * 14) * Math.cos(p * 40); lift = 0; }
    x.globalAlpha = fade * clamp(t / 0.1);
    // shadow
    x.save(); x.filter = `blur(${(8 + lift * 40).toFixed(0)}px)`; x.fillStyle = `rgba(0,0,0,${0.75 - lift * 0.4})`; x.beginPath(); x.ellipse(cx + 10 + lift * 60, cy + 16 + lift * 90, R * sc * 1.02, R * sc * 1.0, 0, 0, 6.283); x.fill(); x.restore();
    const S = s.seal.width / 1.5 * sc; x.drawImage(s.seal, cx - S / 2, cy - S / 2, S, S);
    // dust kicked up on impact
    if (t > hit) { const r = rng(4), p = t - hit; for (let i = 0; i < 40; i++) { const a = r() * 6.283, sp = 120 + r() * 220, d = R * 1.05 + sp * (1 - Math.exp(-p * 4)) * 0.6; x.globalAlpha = fade * 0.35 * Math.exp(-p * 2.5) * r();
      x.fillStyle = "#e9dcc4"; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, 1 + r() * 3, 0, 6.283); x.fill(); } }
    x.globalAlpha = 1;
    subLine(x, s, s.sub, cy + R * 1.5, clamp((t - hit - 0.15) / 0.3) * fade);
  },
  sound(a, out, t) {
    nz(a, out, t, 0.28, "bandpass", 300, 900, 0.05, 1, 0.2); // air whoosh as it comes down
    boom(a, out, t + 0.3, 0.8); nz(a, out, t + 0.3, 0.09, "lowpass", 2500, 300, 0.6); nz(a, out, t + 0.31, 0.25, "bandpass", 180, 0, 0.4, 2);
    strings(a, out, [73.42, 87.31, 110], t + 0.32, 1.8, 0.05);
  },
};

/* C. House lights down: three banks of stage lights clunk off, then a single red light rises through stage haze. */
CONCEPTS.houselights = {
  name: "House lights down", T: 2.7,
  frame(x, t, s) {
    if (!s.hz) { s.hz = noiseCanvas(400, 225, 13, [255, 255, 255]); s.hz2 = noiseCanvas(400, 225, 29, [255, 255, 255]); s.beam = document.createElement("canvas"); s.beam.width = s.w / 2; s.beam.height = s.h / 2; }
    const fade = 1 - clamp((t - this.T + 0.45) / 0.45), banks = [0, 0.14, 0.28].filter((b) => t >= b).length;
    // darkness in steps (each bank adds), soft fade out at the end
    x.fillStyle = `rgba(0,0,0,${[0, 0.4, 0.68, 0.86][banks] * fade})`; x.fillRect(0, 0, s.w, s.h);
    if (s.target) s.target.style.filter = t < this.T - 0.1 ? `saturate(${1 - 0.7 * clamp(t / 0.3) * fade})` : "";
    const up = clamp((t - 0.42) / 0.5) * fade;
    if (up > 0) {
      // the red light + beams, drawn small, cut by haze, then added
      const b = s.beam, bx = b.getContext("2d"), W = b.width, H = b.height; bx.globalCompositeOperation = "source-over"; bx.clearRect(0, 0, W, H);
      let g = bx.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, H * 0.95); g.addColorStop(0, "rgba(255,40,50,.95)"); g.addColorStop(0.5, "rgba(190,15,30,.45)"); g.addColorStop(1, "rgba(120,0,15,0)"); bx.fillStyle = g; bx.fillRect(0, 0, W, H);
      for (const [x0, sw] of [[0.2, 1], [0.8, -1]]) { const ang = 0.38 * sw + Math.sin(t * 0.9 + x0 * 5) * 0.05; bx.save(); bx.translate(W * x0, H * 1.05); bx.rotate(ang);
        g = bx.createLinearGradient(0, 0, 0, -H * 1.3); g.addColorStop(0, "rgba(255,60,70,.7)"); g.addColorStop(1, "rgba(255,60,70,0)"); bx.fillStyle = g; bx.beginPath(); bx.moveTo(-W * 0.02, 0); bx.lineTo(W * 0.02, 0); bx.lineTo(W * 0.13, -H * 1.3); bx.lineTo(-W * 0.13, -H * 1.3); bx.fill(); bx.restore(); }
      if (!s.hm) { s.hm = document.createElement("canvas"); s.hm.width = W; s.hm.height = H; }
      const hx = s.hm.getContext("2d"), o1 = (t * 0.035) % 1, o2 = 1 - (t * 0.05) % 1; hx.clearRect(0, 0, W, H);
      hx.fillStyle = "rgba(255,255,255,.18)"; hx.fillRect(0, 0, W, H);
      for (const [img, o] of [[s.hz, o1], [s.hz2, o2]]) { hx.drawImage(img, o * W, 0, W, H); hx.drawImage(img, o * W - W, 0, W, H); }
      bx.globalCompositeOperation = "destination-in"; bx.drawImage(s.hm, 0, 0); bx.globalCompositeOperation = "source-over";
      x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha = up * 0.8; x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, s.w, s.h); x.filter = "blur(30px)"; x.globalAlpha = up * 0.6; x.drawImage(b, 0, 0, s.w, s.h); x.restore();
    }
    // word: thin, wide-tracked
    const wa = clamp((t - 0.55) / 0.4) * fade;
    if (wa > 0) { x.save(); x.globalAlpha = wa; x.font = `300 ${Math.round(s.h * 0.11)}px "Open Sans", Arial, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
      try { x.letterSpacing = `${(0.35 + 0.1 * clamp((t - 0.55) / 2)).toFixed(3)}em`; } catch {}
      x.shadowColor = "rgba(255,40,50,.8)"; x.shadowBlur = 40; x.fillStyle = "#ffe3e0"; x.fillText("WRONG", s.w / 2 + s.h * 0.02, s.h * 0.42); x.restore();
      x.globalAlpha = wa * 0.8; x.fillStyle = "#d4b07a"; const lw = s.w * 0.18 * clamp((t - 0.7) / 0.5); x.fillRect(s.w / 2 - lw, s.h * 0.505, lw * 2, 2); x.globalAlpha = 1; }
    subLine(x, s, s.sub, s.h * 0.57, clamp((t - 0.8) / 0.4) * fade);
  },
  sound(a, out, t) {
    for (const d of [0, 0.14, 0.28]) { nz(a, out, t + d, 0.06, "bandpass", 900, 0, 0.5, 1.2); tone(a, out, "sine", 90, 40, t + d, 0.25, 0.35, 0.003); }
    boom(a, out, t + 0.42, 0.6);
    strings(a, out, [55, 82.41, 87.31], t + 0.42, 2.2, 0.06);
    nz(a, out, t + 0.42, 2.0, "lowpass", 300, 120, 0.06, 0.7, 0.6); // room rumble
  },
};

/* D. Snuffed out: a gold candle flame is pinched out and a real-looking ribbon of smoke curls up. */
CONCEPTS.snuffed = {
  name: "Snuffed out", T: 2.8,
  frame(x, t, s) {
    const n = noise(), fade = 1 - clamp((t - this.T + 0.45) / 0.45), cx = s.w / 2, cy = s.h * 0.5, out = 0.5;
    if (s.target) s.target.style.filter = `brightness(${(1 - 0.45 * clamp(t / 0.35) * fade + 0.25 * clamp(1 - Math.abs(t - out) / 0.1) * 0).toFixed(3)})`;
    x.fillStyle = `rgba(0,0,0,${0.7 * clamp(t / 0.3) * fade})`; x.fillRect(0, 0, s.w, s.h);
    // candle (short, cream, gold holder)
    const ch = s.h * 0.16, cw = s.h * 0.05; x.globalAlpha = fade;
    let g = x.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0); g.addColorStop(0, "#b9ab8f"); g.addColorStop(0.35, "#f4ecd9"); g.addColorStop(1, "#8f826b");
    x.fillStyle = g; x.fillRect(cx - cw / 2, cy, cw, ch);
    g = x.createLinearGradient(cx - cw, 0, cx + cw, 0); g.addColorStop(0, "#6e5022"); g.addColorStop(0.4, "#f0d9a8"); g.addColorStop(0.6, "#d4b07a"); g.addColorStop(1, "#5a3f17");
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy + ch, cw * 1.6, cw * 0.35, 0, 0, 6.283); x.fill();
    x.strokeStyle = "#2a2018"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx, cy); x.quadraticCurveTo(cx + 1, cy - 8, cx + 3, cy - 13); x.stroke();
    // flame, pinched out at t=out
    const fl = t < out ? 1 : Math.max(0, 1 - (t - out) / 0.09);
    if (fl > 0) { const fh = s.h * 0.075 * fl * (1 + 0.06 * Math.sin(t * 37) + 0.04 * Math.sin(t * 23)), fw = s.h * 0.018 * (0.6 + 0.4 * fl), sway = Math.sin(t * 9) * 2;
      x.save(); x.globalCompositeOperation = "lighter"; g = x.createRadialGradient(cx, cy - fh * 0.4, 0, cx, cy - fh * 0.4, s.h * 0.35 * fl); g.addColorStop(0, "rgba(255,190,90,.45)"); g.addColorStop(1, "rgba(255,150,60,0)"); x.fillStyle = g; x.fillRect(0, 0, s.w, s.h); x.restore();
      x.beginPath(); x.moveTo(cx, cy - 4); x.bezierCurveTo(cx - fw * 1.6, cy - fh * 0.3, cx - fw * 0.4 + sway, cy - fh * 0.8, cx + sway * 1.5, cy - fh); x.bezierCurveTo(cx + fw * 0.4 + sway, cy - fh * 0.8, cx + fw * 1.6, cy - fh * 0.3, cx, cy - 4);
      g = x.createLinearGradient(0, cy, 0, cy - fh); g.addColorStop(0, "rgba(80,120,255,.9)"); g.addColorStop(0.18, "#fff6df"); g.addColorStop(0.55, "#ffd27a"); g.addColorStop(1, "rgba(255,140,40,.2)"); x.fillStyle = g; x.fill(); }
    // glowing ember on the wick just after
    if (t > out) { const e = Math.exp(-(t - out) * 2.2); x.fillStyle = `rgba(255,120,40,${e})`; x.beginPath(); x.arc(cx + 3, cy - 13, 2.5, 0, 6.283); x.fill(); }
    // smoke: particles emitted from the wick, advected up through a noise field
    if (t > out) {
      x.save(); x.globalCompositeOperation = "screen";
      const step = 1 / 240, born = out, T = t - born;
      for (let e = 0; e < T && e < 1.8; e += step) {
        const age = T - e, rate = Math.exp(-e * 1.2); if (age > 2.2) continue;
        const r = rng(Math.floor(e / step) * 7 + 1); let px = cx + 3, py = cy - 13;
        // integrate a curly path (cheap: a few steps through noise)
        const rise = s.h * 0.24, steps = Math.ceil(age * 8);
        for (let k = 0; k < steps; k++) { const dt = age / steps, ang = (n(px / s.w * 2.2 + 0.31, py / s.h * 2.2 + t * 0.06) - 0.5) * 7; px += Math.sin(ang) * rise * 0.45 * dt * (0.3 + k / steps); py -= rise * dt * (1 + 0.3 * r()); }
        const rad = 3 + age * s.h * 0.045, al = 0.14 * rate * Math.exp(-age * 0.9) * clamp(age / 0.05) * fade;
        g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, `rgba(215,210,205,${al})`); g.addColorStop(1, "rgba(215,210,205,0)"); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }
      x.restore();
    }
    x.globalAlpha = 1;
    subLine(x, s, s.sub, cy + ch + s.h * 0.08, clamp((t - out - 0.1) / 0.4) * fade);
  },
  sound(a, out, t) {
    // the flame's soft roar, a pinch/puff, then a low felt-piano note and a sigh of strings
    nz(a, out, t, 0.5, "lowpass", 500, 0, 0.05, 0.7, 0.1);
    nz(a, out, t + 0.48, 0.18, "bandpass", 1800, 600, 0.25, 1.2, 0.01);
    nz(a, out, t + 0.5, 0.35, "highpass", 4000, 0, 0.04, 0.7, 0.01);
    for (const [f, d] of [[146.83, 0.6], [138.59, 0.62]]) { tone(a, out, "sine", f, 0, t + d, 2.0, 0.22, 0.004); tone(a, out, "sine", f * 2, 0, t + d, 1.2, 0.06, 0.004); tone(a, out, "triangle", f * 3, 0, t + d, 0.6, 0.02, 0.004); }
    strings(a, out, [73.42, 110, 116.54], t + 0.65, 1.9, 0.035);
  },
};

/* ---------- live runner (and the hook the video capture uses) ---------- */
export function setup(id, opts = {}) {
  const C = CONCEPTS[id], cv = document.createElement("canvas"), w = innerWidth, h = innerHeight;
  cv.width = w; cv.height = h; cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:400;pointer-events:none";
  document.body.append(cv);
  const x = cv.getContext("2d"), s = { w, h, sub: opts.sub || "", target: opts.target || document.querySelector("main"), T: C.T };
  const draw = (t) => { x.clearRect(0, 0, w, h); if (t < 0) return; if (t <= C.T) { x.save(); C.frame(x, t, s); x.restore(); } else { cv.remove(); if (s.target) { s.target.style.transform = ""; s.target.style.filter = ""; } } };
  return { draw, T: C.T };
}
export function play(id, opts = {}) {
  const r = setup(id, opts); let t0 = 0;
  if (opts.audio) { const a = opts.audio; CONCEPTS[id].sound(a, a.destination, a.currentTime + 0.02); }
  const step = (now) => { if (!t0) t0 = now; const t = (now - t0) / 1000; r.draw(t); if (t <= r.T) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
export async function renderSound(id, T) {
  const a = new OfflineAudioContext(2, Math.ceil(44100 * (T + 1.5)), 44100), comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  const g = a.createGain(); g.gain.value = 0.9; comp.connect(g); g.connect(a.destination);
  CONCEPTS[id].sound(a, comp, 0.3);
  const buf = await a.startRendering(), L = buf.length, out = new Int16Array(L * 2);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < L; i++) out[i * 2 + c] = Math.max(-1, Math.min(1, d[i])) * 32767; }
  let bin = ""; const u8 = new Uint8Array(out.buffer); for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
  return btoa(bin);
}
