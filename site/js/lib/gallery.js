// The Last Million's cut scenes (Kevin 2026-12-29: "hanging expensive artwork on the walls"): the view glides up the silk wall, a gold framed painting comes down on
// ropes with a player in it, and what happens in it spills out over the frame.
//   wave: somebody doubled their pile. ohno: somebody lost half of it. portrait: a new leader. shred: the old leader's portrait goes through the frame and the new one follows.
// The paint moves with a small shader; a TV without WebGL gets the still picture. The game moves the room itself (css .lm-stage.up). Units: 1600 x 900.
import { h, clock } from "./util.js";
import { playerChipCanvas } from "./chips.js";

const DIR = "/brand/last-million/gallery/", PAINT = { wave: "wave", ohno: "bridge", portrait: "throne", shred: "throne" }, LONG = { wave: 6.4, ohno: 6.4, portrait: 6.2, shred: 7.8 };
const FW = 920, FH = 607, FX = 340, FY = 92, OX = 80, OY = 77, OW = 761, OH = 454; // the frame, and the opening in it
const { sin, cos, abs, min, max, floor, PI, exp } = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), sm = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); }, rnd = (i) => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - floor(s); };
const image = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
/** Fetches the paintings while people play. */
export async function warmGallery(alive) { for (const n of ["frame", "throne", "wave", "bridge"]) { if (!alive()) return; await fetch(`${DIR}${n}.webp`).then((r) => r.blob()).catch(() => {}); } }

/* ---------- living paint. The picture is 1000 x 664 in the shader ---------- */
const VS = "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y)*vec2(1000.,664.);gl_Position=vec4(p*2.-1.,0.,1.);}";
const TOP = "precision highp float;varying vec2 u;uniform sampler2D s;uniform float t;vec4 at(vec2 p){return texture2D(s,clamp(p/vec2(1000.,664.),.001,.999));}\n";
const FS = {
  wave: `void main(){vec2 p=u;float far=smoothstep(60.,230.,distance(p,vec2(850.,370.)));float sky=1.-smoothstep(150.,60.,p.y)*step(620.,p.x);float crest=smoothstep(330.,40.,p.y)*smoothstep(680.,560.,p.x);
    vec2 d=vec2(sin(p.y*.013-t*2.1)*5.+crest*sin(t*2.4+p.y*.01)*9.,sin(p.x*.012-t*2.3)*6.+sin(p.x*.031+t*1.7)*1.6)*far*sky;d*=smoothstep(0.,30.,p.x)*.6+.4;gl_FragColor=at(p+d);}`,
  bridge: `vec4 flow(vec2 p,vec2 v){float a=fract(t*.32),b=fract(t*.32+.5);return mix(at(p-v*(a-.5)),at(p-v*(b-.5)),abs(1.-2.*a));}
    void main(){vec2 p=u;vec4 o=at(p);float rail=290.+(p.x-340.)*.323;float sky=smoothstep(.16,.34,o.r-o.b)*smoothstep(205.,170.,p.y);float wat=smoothstep(222.,245.,p.y)*smoothstep(rail-8.,rail-26.,p.y)*smoothstep(330.,420.,p.x);
    vec2 q=p-vec2(850.,110.);float r=length(q);vec2 v=mix(vec2(46.,8.*sin(p.x*.012)),vec2(-q.y,q.x)/max(r,20.)*46.,smoothstep(230.,90.,r));vec2 w=(p-vec2(720.,275.))*vec2(1.,2.2);vec2 vw=vec2(-w.y,w.x*.35)/max(length(w),30.)*42.;
    vec4 c=mix(o,flow(p,v),sky);gl_FragColor=mix(c,flow(p,vw),wat);}`,
  throne: `void main(){vec2 p=u;float dog=smoothstep(85.,20.,distance(p*vec2(1.,1.5),vec2(925.,790.)));p.y+=dog*sin(t*2.)*2.2;vec4 c=at(p);float f=.5+.25*sin(t*9.)+.25*sin(t*13.7+1.);
    float a=smoothstep(260.,0.,distance(p,vec2(75.,90.)));float b=smoothstep(110.,0.,distance(p,vec2(668.,250.)));c.rgb*=1.+(a+b*.7)*(f-.5)*.55;gl_FragColor=c;}`,
};
/** Returns live(t): the painting at that moment, as something to draw. */
function alivePaint(name, img) {
  const c = document.createElement("canvas"); c.width = 1050; c.height = 697;
  const g = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: false }); if (!g) return { live: () => img, w: img.width, end() {} };
  const pr = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, TOP + FS[name]]]) { const o = g.createShader(k); g.shaderSource(o, src); g.compileShader(o); g.attachShader(pr, o); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return { live: () => img, w: img.width, end() {} };
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
  const p = g.getAttribLocation(pr, "p"), T = g.getUniformLocation(pr, "t"); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img);
  for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
  return { w: c.width, live(t) { if (g.isContextLost()) return img; g.uniform1f(T, t); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return c; }, end() { g.getExtension("WEBGL_lose_context")?.loseContext(); } };
}

/* ---------- things that fly ---------- */
const canvas = (w, hh) => { const c = document.createElement("canvas"); c.width = w; c.height = hh; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; return [c, g]; };
const NOTE = (() => { let c; return () => { if (c) return c; let g; [c, g] = canvas(160, 76); g.fillStyle = "#8fb98a"; g.fillRect(0, 0, 160, 76); g.strokeStyle = "#2f6b45"; g.lineWidth = 5; g.strokeRect(7, 7, 146, 62); g.fillStyle = "#5d9468"; g.fillRect(14, 14, 132, 48); g.fillStyle = "#b9d6a8"; g.beginPath(); g.ellipse(80, 38, 25, 21, 0, 0, 7); g.fill(); g.fillStyle = "#2f6b45"; g.font = '800 34px "Open Sans"'; g.textAlign = "center"; g.fillText("$", 80, 50); g.fillStyle = "#cfe3bd"; for (const x of [20, 122]) g.fillRect(x, 30, 18, 16); return c; }; })();
/** A banknote bending in the wind. */
const note = (c, x, y, w, r, ph) => { c.save(); c.translate(x, y); c.rotate(r); const hh = w * .475, S = 8; for (let i = 0; i < S; i++) { const u = i / S, b = sin(u * 4.4 + ph) * hh * .28, s = cos(u * 4.4 + ph); c.save(); c.transform(1, s * hh * .072 / (w / S), 0, 1, -w / 2 + u * w, b); c.drawImage(NOTE(), u * 160, 0, 20, 76, 0, -hh / 2, w / S + .7, hh); c.fillStyle = s > 0 ? `rgba(255,255,220,${s * .22})` : `rgba(0,30,10,${-s * .3})`; c.fillRect(0, -hh / 2, w / S + .7, hh); c.restore(); } c.restore(); };
const coin = (c, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a * .4); const f = max(.16, abs(cos(a))); for (const [col, dx, k] of [["#8a5a10", .14, 1], ["#f0b72e", 0, 1], ["#ffe489", -.05, .62]]) { c.fillStyle = col; c.beginPath(); c.ellipse(r * dx, r * dx * .6, r * f * k, r * k, 0, 0, 7); c.fill(); } c.restore(); };

/**
 * Plays one on the stage, over the wall. cast = { who, old }: players (old: whose portrait gets shredded). title and sum go under the frame; say, oldSay = what they say (a line each).
 * go(name): plays that sound. Resolves when it is over, or at once if its pictures can't be had.
 */
export async function playPainting(kind, { who, old, title, sum, say = [], oldSay = [] }, { stage, go = () => {}, alive = () => true }) {
  const face = (p, mood) => playerChipCanvas(p.color, p.icon, 480, 560, [-30, -70, 160, 186.7], mood), late = new Promise((r) => setTimeout(r, 4000)), name = PAINT[kind];
  const got = await Promise.race([Promise.all([image(`${DIR}${name}.webp`), image(`${DIR}frame.webp`), face(who, kind === "shred" ? "sly" : undefined), kind === "ohno" ? face(who, "shock") : null, old ? face(old) : null, old ? face(old, "shock") : null]).catch(() => null), late]);
  if (!got || !alive()) return false;
  const [img, frame, A, shock, B, Bshock] = got, L = LONG[kind], K = min(1, max(.6, stage.getBoundingClientRect().width / 1600)); // drawn no finer than the screen
  const [cv, X] = canvas(1600 * K, 900 * K), paint = alivePaint(name, img), q = paint.w / 1000; cv.className = "lm-paint";
  // the frame with its ropes and shadow, drawn once
  const [back, b] = canvas((FW + 160) * K, (FH + 160) * K); b.scale(K, K); b.shadowColor = "rgba(0,14,7,.62)"; b.shadowBlur = 40 * K; b.shadowOffsetY = 26 * K; b.shadowOffsetX = 8 * K; b.fillStyle = "#04170d"; b.fillRect(106, 106, FW - 52, FH - 52);
  const [fr, f] = canvas(FW * K, FH * K); f.scale(K, K); f.drawImage(frame, 0, 0, FW, FH);
  const lit = (im) => { if (!im) return im; const [c, g] = canvas(im.width, im.height); g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 18; g.shadowOffsetY = 8; g.drawImage(im, 0, 0); return c; }, F = { A: lit(A), shock: lit(shock), B: lit(B), Bshock: lit(Bshock) };
  const text = h("div", { class: "lm-label" }, h("b", {}, title), h("span", {}, sum)), said = h("div", { class: "lm-said" }), words = (l) => { said.replaceChildren(...l.map((x) => h("span", {}, x))); };
  const host = h("div", { class: "lm-gallery", "data-scene": kind }, cv, text, said); stage.append(host);

  const chip = (c, im, x, y, s, r = 0) => { const k = s / 100; c.save(); c.translate(x, y); c.rotate(r); c.drawImage(im, -80 * k, -120 * k, 160 * k, 186.7 * k); c.restore(); };
  const cam = (z, cx, cy) => { const s = OW / 1000 * z, w = OW / s, hh = OH / s; return { s, x: cl(cx - w / 2, 0, 1000 - w), y: cl(cy - hh / 2, 0, 664 - hh), w, h: hh }; };
  const scene = (c, t, C, over) => { const im = paint.live(t); c.drawImage(im, C.x * q, C.y * q, C.w * q, C.h * q, 0, 0, OW, OH); c.save(); c.scale(C.s, C.s); c.translate(-C.x, -C.y); over(im); c.restore(); };
  const throne = (c, t, im, C) => scene(c, t, C, () => chip(c, im, 458, 255 + sin(t * 2) * 2, 172, sin(t * 1.5) * .03));
  const flash = (t, a) => { const u = t - a; if (u >= 0 && u < .3) { X.fillStyle = `rgba(255,250,230,${.5 * (1 - u / .3)})`; X.fillRect(0, 0, 1600, 900); } };
  const ART = {
    wave: { in(t) { scene(X, t, cam(1 + .24 * sm(.6, 4.4, t), 570, 335), (im) => {
      const dy = -sin(706 * .012 - t * 2.3) * 6 - sin(706 * .031 + t * 1.7) * 1.6, dx = -sin(500 * .013 - t * 2.1) * 5; chip(X, F.A, 706 + dx, 432 + dy - abs(sin(t * 2.3)) * 7, 112, sin(t * 2.3) * .09);
      X.save(); X.beginPath(); [[612, 452], [640, 470], [668, 481], [700, 490], [740, 498], [792, 498], [800, 560], [720, 575], [610, 540]].forEach(([x, y]) => X.lineTo(x + dx, y + dy)); X.clip(); X.drawImage(im, 0, 0, 1000, 664); X.restore(); }); },
    out(t) { for (let i = 0; i < 40; i++) { const u = t - 1.5 - rnd(i) * 3.2; if (u < 0 || u > 1.7) continue; const x = FX + 130 + rnd(i + 50) * 640 + (rnd(i + 9) - .45) * 260 * u, y = FY + 470 - rnd(i + 7) * 50 - 150 * u * rnd(i + 3) + 520 * u * u; if (i % 3) coin(X, x, y, 11 + rnd(i + 1) * 9, u * 7 + i); else note(X, x, y, 62 + rnd(i + 1) * 22, sin(u * 4 + i) * .7, u * 6 + i); } } },
    ohno: { in(t) { scene(X, t, cam(1 + .1 * sm(.5, 4, t), 500, 285), () => { const s = t > 1.6; chip(X, s ? F.shock : F.A, 530 + (s ? sin(t * 38) * 2.2 * (1 - sm(3.4, 4.4, t)) : 0), 432 + sin(t * 2) * 2, 186 + 18 * sin(cl((t - 1.5) / .4) * PI), sin(t * 1.7) * .05);
      for (let i = 0; i < 14; i++) { const u = (t * .42 + i / 14) % 1, e = u * u; note(X, 150 + e * 980 + sin(u * 9 + i) * 24, 440 - u * 430 + sin(u * 7 + i * 2) * 26, 34 + u * 44, -.6 + sin(u * 8 + i) * .8, u * 16 + i); } }); },
    out(t) { for (let i = 0; i < 26; i++) { const u = (t - 1.5 - i * .12) / 2.1; if (u < 0 || u > 1) continue; const e = u * u * (3 - 2 * u); note(X, FX + 480 + e * (860 + rnd(i) * 240) + sin(u * 8 + i) * 26, FY + 170 - e * (60 + rnd(i + 4) * 300) + sin(u * 6 + i * 2) * 34 + rnd(i + 8) * 70, 44 + e * 96, -.5 + sin(u * 7 + i) * .9, u * 15 + i); } } },
    portrait: { in(t) { throne(X, t, F.A, cam(1 + .22 * sm(.6, 4.6, t), 470, 270)); }, out(t) { for (let i = 0; i < 30; i++) { const u = t - 1.3 - rnd(i) * 3; if (u > 0 && u < 1.5) coin(X, FX + 90 + rnd(i + 20) * 740, FY + 560 + 640 * u * u, 9 + rnd(i + 1) * 9, u * 8 + i); } flash(t, 1.35); flash(t, 2.1); } },
  };
  // the shredder: the old portrait goes down through the frame in strips, the new one follows it
  const [old1, g1] = kind === "shred" ? canvas(OW * K, OH * K) : [], N = 26, SW = OW / N; g1?.scale(K, K);
  const S0 = 1.5, S1 = 5.1, down = (t) => OH * (sm(S0, S1, t) * .35 + cl((t - S0) / (S1 - S0)) * .65);
  const strips = (t) => { const d = down(t), fall = t - S1 - .05, Y = FY + FH - 24; for (let j = 0; j < N; j++) { const len = d + (j % 3 - 1) * 5 * cl(d / 60); if (len <= 2) continue; const v = fall > 0 ? max(0, fall - rnd(j) * .3) : 0, y0 = Y + v * v * 1500, Q = 12; if (y0 > 900) continue;
    for (let m = 0; m < Q; m++) { const ya = m / Q * len, wob = sin(ya * .018 + t * 3 + j * 1.3) * ya * .045 + (rnd(j) - .5) * ya * .12, sy = max(0, OH - len + ya), x = FX + OX + j * SW + wob + sin(v * 7 + j) * 30 * v; if (y0 + ya > 900) break; X.drawImage(old1, j * SW * K, sy * K, SW * K, min(OH - sy, len / Q + 1) * K, x, y0 + ya, SW - .6, len / Q + .8); X.fillStyle = `rgba(0,0,0,${.12 + .12 * sin(j * 2.1 + ya * .02 + t * 3)})`; X.fillRect(x, y0 + ya, SW - .6, len / Q + .8); } } };

  const cord = (x0, y0, x1, y1) => { X.lineCap = "round"; for (const [c, w, dash] of [["#6d480e", 9], ["#e9bd55", 6], ["#a87820", 6, [2, 7]]]) { X.strokeStyle = c; X.lineWidth = w; X.setLineDash(dash || []); if (dash) X.lineCap = "butt"; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); } X.setLineDash([]); };
  function draw(t) {
    X.setTransform(K, 0, 0, K, 0, 0); X.clearRect(0, 0, 1600, 900); X.imageSmoothingQuality = "high";
    const drop = t < 1.1 ? -780 * (1 - cl(t / 1.1)) ** 2.2 : sin((t - 1.1) * 11) * 9 * exp(-(t - 1.1) * 4), up = -820 * sm(L - .95, L - .05, t) ** 1.5, a = sin((t - .2) * 3.1) * .045 * exp(-max(0, t - .4) * .95) + (kind === "shred" ? sin(t * 40) * .0016 * sm(S0, S0 + .2, t) * (1 - sm(S1, S1 + .2, t)) : 0);
    const shred = kind === "shred", d = shred ? down(t) : 0, C = shred && cam(1.22, 470, 270);
    if (shred && t < S1 + 1.2 && t > .05) { g1.setTransform(K, 0, 0, K, 0, 0); if (t < S1) throne(g1, t, t > S0 - .1 ? F.Bshock : F.B, C); strips(t); }
    X.save(); X.translate(800, -420); X.rotate(a); X.translate(-800, 420 + drop + up); cord(800, -820, FX + 150, FY + 22); cord(800, -820, FX + FW - 150, FY + 22); X.drawImage(back, FX - 80, FY - 80, FW + 160, FH + 160);
    X.save(); X.beginPath(); X.rect(FX + OX - 3, FY + OY - 3, OW + 6, OH + 6); X.clip(); X.translate(FX + OX, FY + OY);
    if (!shred) ART[kind].in(t); else { if (d > 0) { X.save(); X.translate(0, d - OH); throne(X, t, F.A, C); X.restore(); } if (d < OH) { X.drawImage(old1, 0, d, OW, OH); if (d > 0) { X.fillStyle = "#c9962f"; X.fillRect(0, d - 4, OW, 8); } } }
    X.restore(); X.fillStyle = "rgba(0,0,0,.28)"; X.fillRect(FX + OX, FY + OY, OW, 7); X.drawImage(fr, FX, FY, FW, FH); X.restore();
    ART[kind]?.out(t); if (shred) flash(t, S1 + .3);
  }
  const at = shred => shred ? [[.05, () => go("lower")], [S0, () => { go("shred"); words(oldSay); said.classList.add("on"); }], [S1 - .5, () => said.classList.remove("on")], [S1 + .3, () => { words(say); said.classList.add("on"); text.classList.add("on"); }]]
    : [[.05, () => go("lower")], [1.45, () => { go(kind); text.classList.add("on"); }], [2.3, () => { words(say); said.classList.add("on"); }]];
  const cues = [...at(kind === "shred"), [L - 1, () => { text.classList.remove("on"); said.classList.remove("on"); go("pan"); stage.classList.remove("up"); }]];
  stage.classList.add("up"); go("pan");
  await new Promise((done) => {
    let t = -.35, last = performance.now(), drawn = -1, over = false;
    const end = () => { if (over) return; over = true; removeEventListener("keydown", key, true); removeEventListener("gamesroom:leave", end); stage.classList.remove("up"); paint.end(); [cv, back, fr, old1].forEach((c) => { if (c) c.width = 0; }); host.remove(); done(); };
    const skip = () => { if (t > .6 && t < L - 1) { while (cues.length > 1) cues.shift(); t = L - 1; } }, key = (e) => { if (["Enter", " "].includes(e.key)) { e.preventDefault(); e.stopPropagation(); skip(); } };
    host.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); addEventListener("keydown", key, true); addEventListener("gamesroom:leave", end);
    const step = () => { if (over) return; const now = performance.now(); if (!clock.paused) t += min(.25, (now - last) / 1000); last = now; if (t >= L || !alive()) return end(); while (cues.length && t >= cues[0][0]) cues.shift()[1](); if (t > 0 && t - drawn > .028) { drawn = t; draw(t); } requestAnimationFrame(step); };
    step();
  });
  return true;
}
