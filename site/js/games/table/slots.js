// SLOTS (Casino hub). Kevin 2026-12-13 (concepts games-room/slots-row, Row A v3 + Zoom 1):
//  - a long row of eleven detailed slot machines (lib/slotart.js). The middle machine is always the selected one and the
//    row slides past it on left / right; each machine has a gold glow, brightest on the selected one. No title, no
//    names under them, no floor line.
//  - OK (or a click) steps up: the row zooms into the machine, which then sits on the left with its jackpots and
//    prizes beside it. The machine's own buttons work (BET -, BET +, MAX BET, AUTO, CASH OUT, SPIN), so do the keys.
//  - 5 reels x 3 rows, 10 lines (Old Silver: 3 reels, 1 line). Prizes: poker chips; coin symbols (3+ anywhere) pay
//    arcade coins; jackpots MINI (arcade coins), MAXI / MAJOR / GRAND (chips) drop at random, more often on big bets,
//    and grow a little with every spin. Token Tower is the coin machine: you bet and win arcade coins.
//    Big Wheel: three BONUS symbols spin the wheel on top for a jackpot or a chip prize.
// Solo plays from your wallet (chips and coins) until you cash out or run dry. Party: the TV picks a machine, then
// everyone takes 10 turns on it from their phones (bet, then pull the lever). Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose } from "../../lib/tablegame.js";
import { sitDown, casinoLines, START, FREE } from "../../lib/casino.js";
import { wallet, change } from "../../lib/wallet.js";
import { badge } from "../../lib/players.js";
import { SPRITE, SYMS, THEMES, TIERS, WHEEL_SEGS, machine, crop, curIcon } from "../../lib/slotart.js";
import { model, tune, spinGrid, evaluate, jackpotRoll, LINES, BETS } from "../../lib/slotmath.js";
import { play as sound } from "../../lib/fx.js";

const W = 1600, H = 900;
// The row (Kevin: Lucky Chip first in the middle, everything else either side).
const ROW = ["luckyChip", "wheel", "vault", "classic", "diamond", "fire", "cosmic", "reef", "clover", "neon", "tokens"];
const MW = 248, GAP = 26, BY = 712; // machine width in the row, gap, bottom line
const COIN_BETS = [1, 2, 5];
const fmt = (n) => Math.floor(n || 0).toLocaleString("en-US");
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
const theme = (k) => THEMES.find((t) => t.key === k);
const symSvg = (k) => `<svg viewBox="0 0 100 100" aria-hidden="true">${(SYMS[k] || SYMS.star)()}</svg>`;
const COIN = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="10.5" stroke-dasharray="2 3"/><rect x="15" y="15" width="10" height="10" rx="2" transform="rotate(-12 20 20)"/></svg>';
const CHIP = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="9"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5"/></svg>';
const curEl = (cur) => h("i", { class: "sl-cur " + cur, html: cur === "coins" ? COIN : CHIP });

// Jackpots grow on every spin and are kept per device (they're just for show between visits).
const JPKEY = "gamesroom:slots-jp";
function jpLoad() { try { return JSON.parse(localStorage.getItem(JPKEY) || "{}"); } catch { return {}; } }
const jpAll = jpLoad();
const jpOf = (t) => (jpAll[t.key] && jpAll[t.key].length === 4 ? jpAll[t.key] : (jpAll[t.key] = t.jp.slice()));
const jpv = (t) => jpOf(t).map(Math.floor);
const jpSave = () => { try { localStorage.setItem(JPKEY, JSON.stringify(jpAll)); } catch {} };
const coinMachine = (t) => t.jpCur === "coins";
const tierCur = (t, i) => (i === 3 || coinMachine(t) ? "coins" : "chips");

const models = new Map();
const modelOf = (t) => { if (!models.has(t.key)) models.set(t.key, tune(model(t))); return models.get(t.key); };

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Walk the row with left and right, and press OK (or tap a machine) to step up to it.",
      "Five reels, ten lines. Line wins pay poker chips. Land three or more coins anywhere for arcade coins.",
      "Jackpots: MINI pays arcade coins; MAXI, MAJOR and GRAND pay chips. Big bets win them more often. Token Tower is the coin machine.",
      "Solo plays from your wallet until you cash out. In a party everyone takes 10 turns on their phone. " + FREE],
  });
  if (!life.alive) return;
  if (!document.getElementById("sl-sprite")) document.body.insertAdjacentHTML("beforeend", SPRITE.replace("<svg ", '<svg id="sl-sprite" '));
  const players = gamePlayers();
  const party = isParty(players);
  sitDown(players);
  const me = players[0];
  const useWallet = !party && wallet().live;
  const S = stage(ui);
  const G = { S, players, party, me, useWallet, at: 0, spins: 0, coinsWon: 0, life };
  if (party) {
    await pickMachine(G, 20_000);
    if (!life.alive) return;
    await partyTurns(G);
  } else {
    for (;;) {
      await pickMachine(G);
      if (!life.alive) return;
      const r = await atMachine(G);
      if (!life.alive) return;
      if (r === "cash") break;
    }
  }
  if (!life.alive) return;
  S.stop();
  const lines = casinoLines(players, G.spins);
  if (!party) lines[0] = lines[0].replace(/rounds/, "spins");
  if (G.coinsWon) lines.splice(1, 0, `Arcade coins won: ${G.coinsWon}.`);
  finish(ui.body, game, players, { lines, onAgain: () => play(root, game) });
}

/* ---------------- the stage (1600x900, scaled to the screen under the header) ---------------- */
function stage(ui) {
  const st = h("div", { class: "sl-stage" });
  const wrap = h("div", { class: "sl-wrap" }, st);
  ui.body.replaceChildren(wrap);
  ui.body.classList.add("sl-body");
  let scale = 1;
  const fit = () => {
    const hd = document.querySelector("header");
    const top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    wrap.style.top = top + "px";
    const aw = window.innerWidth, ah = Math.max(300, window.innerHeight - top);
    scale = Math.min(aw / W, ah / H);
    st.style.top = Math.max(0, (ah - H * scale) / 2) + "px";
    st.style.transform = `scale(${scale})`;
  };
  fit();
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  window.addEventListener("resize", fit);
  setTimeout(fit, 300);
  let keyFn = null;
  const onKey = (e) => keyFn && keyFn(e);
  window.addEventListener("keydown", onKey);
  return { st, wrap, set keys(f) { keyFn = f; }, stop() { ro.disconnect(); window.removeEventListener("resize", fit); window.removeEventListener("keydown", onKey); keyFn = null; } };
}

/* ---------------- the row ---------------- */
let rowEl = null;
function buildRow() {
  const track = h("div", { class: "sl-track" });
  let x = 0;
  const items = ROW.map((k) => {
    const t = theme(k), ww = t.shape === "classic" ? MW * 470 / 420 : MW, hh = MW * 980 / 420;
    const el = h("button", { type: "button", class: "sl-mach", "aria-label": t.name, style: { left: "0px", top: BY - hh + "px", width: ww + "px" }, html: machine(t, { id: "row-" + k, jpv: jpv(t) }).svg });
    const it = { k, t, el, x, ww };
    x += ww + GAP;
    return it;
  });
  track.append(...items.map((i) => i.el));
  const dots = h("div", { class: "sl-dots", "aria-hidden": "true" }, ROW.map(() => h("i")));
  const prev = h("button", { type: "button", class: "sl-arrow l", "aria-label": "Previous machine" }, "‹");
  const next = h("button", { type: "button", class: "sl-arrow r", "aria-label": "Next machine" }, "›");
  const timer = h("div", { class: "sl-rowtimer" });
  const el = h("div", { class: "sl-row" }, track, h("div", { class: "sl-rowfoot" }, prev, dots, next), timer);
  return { el, track, items, dots, prev, next, timer };
}

function pickMachine(G, ms = 0) {
  const { S, life } = G;
  if (!rowEl || !rowEl.el.isConnected) rowEl = buildRow();
  const R = rowEl;
  // refresh the meters on the row (jackpots may have grown)
  R.items.forEach((it) => paintJackpots(it.el, it.t));
  S.st.replaceChildren(R.el);
  R.el.classList.remove("zoom");
  R.el.style.transformOrigin = "";
  // The row loops: the selected machine sits in the middle and the rest fan out either side (Kevin: "the row moves").
  const show = (anim = true) => {
    const n = R.items.length, half = Math.floor(n / 2);
    const pos = new Map();
    const at = R.items[G.at];
    pos.set(G.at, 800 - at.ww / 2);
    let xr = 800 + at.ww / 2 + GAP, xl = 800 - at.ww / 2 - GAP;
    for (let d = 1; d <= half; d++) {
      const r = (G.at + d) % n; pos.set(r, xr); xr += R.items[r].ww + GAP;
      const l = (G.at - d + n) % n; if (!pos.has(l)) { xl -= R.items[l].ww; pos.set(l, xl); xl -= GAP; }
    }
    R.items.forEach((it, i) => {
      const x = pos.get(i), jump = it.px !== undefined && Math.abs(x - it.px) > 600;
      it.el.style.transition = !anim || jump ? "none" : "";
      it.el.style.transform = `translateX(${x}px)`; it.px = x;
    });
    R.items.forEach((x, i) => x.el.classList.toggle("on", i === G.at));
    [...R.dots.children].forEach((d, i) => d.classList.toggle("on", i === G.at));
  };
  show(false);
  return new Promise((resolve) => {
    let done = false, tm = null;
    const go = async () => {
      if (done) return; done = true; clearInterval(tm); S.keys = null;
      const it = R.items[G.at];
      R.el.style.transformOrigin = `800px ${BY - (MW * 980 / 420) * 0.55}px`;
      R.el.classList.add("zoom");
      await nap(650);
      resolve();
    };
    const move = (d) => { if (done) return; G.at = (G.at + d + ROW.length) % ROW.length; show(); };
    R.prev.onclick = () => move(-1);
    R.next.onclick = () => move(1);
    R.items.forEach((it, i) => { it.el.onclick = () => { if (i === G.at) go(); else { G.at = i; show(); } }; });
    S.keys = (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    };
    R.items[G.at].el.focus({ preventScroll: true });
    R.timer.textContent = "";
    if (ms) {
      const end = Date.now() + ms;
      const tick = () => { const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); R.timer.textContent = `Pick a machine for everyone · ${l}s`; if (l <= 0) go(); };
      tick(); tm = setInterval(tick, 250);
    }
    window.addEventListener("gamesroom:leave", () => { done = true; clearInterval(tm); resolve(); }, { once: true });
    void life;
  });
}

function paintJackpots(root, t) {
  const v = jpOf(t);
  for (let i = 0; i < 4; i++) {
    const tx = root.querySelector(".slj-" + i); if (!tx) continue;
    const s = fmt(v[i]);
    if (tx.textContent === s) continue;
    tx.textContent = s;
    const g = root.querySelector(".sli-" + i), ic = g && g.firstElementChild;
    if (ic) { const fs = +g.dataset.fs, iw = +g.dataset.iw, x = +g.dataset.x; const m = /translate\(([-\d.]+) ([-\d.]+)\) (scale\([^)]*\))/.exec(ic.getAttribute("transform")); if (m) ic.setAttribute("transform", `translate(${x - s.length * fs * 0.6 - iw - 2} ${m[2]}) ${m[3]}`); }
  }
}

/* ---------------- at the machine (Zoom 1) ---------------- */
function machineView(G) {
  const t = theme(ROW[G.at]), m = modelOf(t), classic = t.shape === "classic";
  const coinsM = coinMachine(t);
  const y0 = classic ? 0 : 228, y1 = classic ? 800 : 736, VW = classic ? 470 : 420;
  const mh = 800, mw = mh * VW / (y1 - y0), mx = classic ? 300 : 250, my = 70, sc = mw / VW;
  const box = h("div", { class: "sl-mbox", style: { left: mx + "px", top: my + "px", width: mw + "px", height: mh + "px" } });
  const art = h("div", { class: "sl-art" });
  // live reels over the machine's screen
  const RG = classic ? { x: 80, y: 252, w: 260, h: 128, cols: 3, rows: 1, gap: 10 } : { x: 54, y: t.shape === "curve" ? 352 : 350, w: 312, h: t.shape === "curve" ? 206 : 204, cols: 5, rows: 3, gap: 0 };
  const reelsEl = h("div", { class: "sl-reels" + (classic ? " classic" : "") + (t.reel === "dark" ? " dark" : ""), style: { left: RG.x * sc + "px", top: (RG.y - y0) * sc + "px", width: RG.w * sc + "px", height: RG.h * sc + "px", "--gap": RG.gap * sc + "px" } });
  const cellH = (RG.h * sc) / RG.rows;
  const reels = Array.from({ length: RG.cols }, () => { const strip = h("div", { class: "sl-strip" }); const el = h("div", { class: "sl-reel" }, strip, h("i", { class: "sl-shade" })); reelsEl.append(el); return { el, strip }; });
  const lineSvg = h("div", { class: "sl-lines", style: { left: RG.x * sc + "px", top: (RG.y - y0) * sc + "px", width: RG.w * sc + "px", height: RG.h * sc + "px" } });
  const banner = h("div", { class: "sl-banner" });
  const hot = h("div", { class: "sl-hot" });
  box.append(art, reelsEl, lineSvg, hot);
  let grid = spinGrid(m);
  const fill = (r, list) => { r.strip.innerHTML = list.map((k) => `<span style="height:${cellH}px">${symSvg(k)}</span>`).join(""); };
  const showGrid = () => reels.forEach((r, c) => { fill(r, classic ? [grid[c][1]] : grid[c]); r.strip.style.transform = ""; });
  let cur = { credit: 0, bet: 0, won: 0, glow: "" };
  const render = (o = {}) => {
    art.innerHTML = crop(t, { id: "z-" + t.key, blank: true, jpv: jpv(t), credit: fmt(cur.credit), bet: fmt(cur.bet), won: fmt(cur.won), glow: cur.glow, ...o }, y0, y1);
  };
  const meters = () => {
    const set = (c, v) => { const e = art.querySelector(".slm-" + c); if (e) e.textContent = v; };
    set("credit", fmt(cur.credit)); set("bet", fmt(cur.bet)); set("win", fmt(cur.won));
    const w = art.querySelector(".slm-win"); if (w) w.setAttribute("fill", cur.won ? "#fff36a" : "#ffb53d");
    paintJackpots(art, t);
  };
  // hot spots over the machine's own buttons (machine units, before the crop)
  const spot = (x, y, w, hh, label, fn, cls = "") => { const b = h("button", { type: "button", class: "sl-spot " + cls, "aria-label": label, title: label, style: { left: x * sc + "px", top: (y - y0) * sc + "px", width: w * sc + "px", height: hh * sc + "px" } }); b.onclick = fn; hot.append(b); return b; };
  return { t, m, classic, coinsM, box, banner, reels, reelsEl, lineSvg, cellH, RG, sc, y0, spot, render, meters, showGrid, get grid() { return grid; }, set grid(g) { grid = g; }, cur };
}

function panel(G, V) {
  const { t, m } = V;
  const jrows = TIERS.map((T, i) => h("div", { class: "sl-jrow", style: { "--c": T.c } }, h("span", {}, T.k), h("b", {}, curEl(tierCur(t, i)), h("em", { class: "v" }, fmt(jpOf(t)[i])))));
  const pays = m.order.filter((k) => !/^[AKQJT]$/.test(k)).slice(0, V.classic ? 6 : 5);
  const unit = V.classic ? "times your bet" : "times your bet per line";
  const cur = V.coinsM ? "coins" : "chips";
  const prize = pays.map((k) => { const v = h("em", {}); const el = h("div", { class: "sl-pt" }, h("span", { class: "s", html: symSvg(k) + symSvg(k) + symSvg(k) }), h("b", {}, curEl(cur), v)); el.k = k; el.v = v; return el; });
  const setBet = (bet) => prize.forEach((el) => { const x = V.classic ? m.pay[el.k][0] * bet : m.pay[el.k][2] * bet / LINES.length; el.v.textContent = fmt(Math.max(1, Math.round(x * m.scale))); });
  const note = V.classic ? "Three in a row on the line. Two cherries pay double your bet." : `Five in a line on any of the 10 lines (3 or 4 pay less). WILD stands in for anything.${t.syms.includes("coin") || V.coinsM ? " 3+ coins anywhere pay arcade coins." : ""}${t.syms.includes("bonus") ? " 3 BONUS spin the wheel." : ""}`;
  const el = h("div", { class: "sl-panel" },
    h("div", { class: "sl-ph" }, t.name.toUpperCase()),
    h("div", { class: "sl-sub" }, V.coinsM ? "The coin machine: bet and win arcade coins" : V.classic ? "Bet poker chips · 3 reels, 1 line" : "Bet poker chips · 5 reels, 10 lines"),
    h("div", { class: "sl-lbl" }, "Jackpots"), ...jrows,
    h("div", { class: "sl-lbl" }, "Prizes"), h("div", { class: "sl-pts" }, prize),
    h("p", { class: "sl-note" }, `${note} Prizes shown for your bet.`));
  void unit;
  const refresh = () => jrows.forEach((r, i) => { r.querySelector(".v").textContent = fmt(jpOf(t)[i]); });
  return { el, refresh, jrows, setBet };
}

async function spinReels(V, out) {
  const { reels, cellH, classic } = V;
  V.lineSvg.replaceChildren(); V.box.classList.remove("won");
  const hush = sound("reels");
  await Promise.all(reels.map(async (r, c) => {
    const old = classic ? [V.grid[c][1]] : V.grid[c];
    const fin = classic ? [out[c][1]] : out[c];
    const filler = Array.from({ length: 18 + c * 6 }, () => V.m.syms[Math.floor(Math.random() * V.m.syms.length)]);
    const list = [...fin, ...filler, ...old];
    r.strip.innerHTML = list.map((k) => `<span style="height:${cellH}px">${symSvg(k)}</span>`).join("");
    const from = -(list.length - old.length) * cellH;
    r.el.classList.add("spinning");
    const ms = 1100 + c * 320;
    const a = r.strip.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${cellH * 0.18}px)`, offset: 0.9 }, { transform: "translateY(0)" }], { duration: ms, easing: "cubic-bezier(.3,.05,.25,1)", fill: "forwards" });
    setTimeout(() => r.el.classList.remove("spinning"), ms * 0.72);
    sound("reelstop", { delay: ms * .00088 });
    await a.finished.catch(() => {});
    r.strip.innerHTML = fin.map((k) => `<span style="height:${cellH}px">${symSvg(k)}</span>`).join("");
    a.cancel();
  }));
  hush();
  V.grid = out;
}

function drawWins(V, res) {
  const { RG, sc, classic } = V, w = RG.w * sc, hh = RG.h * sc, cw = w / RG.cols, ch = hh / RG.rows;
  const cols = ["#ffd25a", "#3fb0ff", "#3ddc84", "#ff3b4e", "#c46bff", "#ffffff", "#ff8a1f", "#5ff5e0", "#ff7ad9", "#b6ff4a"];
  let s = "";
  for (const L of res.lines) {
    const col = cols[L.line % cols.length];
    if (classic) { s += `<rect x="2" y="2" width="${w - 4}" height="${hh - 4}" rx="10" fill="none" stroke="${col}" stroke-width="5"/>`; continue; }
    const pts = L.rows.map((r, c) => [c * cw + cw / 2, r * ch + ch / 2]);
    const all = [[-8, pts[0][1]], ...pts, [w + 8, pts[4][1]]].map((p) => p.join(",")).join(" ");
    s += `<polyline points="${all}" fill="none" stroke="${col}" stroke-width="10" stroke-linejoin="round" opacity=".45"/><polyline points="${all}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`;
    for (let c = 0; c < L.n; c++) s += `<rect x="${c * cw + 5}" y="${L.rows[c] * ch + 4}" width="${cw - 10}" height="${ch - 8}" rx="8" fill="none" stroke="${col}" stroke-width="4"/>`;
  }
  if (res.coinCells || res.bonusCells) V.grid.forEach((col, c) => col.forEach((k, r) => { if ((res.coinCells && k === "coin") || (res.bonusCells && k === "bonus")) s += `<rect x="${c * cw + 5}" y="${r * ch + 4}" width="${cw - 10}" height="${ch - 8}" rx="8" fill="none" stroke="#ffb53d" stroke-width="5"/>`; }));
  V.lineSvg.innerHTML = `<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" aria-hidden="true">${s}</svg>`;
  V.box.classList.add("won");
}

function showBanner(V, top, big, cur, cls = "") {
  V.banner.className = "sl-banner show " + cls;
  V.banner.replaceChildren(h("small", {}, top), h("b", {}, cur ? curEl(cur) : null, big));
  clearTimeout(V.bt); V.bt = setTimeout(() => V.banner.classList.remove("show"), 2600);
}

/** Grand / Major takeover: big marquee board with chips and coins falling. */
async function takeover(G, T, amount, cur, name) {
  const rain = h("div", { class: "sl-rain" }, Array.from({ length: 36 }, (_, i) => h("i", { style: { left: (i * 47) % 100 + "%", "--d": (i % 7) * 0.35 + "s", "--s": 0.6 + (i % 5) * 0.18, "--r": (i * 53) % 360 + "deg" }, html: symSvg(i % 3 ? ["chipRed", "chipBlue", "chipGreen", "chipBlack", "chipGold"][i % 5] : "coin") })));
  const board = h("div", { class: "sl-take", style: { "--c": T.c } }, h("div", { class: "sl-bulbs t" }), h("small", {}, name.toUpperCase()), h("div", { class: "big" }, T.k + "!"),
    h("div", { class: "amt" }, curEl(cur), fmt(amount)), h("p", {}, cur === "coins" ? "ARCADE COINS" : "POKER CHIPS"), h("div", { class: "sl-bulbs b" }));
  const ov = h("div", { class: "sl-over" }, rain, board);
  G.S.st.append(ov);
  confetti();
  await nap(4200);
  ov.remove();
}

/** Big Wheel bonus: the wheel on top of the machine comes down big and spins. */
async function wheelBonus(G, V, bet) {
  const t = V.t;
  const wts = WHEEL_SEGS.map((s) => (s === "GRAND" ? 0.004 : s === "MAJOR" ? 0.02 : s === "MAXI" ? 0.06 : s === "MINI" ? 0.09 : 0.12));
  let x = Math.random() * wts.reduce((a, b) => a + b, 0), pick = 0;
  for (let i = 0; i < wts.length; i++) { x -= wts[i]; if (x <= 0) { pick = i; break; } }
  const seg = WHEEL_SEGS[pick];
  const art = h("div", { class: "sl-wheelart", html: crop(t, { id: "wb", jpv: jpv(t) }, 0, 232) });
  const res = h("div", { class: "sl-wres" });
  const ov = h("div", { class: "sl-over dim" }, h("div", { class: "sl-wlbl" }, "BONUS WHEEL"), art, res);
  G.S.st.append(ov);
  await nap(500);
  sound("reels"); sound("reelstop", { delay: 4 });
  const g = art.querySelector(".slw");
  if (g) { g.style.transition = "transform 4.2s cubic-bezier(.2,.7,.15,1)"; g.style.transform = `rotate(${-(360 * 5 + pick * 22.5)}deg)`; }
  await nap(4500);
  const tier = TIERS.findIndex((T) => T.k === seg);
  let out;
  if (tier >= 0) out = { tier };
  else { const v = seg === "1K" ? 1000 : +seg; out = { chips: Math.round(v * bet / 50) }; }
  res.replaceChildren(h("b", {}, seg === "1K" || /^\d/.test(seg) ? `+${fmt(out.chips)}` : seg + "!"));
  await nap(1600);
  ov.remove();
  return out;
}

/** Pay a player. chips/coins can be negative. */
function pay(G, p, { chips = 0, coins = 0 }) {
  if (chips) { const was = p.score; p.score = Math.max(0, p.score + chips); if (G.useWallet && p === G.me) change({ chips: p.score - was }); }
  if (coins) { if (G.useWallet && p === G.me) change({ coins }); if (coins > 0) G.coinsWon += coins; }
}
const coinsOf = (G) => (G.useWallet ? wallet().coins : 0);

/** One spin for player p at bet. Shows everything; resolves when the results are shown. */
async function doSpin(G, V, P, p, bet) {
  const t = V.t, coinsM = V.coinsM;
  // take the bet
  if (coinsM) pay(G, p, { coins: -bet }); else pay(G, p, { chips: -bet });
  V.cur.credit = coinsM ? coinsOf(G) : p.score; V.cur.bet = bet; V.cur.won = 0; V.meters();
  // jackpots grow with every spin
  const jp = jpOf(t), k = coinsM ? 0.01 : 1;
  jp[0] += bet * 0.02 * k; jp[1] += bet * 0.01 * k; jp[2] += bet * 0.005 * k; jp[3] += coinsM ? bet * 0.02 : bet / 2000;
  jpSave();
  const out = spinGrid(V.m);
  if (V.classic) { V.render({ pull: true }); setTimeout(() => V.render(), 380); }
  await spinReels(V, out);
  if (!G.life.alive) return;
  G.spins++;
  const res = evaluate(V.m, out, bet);
  const force = window.__slotsForce; window.__slotsForce = null; // test hook: { tier } or { bonus: true }
  if (force && force.bonus) res.bonus = true;
  res.bonusCells = res.bonus;
  let wonC = coinsM ? 0 : res.chips, wonK = res.coins + (coinsM ? res.chips : 0);
  if (res.lines.length || res.coinCells || res.bonus) drawWins(V, res);
  // the Big Wheel bonus
  let tier = -1, extra = 0;
  if (res.bonus) { const w = await wheelBonus(G, V, bet); if (w.tier !== undefined) tier = w.tier; else extra = w.chips; }
  if (tier < 0) tier = force && force.tier !== undefined ? force.tier : jackpotRoll(coinsM ? bet * 50 : bet);
  wonC += extra;
  if (wonC || wonK) {
    pay(G, p, { chips: wonC, coins: wonK });
    V.cur.won = coinsM ? wonK : wonC + (wonK ? 0 : 0);
    const big = wonC >= bet * 10;
    sound(big ? "jackpot" : "paid");
    if (coinsM) showBanner(V, res.lines.length > 1 ? `${res.lines.length} LINES` : "WIN", `+${fmt(wonK)}`, "coins", big ? "big" : "");
    else if (wonC && wonK) showBanner(V, `+${wonK} ARCADE COINS TOO`, `+${fmt(wonC)}`, "chips", big ? "big" : "");
    else if (wonC) showBanner(V, res.lines.length > 1 ? `${res.lines.length} LINES` : res.lines.length ? "LINE WIN" : "BONUS", `+${fmt(wonC)}`, "chips", big ? "big" : "");
    else showBanner(V, "COINS", `+${wonK}`, "coins");
  }
  if (tier >= 0) {
    const T = TIERS[tier], cur = tierCur(t, tier);
    let amt = Math.floor(jp[tier]);
    // party: coins don't go to phones' wallets, so MINI pays its value in chips (x10)
    const payCur = G.party && cur === "coins" ? "chips" : cur;
    if (payCur !== cur) amt *= 10;
    jp[tier] = t.jp[tier]; jpSave();
    V.cur.glow = T.k; V.render(); setTimeout(() => { V.cur.glow = ""; V.render(); }, 3500);
    if (payCur === "coins") pay(G, p, { coins: amt }); else pay(G, p, { chips: amt });
    V.cur.won += payCur === (coinsM ? "coins" : "chips") ? amt : 0;
    sound("jackpot"); if (tier <= 1) sound("coins", { delay: 1.2, vol: 1.5 });
    if (tier <= 1) await takeover(G, T, amt, payCur, t.name);
    else showBanner(V, T.k + " JACKPOT", `+${fmt(amt)}`, payCur, "jp t" + tier);
  }
  V.cur.credit = coinsM ? coinsOf(G) : p.score;
  V.meters(); P.refresh();
  await nap(wonC || wonK || tier >= 0 ? 1300 : 350);
}

/** Solo at the machine: returns "row" (back to the row) or "cash" (end). */
async function atMachine(G) {
  const { S, me } = G;
  const V = machineView(G), P = panel(G, V);
  const coinsM = V.coinsM;
  const bets = coinsM ? COIN_BETS : BETS;
  const bal = () => (coinsM ? coinsOf(G) : me.score);
  let bi = Math.min(coinsM ? 0 : 2, bets.length - 1);
  while (bi > 0 && bets[bi] > bal()) bi--;
  V.cur.credit = bal(); V.cur.bet = bets[bi]; V.render(); V.showGrid();
  const msg = h("div", { class: "sl-msg" });
  const betV = h("b", { class: "sl-betv" });
  const bMinus = h("button", { type: "button", class: "mq sl-sq", "aria-label": "Bet less" }, "−");
  const bPlus = h("button", { type: "button", class: "mq sl-sq", "aria-label": "Bet more" }, "+");
  const spinB = h("button", { type: "button", class: "mq on sl-spin" }, "SPIN");
  const autoB = h("button", { type: "button", class: "mq sl-auto" }, "AUTO");
  const rowB = h("button", { type: "button", class: "mq sl-back" }, "‹ ROW");
  const cashB = h("button", { type: "button", class: "mq sl-cash" }, "CASH OUT");
  const ctrls = h("div", { class: "sl-ctrls" }, h("div", { class: "sl-betrow" }, h("span", { class: "sl-lbl" }, "Bet"), bMinus, h("span", { class: "sl-betbox" }, curEl(coinsM ? "coins" : "chips"), betV), bPlus), h("div", { class: "sl-btnrow" }, spinB, autoB));
  P.el.append(ctrls);
  S.st.replaceChildren(h("div", { class: "sl-zoom" }, V.box, V.banner, P.el, h("div", { class: "sl-foot" }, rowB, cashB), msg));
  const paintBet = () => { betV.textContent = fmt(bets[bi]); V.cur.bet = bets[bi]; V.meters(); P.setBet(bets[bi]); };
  paintBet();
  let busy = false, auto = 0;
  return new Promise((resolve) => {
    let over = false;
    const leave = (r) => { if (over) return; over = true; auto = 0; S.keys = null; resolve(r); };
    const setBet = (d) => { if (busy) return; bi = Math.max(0, Math.min(bets.length - 1, bi + d)); while (bi > 0 && bets[bi] > bal()) bi--; paintBet(); };
    const spin = async () => {
      if (busy || over) return;
      if (bets[bi] > bal()) { while (bi > 0 && bets[bi] > bal()) bi--; paintBet(); }
      if (bets[bi] > bal()) {
        msg.textContent = coinsM ? "Not enough arcade coins for this machine. Try one that takes chips." : "You're out of chips.";
        msg.classList.add("show"); auto = 0; autoB.classList.remove("on");
        if (!coinsM && me.score < BETS[0]) { await nap(1800); leave("cash"); }
        return;
      }
      msg.classList.remove("show");
      busy = true; spinB.disabled = true;
      await doSpin(G, V, P, me, bets[bi]);
      busy = false; spinB.disabled = false;
      if (!G.life.alive) return leave("cash");
      if (auto > 0) { auto--; autoB.textContent = auto ? `AUTO ${auto}` : "AUTO"; autoB.classList.toggle("on", auto > 0); if (auto) setTimeout(spin, 250); }
    };
    const toggleAuto = () => { auto = auto ? 0 : 10; autoB.textContent = auto ? `AUTO ${auto}` : "AUTO"; autoB.classList.toggle("on", auto > 0); if (auto && !busy) spin(); };
    bMinus.onclick = () => setBet(-1); bPlus.onclick = () => setBet(1);
    spinB.onclick = spin; autoB.onclick = toggleAuto;
    rowB.onclick = () => { if (!busy) leave("row"); };
    cashB.onclick = () => { if (!busy) leave("cash"); };
    // the machine's own buttons
    if (V.classic) { V.spot(372, 120, 90, 290, "Pull the lever", spin, "lever"); V.spot(300, 520, 44, 40, "Bet more", () => setBet(1)); }
    else {
      V.spot(92, 676, 44, 18, "Bet less", () => setBet(-1)); V.spot(144, 676, 44, 18, "Bet more", () => setBet(1));
      V.spot(196, 676, 44, 18, "Auto spin", toggleAuto); V.spot(118, 700, 70, 18, "Max bet", () => { bi = bets.length - 1; setBet(0); });
      V.spot(40, 700, 70, 18, "Cash out", () => { if (!busy) leave("cash"); }); V.spot(274, 683, 108, 34, "Spin", spin, "round");
    }
    S.keys = (e) => {
      if (e.target && e.target.closest && e.target.closest("button") && (e.key === "Enter" || e.key === " ")) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); spin(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setBet(-1); }
      else if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setBet(1); }
      else if (e.key === "Escape" || e.key === "Backspace") { e.preventDefault(); if (!busy) leave("row"); }
    };
    spinB.focus({ preventScroll: true });
    window.addEventListener("gamesroom:leave", () => leave("cash"), { once: true });
  });
}

/** Party: everyone takes 10 turns on the chosen machine, betting and pulling the lever on their phone. */
async function partyTurns(G) {
  const { S, players, life } = G;
  const V = machineView(G), P = panel(G, V);
  V.cur.credit = players[0].score; V.cur.bet = BETS[0]; V.render(); V.showGrid(); P.setBet(BETS[2]);
  const who = h("div", { class: "sl-who" });
  const acts = h("div", { class: "tg-actbar sl-acts" });
  P.el.append(who, acts);
  S.st.replaceChildren(h("div", { class: "sl-zoom" }, V.box, V.banner, P.el));
  const ROUNDS = 10;
  const coinsM = V.coinsM;
  // the coin machine in a party bets table chips (phones aren't spending their own coins)
  if (coinsM) V.coinsM = false;
  for (let round = 1; round <= ROUNDS && life.alive; round++) {
    for (const p of players.filter((x) => x.score >= BETS[0])) {
      if (!life.alive) return;
      who.replaceChildren(badge(p), h("span", {}, ` to spin · round ${round} of ${ROUNDS} · ${fmt(p.score)} chips`));
      acts.replaceChildren();
      V.cur.credit = p.score; V.meters();
      if (p.remote) phoneWait(`${p.name} is spinning…`);
      const res = await choose([p], acts, { q: "Pick your stake and spin", ms: p.remote ? 30_000 : 0,
        buttons: BETS.filter((s) => s <= p.score).map((s) => ({ id: String(s), label: `Spin ${s}` })),
        phone: () => ({ look: "slots", theme: V.t.key, credit: fmt(p.score), jpv: jpv(V.t), grid: V.grid, text: `${V.t.name} · you have ${fmt(p.score)} chips` }) });
      if (!life.alive) return;
      acts.replaceChildren();
      const bet = Math.min(p.score, Number(res.get(p.id)) || BETS[0]);
      P.setBet(bet);
      await doSpin(G, V, P, p, bet);
    }
    if (!players.some((x) => x.score >= BETS[0])) break;
  }
}

export { START };
