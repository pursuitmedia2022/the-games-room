// Phone remote, TV side (Kevin 2026-12-16, concept B "The Mirror"): the host's phone drives the TV so nobody needs the
// TV remote. The host is the phone that has held its seat longest (lowest slot) among the phones connected now.
//
// TV -> phones:  { t: "nav", v: "home" | "hub" | "lobby" | "tv", sel, ..., driver, dname }   kept, so a phone that joins
//                    or reconnects lands on the same screen. Every phone mirrors it; only the host's phone can act.
//                { t: "drv", driver, dname }   who the host is (not kept: sent when the roster changes)
//                { t: "navbar", btns: [{ id, label }] }   marquee buttons along the bottom of the host's phone
//                    (Next after an answer, Play again / Other games at the end). Empty btns clears it.
// phone -> TV:   { t: "nav-do", a: "sel" | "open" | "back" | "subj" | "start" | "restart" | "howto" | "bar" | "key" | "ok", id?, k? }
import { party } from "./party.js";

let view = null, handlers = {}, bar = null, hooked = null, lastDriver;

export function driver() {
  const on = party.online();
  if (!on.length) return null;
  return on.slice().sort((a, b) => a.slot - b.slot)[0];
}
const drv = () => { const d = driver(); return { driver: d ? d.pid : "", dname: d ? d.name : "" }; };
const MENU = new Set(["home", "hub", "lobby"]);

function sendView() {
  if (!party.room || !view) return;
  party.room.all({ t: "nav", ...view, ...drv(), ...(document.body.classList.contains("no-casino") ? { nocasino: 1 } : {}) }, true);
}
let selTimer = 0;
function sendSoon() { clearTimeout(selTimer); selTimer = setTimeout(sendView, 120); }
function sendBar() {
  const d = driver();
  if (!party.room || !d) return;
  party.room.to(d.pid, { t: "navbar", btns: bar ? bar.btns : [] }, false);
}

function hook() {
  const r = party.room;
  if (!r || hooked === r) return;
  hooked = r;
  r.addEventListener("from", onMsg);
  r.addEventListener("roster", () => {
    const d = driver(), id = d ? d.pid : "";
    // Menus are re-sent in full so the new host can act; mid-game only "who's host" goes out, so nobody's
    // answer screen gets replaced.
    if (view && MENU.has(view.v)) sendView();
    else r.all({ t: "drv", ...drv() }, false);
    if (id !== lastDriver) {
      if (lastDriver) r.to(lastDriver, { t: "navbar", btns: [] }, false);
      lastDriver = id;
      if (bar) sendBar();
    }
  });
  r.addEventListener("status", (e) => { if (e.detail === "online" && view && MENU.has(view.v)) sendView(); });
}
window.addEventListener("party:change", hook);

/** Show a screen on every phone. v: "home" | "hub" | "lobby" | "tv". on: what the host's taps do. */
export function navView(v, on = {}) {
  hook();
  view = v; handlers = on;
  if (bar) { bar = null; sendBar(); }
  sendView();
}
/** The TV's selection moved (remote arrows, mouse): the phones follow. */
export function navSel(sel) {
  if (!view || view.sel === sel) return;
  view.sel = sel;
  sendSoon();
}
/** Marquee buttons on the host's phone until the returned function is called. on(id) runs when one is tapped. */
export function navBar(btns, on) {
  hook();
  const me = { btns, on };
  bar = me; sendBar();
  return () => { if (bar === me) { bar = null; sendBar(); } };
}
addEventListener("hashchange", () => { if (bar) { bar = null; sendBar(); } });
addEventListener("gamesroom:leave", () => { if (bar) { bar = null; sendBar(); } });

function key(k) {
  const t = document.activeElement || document.body;
  t.dispatchEvent(new KeyboardEvent("keydown", { key: k, code: k, bubbles: true, cancelable: true }));
}
function back() {
  const t = document.activeElement || document.body;
  const ev = new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true });
  t.dispatchEvent(ev);
  if (ev.defaultPrevented) return;
  if (document.querySelector(".pause-veil")) return;
  // Otherwise the header's back chevron: a game goes back to its hub, a hub to the table.
  const c = document.querySelector("a.hdr-close");
  const here = location.hash.replace(/^#\/?/, "");
  if (here && c) c.click();
}

function onMsg(e) {
  const { pid, msg } = e.detail || {};
  if (!msg || msg.t !== "nav-do") return;
  const d = driver();
  if (!d || d.pid !== pid) return;
  const a = msg.a;
  if (a === "bar") { if (bar) bar.on(String(msg.id)); return; }
  if (a === "key" && /^Arrow(Up|Down|Left|Right)$/.test(msg.k)) { key(msg.k); return; }
  if (a === "ok") { const t = document.activeElement; if (t && t !== document.body && typeof t.click === "function") t.click(); else key("Enter"); return; }
  if (handlers[a]) { handlers[a](msg); return; }
  if (a === "back") back();
}
