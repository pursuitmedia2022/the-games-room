import "./lib/pace.js"; // before anything draws
import { onScreen as tidyFor } from "./lib/tidy.js"; // first, so it sees every picture
import { keepCool } from "./lib/cool.js";
import { calmLogos } from "./lib/svglogo.js";
import { BRAND, wordmark } from "./brand.js";
import { GAMES } from "./games/index.js";
import { h, getBest, getPref, setPref } from "./lib/util.js";
import { party } from "./lib/party.js";
import { curtainLogo } from "./lib/logofx.js";
import { curtain, curtainsOpen } from "./lib/curtain.js";
import { step, onMenu } from "./lib/trace.js";
import { getGame, again } from "./lib/newest.js";
import { welcome, SIGN } from "./lib/welcome.js";
import { roomButton } from "./lib/lobby.js";
import { joinPlaque, ensureRoom } from "./lib/joinplaque.js";
import { castButton } from "./lib/cast.js";
import { watch, soundButton, soundBack } from "./lib/fx.js";
import { backButton } from "./lib/ui.js";
import { HUBS, HIDDEN, VAULT } from "./games/hubs.js";
import { deal, tableDeco, playerChips } from "./lib/table.js";
import { homeCards, hubCards } from "./lib/menucards.js";
import { navView, navSel } from "./lib/remote.js";
import { iconEl, iconFor } from "./lib/players.js";
import { ambience, cardSnap, cardFlick } from "./lib/ambience.js";
import { quietSong } from "./lib/music.js";
import { playersBadge } from "./lib/badges.js";
import { mobileNav } from "./lib/mobile-nav.js";
import { railSubject } from "./lib/rail.js";
import { marquees } from "./lib/marquee.js";
import { ageGate } from "./lib/drinks.js";
import { collectionButton, forgetCollection } from "./lib/collection-link.js";
import { settingsButton } from "./lib/settings.js";
import { feedbackButton } from "./lib/feedback.js";
import { walletBar, chargeGoes } from "./lib/wallet.js";
import { navRail } from "./lib/navrail.js";
import { landscape, isLandPhone } from "./lib/landscape.js";
import { startMember, casinoOut } from "./lib/member.js";
import { startHere } from "./lib/here.js";
import { vaultRoom, VAULT_PARTS } from "./lib/vaultroom.js";
import { openCashier } from "./lib/cashierdesk.js";
// What each menu section sounds like as it opens (Kevin's picks, 2026-12-29).
const SECTION_SOUND = { party: "sec-trivia", classic: "sec-board", casino: "sec-cards", drinking: "sec-drinking" };

const app = document.getElementById("app");
keepCool(); calmLogos();

/* Branding */
document.title = BRAND.name;
const brandEl = document.getElementById("brand");
brandEl.append(wordmark(), h("span", { class: "crumb", id: "crumb" }));
// The subject badge (Geography, Science & Nature...) shows in the header, next to the game's name.
const hdrBadge = h("div", { class: "hdr-badge", id: "hdr-badge" });
brandEl.after(hdrBadge);
function syncBadge() {
  const all = document.body.classList.contains("ingame") ? app.querySelectorAll(".meta .cat-badge") : [];
  const src = all[all.length - 1];
  document.body.classList.toggle("hdr-badged", !!src);
  railSubject(src ? src.dataset.subject : "");
  const cur = hdrBadge.firstElementChild;
  if (!src) { if (cur) hdrBadge.replaceChildren(); return; }
  if (cur && cur.outerHTML === src.outerHTML) return;
  hdrBadge.replaceChildren(src.cloneNode(true));
}
new MutationObserver(syncBadge).observe(app, { childList: true, subtree: true });
marquees();

function setCrumb(t) { const c = document.getElementById("crumb"); if (c) c.textContent = t; }

/* ---------- the card table: home (four hub cards) and hub pages (each hub's games as cards) ---------- */
// Board Games that keep the quiz games' screen layout (they were Party games until 2026-12-23).
const QUIZ_LAYOUT = new Set(["doodle-duel", "inside-job", "phony", "spectrum"]);
const hubOf = (gameId) => HUBS.find((x) => (x.games || []).includes(gameId));
let undeal = null, lastGame = "";
function menu(kind) {
  document.title = BRAND.name;
  document.body.classList.add("home", "menu");
  document.body.classList.toggle("hubpage", kind === "hub");
  document.body.classList.remove("ingame");
  setCrumb("");
  syncBadge();
  tableDeco();
  lobbyObs?.disconnect(); ambience(true); document.body.classList.remove("globby");
  if (undeal) undeal();
  ensureRoom();
}
// Back on the menu, every phone mirrors the table and the host's phone can pick from it (lib/remote.js, Kevin 2026-12-16).
// Each view replaces what the room remembers for phones that join later, so nobody lands on a finished game's screen.
const cardAct = (cards, extra = {}) => ({
  // Kevin 2026-12-25: the TV row slides along with the phone, so the room sees the card being picked even at the far ends.
  sel: (m) => { const c = cards.find((x) => x.dataset.id === String(m.id)); if (c) { c.focus({ preventScroll: true }); centreCard(c); } },
  open: (m) => { const c = cards.find((x) => x.dataset.id === String(m.id)) || cards.find((x) => x.classList.contains("sel")); if (c && !c.classList.contains("soon")) c.click(); },
  ...extra,
});
function centreCard(c) {
  const row = c.closest(".deal");
  if (!row || row.scrollWidth <= row.clientWidth + 1) return;
  const r = row.getBoundingClientRect(), b = c.getBoundingClientRect();
  row.scrollTo({ left: row.scrollLeft + (b.left + b.width / 2) - (r.left + r.width / 2), behavior: "smooth" });
}
// The caption under the cards follows whichever card is selected.
// Gold badge with a person (or people) and how many can play, e.g. 1–8.
// Gold badge with a fan of cards and how many games a hub holds.
const CARDS = '<svg viewBox="0 0 28 24" aria-hidden="true"><rect x="3" y="4" width="11" height="16" rx="2" transform="rotate(-14 8.5 12)" opacity=".7"/><rect x="14" y="4" width="11" height="16" rx="2" transform="rotate(14 19.5 12)" opacity=".7"/><rect x="8.5" y="2.5" width="11" height="17" rx="2"/></svg>';
function gamesBadge(n, soon) {
  const b = h("span", { class: "pbadge", "aria-label": `${n} games${soon ? " coming soon" : ""}` });
  b.innerHTML = CARDS + `<b>${n}${soon ? " soon" : ""}</b>`;
  return b;
}
// Gold badge with a trophy and the best score on this device (Kevin 2026-12-05: badge, not a line of text).
const TROPHY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v2h3v2.5c0 2.6-1.9 4.7-4.4 5A5 5 0 0 1 13 15.6V18h3v3H8v-3h3v-2.4a5 5 0 0 1-2.6-3.1C5.9 12.2 4 10.1 4 7.5V5h3zm0 4H6v.5c0 1.3.8 2.4 1 2.8zm10 0v3.3c.2-.4 1-1.5 1-2.8V7z"/></svg>';
function bestBadge(n) {
  const b = h("span", { class: "pbadge", "aria-label": `Your best score ${n}` });
  b.innerHTML = TROPHY + `<b>${n}</b>`;
  return b;
}
function caption() {
  const el = h("div", { class: "tcap", "aria-live": "polite" });
  const show = (card) => {
    el.replaceChildren(
      h("div", { class: "c" }, h("span", { class: "t" }, card.dataset.title), card.dataset.games ? gamesBadge(card.dataset.games, card.dataset.soon) : null, card.dataset.players ? playersBadge(card.dataset.players) : null, card.dataset.best ? bestBadge(card.dataset.best) : null, card.dataset.adult ? h("span", { class: "adult" }, "18+") : null),
      h("div", { class: "d" }, card.dataset.blurb),
      h("div", { class: "hint" }, card.dataset.hint || ""));
  };
  return { el, show };
}
function wire(cards, cap, pick) {
  // Kevin 2026-12-10: a card flick when a card is chosen (hover, or the remote's arrows) and a firmer one when it's picked.
  let dealt = false;
  const sel = (c) => { const was = c.classList.contains("sel"); cards.forEach((x) => x.classList.toggle("sel", x === c)); cap.show(c); navSel(c.dataset.id); if (dealt && !was) cardFlick("hover"); };
  cards.forEach((c) => c.addEventListener("click", () => cardFlick("click")));
  cards.forEach((c) => { c.addEventListener("focus", () => sel(c)); c.addEventListener("mouseenter", () => { sel(c); if (document.activeElement !== c && document.activeElement?.classList?.contains("pcard")) c.focus({ preventScroll: true }); }); });
  const first = cards[Math.max(0, cards.findIndex((c) => c.dataset.id === pick))];
  cap.show(first);
  // Load the logos first so every card turns over onto a finished face (at most a second and a half's wait).
  const imgs = cards.flatMap((c) => [...c.querySelectorAll("img")]);
  const ready = Promise.race([Promise.all(imgs.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1500))]);
  // Kevin 2026-12-24: the cards stay face down until the curtains are fully open, so they are seen and heard turning over.
  ready.then(curtainsOpen).then(() => { if (cards[0].isConnected) undeal = deal(cards, { onCard: (c, i) => { cardSnap(); if (i === cards.length - 1) setTimeout(() => { first.focus({ preventScroll: false }); sel(first); dealt = true; }, 450); } }); });
}

// The welcome sign sits above the hub cards, like each hub's logo on its own page (Kevin 2026-12-05).
function homeSign() {
  const el = h("div", { class: "wsign home-sign", role: "img", "aria-label": "The Games Room" });
  el.innerHTML = SIGN;
  return el;
}
function home() {
  menu("home"); onMenu("home");
  const cap = caption();
  const cards = homeCards();
  app.replaceChildren(h("h1", { class: "sr-only" }, BRAND.name), h("div", { class: "table-home" }, homeSign(), h("div", { class: "deal", role: "list", "aria-label": "Game hubs" }, cards), cap.el));
  const pick = lastGame === "vault" ? "vault" : (hubOf(lastGame) || {}).id;
  wire(cards, cap, pick);
  navView({ v: "home", sel: (cards.find((c) => c.dataset.id === pick) || cards[0]).dataset.id }, cardAct(cards));
}

function hubPage(x) {
  menu("hub"); onMenu(x.id);
  document.title = `${x.name} · ${BRAND.name}`;
  closeBtn.href = "#/"; closeBtn.setAttribute("aria-label", "Back to the table"); closeBtn.title = "Back to the table";
  const cap = caption();
  const cards = hubCards(x, (id) => { const b = getBest(id); return b ? b.best : 0; });
  const n = cards.length;
  app.replaceChildren(h("h1", { class: "sr-only" }, x.name), h("div", { class: "table-hub" },
    h("img", { class: "hub-logo", src: x.logo, alt: x.name }),
    h("div", { class: "deal", role: "list", "aria-label": x.name }, cards), cap.el));
  wire(cards, cap, lastGame);
  navView({ v: "hub", hub: x.id, sel: (cards.find((c) => c.dataset.id === lastGame) || cards[0]).dataset.id }, cardAct(cards, { back: () => { location.hash = "#/"; } }));
}

// Game show sounds and lights for every right and wrong answer, with a mute button in the top bar.
// In a game, the X back to all games sits at the far right of the header.
const closeBtn = backButton(); closeBtn.classList.add("hdr-close");
// Log out (home page only, Kevin 2026-12-05): clears the login cookie and goes back to the login screen.
const logoutBtn = h("button", { type: "button", class: "icon-btn logout-btn", title: "Log out", "aria-label": "Log out" });
logoutBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/></svg><span class="lbl">Log out</span>';
const logOut = async () => { forgetCollection(); try { await fetch("/api/logout", { method: "POST", credentials: "same-origin" }); } catch { /* offline */ } location.replace("/login"); };
logoutBtn.onclick = logOut;
// Back to The Collection: only for visitors who came from The Collection's Games button (lib/collection-link.js).
const backToCollection = collectionButton();
if (backToCollection) document.querySelector(".top-actions").append(backToCollection);
document.querySelector(".top-actions").append(castButton(), roomButton(), fullscreenButton(), soundButton(), settingsButton({ onLogout: logOut }), feedbackButton(), logoutBtn, closeBtn);
landscape();
mobileNav(document.querySelector(".topbar"));
// Kevin 2026-12-08: the header buttons fold into the profile menu behind the player chip at the top right, beside the
// room code and the arcade coin / poker chip totals (lib/wallet.js). The buttons stay in the DOM and do the work.
{
  const ta = document.querySelector(".top-actions"), q = (s) => ta.querySelector(s);
  walletBar(document.querySelector(".topbar"), { room: q(".room-menu"), cast: q(".cast-btn"), fs: q(".fs-btn"), sound: q(".sound-btn"),
    settings: q(".settings-btn"), feedback: q(".feedback-btn"), logout: logoutBtn, close: closeBtn }, { onLogout: logOut });
  // Kevin 2026-12-08: top + bottom felt rails hold the back link, profile, totals and buttons (lib/navrail.js).
  navRail({ topbar: document.querySelector(".topbar"), actions: { room: document.querySelector(".room-menu"), cast: q(".cast-btn"), fs: q(".fs-btn"), sound: q(".sound-btn"),
    settings: q(".settings-btn"), logout: logoutBtn, close: closeBtn }, onLogout: logOut });
  const onScreen = () => { const id = location.hash.replace(/^#\/?/, ""); return GAMES.some((g) => g.id === id) ? id : ""; };
  chargeGoes(onScreen);
  startMember({ gameId: onScreen, openCashier });
  startHere({ game: onScreen });
  // The switch was thrown since this screen last looked: deal the table again if it's showing.
  addEventListener("gamesroom:member", (e) => { if (e.detail.flipped && document.body.classList.contains("menu")) route(); });
}
watch(app);
// Reopen the room after a reload so phones stay connected.
playerChips({ party, iconEl, iconFor });
joinPlaque();
if (getPref("room", "")) party.start().then(() => window.dispatchEvent(new Event("party:change"))).catch(() => setPref("room", ""));

// The casino ambience keeps going in a game's lobby (its intro or setup screen) and stops once play starts.
const LOBBY = ".intro-grid, .fr-setup";
let lobbyObs = null, singing = false;
// Kevin 2026-12-07: a lobby never scrolls on a TV or computer. Zoom the lobby down until its bottom sits above the screen edge.
function fitLobby() {
  const g = app.querySelector(".intro-grid.globby:not([hidden])");
  if (!g) return;
  // Logos load after the lobby is drawn and change its height, so fit again once each one arrives.
  for (const img of g.querySelectorAll("img")) if (!img.complete && !img._fit) { img._fit = 1; img.addEventListener("load", () => requestAnimationFrame(fitLobby), { once: true }); }
  if (!g._fit) { g._fit = 1; document.fonts?.ready.then(() => requestAnimationFrame(fitLobby)); setTimeout(fitLobby, 900); }
  g.style.zoom = "";
  if (isLandPhone()) return fitPhoneLobby(g);
  if ((innerWidth < 901 || innerHeight < 561)) return;
  for (let i = 0; i < 3; i++) {
    const z = parseFloat(g.style.zoom) || 1, r = g.getBoundingClientRect();
    // Lobbies keep the bottom clear for the phone chips once a room is open.
    const foot = g.classList.contains("lobby3") ? (party.room ? innerHeight * 0.062 + innerWidth * 0.083 + 12 : 24) : 24;
    const room = innerHeight - foot - r.top;
    if (r.height <= room + 1) break;
    g.style.zoom = Math.max(0.5, (z * room) / r.height).toFixed(3);
  }
}
/* On a sideways phone the boxes are as tall as the screen (css/phone-lobby.css) and the buttons never change size. When a box
   holds too much, the logo gives way a little, then everything above the buttons shrinks. */
function fitPhoneLobby(g) {
  for (const box of g.querySelectorAll(".lbox:not(.finding)")) {
    const over = () => box.scrollHeight > box.clientHeight + 1;
    const logo = box.querySelector(".intro-logo"), rest = [...box.children].filter((c) => !c.matches(".btn-row, .lbl, .lfacts, .intro-logo"));
    const zoom = (els, z) => els.forEach((e) => (e.style.zoom = z === 1 ? "" : z.toFixed(2)));
    zoom([...rest, ...(logo ? [logo] : [])], 1);
    if (logo) for (let z = 0.95; over() && z >= 0.75; z -= 0.05) zoom([logo], z);
    for (let z = 0.97; over() && z >= 0.8; z -= 0.03) zoom(rest, z);
    if (logo) for (let z = 0.7; over() && z >= 0.45; z -= 0.05) zoom([logo], z);
    if (!g.classList.contains("howto")) for (let z = 0.79; over() && z >= 0.6; z -= 0.03) zoom(rest, z); // a very short screen, such as a browser with its address bar showing
    box.scrollTop = 0;
  }
}
addEventListener("resize", () => requestAnimationFrame(fitLobby));
function lobbySound() {
  lobbyObs?.disconnect();
  const check = () => {
    const on = document.body.classList.contains("ingame") && !!app.querySelector(LOBBY);
    ambience(on);
    // The game's theme song, quietly, once for each time its lobby comes up (Kevin 2026-12-29).
    const sing = on && !app.querySelector(LOBBY).hasAttribute("data-quiet");
    if (sing !== singing) { singing = sing; quietSong(sing ? lastGame : null); }
    // Lobbies sit on the felt too, with the chips and corner lines (not the table print).
    if (on) tableDeco();
    document.body.classList.toggle("globby", on);
    if (on) requestAnimationFrame(fitLobby);
  };
  lobbyObs = new MutationObserver(check);
  lobbyObs.observe(app, { childList: true, subtree: true });
  check();
}

/** The trophies (lib/vaultroom.js). */
function vault(mine, part = "") {
  menu("hub");
  const back = part ? "Back to the vault" : "Back to the table", name = VAULT_PARTS[part];
  document.title = `${name || "The Vault"} · ${BRAND.name}`;
  closeBtn.href = part ? "#/vault" : "#/"; closeBtn.setAttribute("aria-label", back); closeBtn.title = back;
  lastGame = "vault";
  navView({ v: "tv", title: name || "The Vault", sub: part ? "Change the game on the TV, or use the remote below." : "Pick a section on the TV, or use the remote below." });
  vaultRoom(app, { alive: () => mine === session, part });
}

let session = 0;
// Drinking games: the 18+ check, shown on the felt like a menu until someone confirms once on this device.
async function gate(hb, mine) {
  const { isAdult } = await import("./lib/drinks.js");
  if (isAdult()) return true;
  menu("hub");
  closeBtn.href = "#/";
  navView({ v: "tv", title: "18+ check", sub: "Answer it on the TV, or use the remote below." });
  const ok = await ageGate(app);
  return ok && mine === session;
}
async function route() {
  const id = location.hash.replace(/^#\/?/, "").replace(/^the-ladder$/, "last-million"); // The Last Million took The Ladder's place
  const game = GAMES.find((g) => g.id === id);
  const back0 = game && hubOf(game.id); // a game that's been put away (games/hubs.js tableOn) has no hub
  const mine = ++session;
  if (singing) { singing = false; quietSong(null); } // away from a lobby
  // Tell the running game to stop its timers.
  window.dispatchEvent(new Event("gamesroom:leave"));
  if (document.body.classList.contains("ingame")) soundBack(); // a game was muted: the next one starts with sound
  tidyFor(game && (!casinoOut() || back0) ? game.id : "");
  if (id === "vault" && VAULT) return vault(mine);
  if (VAULT && VAULT_PARTS[id.slice(6)] && id.startsWith("vault/")) return vault(mine, id.slice(6));
  if (!game || ((casinoOut() || HIDDEN.has(game.id)) && !back0)) {
    const hb = id.startsWith("hub/") && HUBS.find((x) => x.id === id.slice(4));
    if (!hb) return home();
    if (hb.adult && !(await gate(hb, mine))) return;
    // Into a hub from the table: the curtains close on the hub's logo, then open on its cards.
    if (document.body.classList.contains("home") && hb.logo)
      return curtain({ show: h("img", { class: "curtain-logo", src: hb.logo, alt: "" }), hold: 1800, quiet: true, sound: SECTION_SOUND[hb.id], during: () => { if (mine === session) hubPage(hb); } });
    return hubPage(hb);
  }
  const back = hubOf(game.id);
  if (back && back.adult && !(await gate(back, mine))) return;
  lastGame = game.id;
  step(game.id, "opening");
  navView({ v: "tv", game: game.id, title: game.name, sub: "Getting the table ready…" });
  closeBtn.href = back ? "#/hub/" + back.id : "#/";
  closeBtn.setAttribute("aria-label", back ? `Back to ${back.name}` : "All games"); closeBtn.title = closeBtn.getAttribute("aria-label");
  // Keep the home layout until the game is ready to draw, so the tiles don't jump to a squished grid while it loads.
  const open = async () => {
    const mod = await getGame(game);
    if (mine !== session) return;
    if (!mod) { step(game.id, "didn't arrive"); location.replace(back ? "#/hub/" + back.id : "#/"); return; } // back to the cards, not a shut curtain
    document.body.classList.remove("home", "menu", "hubpage");
    document.body.classList.add("ingame");
    document.body.classList.toggle("tablegame", !!(back && back.id !== "party" && !QUIZ_LAYOUT.has(game.id)));
    setCrumb(game.name);
    document.title = `${game.name} · ${BRAND.name}`;
    step(game.id, "lobby");
    // a game that falls over starts again from its lobby, and if that has just been tried it is back to the cards: never a picture with nothing on it
    Promise.resolve(mod.default(app, game)).catch((e) => { console.error("game stopped", e); if (mine === session) step(game.id, "stopped: " + String(e?.stack || e).slice(0, 300)); if (mine === session && !again()) location.hash = back ? "#/hub/" + back.id : "#/"; });
    lobbySound();
    window.scrollTo(0, 0);
  };
  // From the table or a hub, the curtains close on the game's logo while it loads, then open on its lobby.
  if (document.body.classList.contains("menu") && game.logo)
    curtain({ show: curtainLogo(game.logo), hold: 2600, during: open });
  else await open();
}
window.addEventListener("hashchange", route);
route();
// First visit this session on the table: the app opens on closed curtains with the welcome sign, then they open on the home table.
if (!location.hash.replace(/^#\/?/, "") && !/[?&]nowelcome\b/.test(location.search)) {
  const signed = welcome();
  // First login on this account (Kevin 2026-12-09): the Banker's intro, once the welcome curtains have opened.
  import("./lib/intro.js").then((m) => m.maybeIntro(signed)).catch(() => {});
}

/* Remote / arrow-key navigation: arrows move focus to the nearest control in that direction.
   Games that use ← and → themselves (Double Bill) handle those keys first. */
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
window.addEventListener("keydown", (e) => {
  const d = DIRS[e.key];
  if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const active = document.activeElement;
  if (active && (active.tagName === "TEXTAREA" || (active.tagName === "INPUT" && (d[0] || !active.classList.contains("set-field"))))) return; // up/down leave the Settings name box (TV remotes)
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && document.querySelector(".versus, .answers.big .answer:not(:disabled)")) return;
  const scope = document.querySelector(".csh") || document.querySelector(".set-sheet") || document; // an open Settings window keeps focus inside it
  const items = [...scope.querySelectorAll("a[href], button:not(:disabled), input.set-field")].filter((el) => el.offsetParent !== null && el.tabIndex !== -1);
  if (!items.length) return;
  e.preventDefault();
  if (!active || !items.includes(active)) { (scope === document ? items.find((el) => el.closest("main")) : items[0])?.focus(); return; }
  const a = active.getBoundingClientRect();
  const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bestScore = Infinity;
  for (const el of items) {
    if (el === active) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
    const along = dx * d[0] + dy * d[1];
    if (along <= 4) continue;
    const across = Math.abs(dx * d[1] + dy * d[0]);
    const score = along + across * 2;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  if (best) { best.focus(); best.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
});

/** Full screen on/off for laptops and TVs (the Android TV app already runs full screen, so it hides there). */
function fullscreenButton() {
  const ICON_ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const d = document, el = d.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const b = h("button", { class: "icon-btn fs-btn", type: "button" });
  const isOn = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const paint = () => { const on = isOn(); b.innerHTML = (on ? ICON_OFF : ICON_ON) + `<span class="lbl">${on ? "Exit full screen" : "Full screen"}</span>`; b.setAttribute("aria-label", on ? "Exit full screen" : "Full screen"); b.title = b.getAttribute("aria-label"); };
  if (!req || /TheGamesRoomTV|Web0S|webOS/.test(navigator.userAgent)) { b.hidden = true; return b; }
  b.addEventListener("click", () => {
    if (isOn()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else Promise.resolve(req.call(el)).catch(() => {});
  });
  d.addEventListener("fullscreenchange", paint); d.addEventListener("webkitfullscreenchange", paint);
  paint();
  return b;
}
