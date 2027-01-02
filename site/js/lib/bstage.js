// Broadside on the TV (Kevin 2026-12-24): the Captain's Table with a living sea on its map. Slow TVs can't draw the 3D live, so the
// table, the captains and the big moments are filmed once (tools/broadside/bake.js) and played here as short videos. Every captain is
// filmed alone (Kevin 2026-12-25: eight to choose from), so a TV only fetches the ones who are playing: cast() says who sits where.
// Seats: "p" is on the left and "n" on the right in a two-player battle. Where captains share a picture, cut-outs are drawn over a film.
// The game is laid out on a 1600 x 900 stage, scaled to fit; the pictures reach further out so they always cover the screen and run
// behind both bars. Only one video ever plays at a time (many TVs can't play two): the map stands still while a captain has the screen.
import { h, shuffle } from "./util.js";
import { sing, musicDuck } from "./music.js";
import { chipEl } from "./players.js";
import { mumble, play as sound } from "./fx.js";
import { veil } from "./bsfx2.js";
import { seaMap, tilted, mapPics } from "./bsmap.js";
import { ART } from "../data/broadsideart.js";
import { TAUNTS } from "../data/broadsidelines.js";
import { CAPTAINS, CAPTAIN } from "../data/bscaptains.js";
import { song, loot, slaps, lootMs, SWING, SONG_MS, TITLE, OPEN } from "./bsshow.js";
import { voyage, winPics, winMs, GOLD, OPENS, SLAPS } from "./bswin.js";
import { scenes } from "./bsscene.js";
import { rides } from "./bsride.js";
import { actions } from "./bsaction.js";
import { paced } from "./pace.js";

const DIR = "/brand/broadside/", SKY = ["sun", "turn", "storm"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const image = (name) => { const i = new Image(); i.decoding = "async"; i.src = DIR + name + ".webp"; return i; }, ready = (i) => i.complete && i.naturalWidth > 0;
const CLEAR = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"; // an empty poster: without one, Android TVs show a grey play button on a video that isn't ready
const canPlay = () => !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"');

export function stage() {
  let dead = false, sky = 0, busy = false, aim = [], scene = { ships: [], marks: new Map(), seen: [] }, k = 1, ox = 0, oy = 0, left = 0, near = null; // near: the square the camera leans in on
  const films = new Map(), decks = {}; // films: name -> blob address, once it has arrived

  /* ---------- the picture behind everything ---------- */
  const poster = h("img", { class: "b2-map", alt: "", src: DIR + "sea-sun.webp" }), under = h("img", { class: "b2-map", alt: "" }), canvas = h("canvas", { class: "b2-sea" });
  const vid = (cls) => { const v = h("video", { class: cls, playsinline: "", muted: "", preload: "auto", "aria-hidden": "true", poster: CLEAR }); v.muted = true; v.disableRemotePlayback = true; return v; };
  const mapVid = vid("b2-map b2-vid"), cutVid = vid("b2-cutvid"); mapVid.loop = true;
  const seaBox = h("div", { class: "b2-water" }, under, poster, mapVid), zoom = h("div", { class: "b2-zoom" }, seaBox, canvas), still = h("img", { class: "b2-still", alt: "", src: DIR + "deck-sun.webp" }), play2d = h("canvas", { class: "b2-still", width: 1600, height: 900 }), cam = h("div", { class: "b2-cam" }, zoom), curtain = h("div", { class: "b2-cut" }, still, cutVid, play2d); still.hidden = play2d.hidden = true;
  const back = h("div", { class: "b2-back", "aria-hidden": "true", hidden: "" }, cam, curtain);
  /* ---------- what sits on top ---------- */
  const cells = h("div", { class: "b2-cells", role: "grid" }), caps = h("div", { class: "b2-caps" }), ink = h("div", { class: "b2-ink" }), acts = h("div", { class: "b2-acts" }), big = h("div", { class: "b2-big", "aria-live": "polite" }), pop = h("div", { class: "b2-pop", "aria-live": "polite" });
  const el = h("div", { class: "b2-stage" }, caps, cells, ink, acts, pop, big);

  /* ---------- who is playing ---------- */
  const seats = {}, pics = {}; // seats: seat -> { id, right }; pics: captain -> pictures
  const cap = (seat) => CAPTAIN[seats[seat].id], cls = (seat) => `${seats[seat].right ? "n" : "p"} c-${seats[seat].id}`;
  const load = (id) => (pics[id] ||= { cut: image("cut-" + id), face: image("face-" + id) }), extras = (id) => Object.assign(load(id), { side: pics[id].side || image("side-" + id), bare: pics[id].bare || image("bare-" + id), hat: pics[id].hat || image("hat-" + id) });
  /** Everybody has a captain: { seat: { id, right } }. Puts their ships beside the map and starts fetching the films. */
  function cast(list) {
    Object.assign(seats, list); const ids = Object.values(list).map((x) => x.id); ids.forEach(extras); mapPics(ids); props();
    if (!canPlay()) return;
    want.push("sea-turn"); later = ["sea-storm", "deck-storm"]; go();
  }

  const project = tilted(ART.corners), sea = seaMap(project, { lanterns: true }), cx = canvas.getContext("2d");
  const place = () => {
    if (dead) return;
    const lp = document.documentElement.matches(".lphone:not(.duo)"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, tallScreen = innerHeight > innerWidth;
    k = lp ? Math.min(w / 1330, innerHeight / 700) : tallScreen ? innerWidth / 1010 : Math.min(w / 1600, innerHeight / 900);
    ox = x0 + w / 2 - 800 * k; oy = innerHeight / 2 - (lp ? 442 : 450) * k;
    el.style.transform = cam.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`;
    // on a sideways phone the stage runs off the screen: --x0 --x1 --y0 --y1 are the edges of what can be seen, and the css keeps words and buttons inside them
    el.classList.toggle("ph", lp); for (const [n, v] of [["x0", (x0 - ox) / k], ["x1", (innerWidth - ox) / k], ["y0", -oy / k], ["y1", (innerHeight - oy) / k]]) el.style.setProperty("--" + n, v.toFixed(1) + "px");
    left = (x0 - ox) / k; const vw = innerWidth / k, vh = innerHeight / k, z = Math.max(vw / 1600, vh / 900) * 1.02; // the sea always covers the screen, with its sky at the top
    Object.assign(seaBox.style, { width: 1600 * z + "px", height: 900 * z + "px", left: (innerWidth / 2 - ox) / k - 800 * z + "px", top: -oy / k - 3 + "px" }); moor();
    const q = Math.min(1.5, Math.max(.75, k * (devicePixelRatio || 1))); canvas.width = 1600 * q; canvas.height = 900 * q; paint();
  };
  const paint = () => { const q = canvas.width / 1600; cx.setTransform(q, 0, 0, q, 0, 0); cx.clearRect(0, 0, 1600, 900); sea.draw(cx, performance.now() / 1000, { ...scene, aim }); };
  let last = 0; const tick = setInterval(() => { if (dead || busy || document.hidden) return; const n = performance.now(); if (n - last > (scene.ships.some((s) => s.sink) ? 30 : 75)) { last = n; paint(); } }, 33);

  /* ---------- films ---------- */
  const want = canPlay() ? ["sea-sun", "deck-sun", "wide-sun"] : []; let later = []; // later: fetched once the first ship has gone down
  const wake = new Map();
  const more = () => { want.push(...later); later = []; go(); };
  const go = async () => { await Promise.all([0, 1].map(async () => { for (let id; !dead && (id = want.shift());) { const b = await fetch(DIR + id + ".mp4").then((r) => (r.ok ? r.blob() : null)).catch(() => null); if (b && !dead) { films.set(id, URL.createObjectURL(b)); wake.get(id)?.(); if (id === "sea-" + SKY[sky]) startMap(); } } })); };
  go();
  /** Give a film a moment to arrive. */
  const arrive = async (id, ms) => films.has(id) ? true : want.length || ms ? Promise.race([new Promise((r) => wake.set(id, () => r(true))), sleep(ms).then(() => films.has(id))]) : false;
  function startMap() {
    const src = films.get("sea-" + SKY[sky]); if (!src || back.hidden || busy || dead) return;
    const mine = sky; mapVid.classList.remove("on"); mapVid.src = src; mapVid.play?.().then(() => { if (!busy && !dead && sky === mine) /* not if the weather turned while it was starting */ mapVid.classList.add("on"); }).catch(() => {});
  }
  const stopMap = () => { mapVid.classList.remove("on"); mapVid.pause(); mapVid.removeAttribute("src"); mapVid.load(); };
  /** The weather over the map: 0 sunshine, 1 turning, 2 a storm. */
  function weather(n) {
    if (n === sky) return; sky = n; under.src = poster.src; poster.classList.add("off"); poster.src = DIR + `sea-${SKY[n]}.webp`;
    if (busy) poster.classList.remove("off"); else { mapVid.classList.remove("on"); poster.decode?.().catch(() => {}).then(() => { poster.classList.remove("off"); setTimeout(startMap, 1300); }); }
  }

  /* ---------- anything on show can be skipped with a press ---------- */
  let skipNow = null;
  const skip = (e) => { if (!skipNow || (e.type === "keydown" && !["Enter", " "].includes(e.key)) || e.target.closest?.("button, a")) return; e.preventDefault(); skipNow(); };
  addEventListener("keydown", skip, true); addEventListener("pointerdown", skip, true);
  const hold = (ms) => new Promise((r) => { const done = () => { clearTimeout(t); if (skipNow === done) skipNow = null; r(); }, t = setTimeout(done, ms); skipNow = done; });

  /* ---------- what the captains say ---------- */
  function line(seat, moment, { name = "", rival = "", foe = "" } = {}) { // foe: the captain being talked to, for the lines only they get
    const key = seat + moment; if (!decks[key]?.length) decks[key] = shuffle(TAUNTS[seats[seat].id][moment]);
    let s, n = decks[key].length; do { s = decks[key].pop(); const to = /^@(\w+) (.*)/.exec(s); if (to) s = to[1] === foe ? to[2] : null; } while (!s && --n > 0 && decks[key].length);
    if (!s) return line(seat, moment, { name, rival, foe });
    s = name === "You" ? s.replace("{name} wins", "You win").replace("{name} WINS", "YOU WIN") : s.replace("{name}", /\{name\} WINS/.test(s) ? name.toUpperCase() : name);
    return rival === "You" ? s.replace(/^\{rival\}, (.)/, (_, c) => c.toUpperCase()).replace(", {rival}", "") : s.replace("{rival}", rival);
  }
  /** The words of a line, turning up one by one over ms. */
  const spoken = (s, ms, from = 0) => { const w = s.split(" "); return w.map((x, i) => h("span", { style: { animationDelay: `${Math.round(from + (i * ms) / w.length)}ms` } }, x + " ")); };

  /**
   * Plays a film over the whole screen with words on it. flip: seen in a mirror. draw(c, t): cut-outs drawn over it, 1600 x 900, t in seconds
   * (these work without the film too, over a picture of the same place). Resolves false straight away if the film isn't here yet.
   */
  async function film(id, node, ms, { flip = false, draw = null, onShow, gap = paced() ? 30 : 38 } = {}) {
    if (dead || (!films.has(id) && !draw)) return false;
    busy = true; hush(); veil(true); stopMap(); el.classList.add("cut"); cutVid.classList.remove("on"); cutVid.style.transform = flip ? "scaleX(-1)" : ""; let raf = 0;
    still.hidden = play2d.hidden = !draw;
    if (draw) { still.src = DIR + id + ".webp"; const c = play2d.getContext("2d"), t0 = performance.now(); let was = 0; const step = (n) => { raf = requestAnimationFrame(step); if (n - was < gap) return; was = n; c.clearRect(0, 0, 1600, 900); draw(c, (performance.now() - t0) / 1000); }; raf = requestAnimationFrame(step); }
    curtain.classList.add("on"); let ok = !!draw;
    if (films.has(id)) { cutVid.src = films.get(id); cutVid.loop = !!draw; cutVid.currentTime = 0; const on = await Promise.race([cutVid.play().then(() => true, () => false), sleep(1500).then(() => cutVid.currentTime > 0)]); if (on) cutVid.classList.add("on"); ok ||= on; }
    if (ok && !dead) { big.replaceChildren(...[].concat(node || [])); big.classList.add("on"); onShow?.(); await hold(ms); hum?.(); }
    big.classList.remove("on"); cutVid.classList.remove("on"); curtain.classList.remove("on"); el.classList.remove("cut"); busy = false; veil(false); paint(); await sleep(260); cancelAnimationFrame(raf);
    still.hidden = play2d.hidden = true; big.replaceChildren(); cutVid.pause(); cutVid.removeAttribute("src"); cutVid.load(); startMap();
    return ok;
  }
  const place3 = (k) => `${k}-${sky === 2 ? "storm" : "sun"}`;
  const saying = (seat, s, kind) => h("div", { class: `b2-said ${cls(seat)} ${kind}` }, h("p", { style: { "--z": `${kind === "lose" ? 54 : s.length > 70 ? 52 : s.length > 52 ? 58 : 66}px` } }, spoken(s, 2300, 420)), h("small", {}, cap(seat).name));
  /** A captain fills the screen: kind = win. Anything else pops up from the corner of the map. */
  async function scene1(kind, seat, moment, who) {
    const s = line(seat, moment, who), { id, right } = seats[seat], onShow = () => { hum = mumble(cap(seat).mum, 2300, 420); };
    if (kind === "win") { const beaten = Object.values(seats).filter((x) => x !== seats[seat]).map((x) => x.id); if (await film(place3("deck"), saying(seat, s, "win"), 5200, { draw: (c, t) => winner(c, t, id, right, beaten, t > .42 && t < 2.72), onShow })) return; }
    await say(seat, moment, who, s);
  }
  /** A painted scene with a headline (lib/bsaction.js): kind = fire (this captain fires everything) or down (a ship of theirs sinks). False if it can't. */
  const deeds = actions(el);
  async function action(kind, seat, title, sub) {
    if (dead || busy) return false; hush(); busy = true; veil(true); let ok = false;
    try { const beat = setInterval(() => { if (!dead) paint(); }, 120); try { ok = await deeds.play(kind, seats[seat].id, title, sub); } finally { clearInterval(beat); } } finally { busy = false; veil(false); } if (!dead) paint(); return ok;
  }
  /** Who is fighting whom, for the end of the song. */
  const versusTitle = (a, b, na, nb) => h("div", { class: "b2-vs" }, h("div", { class: cls(a) }, h("b", {}, cap(a).crew), h("small", {}, na)), h("i", {}, "vs"), h("div", { class: cls(b) }, h("b", {}, cap(b).crew), h("small", {}, nb)));

  const allTitle = (a, b) => h("div", { class: "b2-vs b2-all" }, h("div", {}, h("b", {}, a), h("small", {}, b)));

  /* ---------- cut-out captains, drawn over a film of the empty sea ---------- */
  const foamy = (c, x, y, w, t) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.72, "rgba(240,251,255,.7)"); g.addColorStop(1, "rgba(235,250,255,0)"); c.save(); c.translate(x, y + Math.sin(t * 1.9) * 2); c.scale(w, 13 + 2 * Math.sin(t * 2.3)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
  const MOUTHS = [1, 2, 3, 2, 0, 1, 3, 1];
  /** A ship from the side with its captain, x and y where it sits on the water, bow to the right unless left. */
  function sail(c, t, id, x, y, k, left) {
    const P = extras(id).side, S = ART.crew[id].side; if (!ready(P)) return;
    const put = () => { c.scale(left ? -k : k, k); c.rotate(Math.sin(t * 1.2) * .018); c.drawImage(P, -S.ax, -S.ay); };
    c.save(); c.globalAlpha = .2; c.beginPath(); c.rect(0, y, 1600, 900); c.clip(); c.translate(x, y); c.scale(1, -.8); put(); c.restore();
    c.save(); c.translate(x, y + 6 + Math.sin(t * 1.5) * 4); put(); c.restore(); foamy(c, x, y + 7, S.w * k * .43, t); foamy(c, x + (left ? -1 : 1) * S.w * k * .34, y + 5, S.w * k * .13, t + 1);
  }
  /** On deck, close up, with somebody else's hat on top. (x, y) = where the middle of the captain meets the water. */
  function onDeck(c, t, id, x, y, k, { talk = false, left = false, hat = null, m = talk ? MOUTHS[Math.floor(t / .085) % 8] : 0 } = {}) {
    const P = load(id), C = ART.crew[id].cut; if (!ready(P.cut)) return;
    c.save(); c.translate(x, y + Math.sin(t * 1.4) * 5); c.scale(left ? -k : k, k); c.rotate(Math.sin(t * 1.15) * .014); c.translate(-C.top[0], -Math.min(C.water, 900)); c.drawImage(P.cut, C.x, C.y);
    if (m && ready(P.face)) { c.drawImage(P.face, m * C.fw, 0, C.fw, C.fh, C.x + C.fx, C.y + C.fy, C.fw, C.fh); }
    if (hat && ready(extras(hat).hat)) { const H = ART.crew[hat].hat, q = C.r / H.r * .92; c.translate(C.top[0], C.top[1] + 16); c.rotate(.05 + Math.sin(t * 2.1) * .03); c.drawImage(pics[hat].hat, -H.ax * q, -H.ay * q, H.w * q, H.h * q); }
    c.restore();
  }
  /** Bobbing in the water with no hat on. */
  function bobbing(c, t, id, x, y, r) {
    const P = extras(id).bare, B = ART.crew[id].bare, k = r / B.r; if (!ready(P)) return;
    const up = Math.sin(t * 1.9 + x) * 7, m = Math.sin(t * 1.3 + x) > .55 ? MOUTHS[Math.floor(t / .1) % 8] : 0, put = () => { c.rotate(Math.sin(t * 1.5 + x) * .11); c.scale(k, k); c.drawImage(P, m * B.w, 0, B.w, B.h, -B.ax, -B.ay - B.r * .5, B.w, B.h); };
    c.save(); c.globalAlpha = .22; c.beginPath(); c.rect(0, y, 1600, 900); c.clip(); c.translate(x, y - up); c.scale(1, -1); put(); c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, 1600, y); c.clip(); c.translate(x, y + up); put(); c.restore(); foamy(c, x, y, r * 1.5, t + x);
  }
  /** The winner in the loser's hat, and the losers in the sea. */
  function winner(c, t, id, right, beaten, talk) {
    const C = ART.crew[id].cut, hat = beaten[0], H = ART.crew[hat].hat, y = Math.min(C.water, 900), k = Math.min(1, 700 / (y - C.top[1] + H.ay * C.r / H.r)), n = beaten.length;
    onDeck(c, t, id, right ? 1190 : 410, Math.min(y, 868), k, { talk, left: right, hat }); beaten.slice(0, 7).forEach((b, i) => { const at = 780 + (n > 1 ? i * 640 / (n - 1) : 330); bobbing(c, t + i, b, right ? 1600 - at : at, 800 + (i % 2) * 34, n > 4 ? 52 : n > 1 ? 66 : 84); });
  }

  /* ---------- the song before the battle and the treasure after it (lib/bsshow.js) ---------- */
  const prop = {}, T = { ready, sail, foamy, prop, pics: extras, onDeck: (c, t, id, x, dy, k, o) => { const C = ART.crew[id].cut; onDeck(c, t, id, x, Math.min(C.water, 900) * k + 900 * (1 - k) + dy, k, o); } };
  const props = () => { for (const n of ["isle", "chest", "limp", "slap"]) prop[n] ||= image(n); prop.deck ||= image("deck-sun"); };
  /** The opening, 13 seconds: two telescopes, two enormous eyes, and then the chorus. title: what it says at the end. */
  async function theme(title) {
    props(); const list = Object.values(seats).sort((a, b) => a.right - b.right).map((x) => x.id), draw = song(T, list), tune = await sing("oneeye"); let t0 = 0;
    if (dead) return;
    const end = h("div", { class: "b2-sung", style: { animationDelay: `${TITLE}s, 60s` } }, title), ok = await film("wide-sun", [end], SONG_MS, { draw: (c) => draw(c, t0 ? (performance.now() - t0) / 1000 : 0), onShow: () => { t0 = performance.now() + (tune?.play() || 0); } });
    tune?.stop(); return ok;
  }
  /** The winner's film (lib/bswin.js): Skull Island, the cannons, the wheel, the chest and the Slappin' Glove. Without its pictures, the short one: only the chest. */
  async function treasure(seat, moment, who) {
    const me = seats[seat], [I, tune] = await Promise.race([Promise.all([winPics(me.id), sing("slappinglove")]), sleep(6000).then(() => [null, null])]); if (!I) return chestOnly(seat, moment, who); if (dead) return false;
    props(); const losers = Object.values(seats).filter((x) => x !== me).map((x) => x.id), light = paced(), draw = voyage(T, I, me.id, losers, light), s = line(seat, moment, who), late = [], at = (sec, f) => late.push(setTimeout(f, sec * 1000)); let t0 = 0;
    const said = h("div", { class: `b2-said b2-loot b2-wins ${cls(seat)}`, style: { animationDelay: `${GOLD + .7}s, ${OPENS - .15}s` } }, h("p", { style: { "--z": `${s.length > 60 ? 42 : 50}px` } }, s), h("img", { class: "b2-signed", alt: cap(seat).name, src: `${DIR}scenes/sign-${me.id}.svg`, style: { animationDelay: `${GOLD + 1.3}s` } })), found = h("div", { class: "b2-loot b2-found", style: { animationDelay: `${OPENS + .7}s, ${SLAPS - .8}s` } }, "The Slappin\u2019 Glove!");
    play2d.width = light ? 1280 : 1920; play2d.height = light ? 720 : 1080; play2d.getContext("2d").scale(light ? .8 : 1.2, light ? .8 : 1.2);
    curtain.classList.add("voyage"); const ok = await film("win/isle", [said, found], winMs(losers.length), { gap: light ? 30 : 14, draw: (c) => draw(c, t0 ? Math.max(0, performance.now() - t0) / 1000 : 0), onShow: () => { t0 = performance.now() + (tune?.play() || 0); musicDuck("silent"); hum = null; at(GOLD + .7, () => { hum = mumble(cap(seat).mum, 1900, 0); }); for (const [, q] of slaps(losers.length)) { const z = SLAPS + q - SWING; at(z - .3, () => sound("swipe")); at(z, () => sound("slap")); } } });
    late.forEach(clearTimeout); tune?.stop(); curtain.classList.remove("voyage"); musicDuck(false); play2d.width = 1600; play2d.height = 900; return ok;
  }
  /** The winner finds the treasure, and everybody else finds out what it is for. (The first version, 2026-12-25.) */
  async function chestOnly(seat, moment, who) {
    props(); const me = seats[seat], losers = Object.values(seats).filter((x) => x !== me).map((x) => x.id), draw = loot(T, me.id, losers), s = line(seat, moment, who), late = [], at = (sec, f) => late.push(setTimeout(f, sec * 1000)); let t0 = 0;
    const said = h("div", { class: `b2-said b2-loot ${cls(seat)}`, style: { animationDelay: `0s, ${OPEN - .9}s` } }, h("p", { style: { "--z": `${s.length > 60 ? 52 : 60}px` } }, spoken(s, 2300, 420)), h("small", {}, cap(seat).name)), found = h("div", { class: "b2-loot b2-found", style: { animationDelay: `${OPEN + .9}s, ${OPEN + 3.1}s` } }, "The Slappin\u2019 Glove!");
    const ok = await film("deck-sun", [said, found], lootMs(losers.length), { draw: (c) => draw(c, t0 ? (performance.now() - t0) / 1000 : 0), onShow: () => { t0 = performance.now(); musicDuck("silent"); hum = mumble(cap(seat).mum, 2300, 420); at(OPEN - 1, () => sound("drum", { vol: .5 })); at(OPEN + .05, () => sound("choir")); for (const [, q] of slaps(losers.length)) { at(q - .3, () => sound("swipe")); at(q, () => sound("slap")); } } });
    late.forEach(clearTimeout); musicDuck(false); return ok;
  }

  /* ---------- choosing a captain ---------- */
  /**
   * The choosing screen: a big captain on deck on the left, all eight on the right. show(id): look at one. take(id, name): gone.
   * pick(): the player at the TV chooses, resolves with the id. close(): back to the table.
   */
  function picker(title, sub) {
    CAPTAINS.forEach((x) => load(x.id)); let cur = null, since = 0, t0 = performance.now(), over = false, onPick = null, touch = null; const taken = {};
    const words = h("div", { class: "b2-hello" }), head = h("h2", {}, title), hint = h("p", {}, sub);
    const cards = CAPTAINS.map((x) => h("button", { type: "button", class: `b2-card c-${x.id}`, "data-id": x.id, tabindex: "-1", style: { "--col": x.col }, "aria-label": `${x.name}, ${x.kind}`, onfocus: () => onPick && show(x.id), onpointerenter: (e) => { if (onPick && e.pointerType === "mouse") show(x.id); }, onpointerdown: (e) => { touch = e.pointerType !== "mouse" && cur !== x.id; },
      onclick: () => { if (!onPick || taken[x.id]) return; if (touch) { touch = null; show(x.id); return; } const f = onPick; onPick = null; f(x.id); } }, h("img", { alt: "", src: `${DIR}card-${x.id}.webp`, style: { height: ART.crew[x.id].card.h * .272 + "px", marginLeft: (ART.crew[x.id].card.w / 2 - ART.crew[x.id].card.ax) * .272 + "px" } }), h("b", {}, x.name)));
    const box = h("div", { class: "b2-pick" }, words, h("div", { class: "b2-choice" }, head, hint, h("div", { class: "b2-cards", role: "group", "aria-label": title }, cards)));
    function show(id, voice = true) {
      if (cur === id || over) return; cur = id; since = performance.now(); const x = CAPTAIN[id]; hum?.(); if (voice) hum = mumble(x.mum, 1700, 150);
      cards.forEach((b) => b.classList.toggle("on", b.dataset.id === id)); words.className = `b2-hello c-${id}`; words.replaceChildren(h("p", {}, spoken(x.hello, 1700, 150)), h("small", {}, x.name));
    }
    busy = true; stopMap(); still.src = DIR + "deck-sun.webp"; still.hidden = play2d.hidden = false; el.classList.add("cut"); curtain.classList.add("on", "shade"); el.append(box);
    const c = play2d.getContext("2d"), loop = setInterval(() => { if (document.hidden) return; const n = performance.now(), t = (n - t0) / 1000, a = (n - since) / 1000, C = cur && ART.crew[cur].cut, chin = cur && C.y + C.fy + C.fh + 55, K = cur && Math.min(1, 520 / (chin - C.y)); c.clearRect(0, 0, 1600, 900); if (cur) onDeck(c, t, cur, 350 - 700 * Math.max(0, 1 - a / .35) ** 3, 620 + (Math.min(C.water, 900) - chin) * K, K, // the chin stays above the words
      { talk: a > .15 && a < 1.85 }); }, 42);
    arrive("deck-sun", 6000).then((ok) => { if (ok && !over && !dead) { cutVid.src = films.get("deck-sun"); cutVid.loop = true; cutVid.play().then(() => !over && cutVid.classList.add("on"), () => {}); } });
    return { show, say: (a, b) => { head.textContent = a; hint.textContent = b; },
      take(id, name) { taken[id] = name; const b = cards.find((x) => x.dataset.id === id); b.classList.add("gone"); b.append(h("span", {}, name)); },
      pick() {
        return new Promise((done) => {
          onPick = done; const free = () => cards.filter((b) => !taken[b.dataset.id]); cards.forEach((b) => { b.tabIndex = 0; });
          box.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key], i = cards.indexOf(document.activeElement); if (!d || i < 0) return; const j = i + d; if (j < 0 || j > 7 || (Math.abs(d) === 1 && (i >> 2) !== (j >> 2))) return; e.preventDefault(); e.stopPropagation(); cards[j].focus({ preventScroll: true }); };
          free()[0].focus({ preventScroll: true }); if (!cur) show(free()[0].dataset.id);
        });
      },
      async close() { over = true; hum?.(); el.classList.remove("cut"); curtain.classList.remove("on"); box.classList.add("off"); await sleep(260); clearInterval(loop); box.remove(); curtain.classList.remove("shade"); still.hidden = play2d.hidden = true; cutVid.loop = false; cutVid.classList.remove("on"); cutVid.pause(); cutVid.removeAttribute("src"); cutVid.load(); busy = false; startMap(); },
      stop() { over = true; clearInterval(loop); hum?.(); } };
  }

  /* ---------- a captain popping up from the corner of the map ---------- */
  /** A painted scene in the middle of the screen with two captains in it (lib/bsscene.js): seat talks, other is with them. when = start, lost, won, storm or last. False if it can't. */
  const shows = scenes(el);
  async function cutscene(when, seat, other, caption) {
    if (dead || busy || !shows.has(when)) return false;
    hush(); busy = true; veil(true); let ok = false; try { ok = await shows.play(when, seats[seat].id, seats[other].id, caption); } finally { busy = false; veil(false); } if (!dead) paint();
    return ok;
  }
  /** One of these captains (seats) flies past with a remark. False if it can't. */
  const flights = rides(el), flyReady = () => flights.get(shuffle(Object.values(seats).map((x) => x.id)).slice(0, 3));
  async function flyBy(...list) {
    const id = flights.next(list.map((x) => seats[x].id)); if (!id || dead || busy) return false; hush(); busy = true; caps.classList.add("hush"); let ok = false; // the scroll passes over the names
    try { const beat = setInterval(() => { if (!dead) paint(); }, 75); try { ok = await flights.play(id); } finally { clearInterval(beat); } } finally { busy = false; caps.classList.remove("hush"); } if (!dead) paint(); return ok;
  }
  const scenery = (...whens) => deeds.get("down").then(() => shows.get(whens, Object.values(seats).map((x) => x.id))).then(() => deeds.get("fire")).then(flyReady);
  let popNo = 0, mouth = 0, hum = null; // hum: stops the captain's mumble
  /** quiet: only a passing remark, so the player can carry on aiming under it. */
  async function say(seat, moment, who, s = line(seat, moment, who), quiet = false) {
    const me = ++popNo, { id, right } = seats[seat], P = load(id), F = ART.crew[id].cut, H = Math.min(F.h, F.water - F.y + 6), k = (quiet ? 520 : 610) / Math.max(620, H), c = h("canvas", { width: F.w, height: H }), g = c.getContext("2d"), cross = /They|last|lost/.test(moment) ? 1 : 0, words = s.split(" ").length, talk = Math.min(2000, 260 + words * 150), t0 = performance.now(); let whole = false;
    const face = (m) => { if (!whole) { if (!ready(P.cut)) return; g.drawImage(P.cut, 0, 0); whole = true; } if (ready(P.face)) { g.clearRect(F.fx, F.fy, F.fw, F.fh); g.drawImage(P.face, m * F.fw, cross * F.fh, F.fw, F.fh, F.fx, F.fy, F.fw, F.fh); } };
    face(0); clearInterval(mouth);
    mouth = setInterval(() => { const t = performance.now() - t0 - 380; face(t > 0 && t < talk ? MOUTHS[Math.floor(t / 85) % 8] : 0); if (t > talk) { face(0); clearInterval(mouth); } }, 85);
    const cut = h("div", { class: "b2-who", style: { width: F.w * k + "px", height: H * k + "px", [right ? "right" : "left"]: 262 - (F.top[0] - F.x) * k + "px" } }, c); if (right) c.style.transform = "scaleX(-1)";
    pop.className = `b2-pop ${cls(seat)}${quiet ? " quiet" : ""}`; pop.replaceChildren(h("i"), cut, h("div", { class: `b2-said ${cls(seat)}` }, h("p", { style: { "--z": `${quiet ? 31 : s.length > 60 ? 38 : 44}px` } }, spoken(s, talk, 330)), h("small", {}, cap(seat).name)));
    void pop.offsetWidth; pop.classList.add("on"); caps.classList.toggle("hush", !quiet); caps.classList.toggle(right ? "hush-r" : "hush-l", quiet); hum?.(); hum = mumble(cap(seat).mum, talk, 330);
    if (quiet) { setTimeout(() => me === popNo && hush(), talk + 3600); return; }
    await hold(talk + 1700 + words * 60); if (me === popNo) { hush(); await sleep(260); }
  }
  const hush = () => { popNo++; clearInterval(mouth); hum?.(); hum = null; pop.classList.remove("on"); caps.classList.remove("hush", "hush-r", "hush-l"); };

  /* ---------- the players: their ships down both sides, with the name on a ribbon underneath ---------- */
  let fleet = []; // [{ el, side, row, rows }]
  /** Where a ship sits: x and y of its waterline, and its scale. The sea is wider towards the bottom, so they fan out like the grid. */
  function berth(row, rows, right) {
    const lp = document.documentElement.matches(".lphone:not(.duo)"), tall = innerHeight > innerWidth;
    if (tall) { const s = rows > 2 ? .16 : .25, y = rows > 2 ? 975 + row * 152 : 1010 + row * 270; return { x: right ? 1045 : 555, y, s }; } // upright: two by two under the grid
    const Y = lp ? [[442], [330, 640], [250, 452, 654], [212, 362, 512, 662]] : [[470], [330, 640], [264, 500, 736], [222, 398, 578, 764]], S = [.29, .245, .21, .165];
    const y = Y[rows - 1][row], s0 = S[rows - 1] * (lp ? (rows > 2 ? .93 : 1) : rows === 4 ? 1 + row * .1 : 1), edge = project(0, (Math.min(730, Math.max(170, y + 200 * s0)) - 170) / 56)[0];
    if (lp) { const L = left + 10, s = Math.min(s0, (edge - 44 - L) / 1180), x = Math.max(L + 590 * s, Math.min(edge - 56 - 600 * s, 330 - (y - 222) * .2)); return { x: right ? 1600 - x : x, y, s }; } // a phone: between the edge of the screen and the letters of the grid
    const s = s0, x = Math.max(16 + 590 * s, Math.min(edge - (rows === 1 ? 88 : 56) - 600 * s, 330 - (y - 222) * .2));
    return { x: right ? 1600 - x : x, y, s };
  }
  function moor() { for (const b of fleet) { const { x, y, s } = berth(b.row, b.rows, b.right); b.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`; } }
  /** list: [{ p, side, ships, loaded, note }]; lit(x): is this one shining; gone(x): out of the battle */
  function boats(list, lit, gone = () => false, say = (x) => (x.loaded ? "Special shot ready" : "")) {
    const n = [0, 0], many = list.length > 2; for (const x of list) n[seats[x.side].right ? 1 : 0]++; const rows = Math.max(...n), at = [0, 0];
    const same = fleet.length === list.length && fleet.every((b, i) => b.side === list[i].side);
    if (!same) {
      fleet = list.map(({ side }) => { const { id, right } = seats[side], A = ART.crew[id].side, r = right ? 1 : 0, row = at[r]++;
        const el = h("div", { class: `b2-boat ${right ? "r" : "l"} ${cls(side)}` },
          h("div", { class: "b2-hull", style: { animationDelay: `${-(row * 1.3 + r * .7)}s` } }, h("i", { class: "b2-shade" }), h("div", { class: "b2-dip", style: { left: -A.ax + "px", top: -A.ay + 26 + "px", width: A.w + "px", height: A.ay + "px", transformOrigin: A.ax + "px 0" } }, h("img", { alt: "", src: `${DIR}side-${id}.webp`, style: { width: A.w + "px", height: A.h + "px" } })), h("img", { class: "b2-wake", alt: "", src: DIR + "wake.webp", style: { width: A.w * 1.06 + "px", height: A.w * .143 + "px", left: -A.w * .56 + "px", top: -A.w * .07 + "px", transformOrigin: A.w * .56 + "px 0" } })),
          h("div", { class: "b2-ribbon", style: { backgroundImage: `url(${DIR}ribbon-${id}.webp)` } }, h("b"), h("span", { class: "b2-tally" })), h("em"));
        return { el, side, right, row, rows }; });
      caps.replaceChildren(...fleet.map((b) => b.el)); moor();
    }
    list.forEach((x, i) => { const { el } = fleet[i], name = x.p.name, b = el.querySelector("b"), afloat = x.ships.filter((s) => !s.sunk).length, z = Math.min(158, 1500 / Math.max(6, name.length)); el.classList.toggle("live", !!lit(x)); el.classList.toggle("out", !!gone(x)); el.classList.toggle("many", many);
      b.textContent = name; b.style.fontSize = `calc(${z}px * var(--cz))`; el.querySelector("em").textContent = say(x) || "";
      const t = el.querySelector(".b2-tally"); t.setAttribute("aria-label", `${afloat} ships afloat`); t.replaceChildren(...x.ships.map((s) => h("i", { class: s.sunk ? "down" : "" }, Array.from({ length: s.len }, (_, k) => h("u", { class: many && k < s.hits ? "hit" : "" }))))); });
  }
  /** Two captains. live: whose turn it is. */
  const capsules = (list, live) => boats(list, (x) => x.p === live);
  /** Three or more. list: [{ p, side, ships, ready, out, loaded, note }] */
  const crew = (list) => boats(list, (x) => x.ready, (x) => x.out, (x) => (x.loaded && !x.ready && !x.out ? "Special shot ready" : x.note));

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

  document.body.append(back); addEventListener("resize", place); 
  const off = () => { if (dead) return; dead = true; clearInterval(tick); clearInterval(mouth); hum?.(); shows.off(); flights.off(); deeds.off(); removeEventListener("resize", place); removeEventListener("keydown", skip, true); removeEventListener("pointerdown", skip, true); skipNow?.(); for (const v of [mapVid, cutVid]) { v.pause(); v.removeAttribute("src"); v.load(); } back.remove(); films.forEach((u) => URL.revokeObjectURL(u)); };
  addEventListener("gamesroom:leave", off, { once: true }); addEventListener("hashchange", off, { once: true });

  return {
    el, acts, ink, place, more, begin() { back.hidden = false; el.hidden = false; place(); startMap(); }, off, weather, say, scene: scene1, cutscene, flyBy, flyReady, scenery, film, action, versusTitle, allTitle, crew, theme, treasure, cast, picker, cls, cap, capsules, pick, hush, hold, arrive, paint,
    get sky() { return sky; }, get alive() { return !dead; },
    /** Is the next scene of this kind here yet? */
    can: (kind) => deeds.ready(kind),
    /** Where everybody is aiming: [{ cells, col }] */
    pins(list) { scene.pins = list; paint(); },
    /** What lies on the map now. */
    show(s) { scene = { ...scene, ...s }; paint(); },
    aim(list, cross = true) { aim = list; scene.cross = cross; paint(); },
    clearCells() { cells.replaceChildren(); aim = []; paint(); },
    /** Where the middle of a square is on the screen, and how wide it is there. */
    at(i) { let [x, y] = project((i % 10) + .5, Math.floor(i / 10) + .5); if (near) { x = near[0] + (x - near[0]) * 1.14; y = near[1] + (y - near[1]) * 1.14; } return { x: ox + x * k, y: oy + y * k, s: sea.wide(Math.floor(i / 10) + .5) * k }; },
gun(seat) { const f = fleet.find((b) => b.side === seat), { x, y, s } = f ? berth(f.row, f.rows, f.right) : { x: seats[seat].right ? 1390 : 210, y: 470, s: .29 }; return { x: ox + (x + (seats[seat].right ? -260 : 260) * s) * k, y: oy + (y - 110 * s) * k }; },
    /** Leans in on a square, or back out (null). */
    lean(i) { near = null; if (i == null) { zoom.style.transform = ""; return; } const [x, y] = project((i % 10) + .5, Math.floor(i / 10) + .5); near = [x, y]; zoom.style.transformOrigin = `${x}px ${y}px`; zoom.style.transform = "scale(1.14)"; },
    shake(p = 1) { cam.animate([0, 1, 2, 3, 4, 5, 6].map((n) => ({ translate: n === 6 ? "0 0" : `${(Math.random() - .5) * 22 * p * (1 - n / 6)}px ${(Math.random() - .5) * 16 * p * (1 - n / 6)}px` })), { duration: 420 + 160 * p }); },
    /** Turns the map over to the other side's waters. */
    async swap(fn) { canvas.classList.add("off"); await sleep(220); fn(); paint(); canvas.classList.remove("off"); },
    title(node) { big.replaceChildren(node); big.classList.add("on"); }, untitle() { big.classList.remove("on"); },
    k: () => k,
  };
}
