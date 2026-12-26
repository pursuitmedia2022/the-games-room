// Membership on this screen: the free first hour and who is a member (the server keeps the real numbers, worker/membership.js).
// While the server's switch is off this does nothing at all: coins, chips and the casino games stay as they were.
//  - Only play counts: a game on screen, past its lobby, with somebody having touched a remote, mouse or phone lately.
//  - A game that has started is never stopped. When the hour is up, the next Start opens the Cashier (lib/cashierdesk.js).
import { h } from "./util.js";
import { party } from "./party.js";
import { tableOn } from "../games/hubs.js";

const KEY = "gr.member";
const IDLE = 5 * 60e3, SEND = 60;
let state = { on: false };
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch { /* first visit */ }

export const member = () => state;
export const membersOn = () => !!state.on;
/** The casino games are put away (a switch of its own on the server). */
export const casinoOut = () => !!state.on && state.casino === false;
export const minutesLeft = () => Math.max(0, Math.ceil((state.free.total - state.free.used - pending) / 60));

let keep = true;
/** A phone paying for somebody else's login: don't remember their membership as this phone's own. */
export function justVisiting() { keep = false; }
function paintBody() { document.body.classList.toggle("mem-on", !!state.on); document.body.classList.toggle("no-casino", casinoOut()); }
/** Take in a fresh answer from the server and tell the screen. */
export function setMember(s) {
  if (!s || !s.ok) return state;
  const was = casinoOut();
  state = s;
  try { if (keep) localStorage.setItem(KEY, JSON.stringify({ ...s, card: undefined })); } catch { /* private window */ }
  tableOn(!casinoOut());
  paintBody();
  window.dispatchEvent(new CustomEvent("gamesroom:member", { detail: { flipped: was !== casinoOut() } }));
  return state;
}
export async function loadMember() {
  try {
    const r = await fetch("/api/cashier", { credentials: "same-origin", headers: { accept: "application/json" } });
    const s = await r.json();
    if (s.nologin) return setMember({ ok: true, on: false });
    return setMember(s);
  } catch { return state; }
}

/* ---------- counting the hour ---------- */
let pending = 0, touched = Date.now(), sending = false;
const counting = () => state.on && !state.member && state.free.used < state.free.total && !document.hidden
  && document.body.classList.contains("ingame") && !document.body.classList.contains("globby") && Date.now() - touched < IDLE;
async function send() {
  if (sending || pending < 1 || !state.on) return;
  const sec = Math.min(90, Math.round(pending));
  sending = true;
  try {
    const r = await fetch("/api/play", { method: "POST", credentials: "same-origin", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ sec }) });
    const s = await r.json();
    if (s.ok) { pending = Math.max(0, pending - sec); setMember(s); }
  } catch { /* offline: the seconds wait for the next try */ }
  sending = false;
}

/** Starts it all off. gameId() = the game on screen; openCashier(why) shows the window. */
export function startMember({ gameId, openCashier }) {
  tableOn(!casinoOut());
  paintBody();
  for (const e of ["pointerdown", "pointermove", "keydown"]) addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
  let room = null;
  const hear = () => { if (party.room && party.room !== room) { room = party.room; room.addEventListener("from", () => { touched = Date.now(); }); } };
  addEventListener("party:change", hear);
  setInterval(() => { hear(); if (counting()) { pending++; if (pending >= SEND) send(); } }, 1000);
  addEventListener("gamesroom:leave", send);
  addEventListener("pagehide", send);
  // The next Start once the hour has gone. Carrying on with a saved game is always allowed. Runs before the lobby's own handler.
  addEventListener("click", (e) => {
    const b = e.target.closest?.("button.lobby-start, button.lobby-restart");
    if (!b || !state.on || state.member || !gameId() || !document.body.classList.contains("ingame")) return;
    if (b.classList.contains("lobby-start") && (/resume/i.test(b.textContent) || b.dataset.a === "resume")) return;
    const up = state.blocked || (state.pay !== "none" && state.free.used + pending >= state.free.total);
    if (!up) return;
    e.preventDefault(); e.stopImmediatePropagation();
    send();
    openCashier();
  }, true);
  return loadMember();
}

const CARD = '<svg viewBox="0 0 40 28" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="2" y="2" width="36" height="24" rx="4"/><rect x="7" y="8" width="8" height="8" rx="1.6" fill="currentColor" stroke="none"/><path d="M7 21h12M26 21h7"/></svg>';
/** The button in the bottom row that takes the place of the coins and chips. */
export function memberButton(open) {
  const b = h("button", { type: "button", class: "nb-mem", onclick: () => open() });
  const paint = () => {
    b.hidden = !state.on;
    if (!state.on) return;
    const t = state.member ? "Member" : state.free.used + pending >= state.free.total ? "Join" : `${minutesLeft()} free min`;
    b.innerHTML = CARD + `<b>${t}</b>`;
    b.setAttribute("aria-label", state.member ? "Cashier: you're a member" : t === "Join" ? "Cashier: your free hour is up" : `Cashier: ${minutesLeft()} free minutes left`);
    b.title = "Cashier";
  };
  addEventListener("gamesroom:member", paint);
  paint();
  return b;
}
