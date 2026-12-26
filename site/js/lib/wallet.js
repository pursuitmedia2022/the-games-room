// Wallet + profile menu (Kevin 2026-12-08, concept "D neon"): the top right of every screen shows the open room's code
// (pink neon pill, TV/desktop only), the user's arcade coins (amber neon) and poker chips (teal neon), then their player
// chip. Tapping the chip folds out a neon-tube menu headed by their name in flickering pink neon (Games Room font) that
// holds what used to be the separate header buttons: play on phones / room, cast, full screen, sound, settings, profile,
// feedback, log out (and leave game on phones). On phones the menu is a full-screen page.
// Coins: every go on a non-card game costs GO_COST. Chips: card/casino games play with them (lib/casino.js, solo).
// Balances live on the server per login (worker/wallet.js, /api/wallet). Without a login (dev:nologin) nothing is charged.
import { h } from "./util.js";
import { playerChipSvg } from "./chips.js";
import { profile, loadProfile } from "./profile.js";
import { openSettings } from "./settings.js";
import { landQ } from "./landscape.js";

export const GO_COST = 2;
// Games that are free of coins: the card and casino games (they use poker chips instead).
const CARD_GAMES = new Set(["blackjack", "roulette", "holdem", "craps", "kings-cup", "ride-the-bus"]);
export const isCardGame = (id) => CARD_GAMES.has(id);

let state = { live: false, coins: 0, chips: 0 };
const changed = () => window.dispatchEvent(new CustomEvent("gamesroom:wallet", { detail: { ...state } }));

/** Load the balance from the server (never throws). */
export async function loadWallet() {
  try {
    const r = await fetch("/api/wallet", { credentials: "same-origin", headers: { accept: "application/json" } });
    const w = r.ok ? await r.json() : null;
    if (w && w.ok) state = { live: true, coins: w.coins, chips: w.chips };
  } catch { /* offline */ }
  changed();
  return { ...state };
}
export const wallet = () => ({ ...state });

/** Change a balance: change({ coins: -2 }) or change({ chips: +250 }). Updates the badge at once. Resolves ok. */
export async function change(delta) {
  if (!state.live) return true;
  const before = { ...state };
  for (const k of ["coins", "chips"]) if (delta[k]) state[k] = Math.max(0, state[k] + Math.trunc(delta[k]));
  changed();
  try {
    const r = await fetch("/api/wallet", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(delta) });
    const w = await r.json();
    if (typeof w.coins === "number") { state.coins = w.coins; state.chips = w.chips; changed(); }
    return !!w.ok;
  } catch { state = before; changed(); return false; }
}

/* ---------- the badge ---------- */
const NEON_COIN = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="10.5" stroke-dasharray="2 3"/><rect x="15" y="15" width="10" height="10" rx="2" transform="rotate(-12 20 20)"/></svg>';
const NEON_CHIP = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="9"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5"/></svg>';
const PHONES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="9" height="16" rx="2"/><path d="M6.5 17h2"/><path d="M15 7.5h4a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-4"/><path d="M17 17h1"/></svg>';
const CAST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a9 9 0 0 1 8 8"/><path d="M2 16a5 5 0 0 1 4 4"/><path d="M2 20h.01"/></svg>';
const PERSON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';

const phoneQ = matchMedia("(max-width: 640px)");
const fmt = (n, short) => (short && n >= 10000 ? (n >= 1e6 ? +(n / 1e6).toFixed(1) + "M" : +(n / 1000).toFixed(n >= 1e4 ? 0 : 1) + "K") : n.toLocaleString());
const svgOf = (btn) => btn?.querySelector("svg")?.outerHTML || "";

/**
 * Builds the badge into the top bar. actions = the existing header buttons, which stay in the DOM (hidden) and do the
 * work: { room (the .room-menu wrapper), cast, fs, sound, settings, feedback, logout, close (the X back link) }.
 */
export function walletBar(topbar, actions, { onLogout } = {}) {
  document.body.classList.add("has-wallet");
  const bar = h("div", { class: "wbar" });
  const coins = h("span", { class: "wb-t wb-coins", title: "Arcade coins" });
  const chips = h("span", { class: "wb-t wb-chips", title: "Poker chips" });
  const me = h("button", { type: "button", class: "wb-me", "aria-haspopup": "menu", "aria-expanded": "false", "aria-label": "Your profile and menu" });
  const tots = h("span", { class: "wb-tots" }, coins, chips);
  // The room button (with its QR pop-up) moves into the bar as the pink neon pill; it only shows while a room is open.
  if (actions.room) bar.append(actions.room);
  bar.append(tots, me);
  topbar.append(bar);

  const paint = () => {
    const short = phoneQ.matches;
    coins.innerHTML = NEON_COIN + `<b>${state.live ? fmt(state.coins, short) : "–"}</b>`;
    chips.innerHTML = NEON_CHIP + `<b>${state.live ? fmt(state.chips, short) : "–"}</b>`;
    coins.setAttribute("aria-label", `${state.coins} arcade coins`); chips.setAttribute("aria-label", `${state.chips} poker chips`);
    tots.hidden = !state.live;
    const p = profile();
    me.innerHTML = playerChipSvg(p.color || "--p2", p.icon || "fedora");
  };
  window.addEventListener("gamesroom:wallet", paint);
  window.addEventListener("gamesroom:profile", paint);
  phoneQ.addEventListener?.("change", paint);
  paint();
  loadProfile().then(paint);
  loadWallet();

  /* the fold-out menu */
  let menuEl = null;
  const close = (refocus = true) => {
    if (!menuEl) return;
    menuEl.remove(); menuEl = null;
    document.body.classList.remove("wmenu-open");
    document.querySelector(".nbar .nb-menu.on")?.classList.remove("on");
    me.setAttribute("aria-expanded", "false");
    if (refocus) me.focus({ preventScroll: true });
  };
  const roomInfo = () => {
    const b = actions.room?.querySelector(".room-btn.live");
    if (!b) return null;
    return { code: b.querySelector(".code")?.textContent || "", n: b.querySelector(".n")?.textContent || "0" };
  };
  const visible = (b) => b && !b.hidden;
  // Kevin 2026-12-08: on a sideways phone the menu is not a neon pop-out; its rows are the Menu tab of the felt Settings page.
  phoneMenu = (tab) => {
    close(false);
    const ri = roomInfo(), items = [];
    if (actions.room) items.push({ label: ri ? `Room ${ri.code}` : "Play on phones", sub: ri ? `${ri.n} joined. Show the QR code and room code` : "Open a room so friends can join from their phones", run: () => actions.room.querySelector(".room-btn")?.click() });
    if (visible(actions.cast)) items.push({ label: "Cast to TV", sub: "Show the game on a TV", run: () => actions.cast.click() });
    if (visible(actions.fs)) items.push({ label: actions.fs.getAttribute("aria-label") || "Full screen", sub: "Hide the browser bars", run: () => actions.fs.click() });
    if (actions.sound) items.push({ label: "Sound", sub: "Game show effects and music", get: () => actions.sound.getAttribute("aria-pressed") === "true", set: () => actions.sound.click() });
    const b = document.body.classList;
    if (actions.close && (b.contains("ingame") || b.contains("hubpage"))) items.push({ label: b.contains("hubpage") ? "Back to the table" : "Leave game", sub: b.contains("hubpage") ? "Back to the four tables" : "Back to the games", run: () => actions.close.click() });
    if (actions.logout) items.push({ label: "Log out", sub: "Goes back to the login screen", run: () => actions.logout.click() });
    openSettings({ tab, onLogout, menu: items });
  };
  // Kevin 2026-12-08 (concept 4 "icon tiles"): the menu is a gold-line box of felt tiles, icon over label, like the
  // rail buttons; no neon, no name. TV: under the chip. Sideways phones: beside the side rail (its Menu button), with
  // Cast and Leave game as tiles too. Upright phones (only if LANDSCAPE_ONLY is off) keep the full-screen page.
  const open = () => {
    if (menuEl) return close();
    const p = profile(), short = phoneQ.matches && !landQ.matches, side = landQ.matches;
    const rows = [];
    const row = (cls, icon, label, run, extra = null) => {
      const b = h("button", { type: "button", class: "wm-row " + cls, role: "menuitem", "aria-label": label });
      b.innerHTML = `<span class="wm-ic">${icon}</span><span class="wm-t">${label}</span>`;
      if (extra) b.append(extra);
      b.onclick = (e) => { e.stopPropagation(); run(b); };
      rows.push(b);
    };
    const ri = roomInfo();
    const inside = document.body.classList.contains("ingame") || document.body.classList.contains("hubpage");
    const hub = document.body.classList.contains("hubpage");
    if (actions.room) {
      const n = ri ? h("span", { class: "wm-n" }, ri.n) : null;
      row("wm-room", PHONES, ri ? `Room ${ri.code}` : (short ? "Play on phones" : "Phones"), () => { close(false); actions.room.querySelector(".room-btn")?.click(); }, n);
    }
    if (visible(actions.fs)) row("wm-fs", svgOf(actions.fs), actions.fs.getAttribute("aria-label") || "Full screen", () => { close(false); actions.fs.click(); });
    if (actions.sound) {
      const sw = h("span", { class: "wm-sw" }, h("i"));
      const paintSw = (b) => { const on = actions.sound.getAttribute("aria-pressed") === "true"; sw.classList.toggle("on", on); b?.classList.toggle("off", !on); };
      row("wm-sound", svgOf(actions.sound), "Sound", (b) => { actions.sound.click(); paintSw(b); b.querySelector(".wm-ic").innerHTML = svgOf(actions.sound); }, sw);
      paintSw(rows[rows.length - 1]);
    }
    if (visible(actions.cast)) row("wm-cast", CAST, short ? "Cast to TV" : "Cast", () => { close(false); actions.cast.click(); });
    if (side) {
      // sideways phones have no Sound tab in Settings, so Settings opens on Account
      row("wm-set", svgOf(actions.settings) || GEAR, "Settings", () => { close(false); phoneMenu("account"); });
      row("wm-prof", PERSON, "Profile", () => { close(false); phoneMenu("profile"); });
    } else {
      if (actions.settings || !short) row("wm-set", svgOf(actions.settings) || GEAR, "Settings", () => { close(false); openSettings({ tab: "sound", onLogout }); });
      row("wm-prof", PERSON, "Profile", () => { close(false); openSettings({ tab: "profile", onLogout }); });
    }
    // Kevin 2026-12-08: Feedback lives in Settings now, not in the menu.
    // Phones have no X in the header, so leaving a game or hub is a menu tile there.
    if ((short || side) && actions.close && inside) row("wm-leave", short ? CLOSE : BACK, hub ? (short ? "Back to the table" : "The table") : "Leave game", () => { close(false); actions.close.click(); });
    if (actions.logout) row("wm-out", svgOf(actions.logout), "Log out", () => { close(false); actions.logout.click(); });

    if (short) {
      const name = h("div", { class: "wm-name" }, (p.name || "Player").toUpperCase());
      const box = h("div", { class: "wm-box", role: "menu" }, rows);
      const x = h("button", { type: "button", class: "wm-x", "aria-label": "Close menu", onclick: () => close() });
      x.innerHTML = CLOSE;
      const chip = h("span", { class: "wm-chip" }); chip.innerHTML = playerChipSvg(p.color || "--p2", p.icon || "fedora");
      const big = h("span", { class: "wm-tots" });
      big.innerHTML = `<span class="wb-t wb-coins">${NEON_COIN}<b>${state.coins.toLocaleString()}</b></span><span class="wb-t wb-chips">${NEON_CHIP}<b>${state.chips.toLocaleString()}</b></span>`;
      if (!state.live) big.hidden = true;
      menuEl = h("div", { class: "wmenu wm-page" }, x, h("div", { class: "wm-me" }, chip, h("div", { class: "wm-who" }, name, big)), box);
    } else {
      const cols = rows.length > 6 ? 4 : 3;
      const box = h("div", { class: "wm-box wm-tiles", role: "menu", style: `--wm-cols:${cols}` }, h("div", { class: "wm-cap", "aria-hidden": "true" }, "Menu"), rows);
      menuEl = h("div", { class: "wmenu wm-drop" + (side ? " wm-side" : "") }, box);
    }
    document.body.append(menuEl);
    document.body.classList.add("wmenu-open");
    me.setAttribute("aria-expanded", "true");
    if (side) {
      // beside the side rail, level with the bottom of the screen
      const rail = document.querySelector(".nbar")?.getBoundingClientRect();
      menuEl.style.left = `${Math.round((rail?.right || 70) + 10)}px`;
      menuEl.style.bottom = "10px";
      document.querySelector(".nbar .nb-menu")?.classList.add("on");
    } else if (!short) {
      const r = me.getBoundingClientRect();
      menuEl.style.top = `${Math.round(r.bottom + 18)}px`;
      menuEl.style.right = `${Math.round(innerWidth - r.right)}px`;
    }
    rows[0]?.focus({ preventScroll: true });
  };
  toggleMenu = open;
  me.addEventListener("click", (e) => { e.stopPropagation(); open(); });
  document.addEventListener("pointerdown", (e) => { if (menuEl && !menuEl.contains(e.target) && !me.contains(e.target) && !e.target.closest?.(".nb-menu")) close(false); });
  document.addEventListener("keydown", (e) => {
    if (!menuEl) return;
    if (e.key === "Escape" || e.key === "Backspace" || e.key === "GoBack") { e.preventDefault(); close(); return; }
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { // arrows walk the tiles (TV remotes); up/down jump a row in the grid; stay inside the menu
      const rs = [...menuEl.querySelectorAll(".wm-row")];
      const cols = menuEl.classList.contains("wm-drop") && /Arrow(Up|Down)/.test(e.key) ? +(getComputedStyle(menuEl.querySelector(".wm-box")).getPropertyValue("--wm-cols") || 1) : 1;
      const i = Math.max(0, rs.indexOf(document.activeElement));
      e.preventDefault(); e.stopImmediatePropagation();
      rs[((i + step * cols) % rs.length + rs.length) % rs.length]?.focus();
    }
  }, true);
  window.addEventListener("hashchange", () => close(false));
  window.addEventListener("resize", () => close(false));
  return bar;
}

/** Sideways phones: opens the felt Settings page (Menu tab by default). Set up by walletBar. */
let phoneMenu = null;
export const openPhoneMenu = (tab = "menu") => phoneMenu?.(tab);
/** Opens / closes the tile menu (the side rail's Menu button on sideways phones). Set up by walletBar. */
let toggleMenu = null;
export const openMenu = () => toggleMenu?.();

/* ---------- charging a go ---------- */
function toast(text) {
  document.querySelector(".wtoast")?.remove();
  const t = h("div", { class: "wtoast", role: "alert" }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), 4200);
}
/**
 * Every Start / restart in a game's lobby takes GO_COST arcade coins, except in the card and casino games and when it
 * carries on a saved game (Resume). gameId() returns the game on screen. Runs before the lobby's own click handler.
 */
export function chargeGoes(gameId) {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("button.lobby-start, button.lobby-restart");
    if (!b || !state.live || document.body.classList.contains("mem-on") || !document.body.classList.contains("ingame")) return;
    const id = gameId();
    if (!id || isCardGame(id)) return;
    if (b.classList.contains("lobby-start") && (/resume/i.test(b.textContent) || b.dataset.a === "resume")) return;
    if (state.coins < GO_COST) {
      e.preventDefault(); e.stopImmediatePropagation();
      toast(`Not enough arcade coins. A go costs ${GO_COST}.`);
      return;
    }
    change({ coins: -GO_COST });
  }, true);
}

export const COIN_ICON = NEON_COIN, CHIP_ICON = NEON_CHIP;
