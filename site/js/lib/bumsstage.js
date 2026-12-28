// BUMS ON SEATS, the main screen: a studio, a grandstand with an audience of a hundred chips, five hanging screens, Dickie Velour, and everybody's name along the bottom.
// Kevin 2026-12-28: "like a game show", "the host needs to be the same chip style as our players". Everything sits on a page of 1600 x 900. The studio and its audience are one layer
// (they have to stay together), the rest is another, so on a screen that isn't 16:9 the studio fills it and the writing stays clear of the seats.
// The game is games/table/bums-on-seats.js, the rules lib/bumsrules.js, the looks css/bums.css. The audience is made by tools/profile-chips/bums.js.
import { h, sleep } from "./util.js";
import { soundSet } from "./fx.js";
import { playerChipCanvas } from "./chips.js";

const W = 1600, H = 900, TV = document.documentElement.classList.contains("tv"), { min, max, round } = Math, DIR = "/brand/bums/";
/** The five rows: where the bottoms of the chips are, the first and last seat, and how big a chip is. */
const ROWS = [[290, 378, 1222, 38], [339, 350, 1250, 40], [394, 326, 1274, 43], [451, 296, 1304, 46], [518, 262, 1338, 50]], COLS = 20, KINDS = 8;
const COLOR = { L: "#ff3d8b", R: "#ffc21a" };
export const bumsSfx = soundSet({ lit: [["dealt", 0, 1]], some: [["ripple", 0, .7], ["applause", .1, .5]], big: [["ripple", 0, .7], ["applause", .1, 1]], none: [["awww", 0, .8]], drum: [["drum", 0, .7]], start: "bell", score: [["coins", 0, .7]], double: [["register", 0, .8]], push: [["swipe", 0, 1.6]], daft: [["boing", 0, .5]], laugh: [["laugh", 0, .7]], vote: [["ooh", 0, .8]], win: [["jackpot", 0, .9], ["applause", .4, 1]], time: "timeup", tick: "tick" });
const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => ok(i); i.src = src; });
let art = null;
/** The pictures, so the studio is there when the lobby closes. */
export const studioReady = () => (art ||= Promise.all([load(DIR + "crowd.webp"), load(DIR + "stand.webp"), load(DIR + "dickie.webp"), document.fonts?.load('30px "Bowlby One"')]));

export function bumsStage(ui, seats, { solo = false } = {}) {
  const cv = h("canvas", { class: "bm-crowd", "aria-hidden": "true" }), g = cv.getContext("2d"), q = h("h2", { class: "bm-q" }), row = h("div", { class: "bm-row" }), clk = h("div", { class: "bm-clk", role: "timer" }), sr = h("p", { class: "bm-sr", "aria-live": "polite" });
  const side = (c, name) => { const n = h("b", {}, "0"), t = h("small"); return { el: h("div", { class: `bm-score ${c}` }, n, name, t), n, t, now: 0 }; }, sc = { L: side("L", "Stage Left"), R: side("R", "Stage Right") };
  const line = h("p", { class: "bm-line" }), box = h("div", { class: "bm-box" }), host = h("img", { class: "bm-host", src: DIR + "dickie.webp", alt: "Dickie Velour", draggable: "false" }), big = h("div", { class: "bm-big" });
  const top = h("div", { class: "bm-top" }, q, row, clk, sc.L.el, sc.R.el, big), mid = h("div", { class: "bm-mid" }, host, line, box), foot = h("div", { class: "bm-foot" });
  const back = h("div", { class: "bm-back" }, h("img", { class: "bm-bg", src: DIR + "stand.webp", alt: "" }), cv), page = h("div", { class: "bm-page" }, top, mid, foot), stage = h("div", { class: "bm" + (solo ? " solo" : ""), id: "bm" }, h("i", { class: "bm-fill" }), back, page, sr);
  ui.body.replaceChildren(stage); let alive = true;

  /* ---------- everybody's name ---------- */
  const n = seats.length, gap = n > 4 ? 184 : 250, tags = seats.map((s, i) => {
    const x = 800 + (i - (n - 1) / 2) * gap + (s.side === "L" ? -32 : 32), note = h("span"), face = h("div", { class: "bm-face" }), name = h("b", {}, s.name), el = h("div", { class: `bm-tag ${s.side}`, style: { left: x + "px" } }, face, h("div", { class: "bm-plate" }, name, note)); foot.append(el);
    if (s.name.length > 11) name.style.fontSize = max(12, 21 - (s.name.length - 11) * 1.1) + "px";
    s.chip = playerChipCanvas(s.p.color, s.p.icon, 360, 375, [-22, -33, 144, 150]).catch(() => null); s.chip.then((c) => c && face.append(copy(c, 230))); return { el, note, face };
  });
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
  let sheet = null, dark = null, raf = 0; const lit = Array(100).fill(""), since = Array(100).fill(-1e9), rings = {};
  const spot = (id) => { const r = id % 5, c = (id - r) / 5, [y, x0, x1, z] = ROWS[r]; return [x0 + (x1 - x0) / COLS * (c + .5), y - z / 2 - 1, z, (c * 3 + r * 5 + (c >> 2)) % KINDS]; };
  const ring = (c) => (rings[c] ||= (() => { const e = document.createElement("canvas"); e.width = e.height = 128; const x = e.getContext("2d"); x.shadowColor = c; x.shadowBlur = 22; x.fillStyle = c; x.beginPath(); x.arc(64, 64, 42, 0, 7); x.fill(); x.fill(); return e; })());
  function paint(now = performance.now()) {
    if (!sheet || !alive) return false; g.clearRect(200, 210, 1200, 330); const cw = sheet.width / KINDS, ch = sheet.height; let busy = false;
    for (let r = 0; r < 5; r++) for (let c = 0; c < COLS; c++) {
      const id = c * 5 + r, [x, y, z, k] = spot(id), s = lit[id], t = (now - since[id]) / 420, hop = t > 0 && t < 1 ? Math.sin(t * Math.PI) * 15 : 0, w = z / .458, hh = w * ch / cw; if (t < 1) busy = true;
      if (s) g.drawImage(ring(COLOR[s]), x - z * .8, y - hop - z * .8, z * 1.6, z * 1.6);
      g.drawImage(s || t < 0 ? sheet : dark, k * cw, 0, cw, ch, x - w / 2, y - hop - .65 * hh, w, hh);
    }
    return busy;
  }
  const run = (now) => { raf = 0; if (paint(now) && alive) raf = requestAnimationFrame(run); }, wake = () => { raf ||= requestAnimationFrame(run); };
  /** l seats on the left and r on the right are lit. The new ones hop, one after the other. */
  function crowd(l, r, quick = false) {
    const now = performance.now(); let a = 0, b = 0; for (let i = 0; i < 100; i++) { const id = i, s = id < l ? "L" : id >= 100 - r ? "R" : ""; if (s !== lit[id]) { lit[id] = s; if (s && !quick) since[id] = now + (s === "L" ? a++ : 0) * 16; } }
    for (let id = 99; id >= 0; id--) if (since[id] >= now && lit[id] === "R") since[id] = now + b++ * 16; wake();
  }
  studioReady().then(([im]) => { if (!im.width) return; sheet = im; dark = document.createElement("canvas"); dark.width = im.width; dark.height = im.height; const x = dark.getContext("2d"); x.drawImage(im, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(8,6,28,.62)"; x.fillRect(0, 0, dark.width, dark.height); wake(); });
  size(); window.addEventListener("resize", size);

  /* ---------- the hanging screens ---------- */
  const shrink = (e, from, room) => { let f = from; e.style.fontSize = f + "px"; while (f > 14 && (e.scrollWidth > room || e.offsetHeight > 64)) e.style.fontSize = (f -= 1) + "px"; };
  let screens = [];
  /** A new row of dark screens. */
  function hang(count, wide = false) { screens = Array.from({ length: count }, () => { const e = h("div", { class: "bm-scr" }); return e; }); row.className = "bm-row on" + (wide ? " wide" : ""); row.style.setProperty("--n", count); row.replaceChildren(...screens); clk.classList.toggle("mid", wide && count === 2); }
  /** Something on screen i: text, what is on its badge, whose it is ("L", "R" or ""), or a player's face. */
  function show(i, text, badge = "", s = "", { dim = false, face = null, wide = row.classList.contains("wide") } = {}) {
    const e = screens[i]; if (!e) return; const t = h("span", {}, text), kids = []; if (face) { const f = h("div", { class: "bm-mug" }); face.chip.then((c) => c && f.append(copy(c, 150))); kids.push(f); } kids.push(t); if (badge !== "") kids.push(h("i", { class: "bm-n" }, String(badge)));
    e.className = `bm-scr ${s} ${s ? "on" : ""} ${dim ? "dim" : ""} ${face ? "who" : ""}`; e.replaceChildren(...kids); if (!face) shrink(t, wide ? 38 : 27, e.clientWidth - (wide && badge !== "" ? 160 : 20)); e.classList.add("pop");
  }
  const clear = () => { row.className = "bm-row"; screens = []; };

  /* ---------- Dickie, the clock and the scores ---------- */
  let hush = 0;
  function say(text) { clearTimeout(hush); line.replaceChildren(text ? `“${text.replace(/“/g, "‘").replace(/”/g, "’")}”` : ""); line.style.fontSize = text.length > 62 ? "24px" : ""; if (!text) return; host.classList.remove("talk"); void host.offsetWidth; host.classList.add("talk"); hush = setTimeout(() => host.classList.remove("talk"), 700 + text.length * 32); sr.textContent = text; }
  let sec = -1; const clock = (ms) => { const s = ms == null ? -1 : Math.ceil(ms / 1000); if (s === sec) return; sec = s; clk.textContent = s < 0 ? "" : s; clk.classList.toggle("low", s >= 0 && s <= 5); if (s > 0 && s <= 5) bumsSfx("tick"); };
  function score(s, v, total) { const x = sc[s]; x.t.textContent = `${total} in total`; if (x.now === v) return; const from = x.now, t0 = performance.now(); x.now = v; if (v < from || v - from < 2) { x.n.textContent = v; return; } const step = () => { if (!alive || x.now !== v) return; const t = min(1, (performance.now() - t0) / 600); x.n.textContent = round(from + (v - from) * t); if (t < 1) requestAnimationFrame(step); }; step(); }
  async function shout(a, b = "", ms = 1800) { big.replaceChildren(h("b", {}, a), b ? h("span", {}, b) : ""); big.classList.remove("on"); void big.offsetWidth; big.classList.add("on"); stage.classList.add("loud"); const mine = shout.k = {}; await sleep(ms); if (shout.k === mine) { big.classList.remove("on"); stage.classList.remove("loud"); } }

  /* ---------- playing at the TV ---------- */
  const take = () => { box.replaceChildren(); box.className = "bm-box"; stage.classList.remove("asking"); };
  /** A box to type in. onSay(text) gives back what became of it: true, or a word or two to show. */
  function type(label, room, onSay) {
    take(); stage.classList.add("asking"); box.className = "bm-box on"; const input = h("input", { class: "bm-in", maxlength: 32, autocomplete: "off", autocapitalize: "off", spellcheck: "false", enterkeyhint: "send", placeholder: "Type an answer", "aria-label": "Your answer" }), got = h("div", { class: "bm-got" }), btn = h("button", { type: "submit", class: "bm-btn" }, label); let left = room;
    const f = h("form", { onsubmit: (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; const r = onSay(v); input.value = ""; if (r !== false) { got.prepend(h("span", { class: r === true ? "" : r.ok ? "yes" : "no" }, r === true ? v : r.text)); if (--left <= 0) { input.disabled = btn.disabled = true; input.placeholder = "That’s your lot"; } } if (!input.disabled) input.focus(); } }, input, btn);
    box.append(f, got); setTimeout(() => input.focus({ preventScroll: true }), 60);
  }
  /** Buttons to choose from. */
  const choose = (title, list, done) => { take(); stage.classList.add("asking"); box.className = "bm-box on"; const b = list.map(([v, t]) => h("button", { type: "button", class: "bm-btn", onclick: () => { take(); done(v); } }, t)); box.append(h("p", { class: "bm-ask" }, title), h("div", { class: "bm-opts" }, b)); b[0]?.focus({ preventScroll: true }); };
  /** Press somebody's screen. */
  const point = (done) => { screens.forEach((e, i) => { e.classList.add("can"); e.tabIndex = 0; e.setAttribute("role", "button"); e.onclick = () => { screens.forEach((x) => { x.classList.remove("can"); x.onclick = x.onkeydown = null; x.removeAttribute("tabindex"); }); e.classList.add("mine"); done(i); }; e.onkeydown = (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); e.click(); } else if (k.key === "ArrowRight") screens[i + 1]?.focus(); else if (k.key === "ArrowLeft") screens[i - 1]?.focus(); }; }); screens[0]?.focus({ preventScroll: true }); };

  return {
    get alive() { return alive && stage.isConnected; }, hear: bumsSfx, crowd, hang, show, clear, say, clock, score, shout, type, choose, point, take,
    question(t) { q.textContent = t; q.style.fontSize = t.length > 46 ? "34px" : ""; q.classList.remove("in"); void q.offsetWidth; q.classList.add("in"); sr.textContent = t; },
    note(i, t = "", c = "") { tags[i].note.textContent = t; tags[i].note.className = c; tags[i].note.style.fontSize = t.length > 16 ? max(12, 17 - (t.length - 16) * .55) + "px" : ""; }, hop(i) { const f = tags[i].face; f.classList.remove("hop"); void f.offsetWidth; f.classList.add("hop"); }, win(s) { seats.forEach((x, i) => tags[i].el.classList.toggle("won", !s || x.side === s)); },
    stop() { alive = false; cancelAnimationFrame(raf); clearTimeout(hush); window.removeEventListener("resize", size); },
  };
}
