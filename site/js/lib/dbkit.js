// The drawing kit for Double Bill's intro film (lib/dbfilm.js) and the scenes inside the game (lib/dbscenes.js). Everything is drawn on a canvas
// in stage units, 1600 x 900: the players' chips, Gerald and his faces, water, light, and the white poster lettering.
export const W = 1600, H = 900, FACE = "Sansita One", PICS = {};
/** Fetch a picture into PICS under a name; true when it is there. */
export const pic = (n, src) => (PICS[n] ? Promise.resolve(true) : new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; }));

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
export const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };

/** stars = the chips, as castOf in lib/film.js makes them. */
export function kit(X, stars) {
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom, turn = 0) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .5) { const k = much * (1 - t / .5) ** 2; X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const flash = (t, len = .25) => { if (t >= 0 && t < len) { X.fillStyle = `rgba(255,240,205,${.9 * (1 - t / len) ** 2})`; X.fillRect(-90, -90, W + 180, H + 180); } };
  const dim = (a, c = "6,30,24") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(0, 0, W, H); } };

  // lettering like the logo's: capitals with a big first letter, leaning and climbing to the right, but white, with thick brown sides
  function word(text, x, y, size, T, from, { to = 1e9, wide = 1330, turn = -.055 } = {}) {
    const t = T - from, out = clamp((to - T) / .14); if (t < 0 || out <= 0) return;
    const k = lerp(1.35, 1, easeOut(t / .24)), big = `${size * 1.16}px "${FACE}"`, small = `${size * .9}px "${FACE}"`, bits = []; let len = 0;
    X.save(); X.textAlign = "left"; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    text.toUpperCase().split(" ").forEach((w, i) => { if (i) len += size * .3; for (const [f, s] of [[big, w[0]], [small, w.slice(1)]]) { X.font = f; bits.push([f, s, len]); len += X.measureText(s).width + size * .02; } });
    const all = (dx, dy, how) => { for (const [f, s, at] of bits) { X.font = f; X[how](s, at - len / 2 + dx, dy); } }, fit = Math.min(1, wide / len);
    X.globalAlpha = clamp(t / .1) * out; X.translate(x, y); X.rotate(turn); X.scale(k * fit, k * fit); X.transform(1, 0, -.1, 1, 0, 0);
    X.strokeStyle = "#2a1208"; X.lineWidth = size * .15; for (let i = 6; i >= 0; i--) all(size * .014 * i, size * .02 * i, "strokeText");
    X.fillStyle = "#8a4a1e"; for (let i = 4; i > 0; i--) all(size * .011 * i, size * .015 * i, "fillText");
    const g = X.createLinearGradient(0, -size * .82, 0, size * .02); g.addColorStop(0, "#fff"); g.addColorStop(.55, "#fff"); g.addColorStop(1, "#f3e6cf");
    X.fillStyle = g; all(0, 0, "fillText"); X.restore();
  }

  /* ---------- people and things ---------- */
  // x, y = the middle of the chip, d = how wide it is. The chip picture is 720 x 750 with a 500 wide chip at 360, 415
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
  const shade = (x, y, w, a = .35) => { X.fillStyle = `rgba(20,12,2,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .11, 0, 0, 7); X.fill(); };
  /** One star standing on something: foot = the ground under it, up = how far off it, sq = squashed (under 1). */
  function stand(i, x, foot, d, { up = 0, turn = 0, sq = 1, a = .4 } = {}) { if (a) shade(x, foot, d * (1 - clamp(up / 400) * .5), a * (1 - clamp(up / 500))); chip(i, x, foot - up - d * .5 * sq, d, { turn, sx: 2 - sq, sy: sq }); }
  /** Gerald, h = the picture's height; the middle of his head is at x, y. face = true for open, false for shut, or a picture's name. */
  function gerald(face, x, y, h, turn = 0, sx = 1, sy = 1) { const w = h * .625; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(PICS[typeof face === "string" ? face : face ? "geraldopen" : "gerald"], -w / 2, -h * .6, w, h); X.restore(); }
  const motes = (T, n, c = "255,226,150") => { for (let i = 0; i < n; i++) { const p = (T * (.05 + noise(i) * .06) + noise(i + 2)) % 1; X.fillStyle = `rgba(${c},${Math.sin(p * Math.PI) * .7})`; X.beginPath(); X.arc(noise(i + 5) * W + Math.sin(T + i) * 30, H - p * H, 1.5 + noise(i + 9) * 3, 0, 7); X.fill(); } };
  function ring(x, y, r, t) { if (t < 0 || t > 1) return; X.strokeStyle = `rgba(235,255,244,${.75 * (1 - t)})`; X.lineWidth = 5 * (1 - t) + 1; X.beginPath(); X.ellipse(x, y, r * (.3 + t), r * (.3 + t) * .24, 0, 0, 7); X.stroke(); }
  function drops(x, y, much, t) { if (t < 0 || t > .8) return; for (let i = 0; i < 18; i++) { const a = -Math.PI * (.12 + .76 * i / 17), v = much * (2 + noise(i) * 2.4), r = (3 + noise(i + 4) * 8) * (1 - t); X.fillStyle = i % 3 ? "rgba(190,246,232,.9)" : "#fff"; X.beginPath(); X.arc(x + Math.cos(a) * v * t, y + Math.sin(a) * v * t + 900 * t * t * (much / 200), r, 0, 7); X.fill(); } }

  return { put, camera, shake, flash, dim, word, chip, shade, stand, gerald, motes, ring, drops };
}
