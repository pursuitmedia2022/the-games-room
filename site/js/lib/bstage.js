// Broadside on the TV (Kevin 2026-12-24, "Pirates vs the British"): the Captain's Table with a living sea on its map. Slow TVs can't draw
// the 3D live, so the table, the captains and the big moments are filmed once (tools/broadside/bake.js) and played here as short videos.
// The game is laid out on a 1600 x 900 stage, scaled to fit; the pictures reach further out so they always cover the screen and run
// behind both bars. Only one video ever plays at a time (many TVs can't play two): the map stands still while a captain has the screen.
import { h, shuffle } from "./util.js";
import { chipEl } from "./players.js";
import { mumble } from "./fx.js";
import { veil } from "./bsfx2.js";
import { seaMap, tilted, mapPics } from "./bsmap.js";
import { ART } from "../data/broadsideart.js";
import { TAUNTS } from "../data/broadsidelines.js";

const DIR = "/brand/broadside/", SKY = ["sun", "turn", "storm"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const canPlay = () => !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"');

export function stage() {
  let dead = false, sky = 0, busy = false, aim = [], scene = { ships: [], marks: new Map(), seen: [] }, k = 1, ox = 0, oy = 0, near = null; // near: the square the camera leans in on
  const films = new Map(), decks = {}; // films: name -> blob address, once it has arrived

  /* ---------- the picture behind everything ---------- */
  const poster = h("img", { class: "b2-map", alt: "", src: DIR + "map-sun.webp" }), under = h("img", { class: "b2-map", alt: "" }), canvas = h("canvas", { class: "b2-sea" });
  const vid = (cls) => { const v = h("video", { class: cls, playsinline: "", muted: "", preload: "auto", "aria-hidden": "true" }); v.muted = true; v.disableRemotePlayback = true; return v; };
  const mapVid = vid("b2-map b2-vid"), cutVid = vid("b2-cutvid"); mapVid.loop = true;
  const zoom = h("div", { class: "b2-zoom" }, under, poster, mapVid, canvas), cam = h("div", { class: "b2-cam" }, zoom), curtain = h("div", { class: "b2-cut" }, cutVid);
  const back = h("div", { class: "b2-back", "aria-hidden": "true", hidden: "" }, cam, curtain);
  /* ---------- what sits on top ---------- */
  const cells = h("div", { class: "b2-cells", role: "grid" }), caps = h("div", { class: "b2-caps" }), ink = h("div", { class: "b2-ink" }), acts = h("div", { class: "b2-acts" }), big = h("div", { class: "b2-big", "aria-live": "polite" }), pop = h("div", { class: "b2-pop", "aria-live": "polite" });
  const el = h("div", { class: "b2-stage" }, caps, cells, ink, acts, pop, big);

  const project = tilted(ART.corners), sea = seaMap(project), cx = canvas.getContext("2d");
  const place = () => {
    if (dead) return;
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, tallScreen = innerHeight > innerWidth;
    k = lp ? Math.min(w / 1330, innerHeight / 700) : tallScreen ? innerWidth / 1010 : Math.min(w / 1600, innerHeight / 900);
    ox = x0 + w / 2 - 800 * k; oy = innerHeight / 2 - (lp ? 442 : 450) * k;
    el.style.transform = cam.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`;
    const q = Math.min(1.5, Math.max(.75, k * (devicePixelRatio || 1))); canvas.width = 1600 * q; canvas.height = 900 * q; paint();
  };
  const paint = () => { const q = canvas.width / 1600; cx.setTransform(q, 0, 0, q, 0, 0); cx.clearRect(0, 0, 1600, 900); sea.draw(cx, performance.now() / 1000, { ...scene, aim }); };
  let last = 0; const tick = setInterval(() => { if (dead || busy || document.hidden) return; const n = performance.now(); if (n - last > (scene.ships.some((s) => s.sink) ? 30 : 75)) { last = n; paint(); } }, 33);

  /* ---------- films ---------- */
  const want = canPlay() ? ["map-sun", "intro", "open-p", "open-n", "bs-p-sun", "bs-n-sun", "sink-p-sun", "sink-n-sun", "sank-p-sun", "sank-n-sun", "lost-p-sun", "lost-n-sun", "map-turn"] : [];
  let later = canPlay() ? ["map-storm", "sink-p-storm", "sink-n-storm", "sank-p-storm", "sank-n-storm", "lost-p-storm", "lost-n-storm", "bs-p-storm", "bs-n-storm", "win-p", "win-n", "lose-p", "lose-n"] : []; // fetched once the first ship has gone down
  const wake = new Map();
  const more = () => { want.push(...later); later = []; go(); };
  const go = async () => { await Promise.all([0, 1].map(async () => { for (let id; !dead && (id = want.shift());) { const b = await fetch(DIR + id + ".mp4").then((r) => (r.ok ? r.blob() : null)).catch(() => null); if (b && !dead) { films.set(id, URL.createObjectURL(b)); wake.get(id)?.(); if (id === "map-" + SKY[sky]) startMap(); } } })); };
  go();
  /** Give a film a moment to arrive. */
  const arrive = (id, ms) => films.has(id) ? true : want.length || ms ? Promise.race([new Promise((r) => wake.set(id, () => r(true))), sleep(ms).then(() => films.has(id))]) : false;
  function startMap() {
    const src = films.get("map-" + SKY[sky]); if (!src || back.hidden || busy || dead) return;
    mapVid.classList.remove("on"); mapVid.src = src; mapVid.play?.().then(() => { if (!busy && !dead) mapVid.classList.add("on"); }).catch(() => {});
  }
  const stopMap = () => { mapVid.classList.remove("on"); mapVid.pause(); mapVid.removeAttribute("src"); mapVid.load(); };
  /** The weather over the map: 0 sunshine, 1 turning, 2 a storm. */
  function weather(n) {
    if (n === sky) return; sky = n; under.src = poster.src; poster.classList.add("off"); poster.src = DIR + `map-${SKY[n]}.webp`;
    if (busy) poster.classList.remove("off"); else { mapVid.classList.remove("on"); poster.decode?.().catch(() => {}).then(() => { poster.classList.remove("off"); setTimeout(startMap, 1300); }); }
  }

  /* ---------- anything on show can be skipped with a press ---------- */
  let skipNow = null;
  const skip = (e) => { if (!skipNow || (e.type === "keydown" && !["Enter", " "].includes(e.key)) || e.target.closest?.("button, a")) return; e.preventDefault(); skipNow(); };
  addEventListener("keydown", skip, true); addEventListener("pointerdown", skip, true);
  const hold = (ms) => new Promise((r) => { const done = () => { clearTimeout(t); if (skipNow === done) skipNow = null; r(); }, t = setTimeout(done, ms); skipNow = done; });

  /* ---------- what the captains say ---------- */
  function line(side, moment, { name = "", rival = "" } = {}) {
    const key = side + moment; if (!decks[key]?.length) decks[key] = shuffle(TAUNTS[side === "p" ? "pirate" : "navy"][moment]);
    let s = decks[key].pop();
    s = name === "You" ? s.replace("{name} wins", "You win") : s.replace("{name}", name);
    return rival === "You" ? s.replace(", {rival}", "") : s.replace("{rival}", rival);
  }
  /** The words of a line, turning up one by one over ms. */
  const spoken = (s, ms, from = 0) => { const w = s.split(" "); return w.map((x, i) => h("span", { style: { animationDelay: `${Math.round(from + (i * ms) / w.length)}ms` } }, x + " ")); };

  /** Plays a film over the whole screen with words on it. Resolves false straight away if it isn't here yet. */
  async function film(id, node, ms, onShow) {
    if (!films.has(id) || dead) return false;
    busy = true; hush(); veil(true); stopMap(); el.classList.add("cut"); cutVid.classList.remove("on"); curtain.classList.add("on");
    cutVid.src = films.get(id); cutVid.currentTime = 0;
    const ok = await Promise.race([cutVid.play().then(() => true, () => false), sleep(1500).then(() => cutVid.currentTime > 0)]);
    if (ok && !dead) { cutVid.classList.add("on"); big.replaceChildren(...[].concat(node || [])); big.classList.add("on"); onShow?.(); await hold(ms); hum?.(); }
    big.classList.remove("on"); cutVid.classList.remove("on"); curtain.classList.remove("on"); el.classList.remove("cut"); busy = false; veil(false); paint(); await sleep(260);
    big.replaceChildren(); cutVid.pause(); cutVid.removeAttribute("src"); cutVid.load(); startMap();
    return ok;
  }
  const skyFilm = (id) => { const a = `${id}-${sky === 2 ? "storm" : "sun"}`; return films.has(a) ? a : `${id}-${sky === 2 ? "sun" : "storm"}`; };
  /** A captain fills the screen: kind = open, sank, lost, win or lose. Falls back to popping up from the corner of the map. */
  async function scene1(kind, side, moment, who) {
    const s = line(side, moment, who), id = `${kind}-${side}`, name = side === "p" ? "Captain Dregs" : "General Wigglesworth";
    if (await film(["sank", "lost"].includes(kind) ? skyFilm(id) : id, h("div", { class: `b2-said ${side} ${kind}` }, h("p", { style: { fontSize: `${kind === "lose" ? 54 : s.length > 70 ? 52 : s.length > 52 ? 58 : 66}px` } }, spoken(s, 2300, 420)), h("small", {}, name)), 4350, () => { hum = mumble("mum-" + side, 2300, 420); })) return;
    await say(side, moment, who, s);
  }
  /** Ships in action with a headline: kind = bs (a broadside) or sink. */
  const action = (kind, side, title, sub, ms = 4700) => film(skyFilm(`${kind}-${side}`), h("div", { class: `b2-head ${side}` }, h("b", {}, title), sub ? h("small", {}, sub) : null), ms);

  /* ---------- a captain popping up from the corner of the map ---------- */
  let popNo = 0, mouth = 0, hum = null; // hum: stops the captain's mumble
  const cuts = { p: h("img", { alt: "", src: DIR + "cut-p.webp" }), n: h("img", { alt: "", src: DIR + "cut-n.webp" }) }, faces = { p: new Image(), n: new Image() }; faces.p.src = DIR + "face-p.webp"; faces.n.src = DIR + "face-n.webp";
  /** quiet: only a passing remark, so the player can carry on aiming under it. */
  async function say(side, moment, who, s = line(side, moment, who), quiet = false) {
    const me = ++popNo, F = ART.cuts[side], c = h("canvas", { width: F.w, height: F.h }), g = c.getContext("2d"), cross = /They|last|lost/.test(moment) ? 4 : 0, words = s.split(" ").length, talk = Math.min(2000, 260 + words * 150), t0 = performance.now();
    const face = (m) => { g.clearRect(0, 0, F.w, F.h); if (cuts[side].complete) g.drawImage(cuts[side], 0, 0); if (faces[side].complete && faces[side].naturalWidth) { g.clearRect(F.fx, F.fy, F.fw, F.fh); g.drawImage(faces[side], ((m + cross) % 4) * F.fw, m + cross > 3 ? F.fh : 0, F.fw, F.fh, F.fx, F.fy, F.fw, F.fh); } };
    face(0); clearInterval(mouth);
    mouth = setInterval(() => { const t = performance.now() - t0 - 380; face(t > 0 && t < talk ? [1, 2, 3, 2, 0, 1, 3, 1][Math.floor(t / 85) % 8] : 0); if (t > talk) { face(0); clearInterval(mouth); } }, 85);
    pop.className = `b2-pop ${side}${quiet ? " quiet" : ""}`; pop.replaceChildren(h("i"), c, h("div", { class: `b2-said ${side}` }, h("p", { style: { fontSize: `${s.length > 60 ? 38 : 44}px` } }, spoken(s, talk, 330)), h("small", {}, side === "p" ? "Captain Dregs" : "General Wigglesworth")));
    void pop.offsetWidth; pop.classList.add("on"); hum?.(); hum = mumble("mum-" + side, talk, 330);
    if (quiet) { setTimeout(() => me === popNo && hush(), talk + 3600); return; }
    await hold(talk + 1700 + words * 60); if (me === popNo) { hush(); await sleep(260); }
  }
  const hush = () => { popNo++; clearInterval(mouth); hum?.(); hum = null; pop.classList.remove("on"); };

  /* ---------- the players, top left and top right ---------- */
  function capsules(list, live) { // list: [{ p, side, ships }]
    caps.replaceChildren(...list.map(({ p, side, ships, loaded }, i) => h("div", { class: `b2-cap ${i ? "r" : "l"} ${side}${p === live ? " live" : ""}` }, chipEl(p, "b2-chip"),
      h("div", {}, h("b", {}, p.name), h("span", { class: "b2-tally", "aria-label": `${ships.filter((s) => !s.sunk).length} ships afloat` }, ships.map((s) => h("i", { class: s.sunk ? "down" : "" }, Array.from({ length: s.len }, () => h("u")))))), loaded ? h("em", {}, "Special shot ready") : null)));
  }

  /* ---------- aiming on the TV ---------- */
  /** Buttons over every free square. area(i): the squares a shot at i covers. Resolves with the square picked. */
  function pick({ free, area, label, start = 44 }) {
    return new Promise((done) => {
      const set = (i) => { aim = area(i); paint(); }, go = (i) => { cells.replaceChildren(); done(i); };
      cells.setAttribute("aria-label", label);
      cells.replaceChildren(...[...Array(100).keys()].map((i) => { if (!free(i)) return null; const u = i % 10, v = Math.floor(i / 10), a = project(u, v), b = project(u + 1, v), c = project(u + 1, v + 1), d = project(u, v + 1), x = (a[0] + d[0]) / 2, w = (b[0] + c[0]) / 2 - x;
        return h("button", { type: "button", class: "bs-cell", "data-i": i, "aria-label": "ABCDEFGHIJ"[v] + (u + 1), style: { left: x + "px", top: a[1] + "px", width: w + "px", height: d[1] - a[1] + "px" }, onclick: () => go(i), onfocus: () => set(i), onpointerenter: () => set(i) }); }).filter(Boolean));
      cells.onkeydown = (e) => {
        const cur = Number(document.activeElement?.dataset?.i), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -10, ArrowDown: 10 }[e.key]; if (!d || Number.isNaN(cur)) return;
        for (let j = cur + d; j >= 0 && j < 100; j += d) { if (Math.abs(d) === 1 && Math.floor(j / 10) !== Math.floor(cur / 10)) break; const b = cells.querySelector(`[data-i="${j}"]`); if (b) { e.preventDefault(); e.stopPropagation(); b.focus(); return; } }
        if (d === 10) { const b = acts.querySelector("button"); if (b) { e.preventDefault(); e.stopPropagation(); b.focus(); } }
      };
      const near = [...cells.children].sort((p, q) => Math.abs(p.dataset.i - start) - Math.abs(q.dataset.i - start))[0]; near?.focus({ preventScroll: true });
    });
  }

  document.body.append(back); addEventListener("resize", place); mapPics();
  const off = () => { if (dead) return; dead = true; clearInterval(tick); clearInterval(mouth); hum?.(); removeEventListener("resize", place); removeEventListener("keydown", skip, true); removeEventListener("pointerdown", skip, true); skipNow?.(); for (const v of [mapVid, cutVid]) { v.pause(); v.removeAttribute("src"); v.load(); } back.remove(); films.forEach((u) => URL.revokeObjectURL(u)); };
  addEventListener("gamesroom:leave", off, { once: true }); addEventListener("hashchange", off, { once: true });

  return {
    el, acts, ink, place, more, begin() { back.hidden = false; el.hidden = false; place(); startMap(); }, off, weather, say, scene: scene1, film, action, capsules, pick, hush, hold, arrive, paint,
    get sky() { return sky; }, get alive() { return !dead; },
    /** Is the film of this action here yet? */
    can: (kind, side) => films.has(skyFilm(`${kind}-${side}`)),
    /** What lies on the map now. */
    show(s) { scene = { ...scene, ...s }; paint(); },
    aim(list, cross = true) { aim = list; scene.cross = cross; paint(); },
    clearCells() { cells.replaceChildren(); aim = []; paint(); },
    /** Where the middle of a square is on the screen, and how wide it is there. */
    at(i) { let [x, y] = project((i % 10) + .5, Math.floor(i / 10) + .5); if (near) { x = near[0] + (x - near[0]) * 1.14; y = near[1] + (y - near[1]) * 1.14; } return { x: ox + x * k, y: oy + y * k, s: sea.wide(Math.floor(i / 10) + .5) * k }; },
    gun(side) { const [x, y] = ART.guns[side === "p" ? 0 : 1]; return { x: ox + x * k, y: oy + y * k }; },
    /** Leans in on a square, or back out (null). */
    lean(i) { near = null; if (i == null) { zoom.style.transform = ""; return; } const [x, y] = project((i % 10) + .5, Math.floor(i / 10) + .5); near = [x, y]; zoom.style.transformOrigin = `${x}px ${y}px`; zoom.style.transform = "scale(1.14)"; },
    shake(p = 1) { cam.animate([0, 1, 2, 3, 4, 5, 6].map((n) => ({ translate: n === 6 ? "0 0" : `${(Math.random() - .5) * 22 * p * (1 - n / 6)}px ${(Math.random() - .5) * 16 * p * (1 - n / 6)}px` })), { duration: 420 + 160 * p }); },
    /** Turns the map over to the other side's waters. */
    async swap(fn) { canvas.classList.add("off"); await sleep(220); fn(); paint(); canvas.classList.remove("off"); },
    title(node) { big.replaceChildren(node); big.classList.add("on"); }, untitle() { big.classList.remove("on"); },
    k: () => k,
  };
}
