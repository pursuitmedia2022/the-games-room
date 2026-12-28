// RICH PICKINGS (first called Bums on Seats, so the files are still named bums), the main screen: a TV studio with one giant board in a gold frame that is always there, Dickie Velour on his own spot
// beside it, and everybody behind a podium with their money on the front. Kevin 2026-12-28: "I dont want the crowd", "have the big board there all the time", "have the host to one side of the big board".
// Everything sits on a page of 1600 x 900 on top of the painted set (tools/bums/set.py). Everything the board shows (the squares, a question, a round's name, the logo) is inside .bm-screen, the
// glass of that painted board. On a squarer screen the floor goes on further down and the podiums stand on it. The show's opening is lib/bumsopen.js.
// The game is games/table/rich-pickings.js, the rules lib/bumsrules.js, the looks css/bums.css.
import { h, sleep } from "./util.js";
import { soundSet, play, soundOn, audioOut } from "./fx.js";
import { preload } from "./samples.js";
import { musicDuck } from "./music.js";
import VOICE from "../data/bumsvoice.js";
import { playerChipCanvas } from "./chips.js";
import { money } from "./bumsrules.js";

const W = 1600, H = 900, { min, max, round } = Math, DIR = "/brand/bums/";
export const bumsSfx = soundSet({ lit: [["dealt", 0, 1]], some: [["right", 0, .9]], big: [["jackpot", 0, .9]], none: [["wrong", 0, .8]], drum: [["drum", 0, .7]], start: "bell", score: [["coins", 0, .7]], double: [["register", 0, .8]], push: [["swipe", 0, 1.6]], daft: [["boing", 0, .5]], gold: [["bulbs", 0, 1], ["register", .3, .8]], buzz: [["bell", 0, .8]], win: [["jackpot", 0, .9], ["coins", .5, 1]], time: "timeup", tick: "tick" });
const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
let art = null;
/** The pictures, so the studio is there when the lobby closes. */
export const studioReady = () => (art ||= Promise.all([load(DIR + "set.webp"), load(DIR + "dickie.webp"), load(DIR + "podium.webp"), load(DIR + "podium-body.webp"), load(DIR + "logo/words.webp"), load(DIR + "logo/coin.webp"), document.fonts?.load('700 30px "Outfit"')]));

/** The painted studio on its page of 1600 x 900, with these things on it, and size(), which fits it to the screen. foot: what stands on the floor, a little lower on a squarer screen. */
function studio(foot, ...things) {
  const set = () => h("img", { src: DIR + "set.webp", alt: "", draggable: "false" }), page = h("div", { class: "bm-page" }, h("div", { class: "bm-set" }, set(), h("div", { class: "bm-floor" }, set())), ...things), stage = h("div", { class: "bm" }, h("i", { class: "bm-fill" }), page); foot.prepend(h("i", { class: "bm-bar" }));
  return { stage, page, size() {
    const l = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - l, hh = innerHeight, k = min(w / W, hh / H), drop = (hh - H * k) / k; stage.style.left = l + "px"; stage.style.width = w + "px";
    page.style.transform = `translate(${(w - W * k) / 2}px, ${drop * k * .28}px) scale(${k})`; foot.style.transform = `translateY(${drop * .4}px)`; stage.classList.toggle("tall", drop > 4); stage.classList.toggle("vast", w - W * k > 4); stage.classList.toggle("small", k < .62);
  } };
}
/** The how-to-play page (lib/brief.js) in the same studio: the rules on the big board, Dickie beside it with his words over his head, and the button under the board. */
export function bumsBrief(b, rules, go) {
  const foot = h("div", { class: "bm-foot" }), S = studio(foot, h("div", { class: "bm-screen" }, h("ul", { class: "br-rules bm-rules" }, rules)), foot, h("div", { class: "bm-mid" }, h("p", { class: "bm-line" }, `“${b.title}”`), h("img", { class: "bm-host", src: DIR + "dickie.webp", alt: b.who, draggable: "false" }), h("div", { class: "bm-start" }, go)));
  return { el: S.stage, fit: S.size };
}

export function bumsStage(ui, seats, { solo = false } = {}) {
  const q = h("h2", { class: "bm-q" }), row = h("div", { class: "bm-row" }), wall = h("div", { class: "bm-wall" }), clk = h("div", { class: "bm-clk", role: "timer" }), sr = h("p", { class: "bm-sr", "aria-live": "polite" });
  const line = h("p", { class: "bm-line" }), box = h("div", { class: "bm-box" }), host = h("img", { class: "bm-host", src: DIR + "dickie.webp", alt: "Dickie Velour", draggable: "false" }), big = h("div", { class: "bm-big" }), skip = h("div", { class: "bm-skip" }), light = h("div", { class: "bm-spot" });
  const logo = h("div", { class: "bm-logo", role: "img", "aria-label": "Rich Pickings" }, [[-30, 38, -14], [112, 14, 20], [106, 78, 4]].map(([x, y, r], i) => h("span", { style: { left: x + "%", top: y + "%", rotate: r + "deg", "--n": i } }, h("img", { src: DIR + "logo/coin.webp", alt: "" }))), h("img", { src: DIR + "logo/words.webp", alt: "" })); // the letters of the logo with three loose coins (tools/bums/logo.py); the board is their sign
  const card = h("div", { class: "bm-card" }), screen = h("div", { class: "bm-screen", "data-view": "logo" }, logo, wall, h("div", { class: "bm-ask1" }, q, row, box), card, big, clk), mid = h("div", { class: "bm-mid" }, line, host, skip), foot = h("div", { class: "bm-foot" });
  const room = studio(foot, screen, foot, light, mid), { stage, page } = room; stage.id = "bm"; stage.classList.toggle("solo", solo); stage.classList.toggle("many", seats.length > 6); stage.append(sr);
  const view = (v) => { screen.dataset.view = v; wall.classList.toggle("on", v === "wall"); row.classList.toggle("on", v === "ask"); }; // what the big board is showing: logo, wall (the squares), ask (a question) or card (somebody's introduction)
  ui.body.replaceChildren(stage); let alive = true;

  /* ---------- the podiums ---------- */
  const n = seats.length, gap = n > 6 ? 190 : n > 4 ? 226 : 300, tags = seats.map((s, i) => {
    const x = 800 + (i - (n - 1) / 2) * gap, led = h("span", { class: "bm-led" }, "$0"), face = h("div", { class: "bm-face" }), name = h("b", {}, s.name), c = String(s.p.color), el = h("div", { class: "bm-pod", style: { left: x + "px", "--c": c.startsWith("--") ? `var(${c})` : c } }, face, h("div", { class: "bm-desk" }, led, name)); foot.append(el);
    for (let f = 25; f > 12 && name.scrollWidth > name.clientWidth; f--) name.style.fontSize = f + "px";
    s.chip = playerChipCanvas(s.p.color, s.p.icon, 360, 375, [-22, -33, 144, 150]).catch(() => null); s.chip.then((c) => c && face.append(copy(c, 230))); return { el, led, face, cash: 0, text: "" };
  });
  const put = (t) => { const v = t.text || money(t.cash); t.led.textContent = v; t.led.style.fontSize = ""; t.led.classList.toggle("words", !!t.text && !/^[+−$]/.test(t.text)); for (let f = 37; f > 12 && (t.led.scrollWidth > t.led.clientWidth || t.led.scrollHeight > t.led.clientHeight); f--) t.led.style.fontSize = f + "px"; t.led.classList.toggle("minus", !t.text && t.cash < 0); };
  function copy(c, w) { const d = document.createElement("canvas"); d.width = w; d.height = round(w * 375 / 360); d.getContext("2d").drawImage(c, 0, 0, d.width, d.height); return d; }

  /* ---------- the screen ---------- */
  const size = () => alive && room.size();
  size(); window.addEventListener("resize", size);

  /* ---------- the big board ---------- */
  const shrink = (e, from, room, tall = 64) => { let f = from; e.style.fontSize = f + "px"; while (f > 14 && (e.scrollWidth > room || e.offsetHeight > tall)) e.style.fontSize = (f -= 1) + "px"; };
  /** The clue, or the answer to it, in big letters on the board. badge: what it was worth. won: somebody got it. */
  function show(text, { badge = "", won = false, answer = false } = {}) {
    view("ask"); const e = h("div", { class: `bm-scr ${won ? "on" : ""} ${answer ? "ans" : ""}` }), t = h("span", {}, text); e.append(t); if (badge !== "") e.append(h("i", { class: "bm-n" }, String(badge)));
    row.replaceChildren(e); shrink(t, answer ? 72 : 50, e.clientWidth, answer ? 170 : 190); e.classList.add("pop"); if (!answer) sr.textContent = text;
  }
  /** The wall: list = the categories' names, pay = what the rows are worth. */
  let tiles = [];
  function board(list, pay) {
    tiles = list.map((_, c) => pay.map((n, r) => h("button", { type: "button", class: "bm-tile", disabled: true, "aria-label": `${list[c]}, ${money(n)}`, "data-c": c, "data-r": r }, money(n))));
    wall.style.setProperty("--n", list.length); wall.replaceChildren(...list.map((name) => h("div", { class: "bm-cat" }, h("span", {}, name))), ...pay.flatMap((_, r) => tiles.map((col) => col[r])));
    wall.querySelectorAll(".bm-cat span").forEach((e) => { let f = 25; e.style.fontSize = f + "px"; while (f > 14 && (e.scrollWidth > e.clientWidth || e.offsetHeight > 60)) e.style.fontSize = (f -= 1) + "px"; });
  }
  function wallUp() { q.textContent = ""; view("wall"); }
  async function flash(c, r) { const e = tiles[c][r]; e.classList.add("hot"); await sleep(850); e.classList.remove("hot"); e.classList.add("gone"); }
  /** Whoever is at the TV picks a tile, with the mouse, a finger or the arrows. */
  function pickTile(done) {
    const open = tiles.flat().filter((e) => !e.classList.contains("gone")), stop = () => { tiles.flat().forEach((e) => { e.disabled = true; e.onclick = null; }); wall.onkeydown = null; stopPick = () => {}; }; wall.classList.add("mine"); stopPick = () => { wall.classList.remove("mine"); stop(); };
    open.forEach((e) => { e.disabled = false; e.onclick = () => { stopPick(); done([+e.dataset.c, +e.dataset.r]); }; });
    wall.onkeydown = (k) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k.key], a = document.activeElement?.dataset; if (!d || a?.c == null) return; k.preventDefault(); k.stopPropagation();
      const far = (e) => { const x = (e.dataset.c - a.c), y = (e.dataset.r - a.r), on = x * d[0] + y * d[1], off = Math.abs(d[0] ? y : x); return on > 0 ? on + off * 3 : 99; }, best = open.reduce((m, e) => (far(e) < far(m) ? e : m)); if (far(best) < 99) best.focus();
    };
    open[0]?.focus({ preventScroll: true });
  }
  let stopPick = () => {};
  const clear = () => { row.replaceChildren(); view("logo"); };

  /* ---------- Dickie, the clock and the scores ---------- */
  let hush = 0;
  /* what Dickie says: over his head, and out loud when there is a recording of it (id, tools/bums/voice.py), while the music dips */
  let quiet = null, until = 0; const aloud = (id) => VOICE[id] && soundOn() && audioOut()?.a.state === "running";
  function silence() { until = 0; if (!quiet) return; quiet(); quiet = null; musicDuck(false); }
  const mute = () => { if (!soundOn()) silence(); }; window.addEventListener("gamesroom:sound", mute); preload(["hello", "tour", "one"].flatMap((k) => Object.keys(VOICE).filter((v) => v.startsWith(k + "-"))).map((v) => "dickie-" + v)).then(() => alive && preload(Object.keys(VOICE).map((v) => "dickie-" + v)));
  function say(text, id = "") { clearTimeout(hush); silence(); const t = h("span", {}, text ? `“${text.replace(/“/g, "‘").replace(/”/g, "’")}”` : ""); line.replaceChildren(t); line.style.fontSize = ""; for (let f = 33; f > 19 && (t.offsetHeight > line.clientHeight || t.scrollWidth > line.clientWidth); f--) line.style.fontSize = f + "px"; if (!text) return; host.classList.remove("talk"); void host.offsetWidth; host.classList.add("talk"); let took = 700 + text.length * 32; if (aloud(id)) { quiet = play("dickie-" + id, { delay: .25 }); musicDuck(true); took = VOICE[id] * 1000 + 350; until = performance.now() + took; } hush = setTimeout(() => { host.classList.remove("talk"); silence(); }, took); sr.textContent = text; }
  let sec = -1; const clock = (ms) => { const s = ms == null ? -1 : Math.ceil(ms / 1000); if (s === sec) return; sec = s; clk.textContent = s < 0 ? "" : s; clk.classList.toggle("low", s >= 0 && s <= 5); if (s > 0 && s <= 5) bumsSfx("tick"); };
  async function shout(a, b = "", ms = 1800) { big.replaceChildren(h("b", {}, a), b ? h("span", {}, b) : ""); big.firstChild.style.fontSize = ""; for (let f = 88; f > 30 && big.firstChild.scrollWidth > 940; f -= 2) big.firstChild.style.fontSize = f + "px"; big.classList.remove("on"); void big.offsetWidth; big.classList.add("on"); stage.classList.add("loud"); const mine = shout.k = {}; await sleep(ms); if (shout.k === mine) { big.classList.remove("on"); stage.classList.remove("loud"); } }

  /* ---------- playing at the TV ---------- */
  const take = () => { stopPick(); box.replaceChildren(); box.className = "bm-box"; stage.classList.remove("asking"); };
  const asking = () => { take(); if (screen.dataset.view !== "ask") { row.replaceChildren(); view("ask"); } stage.classList.add("asking"); box.className = "bm-box on"; };
  /** One big button. It wakes up when the buzzers come on. */
  function buzzer(done) { asking(); const b = h("button", { type: "button", class: "bm-btn bm-buzz", disabled: true, onclick: () => { take(); done(1); } }, "Wait for it…"); box.append(b); return () => { b.disabled = false; b.textContent = "Buzz!"; b.focus({ preventScroll: true }); }; }
  /** Buttons to choose from. */
  const choose = (title, list, done) => { asking(); const b = list.map(([v, t]) => h("button", { type: "button", class: "bm-btn", onclick: () => { take(); done(v); } }, t)); box.append(title ? h("p", { class: "bm-ask" }, title) : "", h("div", { class: "bm-opts" }, b)); b[0]?.focus({ preventScroll: true }); };

  /* ---------- Dickie shows you round ---------- */
  /** Everything goes dark but this part of the screen (elements). Nothing: the lights come back on. */
  function shine(list) {
    if (!list) { light.classList.remove("on"); return; } const p = page.getBoundingClientRect(), k = p.width / W, b = list.map((e) => e.getBoundingClientRect()), l = min(...b.map((x) => x.left)), t = min(...b.map((x) => x.top)), pad = 12;
    Object.assign(light.style, { left: (l - p.left) / k - pad + "px", top: (t - p.top) / k - pad + "px", width: (max(...b.map((x) => x.right)) - l) / k + pad * 2 + "px", height: (max(...b.map((x) => x.bottom)) - t) / k + pad * 2 + "px" }); light.classList.add("on");
  }
  const parts = { wall: () => [wall], tile: () => [tiles[2][2]], row: () => [screen], podiums: () => tags.flatMap((t) => [...t.el.children]) };
  const skipper = (done) => { skip.replaceChildren(...(done ? [h("button", { type: "button", class: "bm-btn", onclick: done }, "Skip")] : [])); skip.firstChild?.focus({ preventScroll: true }); };

  /* ---------- the opening, and the end ---------- */
  /** Gold paper falls over the studio. */
  function sparkle(many = 46) { const e = h("div", { class: "bm-gold", "aria-hidden": "true" }, Array.from({ length: many }, (_, i) => h("i", { style: { left: Math.random() * 100 + "%", "--t": 2.4 + Math.random() * 2 + "s", "--w": Math.random() * 1.3 + "s", "--x": (Math.random() * 240 - 120) + "px", "--r": Math.random() * 900 + 300 + "deg", background: ["#ffc21a", "#ffe58a", "#ff3d8b", "#8d4dff", "#18cfe0"][i % 5] } }))); page.append(e); setTimeout(() => e.remove(), 6200); }
  /** Somebody's introduction on the big board: their picture, their name and a line about them. */
  async function meet(i, text = "") {
    const s = seats[i], c = s ? await s.chip : null, pic = s ? h("div", { class: "bm-pic" }, c ? copy(c, 330) : "") : h("div", { class: "bm-pic" }, h("img", { src: DIR + "dickie.webp", alt: "" })), b = h("b", {}, s ? s.name : "Dickie Velour"); card.replaceChildren(pic, h("div", {}, b, text ? h("p", {}, text) : "")); view("card");
    for (let f = 76; f > 26 && b.scrollWidth > b.parentElement.clientWidth; f -= 2) b.style.fontSize = f + "px"; card.classList.remove("in"); void card.offsetWidth; card.classList.add("in");
  }

  return {
    /** Big letters on the board until the next ones; "" takes them away. */
    title(a, b = "") { shout.k = {}; if (!a) { big.classList.remove("on"); return; } shout(a, b, 1e8); },
    meet, bangLogo() { view("logo"); logo.classList.add("bang"); },
    /** The opening's lights and who has come in: "dark" the lights are down, "off" no podiums and no host yet. */
    mode(name, on) { stage.classList.toggle(name, on); }, enter(i) { (i < 0 ? host : tags[i].el).classList.add("here"); },
    get alive() { return alive && stage.isConnected; }, hear: bumsSfx, sparkle, show, board, wallUp, flash, pickTile, clear, say, clock, shout, buzzer, choose, take, skipper,
    spot: (what) => shine(what && parts[what]()),
    /** Whose turn it is: their podium lights up. */
    light(i = -1) { tags.forEach((t, k) => t.el.classList.toggle("lit", k === i)); }, glow(i) { const e = tags[i].el; e.classList.remove("ding"); void e.offsetWidth; e.classList.add("ding"); },
    /** Puts this at the top of the board, or without a text: what it says now. */
    question(t) { if (t === undefined) return q.textContent; q.textContent = t;  q.classList.remove("in"); void q.offsetWidth; q.classList.add("in"); sr.textContent = t; },
    cash(i, v, c = "") { const t = tags[i]; t.cash = v; t.text = ""; put(t); t.led.className = `bm-led ${c} ${v < 0 ? "minus" : ""}`; },
    /** Something other than the money on a podium's screen, for now. */
    note(i, text = "", c = "") { const t = tags[i]; t.text = text; t.led.className = `bm-led ${c}`; put(t); }, hop(i) { const f = tags[i].face; f.classList.remove("hop"); void f.offsetWidth; f.classList.add("hop"); }, win(list) { tags.forEach((t, i) => t.el.classList.toggle("won", list.includes(i))); },
    aloud, left: () => Math.max(0, until - performance.now()), // how much longer he is talking, in ms
    stop() { alive = false; clearTimeout(hush); silence(); window.removeEventListener("gamesroom:sound", mute); window.removeEventListener("resize", size); },
  };
}
