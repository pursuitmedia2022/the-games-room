// RICH PICKINGS (first called Bums on Seats, so the files are still named bums), the main screen: a studio with an audience of a hundred, the wall with the board on it, Dickie Velour, and everybody behind a podium with their money on the front.
// Kevin 2026-12-28: "like a game show", "the host needs to be the same chip style as our players". Everything sits on a page of 1600 x 900. The studio and its audience are one layer
// (they have to stay together), the rest is another, so on a screen that isn't 16:9 the studio fills it and the writing stays clear of the seats.
// The game is games/table/rich-pickings.js, the rules lib/bumsrules.js, the looks css/bums.css. The audience is made by tools/profile-chips/bums.js.
import { h, sleep } from "./util.js";
import { soundSet } from "./fx.js";
import { playerChipCanvas } from "./chips.js";
import { money } from "./bumsrules.js";

const W = 1600, H = 900, TV = document.documentElement.classList.contains("tv"), { min, max, round } = Math, DIR = "/brand/bums/";
/** The five rows: where the bottoms of the chips are, the first and last seat, and how big a chip is. */
const ROWS = [[290, 378, 1222, 38], [339, 350, 1250, 40], [394, 326, 1274, 43], [451, 296, 1304, 46], [518, 262, 1338, 50]], COLS = 20, KINDS = 8;
const GLOW = "#ffc21a";
export const bumsSfx = soundSet({ lit: [["dealt", 0, 1]], some: [["ripple", 0, .7], ["applause", .1, .5]], big: [["ripple", 0, .7], ["applause", .1, 1]], none: [["awww", 0, .8]], drum: [["drum", 0, .7]], start: "bell", score: [["coins", 0, .7]], double: [["register", 0, .8]], push: [["swipe", 0, 1.6]], daft: [["boing", 0, .5]], gold: [["ooh", 0, .8], ["register", 0, .8]], buzz: [["bell", 0, .8]], win: [["jackpot", 0, .9], ["applause", .4, 1]], time: "timeup", tick: "tick" });
const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
let art = null;
/** The pictures, so the studio is there when the lobby closes. */
export const studioReady = () => (art ||= Promise.all([load(DIR + "crowd.webp"), load(DIR + "stand.webp"), load(DIR + "dickie.webp"), document.fonts?.load('30px "Bowlby One"')]));

export function bumsStage(ui, seats, { solo = false } = {}) {
  const cv = h("canvas", { class: "bm-crowd", "aria-hidden": "true" }), g = cv.getContext("2d"), q = h("h2", { class: "bm-q" }), row = h("div", { class: "bm-row" }), wall = h("div", { class: "bm-wall" }), clk = h("div", { class: "bm-clk", role: "timer" }), sr = h("p", { class: "bm-sr", "aria-live": "polite" });
  const line = h("p", { class: "bm-line" }), box = h("div", { class: "bm-box" }), host = h("img", { class: "bm-host", src: DIR + "dickie.webp", alt: "Dickie Velour", draggable: "false" }), big = h("div", { class: "bm-big" }), skip = h("div", { class: "bm-skip" }), light = h("div", { class: "bm-spot" });
  const top = h("div", { class: "bm-top" }, q, wall, row, big), mid = h("div", { class: "bm-mid" }, host, line, box, clk, skip), foot = h("div", { class: "bm-foot" });
  const back = h("div", { class: "bm-back" }, h("img", { class: "bm-bg", src: DIR + "stand.webp", alt: "" }), cv), page = h("div", { class: "bm-page" }, top, foot, light, mid), stage = h("div", { class: "bm" + (solo ? " solo" : ""), id: "bm" }, h("i", { class: "bm-fill" }), back, page, sr);
  ui.body.replaceChildren(stage); let alive = true;

  /* ---------- the podiums ---------- */
  const n = seats.length, gap = n > 6 ? 190 : n > 4 ? 226 : 300, tags = seats.map((s, i) => {
    const x = 800 + (i - (n - 1) / 2) * gap, led = h("span", { class: "bm-led" }, "$0"), face = h("div", { class: "bm-face" }), name = h("b", {}, s.name), c = String(s.p.color), el = h("div", { class: "bm-pod", style: { left: x + "px", "--c": c.startsWith("--") ? `var(${c})` : c } }, face, h("div", { class: "bm-desk" }, led, name), h("i", { class: "bm-top-edge" })); foot.append(el);
    if (s.name.length > 10) name.style.fontSize = max(12, 21 - (s.name.length - 10) * 1.2) + "px";
    s.chip = playerChipCanvas(s.p.color, s.p.icon, 360, 375, [-22, -33, 144, 150]).catch(() => null); s.chip.then((c) => c && face.append(copy(c, 230))); return { el, led, face, cash: 0, text: "" };
  });
  const put = (t) => { const v = t.text || money(t.cash); t.led.textContent = v; t.led.style.fontSize = ""; t.led.classList.toggle("words", !!t.text && !/^[+−$]/.test(t.text)); for (let f = 31; f > 12 && (t.led.scrollWidth > t.led.clientWidth || t.led.scrollHeight > t.led.clientHeight); f--) t.led.style.fontSize = f + "px"; t.led.classList.toggle("minus", !t.text && t.cash < 0); };
  function copy(c, w) { const d = document.createElement("canvas"); d.width = w; d.height = round(w * 375 / 360); d.getContext("2d").drawImage(c, 0, 0, d.width, d.height); return d; }

  /* ---------- the screen ---------- */
  let kb = 1;
  const size = () => {
    if (!alive) return; const l = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - l, hh = innerHeight, k = min(w / W, hh / H), tall = w / hh < W / H; stage.style.left = l + "px"; stage.style.width = w + "px";
    kb = hh / H; const drop = (hh - H * k) / k, up = 290 * (kb / k - 1), low = 518 * (kb / k - 1); // the studio is always as tall as the screen; on a squarer one its sides are cut off and the writing moves with the seats
    back.style.transform = `translate(${(w - W * kb) / 2}px, 0) scale(${kb})`; page.style.transform = `translate(${(w - W * k) / 2}px, 0) scale(${k})`;
    top.style.transform = tall ? `translateY(${up * .9}px)` : ""; mid.style.transform = tall ? `translateY(${low + (drop - low) * .3}px)` : ""; foot.style.transform = `translateY(${drop}px)`;
    stage.classList.toggle("vast", !tall && w - W * kb > 4); stage.classList.toggle("small", k < .62);
    const d = min(TV ? 1 : 2, kb * (devicePixelRatio || 1)); cv.width = round(1200 * d); cv.height = round(330 * d); g.setTransform(d, 0, 0, d, -200 * d, -210 * d); paint();
  };

  /* ---------- the audience ---------- */
  let sheet = null, raf = 0; const since = Array(100).fill(-1e9);
  const spot = (id) => { const r = id % 5, c = (id - r) / 5, [y, x0, x1, z] = ROWS[r]; return [x0 + (x1 - x0) / COLS * (c + .5), y - z / 2 - 1, z, (c * 3 + r * 5 + (c >> 2)) % KINDS]; };
  const ring = (() => { const e = document.createElement("canvas"); e.width = e.height = 128; const x = e.getContext("2d"); x.shadowColor = x.fillStyle = GLOW; x.shadowBlur = 22; x.beginPath(); x.arc(64, 64, 42, 0, 7); x.fill(); x.fill(); return e; })();
  function paint(now = performance.now()) {
    if (!sheet || !alive) return false; g.clearRect(200, 210, 1200, 330); const cw = sheet.width / KINDS, ch = sheet.height; let busy = false;
    for (let r = 0; r < 5; r++) for (let c = 0; c < COLS; c++) {
      const id = c * 5 + r, [x, y, z, k] = spot(id), t = (now - since[id]) / 420, hop = t > 0 && t < 1 ? Math.sin(t * Math.PI) * 15 : 0, w = z / .458, hh = w * ch / cw; if (t < 1) busy = true;
      if (hop) g.drawImage(ring, x - z * .8, y - hop - z * .8, z * 1.6, z * 1.6); g.drawImage(sheet, k * cw, 0, cw, ch, x - w / 2, y - hop - .65 * hh, w, hh);
    }
    return busy;
  }
  const run = (now) => { raf = 0; if (paint(now) && alive) raf = requestAnimationFrame(run); }, wake = () => { raf ||= requestAnimationFrame(run); };
  /** Some of the audience jump up and cheer: how many of the hundred. */
  function cheer(many = 40) { const now = performance.now(); for (let id = 0; id < 100; id++) if (Math.random() * 100 < many) since[id] = now + Math.random() * 700; wake(); }
  studioReady().then(([im]) => { if (!im.width) return; sheet = im; wake(); });
  size(); window.addEventListener("resize", size);

  /* ---------- the hanging screens ---------- */
  const shrink = (e, from, room, tall = 64) => { let f = from; e.style.fontSize = f + "px"; while (f > 14 && (e.scrollWidth > room || e.offsetHeight > tall)) e.style.fontSize = (f -= 1) + "px"; };
  let screens = [];
  /** The clue, or the answer to it, on one long screen. badge: what it was worth. won: somebody got it. */
  function show(text, { badge = "", won = false, answer = false } = {}) {
    wall.classList.remove("on"); const e = h("div", { class: `bm-scr ${won ? "on" : ""} ${answer ? "ans" : ""}` }), t = h("span", {}, text); e.append(t); if (badge !== "") e.append(h("i", { class: "bm-n" }, String(badge)));
    row.classList.add("on"); row.replaceChildren(e); shrink(t, answer ? 52 : 37, e.clientWidth - (badge !== "" ? 190 : 50), 84); e.classList.add("pop"); if (!answer) sr.textContent = text;
  }
  /** The wall: list = the categories' names, pay = what the rows are worth. */
  let tiles = [];
  function board(list, pay) {
    tiles = list.map((_, c) => pay.map((n, r) => h("button", { type: "button", class: "bm-tile", disabled: true, "aria-label": `${list[c]}, ${money(n)}`, "data-c": c, "data-r": r }, money(n))));
    wall.style.setProperty("--n", list.length); wall.replaceChildren(...list.map((name) => h("div", { class: "bm-cat" }, h("span", {}, name))), ...pay.flatMap((_, r) => tiles.map((col) => col[r])));
    wall.querySelectorAll(".bm-cat span").forEach((e) => { let f = 27; e.style.fontSize = f + "px"; while (f > 14 && (e.scrollWidth > e.parentElement.clientWidth - 14 || e.offsetHeight > 66)) e.style.fontSize = (f -= 1) + "px"; });
  }
  function wallUp() { q.textContent = ""; row.className = "bm-row"; wall.classList.add("on"); }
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
  const clear = () => { row.className = "bm-row"; wall.classList.remove("on"); };

  /* ---------- Dickie, the clock and the scores ---------- */
  let hush = 0;
  function say(text) { clearTimeout(hush); line.replaceChildren(text ? `“${text.replace(/“/g, "‘").replace(/”/g, "’")}”` : ""); line.style.fontSize = text.length > 74 ? "25px" : ""; if (!text) return; host.classList.remove("talk"); void host.offsetWidth; host.classList.add("talk"); hush = setTimeout(() => host.classList.remove("talk"), 700 + text.length * 32); sr.textContent = text; }
  let sec = -1; const clock = (ms) => { const s = ms == null ? -1 : Math.ceil(ms / 1000); if (s === sec) return; sec = s; clk.textContent = s < 0 ? "" : s; clk.classList.toggle("low", s >= 0 && s <= 5); if (s > 0 && s <= 5) bumsSfx("tick"); };
  async function shout(a, b = "", ms = 1800) { big.replaceChildren(h("b", {}, a), b ? h("span", {}, b) : ""); big.classList.remove("on"); void big.offsetWidth; big.classList.add("on"); stage.classList.add("loud"); const mine = shout.k = {}; await sleep(ms); if (shout.k === mine) { big.classList.remove("on"); stage.classList.remove("loud"); } }

  /* ---------- playing at the TV ---------- */
  const take = () => { stopPick(); box.replaceChildren(); box.className = "bm-box"; stage.classList.remove("asking"); };
  /** One big button. It wakes up when the buzzers come on. */
  function buzzer(done) { take(); stage.classList.add("asking"); box.className = "bm-box on"; const b = h("button", { type: "button", class: "bm-btn bm-buzz", disabled: true, onclick: () => { take(); done(1); } }, "Wait for it…"); box.append(b); return () => { b.disabled = false; b.textContent = "Buzz!"; b.focus({ preventScroll: true }); }; }
  /** Buttons to choose from. */
  const choose = (title, list, done) => { take(); stage.classList.add("asking"); box.className = "bm-box on"; const b = list.map(([v, t]) => h("button", { type: "button", class: "bm-btn", onclick: () => { take(); done(v); } }, t)); box.append(title ? h("p", { class: "bm-ask" }, title) : "", h("div", { class: "bm-opts" }, b)); b[0]?.focus({ preventScroll: true }); };

  /* ---------- Dickie shows you round ---------- */
  /** Everything goes dark but this part of the screen (elements). Nothing: the lights come back on. */
  function shine(list) {
    if (!list) { light.classList.remove("on"); return; } const p = page.getBoundingClientRect(), k = p.width / W, b = list.map((e) => e.getBoundingClientRect()), l = min(...b.map((x) => x.left)), t = min(...b.map((x) => x.top)), pad = 12;
    Object.assign(light.style, { left: (l - p.left) / k - pad + "px", top: (t - p.top) / k - pad + "px", width: (max(...b.map((x) => x.right)) - l) / k + pad * 2 + "px", height: (max(...b.map((x) => x.bottom)) - t) / k + pad * 2 + "px" }); light.classList.add("on");
  }
  const parts = { wall: () => [wall], tile: () => [tiles[2][2]], row: () => [q, row], podiums: () => tags.flatMap((t) => [...t.el.children]) };
  const skipper = (done) => { skip.replaceChildren(...(done ? [h("button", { type: "button", class: "bm-btn", onclick: done }, "Skip")] : [])); skip.firstChild?.focus({ preventScroll: true }); };

  return {
    get alive() { return alive && stage.isConnected; }, hear: bumsSfx, cheer, show, board, wallUp, flash, pickTile, clear, say, clock, shout, buzzer, choose, take, skipper,
    spot: (what) => shine(what && parts[what]()),
    /** Whose turn it is: their podium lights up. */
    light(i = -1) { tags.forEach((t, k) => t.el.classList.toggle("lit", k === i)); }, glow(i) { const e = tags[i].el; e.classList.remove("ding"); void e.offsetWidth; e.classList.add("ding"); },
    question(t) { q.textContent = t; q.style.fontSize = t.length > 46 ? "34px" : ""; q.classList.remove("in"); void q.offsetWidth; q.classList.add("in"); sr.textContent = t; },
    cash(i, v, c = "") { const t = tags[i]; t.cash = v; t.text = ""; put(t); t.led.className = `bm-led ${c} ${v < 0 ? "minus" : ""}`; },
    /** Something other than the money on a podium's screen, for now. */
    note(i, text = "", c = "") { const t = tags[i]; t.text = text; t.led.className = `bm-led ${c}`; put(t); }, hop(i) { const f = tags[i].face; f.classList.remove("hop"); void f.offsetWidth; f.classList.add("hop"); }, win(list) { tags.forEach((t, i) => t.el.classList.toggle("won", list.includes(i))); },
    stop() { alive = false; cancelAnimationFrame(raf); clearTimeout(hush); window.removeEventListener("resize", size); },
  };
}
