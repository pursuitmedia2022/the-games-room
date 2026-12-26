// Phone controller: join a TV's room with its code, then show whatever the TV asks for.
import { BRAND, wordmark } from "./brand.js";
import { answerChip } from "./lib/chips.js";
import { h, getPref, setPref, countdown } from "./lib/util.js";
import { COLORS } from "./lib/party.js";
import { ICONS, iconEl, chipEl as playerChipEl } from "./lib/players.js";
import { cardEl, dieEl, chipEl } from "./lib/cards.js";
import { boardEl, SPOT } from "./lib/rboard.js";
import { partyControl, skinOf, showResult, resultHold, resetStreak } from "./phone/party.js";
import { tableControl, tableHold, reveal, felt } from "./phone/table.js";
import { ijIdle } from "./phone/insidejob.js";
import { pnIdle } from "./phone/phony.js";
import { capIdle } from "./phone/capitalism.js";
import { doodle } from "./phone/doodle.js";
import { reel } from "./phone/reel.js";
import { spectrum } from "./phone/spectrum.js";
import { motive } from "./phone/motive.js";
import { lastcard } from "./phone/lastcard.js";
import { holdem } from "./phone/holdem.js";
import { craps } from "./phone/craps.js";
import { pyramid } from "./phone/pyramid.js";
import { blackjack } from "./phone/blackjack.js";
import { fullhouse } from "./phone/fullhouse.js";
import { takeyourpick } from "./phone/takeyourpick.js";
import { liveateight } from "./phone/liveateight.js";
import { lastmillion } from "./phone/lastmillion.js";
import { goat } from "./phone/goat.js";
import { sumgods } from "./phone/sumgods.js";
import { truthmachine } from "./phone/truthlab.js";
import { floodPage } from "./phone/flood.js";
import { overboardPage } from "./phone/overboard.js";
import { doublebill } from "./phone/doublebill.js";
import { timelinePage } from "./phone/timeline.js";
import { cannonball } from "./phone/cannon.js";
import { opera } from "./phone/opera.js";
import { loadProfile } from "./lib/profile.js";
import { startHere } from "./lib/here.js";
import { setGame, wearFelt } from "./phone/skins.js";
import { cashier } from "./phone/cashier.js";
import { hasSet, phoneEnd } from "./lib/endpage.js";
import { remoteInit, navMsg, navBar, navDriver, hostPad } from "./phone/remote.js";

startHere({ game: () => document.body.dataset.game || "", phone: true }); // only counts on a phone that is signed in

const pad = document.getElementById("pad");
const meChip = document.getElementById("me");
document.getElementById("brand-name").append(wordmark());
document.title = `Join · ${BRAND.name}`;

let ws = null;
let me = null;
let code = "";
let timer = null;
let retry = 0;
let leaving = false;

const buzz = (ms = 30) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
// Clocks made while building a screen (ctx.clock) belong to it and stop when the next screen replaces it.
let clocks = [], nextClocks = [];
let queued = null;
const screen = (...kids) => {
  if (timer) { timer.stop(); timer = null; }
  clocks.forEach((t) => t && t.stop()); clocks = nextClocks; nextClocks = [];
  clearTimeout(queued);
  pad.replaceChildren(...kids.filter((k) => k != null));
  wearFelt();
};
const ctx = {
  screen: (...kids) => screen(...kids),
  answer: (id, value) => answer(id, value),
  send: (obj) => send(obj),
  clock: (t) => { if (t) nextClocks.push(t); return t; },
  name: () => (me && me.name) || "",
  me: () => (me && me.pid) || "",
  chip: () => myChip(),
  color: () => (me && me.slot != null ? COLORS[me.slot % COLORS.length] : "--p4"),
  icon: () => iconEl((me && me.icon) || getPref("icon", ""), "pico", (me && (me.color || (me.slot != null && COLORS[me.slot % COLORS.length]))) || "--p4"),
};

/** Character grid (Final Reel's pieces). get/set the chosen id. */
function iconPicker(start, onPick) {
  let icon = ICONS.some((x) => x.id === start) ? start : ICONS[Math.floor(Math.random() * ICONS.length)].id;
  const picker = h("div", { class: "icon-pick", role: "radiogroup", "aria-label": "Your character" },
    ICONS.map((x) => {
      const b = h("button", { type: "button", class: "icon-opt", role: "radio", "aria-checked": String(x.id === icon), "aria-label": x.name, title: x.name,
        onclick: () => { icon = x.id; picker.querySelectorAll(".icon-opt").forEach((o) => o.setAttribute("aria-checked", String(o === b))); onPick && onPick(icon); } },
        iconEl(x.id, "pico", (me && me.color) || "--p4"));
      return b;
    }));
  picker.value = () => icon;
  return picker;
}

/** Change your name or character at any time: tap your badge at the top. */
function editProfile() {
  if (!me || document.querySelector(".profile-sheet")) return;
  const nameIn = h("input", { class: "name-input", maxlength: 16, value: me.name, "aria-label": "Your name" });
  const picker = iconPicker(me.icon || getPref("icon", ""));
  const close = () => sheet.remove();
  const sheet = h("div", { class: "profile-sheet", role: "dialog", "aria-label": "Edit your player" },
    h("form", { class: "panel join", onsubmit: (e) => {
      e.preventDefault();
      const n = nameIn.value.trim();
      if (!n) { nameIn.focus(); return; }
      setPref("name", n); setPref("icon", picker.value());
      send({ t: "profile", name: n, icon: picker.value() });
      me = { ...me, name: n, icon: picker.value() }; paintMe();
      close();
    } },
      h("h1", {}, "Your player"),
      h("label", { class: "meta" }, "Your name"), nameIn,
      h("label", { class: "meta" }, "Your character"), picker,
      h("div", { class: "btn-row" }, h("button", { class: "btn big", type: "submit" }, "Save"),
        h("button", { class: "btn secondary", type: "button", onclick: close }, "Cancel"))));
  document.body.append(sheet);
}
function paintMe() {
  meChip.hidden = false;
  // Kevin 2026-12-06: the top-right button is a menu (pause the game, sound, change your name or character).
  // Your poker chip (your colour + character) shows inside the menu and on the waiting screen.
  const pulse = document.querySelector(".pulse");
  if (pulse) pulse.replaceChildren(myChip());
  meChip.title = `${me.name} · room ${code}`;
}
const myChip = () => playerChipEl({ color: me && me.slot != null ? COLORS[me.slot % COLORS.length] : "--p4", icon: (me && me.icon) || getPref("icon", "") });
meChip.classList.add("menu-btn");
meChip.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
meChip.setAttribute("role", "button");
meChip.setAttribute("tabindex", "0");
meChip.setAttribute("aria-label", "Menu");
meChip.addEventListener("click", openMenu);
const menuState = { paused: false, sound: true };
const phoneSoundOn = () => getPref("phone-sound", "1") !== "0";
function openMenu() {
  if (!me || document.querySelector(".menu-sheet")) return;
  send({ t: "menu" }); // the TV answers with whether it's paused and its sound is on
  const close = () => sheet.remove();
  const item = (label, sub, on) => h("button", { class: "menu-item", type: "button", onclick: on }, h("span", {}, label), sub ? h("small", {}, sub) : null);
  const list = h("div", { class: "menu-list" });
  const paint = () => list.replaceChildren(
    item(menuState.paused ? "Resume the game" : "Pause the game", menuState.paused ? "Everyone's waiting on you" : "Stops the clock on the TV", () => { menuState.paused = !menuState.paused; send({ t: "pause", on: menuState.paused }); paint(); }),
    item(`TV sound: ${menuState.sound ? "On" : "Off"}`, "Music and effects on the TV", () => { menuState.sound = !menuState.sound; send({ t: "tvsound", on: menuState.sound }); paint(); }),
    item(`Phone sounds: ${phoneSoundOn() ? "On" : "Off"}`, "Clicks and buzzes on this phone", () => { setPref("phone-sound", phoneSoundOn() ? "0" : "1"); paint(); }),
    item("Change name or character", null, () => { close(); editProfile(); }));
  paint();
  menuPaint = paint;
  const sheet = h("div", { class: "menu-sheet", role: "dialog", "aria-label": "Menu", onclick: (e) => { if (e.target === sheet) close(); } },
    h("div", { class: "menu-card" },
      h("div", { class: "menu-me" }, myChip(), h("div", {}, h("b", {}, me.name), h("small", {}, `Room ${code}`))),
      list,
      h("button", { class: "btn secondary", type: "button", onclick: close }, "Close")));
  document.body.append(sheet);
}
let menuPaint = null;

function joinScreen(error = "") {
  const params = new URLSearchParams(location.search);
  const codeIn = h("input", { class: "code-input", maxlength: 4, autocomplete: "off", autocapitalize: "characters", spellcheck: "false",
    inputmode: "text", placeholder: "ABCD", "aria-label": "Room code", value: (params.get("code") || getPref("join-code", "")).toUpperCase() });
  codeIn.addEventListener("input", () => { codeIn.value = codeIn.value.toUpperCase().replace(/[^A-Z]/g, ""); });
  const nameIn = h("input", { class: "name-input", maxlength: 16, placeholder: "Your name", "aria-label": "Your name", value: getPref("name", "") });
  // Pick a character (Final Reel's pieces). It shows next to your name on the TV in every game.
  const picker = iconPicker(getPref("icon", ""));
  const go = h("button", { class: "btn big", type: "submit" }, "Join");
  screen(h("form", { class: "panel join", onsubmit: (e) => {
    e.preventDefault();
    const c = codeIn.value.trim().toUpperCase();
    const n = nameIn.value.trim();
    if (c.length !== 4) { codeIn.focus(); return; }
    if (!n) { nameIn.focus(); return; }
    setPref("name", n); setPref("join-code", c); setPref("icon", picker.value());
    connect(c, n);
  } },
    h("h1", {}, "Join the game"),
    h("label", { class: "meta" }, "Room code on the TV"), codeIn,
    h("label", { class: "meta" }, "Your name"), nameIn,
    h("label", { class: "meta" }, "Pick your character"), picker,
    error ? h("p", { class: "feedback bad" }, error) : null,
    go));
  (codeIn.value.length === 4 ? nameIn : codeIn).focus();
}

function waiting(text, sub = "") {
  // The breathing circle shows your character once you've joined.
  const pulse = h("div", { class: "pulse", "aria-hidden": "true" });
  if (me) pulse.append(playerChipEl({ color: me.slot != null ? COLORS[me.slot % COLORS.length] : "--p4", icon: me.icon || getPref("icon", "") }));
  screen(h("div", { class: "wait" }, pulse, h("p", { class: "wait-text" }, text), sub ? h("p", { class: "explain" }, sub) : null));
}

async function connect(c, name) {
  code = c;
  waiting("Joining…");
  try {
    const info = await fetch(`/api/rooms/${c}`).then((r) => r.json());
    if (!info.ok || !info.open) { joinScreen(`There's no room ${c}. Check the code on the TV.`); return; }
  } catch { joinScreen("Can't reach the game. Check your connection."); return; }
  const pid = getPref("pid:" + c, "");
  const proto = location.protocol === "https:" ? "wss" : "ws";
  const sock = new WebSocket(`${proto}://${location.host}/api/rooms/${c}/ws?role=player&name=${encodeURIComponent(name)}&icon=${encodeURIComponent(getPref("icon", ""))}&pid=${encodeURIComponent(pid)}`);
  ws = sock;
  sock.onopen = () => { retry = 0; };
  sock.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } handle(m); };
  sock.onclose = (e) => {
    if (ws !== sock || leaving) return;
    if (e.code === 4001) { joinScreen("That room is full (8 players)."); return; }
    if (e.code === 4003) { joinScreen("You were removed from the room."); return; }
    if (e.code === 4004) { joinScreen("The TV closed the room. Thanks for playing!"); return; }
    waiting("Reconnecting…");
    setTimeout(() => connect(c, name), Math.min(8000, 800 * ++retry));
  };
}
setInterval(() => ws && ws.readyState === 1 && ws.send('{"t":"ping"}'), 25_000);
const send = (obj) => ws && ws.readyState === 1 && ws.send(JSON.stringify(obj));
remoteInit({ screen: (...k) => screen(...k), send, me: () => me, buzz: (ms) => buzz(ms) });
const answer = (id, value) => { buzz(); send({ t: "answer", id, value }); waiting("Locked in!", "Eyes on the TV."); };

const NEW_SCREEN = new Set(["nav", "lobby", "wait", "ask", "hand", "done", "host-away", "host-gone", "kicked"]);
function handle(m) {
  // Final Reel's red felt stays for the whole game and comes off with the next screen that isn't its own.
  if (document.body.dataset.felt === "lk-reel" && NEW_SCREEN.has(m.t)) felt(false);
  setGame(m);
  switch (m.t) {
    case "welcome":
      me = m;
      setPref("pid:" + code, m.pid);
      paintMe();
      meChip.style.setProperty("--c", `var(${COLORS[m.slot % COLORS.length]})`);
      document.body.style.setProperty("--me", `var(${COLORS[m.slot % COLORS.length]})`); document.body.style.setProperty("--ink", COLORS[m.slot % COLORS.length].slice(3) - 1);
      waiting(`You're in, ${m.name}!`, m.host ? "Watch the TV. The game will start there." : "Waiting for the TV to connect.");
      break;
    // The TV is back on its menu: back to the "You're in" screen.
    // The TV's menus, mirrored; the host's phone drives them (phone/remote.js, Kevin 2026-12-16).
    case "nav": clearTimeout(queued); navMsg(m); break;
    case "navbar": navBar(m); break;
    case "drv": navDriver(m); break;
    case "lobby": clearTimeout(queued); waiting(`You're in, ${me ? me.name : ""}!`, "Watch the TV. Pick a game there."); break;
    case "wait": {
      // Let the right/wrong flash finish before the next waiting screen.
      const hold = Math.max(resultHold(), tableHold());
      // A game's own setup screen on the TV ("… is about to start!"): the host's phone gets the remote right there.
      const show = () => { waiting(m.text || "Watch the TV."); if (/about to start/i.test(m.text || "")) hostPad(); };
      if (hold) { clearTimeout(queued); queued = setTimeout(show, hold); }
      else show();
      break;
    }
    case "result": showResult(m, ctx); break;
    case "reveal": reveal(m, ctx); break;
    case "profile": me = { ...me, name: m.name, icon: m.icon }; paintMe(); break;
    case "menu-state": menuState.paused = !!m.paused; menuState.sound = !!m.sound; menuPaint && document.querySelector(".menu-sheet") && menuPaint(); break;
    case "tvsound": menuState.sound = !!m.on; menuPaint && document.querySelector(".menu-sheet") && menuPaint(); break;
    case "paused":
      menuState.paused = !!m.on; menuPaint && document.querySelector(".menu-sheet") && menuPaint();
      document.body.classList.toggle("tv-paused", !!m.on);
      break;
    case "ask": ask(m); break;
    case "ijcrew": dispatchEvent(new CustomEvent("ijcrew", { detail: m.taken })); break; // Inside Job: somebody else has taken a character
    case "bscaps": dispatchEvent(new CustomEvent("bscaps", { detail: m.taken })); break; // Broadside: somebody else has taken a captain
    case "thgone": dispatchEvent(new CustomEvent("thgone", { detail: m.taken })); break; // Outrank: somebody else has taken a character
    // Your private hand (cards or dice) while you wait for your turn.
    // Inside Job: the waiting screen keeps your secret role behind a hold-to-peek card.
    case "ij": { const hold = Math.max(resultHold(), tableHold()); clearTimeout(queued); if (hold) queued = setTimeout(() => ijIdle(m, screen), hold); else ijIdle(m, screen); break; }
    case "pn": { const hold = Math.max(resultHold(), tableHold()); clearTimeout(queued); if (hold) queued = setTimeout(() => pnIdle(m, screen), hold); else pnIdle(m, screen); break; }
    case "cap": { const hold = Math.max(resultHold(), tableHold()); clearTimeout(queued); if (hold) queued = setTimeout(() => capIdle(m, ctx), hold); else capIdle(m, ctx); break; }
    // Doodle Duel: pick a word, draw, or guess (phone/doodle.js)
    case "dd": { const hold = m.step === "fb" ? 0 : Math.max(resultHold(), tableHold()); clearTimeout(queued); if (hold) queued = setTimeout(() => doodle(m, ctx), hold); else doodle(m, ctx); break; }
    // Final Reel: the TV's board, buttons and questions (phone/reel.js)
    case "fr": clearTimeout(queued); felt(true); document.body.dataset.felt = "lk-reel"; reel(m, ctx); break;
    // Full House: your bingo card (phone/fullhouse.js)
    case "fh": clearTimeout(queued); fullhouse(m, ctx); break;
    // Take Your Pick: choose a pick, or see what you scored (phone/takeyourpick.js)
    case "typ": clearTimeout(queued); takeyourpick(m, ctx); break;
    // One Take, Live at Eight: your trapdoor, or the crowd and its tomatoes (phone/liveateight.js). A hit or a throw changes the screen that's up, so it never clears the queue.
    case "lae": if (!["hit", "threw", "miss"].includes(m.step)) clearTimeout(queued); liveateight(m, ctx); break;
    // Motive: your notebook, what you found out, and the torch (phone/motive.js)
    case "mo": clearTimeout(queued); motive(m, ctx); break;
    // The Last Million: how you did, or what you walked away with (phone/lastmillion.js)
    case "lm": clearTimeout(queued); lastmillion(m, ctx); break;
    // Get Off My Mountain!: up a step, or down one (phone/goat.js)
    case "gm": clearTimeout(queued); goat(m, ctx); break;
    // Sum of the Gods: how you did, and the Hydra (phone/sumgods.js). News from the Hydra changes the screen that is up.
    case "sg": clearTimeout(queued); sumgods(m, ctx); break;
    // Lie Detector, The Truth Machine: your tank, and how you did (phone/truthlab.js)
    case "tm": clearTimeout(queued); truthmachine(m, ctx); break;
    // Odd One Out, Odd One Overboard: your balloon, up or down (phone/overboard.js)
    case "ob": clearTimeout(queued); overboardPage(m, ctx); break;
    // Last Orders, Beer Flood: up goes your stool, or down goes your pint (phone/flood.js)
    case "bf": clearTimeout(queued); floodPage(m, ctx); break;
    // Double Bill: who is on which bridge, and how you did (phone/doublebill.js). The first two change the screen that's up.
    case "db": if (!["who", "hold"].includes(m.step)) clearTimeout(queued); doublebill(m, ctx); break;
    // Close Call, The Human Cannonballs: where you came down (phone/cannon.js)
    case "cb": clearTimeout(queued); cannonball(m, ctx); break;
    // Sound Check, The Phantom's Last Act: your candles (phone/opera.js)
    case "op": clearTimeout(queued); opera(m, ctx); break;
    // Timeline: where you got to (phone/timeline.js)
    case "tl": clearTimeout(queued); timelinePage(m, ctx); break;
    // Spectrum: pick a colour, give clues, or place your chip (phone/spectrum.js)
    case "sp": { const hold = Math.max(resultHold(), tableHold()); clearTimeout(queued); if (hold) queued = setTimeout(() => spectrum(m, ctx), hold); else spectrum(m, ctx); break; }
    // LAST CARD!: your secret hand (phone/lastcard.js). Hand updates are instant so the cards never lag the TV.
    case "lc": { clearTimeout(queued); if (m.step === "res") { const hold = Math.max(resultHold(), tableHold()); if (hold) { queued = setTimeout(() => lastcard(m, ctx), hold); break; } } lastcard(m, ctx); break; }
    // HOLD'EM: your two secret cards and your betting buttons (phone/holdem.js)
    case "he": { clearTimeout(queued); if (m.step === "res") { const hold = Math.max(resultHold(), tableHold()); if (hold) { queued = setTimeout(() => holdem(m, ctx), hold); break; } } holdem(m, ctx); break; }
    // Mine's Bigger: your pick of the dice, and what became of your pyramid (phone/pyramid.js)
    case "mb": clearTimeout(queued); pyramid(m, ctx); break;
    // CRAPS: bets, the shooter's flick, results (phone/craps.js)
    case "cr": { clearTimeout(queued); if (m.step === "res") { const hold = Math.max(resultHold(), tableHold()); if (hold) { queued = setTimeout(() => craps(m, ctx), hold); break; } } craps(m, ctx); break; }
    // BLACKJACK: bets, Hit / Stand / Double / Split, results (phone/blackjack.js)
    case "bj": { clearTimeout(queued); if (m.step === "res") { const hold = Math.max(resultHold(), tableHold()); if (hold) { queued = setTimeout(() => blackjack(m, ctx), hold); break; } } blackjack(m, ctx); break; }
    case "hand": screen(h("div", { class: "wait" }, m.text ? h("p", { class: "wait-text" }, m.text) : null, handOf(m))); break;
    case "done":
      buzz(80); resetStreak(); felt(false);
      { const color = me && me.slot != null ? COLORS[me.slot % COLORS.length] : "--p4";
        screen(hasSet(m.id) ? phoneEnd({ ...m, icon: me?.icon || getPref("icon", "") }, myChip(), color, ordinal) : cashier(m, { chip: myChip(), color, ordinal })); }
      break;
    case "host-away": waiting("The TV dropped out", "Hang on, it'll reconnect."); break;
    case "host-gone": leaving = true; joinScreen("The TV closed the room. Thanks for playing!"); break;
    case "kicked": leaving = true; joinScreen("You were removed from the room."); break;
  }
}

const ordinal = (n) => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");

function clockBar(ms) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  timer = countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {});
  return bar;
}

function ask(m) {
  buzz(20);
  const q = m.q ? h("p", { class: "question" }, m.q) : null;
  const bar = () => clockBar(m.ms);
  const table = tableControl(m);
  if (table) { table(m, ctx); return; }
  const custom = partyControl(m);
  if (custom) {
    const skin = skinOf(m); // the six quiz games with their own look
    felt(!!skin); if (skin) document.body.dataset.felt = skin;
    custom(m, ctx); return;
  }
  if (m.kind === "choice") {
    screen(bar(), q, h("div", { class: "pad-grid" + (m.big ? " big" : "") },
      m.options.map((o, i) => h("button", { class: `pad-btn c${i}`, onclick: () => answer(m.id, o) },
        m.big ? null : answerChip(i, "key"), h("span", {}, o)))));
  } else if (m.kind === "tf") {
    screen(bar(), q, h("div", { class: "pad-two" },
      h("button", { class: "pad-btn truth", onclick: () => answer(m.id, true) }, "✓ Truth"),
      h("button", { class: "pad-btn lie", onclick: () => answer(m.id, false) }, "✗ Lie")));
  } else if (m.kind === "lr") {
    screen(bar(), q, h("div", { class: "pad-two" },
      h("button", { class: "pad-btn c0", onclick: () => answer(m.id, "l") }, "← ", m.l),
      h("button", { class: "pad-btn c1", onclick: () => answer(m.id, "r") }, m.r, " →")));
  } else if (m.kind === "order") {
    const picked = [];
    const lock = h("button", { class: "btn big", disabled: true, onclick: () => answer(m.id, picked.slice()) }, "Lock it in");
    const rows = m.items.map((text, i) => {
      const slot = h("span", { class: "slot" });
      const b = h("button", { class: "event", onclick: () => {
        const at = picked.indexOf(i);
        if (at >= 0) picked.splice(at, 1); else picked.push(i);
        rows.forEach((r, k) => { const n = picked.indexOf(k); r.slot.textContent = n >= 0 ? n + 1 : ""; r.b.classList.toggle("placed", n >= 0); });
        lock.disabled = picked.length !== m.items.length;
      } }, slot, h("span", {}, text));
      return { b, slot };
    });
    screen(bar(), h("p", { class: "question" }, m.q || "Oldest first"), h("div", { class: "events" }, rows.map((r) => r.b)), h("div", { class: "btn-row" }, lock));
  } else if (m.kind === "number") {
    const dp = m.step < 1 ? String(m.step).split(".")[1].length : 0;
    const fmt = (v) => (m.year ? String(v) : Number(v).toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp })) + (m.unit ? " " + m.unit : "");
    const out = h("output", {}, fmt(m.value));
    const range = h("input", { type: "range", min: m.min, max: m.max, step: m.step, value: m.value, "aria-label": "Your guess" });
    const set = (v) => { range.value = Math.min(m.max, Math.max(m.min, v)); out.textContent = fmt(Number(range.value)); };
    range.oninput = () => set(Number(range.value));
    const big = Math.max(m.step, Math.round((m.max - m.min) / 20 / m.step) * m.step);
    screen(bar(), q, h("div", { class: "estimate" }, out, range,
      h("div", { class: "nudge" }, [-big, -m.step, m.step, big].map((d) => h("button", { type: "button", onclick: () => set(Number(range.value) + d) }, (d > 0 ? "+" : "−") + Math.abs(d))))),
      h("div", { class: "btn-row" }, h("button", { class: "btn big", onclick: () => answer(m.id, Number(range.value)) }, "Lock it in")));
  } else if (m.kind === "rboard") {
    // Roulette: your chips sit in stacks by value with how many are left in each. Drag one onto the table
    // (or pick a stack and tap a spot). Every chip shows on the TV straight away; Done locks it in.
    const vals = [...m.chips].sort((a, b) => b - a);
    const piles = new Map();
    let rest = m.score;
    vals.forEach((v, k) => { const n = k === vals.length - 1 ? Math.floor(rest / v) : Math.floor((rest * (k < 2 ? 0.4 : 0.5)) / v); piles.set(v, n); rest -= n * v; });
    const bets = new Map(), placed = [];
    let chip = m.chips[1] || m.chips[0];
    const total = () => [...bets.values()].reduce((a, b) => a + b, 0);
    const sendLive = () => send({ t: "bets", id: m.id, bets: Object.fromEntries(bets) });
    // Out of a value? Break a bigger chip into that value, like asking the dealer for change.
    const take = (v) => {
      if (piles.get(v) > 0) return true;
      const big = vals.slice().reverse().find((b) => b > v && b % v === 0 && piles.get(b) > 0);
      if (!big) return false;
      piles.set(big, piles.get(big) - 1); piles.set(v, piles.get(v) + big / v);
      return true;
    };
    const add = (id, v) => {
      if (!SPOT[id] || !take(v)) { buzz(120); return; }
      buzz(); piles.set(v, piles.get(v) - 1); bets.set(id, (bets.get(id) || 0) + v); placed.push([id, v]); sendLive(); paint();
    };
    const icon = h("img", { class: "rl-picon", src: "/brand/roulette/gaston.webp", alt: "" }), face = (v) => h("span", { class: "rl-face", style: { "--v": { 10: 0, 25: 2, 50: 1, 100: 8 }[v] ?? 4 } }, h("i", {}, v));
    const callTxt = h("span", {}, "Place your bets"), clockTxt = h("em", {});
    const fill = h("i", {});
    const bal = h("div", { class: "rl-pbal" });
    const boardBox = h("div", { class: "rl-pboard" });
    const tray = h("div", { class: "rl-tray", role: "group", "aria-label": "Your chips" });
    const undo = h("button", { class: "btn secondary", type: "button", onclick: () => {
      const last = placed.pop(); if (!last) return;
      const [id, v] = last; piles.set(v, piles.get(v) + 1);
      const left = bets.get(id) - v; if (left > 0) bets.set(id, left); else bets.delete(id);
      sendLive(); paint();
    } }, "Undo");
    const clear = h("button", { class: "btn secondary", type: "button", onclick: () => { while (placed.length) undo.click(); } }, "Clear");
    const done = h("button", { class: "btn", type: "button", onclick: () => answer(m.id, Object.fromEntries(bets)) }, "Done");
    let drag = null;
    const spotAt = (x, y) => document.elementFromPoint(x, y)?.closest?.(".rl-pboard .rspot");
    const lit = (el) => { boardBox.querySelectorAll(".rspot.drop").forEach((s) => s !== el && s.classList.remove("drop")); el && el.classList.add("drop"); };
    const pileEl = (v) => {
      const n = piles.get(v);
      const st = h("span", { class: "st" });
      for (let i = 0; i < Math.min(5, Math.max(1, Math.ceil(n / 3))); i++) { const c = face(v); c.style.setProperty("--i", i); st.append(c); }
      const b = h("button", { type: "button", class: "rl-pile" + (v === chip ? " sel" : "") + (n ? "" : " out"), "aria-pressed": String(v === chip), "aria-label": `${v} chips, ${n} left` }, st, h("b", {}, `× ${n}`));
      b.addEventListener("pointerdown", (e) => {
        chip = v; [...tray.children].forEach((x) => { x.classList.toggle("sel", x === b); x.setAttribute("aria-pressed", String(x === b)); });
        const ghost = face(v); ghost.classList.add("rl-ghost");
        drag = { v, ghost, x0: e.clientX, y0: e.clientY, moved: false };
        b.setPointerCapture(e.pointerId);
      });
      b.addEventListener("pointermove", (e) => {
        if (!drag) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
        if (!drag.moved) { drag.moved = true; tray.parentNode.append(drag.ghost); }
        // Hold the chip a little above your finger so you can see where it's going.
        drag.ghost.style.transform = `translate(${e.clientX - 30}px, ${e.clientY - 78}px)`;
        lit(spotAt(e.clientX, e.clientY - 48));
      });
      const end = (e, ok) => {
        if (!drag) return;
        const d = drag; drag = null; d.ghost.remove(); lit(null);
        if (ok && d.moved) { const s = spotAt(e.clientX, e.clientY - 48); if (s) add(s.dataset.id, d.v); }
      };
      b.addEventListener("pointerup", (e) => end(e, true));
      b.addEventListener("pointercancel", (e) => end(e, false));
      return b;
    };
    const paint = () => {
      bal.replaceChildren(h("b", {}, `${(m.score - total()).toLocaleString()} chips left`), h("span", {}, `${total().toLocaleString()} on the table`));
      tray.replaceChildren(...vals.slice().reverse().map(pileEl));
      boardBox.replaceChildren(boardEl({ vertical: true, chips: new Map([...bets].map(([id, amt]) => [id, [{ c: "var(--me, var(--accent))", amt }]])), onSpot: (id) => add(id, chip) }));
      undo.disabled = clear.disabled = !placed.length;
    };
    screen(h("div", { class: "rl-phone" },
      h("div", { class: "rl-pcall" }, h("span", { class: "rl-pc" }, icon, callTxt), clockTxt),
      h("div", { class: "rl-ptime" }, fill),
      boardBox, bal, tray, h("div", { class: "rl-pbtns" }, undo, clear, done)));
    paint();
    if (m.ms) timer = countdown(m.ms, (l) => {
      const sec = Math.max(0, Math.ceil(l / 1000));
      clockTxt.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
      fill.style.width = (l / m.ms) * 100 + "%";
      if (l <= 10_000) { callTxt.textContent = "Last bets, please!"; fill.parentNode.classList.add("low"); }
    }, () => {});
  } else if (m.kind === "chess") {
    // Chess, The King's Feast (css/feast.css): your army at the bottom. Drag a piece to a highlighted square, or tap the piece and then the square.
    const files = "abcdefgh";
    const order = Array.from({ length: 64 }, (_, k) => (m.flip ? 63 - k : k));
    const board = h("div", { class: `ck-board ch-board ch-phone fe-pb${m.flip ? " flip" : ""}`, role: "grid", "aria-label": "Chess board" });
    const man = (p) => h("img", { class: "cpiece", src: `/brand/chess/${(p === p.toUpperCase() ? "w" : "b") + p.toUpperCase()}.webp`, alt: "", draggable: "false" });
    let from = null, drag = null;
    const movesFrom = (i) => m.moves.map((mv, k) => [mv, k]).filter(([mv]) => mv[0] === i);
    const go = (a, b) => { const hit = m.moves.findIndex((mv) => mv[0] === a && mv[1] === b); if (hit < 0) return false; buzz(); answer(m.id, hit); return true; };
    const sqAt = (x, y) => document.elementFromPoint(x, y)?.closest?.(".ch-phone .ck-sq");
    const paint = () => {
      const dests = from != null ? movesFrom(from).map(([mv]) => mv[1]) : [];
      board.replaceChildren(...order.map((i, k) => {
        const p = m.b[i], dark = ((i >> 3) + (i & 7)) % 2 === 1, can = movesFrom(i).length > 0;
        const sq = h("div", { class: `ck-sq${dark ? " dark" : ""}${from === i ? " from" : ""}${dests.includes(i) ? " dest" : ""}${can ? " can" : ""}${m.last && m.last.includes(i) ? " last" : ""}${i === m.check ? " check" : ""}`,
          "data-i": i, role: "gridcell", "aria-label": files[i & 7] + (8 - (i >> 3)) }, p ? man(p) : null,
          k % 8 === 0 ? h("span", { class: "ck-coord" }, String(8 - (i >> 3))) : null,
          k >= 56 ? h("span", { class: "ck-coord file" }, files[i & 7]) : null);
        return sq;
      }));
    };
    board.addEventListener("pointerdown", (e) => {
      const sq = e.target.closest(".ck-sq"); if (!sq) return;
      const i = Number(sq.dataset.i);
      // A second tap on a highlighted square makes the move.
      if (from != null && from !== i && sq.classList.contains("dest")) { go(from, i); return; }
      if (!movesFrom(i).length) { if (from != null) { from = null; paint(); } return; }
      from = i; paint();
      const pc = board.querySelector(`.ck-sq[data-i="${i}"] .cpiece`);
      const r = sq.getBoundingClientRect();
      drag = { i, x0: e.clientX, y0: e.clientY, moved: false, pc, size: r.width };
      board.setPointerCapture(e.pointerId);
    });
    board.addEventListener("pointermove", (e) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      drag.moved = true;
      if (drag.pc) { drag.pc.classList.add("lifted"); drag.pc.style.transform = `translate(${e.clientX - drag.x0}px, ${e.clientY - drag.y0 - drag.size * 0.4}px) scale(1.25)`; }
      board.querySelectorAll(".ck-sq.over").forEach((x) => x.classList.remove("over"));
      const t = sqAt(e.clientX, e.clientY - drag.size * 0.4);
      if (t && t.classList.contains("dest")) t.classList.add("over");
    });
    const end = (e, ok) => {
      if (!drag) return;
      const d = drag; drag = null;
      if (ok && d.moved) {
        const t = sqAt(e.clientX, e.clientY - d.size * 0.4);
        if (t && go(d.i, Number(t.dataset.i))) return;
        buzz(120);
      }
      if (d.moved) { from = null; paint(); } // dropped somewhere it can't go: the piece slides back
    };
    board.addEventListener("pointerup", (e) => end(e, true));
    board.addEventListener("pointercancel", (e) => end(e, false));
    const checked = m.check >= 0, got = (m.got || []).slice().sort((x, y) => "qrbnp".indexOf(x.toLowerCase()) - "qrbnp".indexOf(y.toLowerCase()));
    let sure = 0;
    const quit = h("button", { type: "button", class: "fe-quit", onclick: () => { buzz(); if (sure) { clearTimeout(sure); answer(m.id, "surrender"); return; } quit.textContent = "Sure? Tap again"; sure = setTimeout(() => { sure = 0; quit.textContent = "Surrender"; }, 3000); } }, "Surrender");
    screen(bar(), h("div", { class: "ck-phone fe-phone" },
      h("div", { class: "fe-head" }, h("b", {}, checked ? "Check! Save your king" : "Ride out!"), h("span", {}, "Drag a piece, or tap it then its square")),
      board,
      h("div", { class: "fe-foot" }, h("div", { class: "fe-took" }, h("span", {}, got.length ? "You’ve taken" : m.flip ? "You lead the blue army" : "You lead the red army"), got.length ? h("div", {}, got.map(man)) : null), quit)));
    paint();
  } else if (m.kind === "buttons") {
    screen(bar(), q, m.text ? h("p", { class: "explain" }, m.text) : null, handOf(m, (v) => answer(m.id, v)),
      h("div", { class: "pad-stack" }, m.buttons.map((b, i) => h("button", { class: `pad-btn ${b.style || "c" + i}`, onclick: () => answer(m.id, b.id) }, b.label))));
  }
}

/**
 * Cards or dice for table games. m.cards: [{ r, s }], m.pick: indexes you can tap (answers "c<i>"), m.dim: indexes to grey out.
 * m.dice: [1..6], m.held: [bool], m.tapDice: tap a die to answer "d<i>".
 */
function handOf(m, onPick) {
  if (m.cards && m.cards.length) {
    const pick = new Set(m.pick || []);
    return h("div", { class: "hand phone-hand" + (m.cards.length > 7 ? " tight" : "") }, m.cards.map((c, i) =>
      cardEl(c, { size: "sm", dim: !!m.pick && !pick.has(i), onPick: onPick && pick.has(i) ? () => onPick("c" + i) : null })));
  }
  if (m.dice && m.dice.length) {
    return h("div", { class: "dice-row phone-dice" }, m.dice.map((n, i) =>
      dieEl(n, { held: !!(m.held && m.held[i]), onPick: onPick && m.tapDice ? () => onPick("d" + i) : null })));
  }
  return null;
}

// Rejoin straight away only if this phone is already in that room; new players always see the join screen
// (so they can set their name and pick a character).
// After casting to a TV (lib/cast.js, ?cast=1) a phone that already has a name goes straight in too.
const params0 = new URLSearchParams(location.search);
const saved = (params0.get("code") || "").toUpperCase();
if (saved && getPref("name", "") && (getPref("pid:" + saved, "") || params0.get("cast") === "1")) connect(saved, getPref("name", ""));
// A phone that is signed in to The Games Room starts with that login's profile (name, character); see lib/profile.js.
else Promise.race([loadProfile(), new Promise((r) => setTimeout(r, 1500))]).finally(() => joinScreen());
