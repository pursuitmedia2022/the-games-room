// The living board of Double Bill's jungle race. One painted jungle (brand/double-bill/board/plate.webp) drawn by a small shader; map.webp says where the
// water is (green). The trees, the grass and the snakes move in a looping 3D film of the same board (board/live*.mp4, made by tools/double-bill/jungle/live.py), which
// the shader lays over the picture where something really moves (the map's blue). Never bend the picture instead: Kevin 2026-12-27, "looks terrible"; on the film: "Perfect".
// The ladders, the snakes and the temple doors are also pictures of their own, laid on the jungle in a 2D canvas that the shader reads: that is the board until
// the film runs, and for good on a screen that can't manage the film. Without WebGL that canvas is shown as it is.
// The camera moves both this and the players' layer (lib/junglestage.js), in stage units: 1600 x 900, with the jungle carrying on 320 / 200 past the edges.
import { LADDERS, SNAKES, RED, DOORS, FIRES } from "../data/lostcity.js";
import { resting } from "./cool.js";
import { BOARD, FILMED, BELOW } from "../data/junglelive.js";

const DIR = "/brand/double-bill/board/", W = 2240, H = 1300, BX = 320, BY = 200, got = new Map();
const TV = document.documentElement.classList.contains("tv");
export const pic = (n) => { if (!got.has(n)) { const i = new Image(), src = `${DIR}${n}.webp`; let tries = 0; i.addEventListener("error", () => { if (tries++ < 5) setTimeout(() => { i.src = `${src}?again=${tries}`; }, 500 * tries); }); i.src = src; got.set(n, i); } return got.get(n); };
const there = (i) => i.complete && i.naturalWidth > 8; // a TV empties pictures down to one dot when you leave the game (lib/tidy.js)
const ready = (n) => new Promise((ok) => { const i = pic(n); if (there(i)) return i.decode().then(ok, ok); i.addEventListener("load", () => i.decode().then(ok, ok), { once: true }); });
export const jungleReady = () => Promise.all(["plate", "map", "doors", ...Object.keys(LADDERS), ...Object.keys(SNAKES)].map(ready));
const boxOf = (k) => (LADDERS[k] || SNAKES[k] || DOORS).box;

const VERT = "attribute vec2 a; varying vec2 p; void main(){ p = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }";
const FRAG = `precision highp float; varying vec2 p; uniform sampler2D plate, map, film; uniform float on; uniform vec4 snake, reel; uniform float t; uniform vec4 view; uniform vec4 lump; uniform vec3 fire[${FIRES.length}]; uniform float glow;
vec3 crisp(sampler2D x, vec2 p, vec2 o, float k){ // the picture with its edges brought out a little
  vec3 s = texture2D(x, p).rgb, r = (texture2D(x, p + o).rgb + texture2D(x, p - o).rgb + texture2D(x, p + vec2(o.x, -o.y)).rgb + texture2D(x, p + vec2(-o.x, o.y)).rgb) * .25;
  return clamp(s + (s - r) * k, 0., 1.);
}
void main(){
  vec2 q = view.xy + vec2(p.x, 1. - p.y) * view.zw;                      // where on the jungle this dot is, in its own units
  vec4 m = texture2D(map, q / vec2(${W}., ${H}.));
  vec2 d = vec2(0.);
  if (lump.z > 0.) { vec2 e = q - lump.xy; float r = length(e) / lump.z; if (r < 1.) d -= e * lump.w * (1. - r * r) * (1. - r * r); }  // somebody on their way through one
  vec2 u = (q + d) / vec2(${W}., ${H}.);
  vec3 c = crisp(plate, u, vec2(1. / 2688., 1. / 1560.), .7);
  float wet = smoothstep(.16, .34, m.g);
  if (wet > 0.) {                                                          // two copies of the water sliding down, each fading as the other takes over
    float fast = mix(20., 62., smoothstep(.55, .85, m.g)), f1 = fract(t * .8), f2 = fract(t * .8 + .5);
    vec3 a = texture2D(plate, u - vec2(0., (f1 - .5) * fast) / vec2(${W}., ${H}.)).rgb, b = texture2D(plate, u - vec2(0., (f2 - .5) * fast) / vec2(${W}., ${H}.)).rgb;
    c = mix(c, mix(a, b, abs(f1 * 2. - 1.)), wet * .85) + wet * .07 * max(0., sin(q.x * .19 + t * 2.) * sin(q.y * .23 - t * 5.));
  }
  if (on > 0.) {                                                           // the film: the plants, then the snake that is out (red = as much of it as shows)
    vec2 o = vec2(1.1 / 2624., 1.1 / 1170.);                               // the film is softer than the picture
    if (m.b > 0.) c = mix(c, crisp(film, vec2(u.x * ${BOARD}, u.y), o, 1.1), m.b * on);
    vec2 e = (q + d - snake.xy) / snake.zw;
    if (m.r > 0. && e.x > 0. && e.y > 0. && e.x < 1. && e.y < 1.) { vec2 w = reel.xy + e * reel.zw; c = mix(c, crisp(film, w, o, 1.1), texture2D(film, w + vec2(0., ${BELOW})).g * m.r * on); }
  }
  float l = 0.; for (int i = 0; i < ${FIRES.length}; i++) { vec2 e = q - fire[i].xy; l += fire[i].z * max(0., 1. - dot(e, e) / 9000.); }
  c += c * l * .55 * vec3(1., .62, .25);
  vec2 g = (q - vec2(${(DOORS.gate[0] + DOORS.gate[2] / 2 + BX).toFixed(1)}, ${(DOORS.gate[1] + DOORS.gate[3] * .6 + BY).toFixed(1)})) / 190.; c += glow * vec3(1., .72, .3) * max(0., 1. - dot(g, g)) * .2;
  gl_FragColor = vec4(c, 1.);
}`;

/** The film of the moving jungle, small and silent in a corner of the page (some TVs only run a video that is on it). */
function reel(holder) {
  const v = document.createElement("video"), small = !TV && Math.max(screen.width, screen.height) < 1100, mp4 = v.canPlayType('video/mp4; codecs="avc1.4d4028"');
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto" }); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.disablePictureInPicture = true;
  v.style.cssText = "position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none"; v.src = `${DIR}live${mp4 ? (small ? "-tv.mp4" : ".mp4") : ".webm"}`; holder.append(v); return v;
}

/** holder: where the picture goes. on: the ladders and snakes to start with. */
export function lostCity(holder, on) {
  const plate = pic("plate"), set = new Set(on), mapPic = pic("map"); let scale = there(plate) ? plate.naturalWidth / W : 1;
  const board = document.createElement("canvas"); board.width = Math.round(W * scale); board.height = Math.round(H * scale); const X = board.getContext("2d");
  const mask = document.createElement("canvas"); mask.width = mapPic.naturalWidth || 1120; mask.height = mapPic.naturalHeight || 650; const M = mask.getContext("2d");
  const view = document.createElement("canvas"); view.className = "jb-view"; view.setAttribute("aria-hidden", "true"); holder.append(view);
  const cam = { x: 800, y: 456, z: 1, k: 1, sx: 0, sy: 0 }; let looks = 0, gate = 0, lump = [0, 0, 0, 0], glow = 0, raf = 0, dead = false, stale = null, staleMap = true, shake = 0, gliding = 0;
  let film = null, fade = 0, since = 0, shot = -1, showing = null, falling = null; // showing: the stretch of a snake that is out while it slithers off or in
  const filmed = () => fade >= 1;
  // ---------- the jungle with what is on it
  const lay = (c, k, a = 1) => { const [x, y, w, h] = boxOf(k), i = pic(k); if (i.naturalWidth) { c.globalAlpha = a; c.drawImage(i, x + BX, y + BY, w, h); c.globalAlpha = 1; } };
  const strokeOf = (c, path, a, b, w) => { const n = path.length - 1; c.beginPath(); let first = true; for (let i = 0; i <= n; i++) { const t = i / n; if (t < a || t > b) continue; const [x, y] = path[i]; first ? c.moveTo(x + BX, y + BY) : c.lineTo(x + BX, y + BY); first = false; } c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.stroke(); };
  const part = document.createElement("canvas"), PX = part.getContext("2d");
  /** Only a stretch of a snake: from a to b along it, 0 = the head. */
  const layPart = (k, a, b) => { const [x, y, w, h] = boxOf(k), i = pic(k); if (!i.naturalWidth || b <= a) return; part.width = Math.ceil(w * scale); part.height = Math.ceil(h * scale); PX.setTransform(scale, 0, 0, scale, -(x + BX) * scale, -(y + BY) * scale); PX.strokeStyle = "#fff"; strokeOf(PX, SNAKES[k].path, a, b, 92); PX.globalCompositeOperation = "source-in"; PX.drawImage(i, x + BX, y + BY, w, h); PX.globalCompositeOperation = "source-over"; X.drawImage(part, x + BX, y + BY, w, h); };
  const doors = () => { // the two leaves slide apart behind the pillars
    if (gate >= 1) return; const [x, y, w, h] = DOORS.gate, i = pic("doors"), [bx, by, bw, bh] = DOORS.box; if (!i.naturalWidth) return;
    const pad = 3; for (const s of [-1, 1]) { X.save(); X.beginPath(); X.rect(x + BX - pad, y + BY - pad, w + 2 * pad, h + 2 * pad); X.clip(); const dx = s * gate * w * .52; X.beginPath(); X.rect(s < 0 ? x + BX - 20 + dx : x + BX + w / 2 + dx, y + BY - 20, w / 2 + 20, h + 40); X.clip(); X.drawImage(i, bx + BX + dx, by + BY, bw, bh); X.restore(); }
  };
  let special = null; // while the board changes: draws whatever is half way
  /** Draws a part of the board afresh (stage units), or all of it. */
  function redraw(box) {
    const [x, y, w, h] = box ? [Math.max(0, Math.floor((box[0] + BX) * scale)), Math.max(0, Math.floor((box[1] + BY) * scale)), Math.ceil(box[2] * scale) + 1, Math.ceil(box[3] * scale) + 1] : [0, 0, board.width, board.height];
    X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); if (plate.naturalWidth) X.drawImage(plate, x, y, w, h, x, y, w, h);
    X.setTransform(scale, 0, 0, scale, 0, 0); for (const k of set) if (!special?.[k] && !(filmed() && SNAKES[k])) lay(X, k); if (special) for (const f of Object.values(special)) f(); doors(); X.restore();
    const r = [x, y, Math.min(w, board.width - x), Math.min(h, board.height - y)];
    stale = stale || !box ? [0, 0, board.width, board.height] : r;
  }
  const snakeOut = () => showing?.[0] || [...set].find((n) => FILMED[n]);
  function remap() {
    M.setTransform(1, 0, 0, 1, 0, 0); if (mapPic.naturalWidth) M.drawImage(mapPic, 0, 0, mask.width, mask.height); staleMap = true;
    const k = mask.width / W; M.setTransform(k, 0, 0, k, 0, 0);
    const hide = (n, dy) => { const [x, y, w, h] = boxOf(n), i = pic(n); if (!i.naturalWidth) return; part.width = Math.ceil(w * k); part.height = Math.ceil(h * k); PX.drawImage(i, 0, 0, part.width, part.height); PX.globalCompositeOperation = "source-in"; PX.fillStyle = "#ff0"; PX.fillRect(0, 0, part.width, part.height); PX.globalCompositeOperation = "source-over"; M.globalCompositeOperation = "multiply"; M.drawImage(part, x + BX, y + BY + dy, w, h); };
    for (const n of set) if (LADDERS[n] && !special?.[n]) hide(n, 0); if (falling) hide(...falling); hide("doors", 0); // no film over a ladder, or over the temple doors
    M.globalCompositeOperation = "lighter"; M.fillStyle = M.strokeStyle = "#f00";
    if (showing) { if (showing[2] > showing[1]) strokeOf(M, SNAKES[showing[0]].path, showing[1], showing[2], 118); } else { const n = snakeOut(); if (n) { const [x, y, w, h] = FILMED[n].box; M.fillRect(x, y, w, h); } }
    M.globalCompositeOperation = "source-over";
  }
  // a picture that turns up late goes in as soon as it is there; until then the plain backdrop shows, never a black jungle
  const late = () => { if (dead) return; if (there(plate)) { const to = plate.naturalWidth / W; if (to !== scale) { scale = to; board.width = Math.round(W * scale); board.height = Math.round(H * scale); if (G) G.full = false; } view.style.visibility = ""; } redraw(); remap(); };
  if (!there(plate)) view.style.visibility = "hidden"; for (const n of ["plate", "map", "doors", ...Object.keys(LADDERS), ...Object.keys(SNAKES)]) if (!there(pic(n))) pic(n).addEventListener("load", late, { once: true });
  // ---------- the shader
  let G = null, U = {};
  function start() {
    try {
      const gl = view.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" }); if (!gl) return null;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader"); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const tex = [0, 1, 2].map((u) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; });
      for (const n of ["plate", "map", "t", "view", "lump", "fire", "glow", "film", "on", "snake", "reel"]) U[n] = gl.getUniformLocation(pr, n);
      gl.uniform1i(U.plate, 0); gl.uniform1i(U.map, 1); gl.uniform1i(U.film, 2); return { gl, tex };
    } catch (e) { console.warn("jungle", e.message); return null; }
  }
  const upload = () => {
    const { gl } = G;
    if (stale) { gl.activeTexture(gl.TEXTURE0); const [x, y, w, h] = stale; if (w * h > board.width * board.height * .5 || !G.full) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, board); G.full = true; } else gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, gl.RGB, gl.UNSIGNED_BYTE, X.getImageData(x, y, w, h)); stale = null; }
    if (staleMap) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask); staleMap = false; }
    if (film && film.readyState > 1 && !film.seeking && film.currentTime !== shot) { gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, film); shot = film.currentTime; if (!since && shot > 0) since = performance.now(); }
    if (since && fade < 1) { fade = Math.min(1, (performance.now() - since) / 900); if (fade === 1) redraw(); } // it fades in over the still board, and then the still snake goes
  };
  const unfilm = () => { if (!film) return; film.pause(); film.removeAttribute("src"); film.load(); film.remove(); film = null; };
  // How sharp: as sharp as the screen, up to a point. If that is too slow it is drawn a little softer, then the plants stop moving, and only then is it drawn at 1280 across
  // (Kevin 2026-12-28: "the board looks super blurry"; it used to be 1280 on every TV, and down to 640 on a slow one).
  const soft = TV ? 1600 : 1920;
  let most = TV ? 1920 : 2560, slow = 0, last = 0, drawn = 0; const t0 = performance.now(), moved = [];
  function size() { const w = holder.clientWidth || innerWidth, h = holder.clientHeight || innerHeight, r = Math.min(window.devicePixelRatio || 1, 2, most / Math.max(w, h * 16 / 9)); view.width = Math.max(2, Math.round(w * r)); view.height = Math.max(2, Math.round(h * r)); view.style.width = w + "px"; view.style.height = h + "px"; }
  /** What part of the jungle is on the screen. */
  const seen = () => { const w = (holder.clientWidth || innerWidth) / cam.k / cam.z, h = (holder.clientHeight || innerHeight) / cam.k / cam.z; const sh = shake ? shake * Math.sin(performance.now() * .07) * 5 : 0, sv = shake ? shake * Math.sin(performance.now() * .09 + 1) * 4 : 0; return [cam.x + BX - w / 2 + sh, cam.y + BY - h / 2 + sv, w, h]; };
  function draw(now) {
    const s = seen();
    if (!G) { const c = view.getContext("2d"); c.drawImage(board, s[0] * scale, s[1] * scale, s[2] * scale, s[3] * scale, 0, 0, view.width, view.height); return; }
    upload(); const { gl } = G, t = (now - t0) / 1000; gl.viewport(0, 0, view.width, view.height);
    gl.uniform1f(U.t, t % 3600); gl.uniform4f(U.view, ...s); gl.uniform4f(U.lump, lump[0] + BX, lump[1] + BY, lump[2], lump[3]); gl.uniform1f(U.glow, glow); gl.uniform1f(U.on, fade); const n = snakeOut(); if (n) { gl.uniform4f(U.snake, ...FILMED[n].box); gl.uniform4f(U.reel, ...FILMED[n].at); }
    gl.uniform3fv(U.fire, FIRES.flatMap(([x, y], i) => [x + BX, y + BY, .5 + .5 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i)])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const frame = (now) => {
    if (dead) return; if (!view.isConnected) return api.stop(); raf = requestAnimationFrame(frame); if (film && film.paused !== (api.still || document.hidden)) { if (film.paused) film.play().catch(() => {}); else film.pause(); } if (api.still) return; // a close-up scene covers the board
    // The camera glides at full speed; the leaves and the water need only half, and hardly anything with nobody there.
    const gap = now - last; if (gap < (gliding || shake ? (TV ? 28 : 14) : resting() ? 240 : 28)) return;
    last = now;
    if (!document.hidden && G) { drawn++; if (drawn > 40) { slow = gap > 58 && gap < 200 ? slow + 1 : Math.max(0, slow - .5); if (slow > 25) { slow = 0; drawn = 0; if (film && most > soft) { most = soft; size(); } else if (film) { unfilm(); fade = since = 0; redraw(); } else if (most > 1280) { most = 1280; size(); } } } }
    moved.forEach((f) => f()); draw(now);
  };
  view.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G = null; const v = view.cloneNode(); view.replaceWith(v); api.stop(); holder.classList.add("still"); });
  const tween = (ms, fn) => new Promise((done) => { const a = performance.now(); gliding++; const go = () => { if (dead) return done(); const u = Math.min(1, (performance.now() - a) / ms); fn(u); if (u < 1) requestAnimationFrame(go); else { gliding--; done(); } }; go(); });
  const ease = (u) => u * u * (3 - 2 * u);

  const api = {
    cam, set, tween, view,
    /** Called on every frame, before it is drawn: the players' layer follows the camera. */
    onFrame(f) { moved.push(f); },
    resize() { size(); },
    /** The camera glides to x, y, z. */
    async look(x, y, z, ms = 0, how = ease) { const a = { ...cam }, me = ++looks; // a new glide takes over from one that is still going
      if (!ms) { Object.assign(cam, { x, y, z }); return; } await tween(ms, (u) => { if (me !== looks) return; const e = how(u); cam.x = a.x + (x - a.x) * e; cam.y = a.y + (y - a.y) * e; cam.z = a.z * (z / a.z) ** e; }); },
    /** Somebody inside a snake, f of the way to its tail (null = nobody). */
    swallow(path, f) { if (f == null) { lump = [0, 0, 0, 0]; return; } const i = f * (path.length - 1), a = path[Math.floor(i)], b = path[Math.min(path.length - 1, Math.floor(i) + 1)], u = i % 1; lump = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 62 - 18 * f, .62 * Math.min(1, f * 8, (1 - f) * 6)]; },
    /** Swaps one ladder or snake for the other: the old one goes and the new one arrives. */
    async shift(out, into) {
      const b1 = boxOf(out), b2 = boxOf(into), snake = !!SNAKES[out]; set.delete(out); set.add(into);
      const both = [Math.min(b1[0], b2[0]), Math.min(b1[1], b2[1])]; both.push(Math.max(b1[0] + b1[2], b2[0] + b2[2]) - both[0], Math.max(b1[1] + b1[3], b2[1] + b2[3]) - both[1]);
      if (snake) {
        await tween(1500, (u) => { showing = [out, 0, 1 - u * 1.02]; remap(); special = { [into]: () => {}, x: () => { if (!filmed()) layPart(out, 0, 1 - u * 1.02); } }; if (!filmed()) redraw(b1); });
        await tween(1600, (u) => { showing = [into, 1 - u * 1.02, 1.01]; remap(); special = { [into]: () => { if (!filmed()) layPart(into, 1 - u * 1.02, 1.01); } }; if (!filmed()) redraw(b2); });
      } else {
        const drop = (k, u) => { X.save(); const dy = -420 * (1 - u) ** 2; X.translate(0, dy); lay(X, k, Math.min(1, u * 3)); X.restore(); falling = [k, dy]; remap(); };
        await tween(620, (u) => { special = { [into]: () => {}, x: () => drop(out, 1 - u) }; redraw([b1[0], b1[1] - 430, b1[2], b1[3] + 430]); });
        await tween(560, (u) => { special = { [into]: () => drop(into, u) }; redraw([b2[0], b2[1] - 430, b2[2], b2[3] + 430]); });
      }
      special = showing = falling = null; redraw(both); remap();
    },
    async rumble(ms) { await tween(ms, (u) => { shake = Math.sin(Math.min(1, u * 6) * 1.57) * (1 - u) ** .5; }); shake = 0; },
    /** The temple doors: 0 = shut, 1 = open. */
    async open(ms) { const [x, y, w, h] = DOORS.gate; await tween(ms, (u) => { gate = ease(u); glow = gate; redraw([x - 30, y - 30, w + 60, h + 60]); }); },
    glow(v) { glow = v; },
    /** Lets go of the film (another video is about to play); the last picture of it stays. */
    rest() { unfilm(); },
    stop() { dead = true; unfilm(); cancelAnimationFrame(raf); if (G) { G.gl.getExtension("WEBGL_lose_context")?.loseContext(); G = null; } board.width = board.height = mask.width = mask.height = 1; },
  };
  G = start(); if (G && !matchMedia("(prefers-reduced-motion: reduce)").matches) film = reel(holder); size(); redraw(); remap(); raf = requestAnimationFrame(frame);
  return api;
}
