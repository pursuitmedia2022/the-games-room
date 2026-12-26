// Phone remote, phone side (Kevin 2026-12-16, concept B "The Mirror"). The TV's menus show on every phone; the host's
// phone (lib/remote.js decides who) swipes the same court cards, picks the subject, presses START, NEXT and PLAY AGAIN,
// and has a small remote (arrows, OK, Back) for any TV screen that isn't mirrored. Every button is a marquee (.mq).
import { h } from "../lib/util.js";
import { HUBS, tableOn } from "../games/hubs.js";
import { GAMES } from "../games/index.js";
import { homeCards, hubCards } from "../lib/menucards.js";
import { SUBJECTS, subjectChipSvg } from "../data/subjects.js";
import { lobbyLogo } from "../lib/logofx.js";
import { SIGN } from "../lib/welcome.js";
import { playersBadge } from "../lib/badges.js";

let io = null;            // { screen, send, me, buzz }
let drv = { driver: "", dname: "" };
let cur = null;           // the mirrored view on screen: { key, el, follow(sel) }

export function remoteInit(api) { io = api; }
const isHost = () => !!(io && io.me() && drv.driver && io.me().pid === drv.driver);
const act = (a, extra = {}) => { io.buzz(12); io.send({ t: "nav-do", a, ...extra }); };
const htmlEl = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const mq = (label, on, cls = "") => h("button", { type: "button", class: "btn mq rm-mq " + cls, onclick: on }, label);
const BACK = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const RESTART = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAD = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>';

/** Who the host is changed (or a view arrived): repaint the bits that depend on it. */
export function navDriver(m) {
  drv = { driver: m.driver || "", dname: m.dname || "" };
  document.body.classList.toggle("rm-host", isHost());
  remoteBtn();
  if (cur && cur.el.isConnected) cur.host();
  if (!isHost()) navBar({ btns: [] });
}

/** A mirrored TV screen arrived. */
export function navMsg(m) {
  navDriver(m);
  const key = m.v + ":" + (m.hub || "") + ":" + (m.game || "") + ":" + (m.title || "") + ":" + (m.resume ? 1 : 0);
  if (cur && cur.key === key && cur.el.isConnected) { cur.follow(m.sel); return; }
  const v = m.v === "home" || m.v === "hub" ? cardsView(m) : m.v === "lobby" ? lobbyView(m) : tvView(m);
  if (!v) return;
  cur = { key, ...v };
  io.screen(v.el);
  requestAnimationFrame(() => v.follow(m.sel, true));
  cur.host();
}

const who = () => h("div", { class: "rm-who" }, drv.dname ? `${drv.dname} is picking` : "Pick on the TV");

/* ---------- home table + hub pages: one sideways row of the real court cards ---------- */
function cardsView(m) {
  const hub = m.v === "hub" ? HUBS.find((x) => x.id === m.hub) : null;
  if (m.v === "hub" && !hub) return null;
  tableOn(!m.nocasino); // the TV says whether the casino games are put away
  const cards = hub ? hubCards(hub) : homeCards();
  cards.forEach((c) => { c.classList.remove("down"); c.removeAttribute("href"); c.tabIndex = -1; });
  const row = h("div", { class: "rm-row" }, h("div", { class: "rm-pad-l" }), ...cards, h("div", { class: "rm-pad-r" }));
  const dots = h("div", { class: "rm-dots" }, cards.map(() => h("i")));
  const cap = h("div", { class: "rm-cap" });
  const open = mq("Open", () => act("open", { id: selId }));
  const foot = h("div", { class: "rm-foot" });
  let head;
  if (hub) {
    head = h("div", { class: "rm-head" },
      h("button", { type: "button", class: "rm-back", "aria-label": "Back to the table", html: BACK, onclick: () => act("back") }),
      h("img", { class: "rm-hublogo", src: hub.logo, alt: hub.name }));
  } else {
    head = h("div", { class: "rm-head" }, h("div", { class: "rm-sign", role: "img", "aria-label": "Welcome to the Fabulous Games Room",
      html: SIGN.replace('viewBox="0 0 980 760"', 'viewBox="10 0 960 630"') }));
  }
  const el = h("div", { class: "rm-view rm-cards" + (hub ? " hub" : "") }, head, row, dots, cap, foot);
  let selId = "", touched = 0, settle = 0;
  const mark = (c) => {
    selId = c.dataset.id;
    cards.forEach((x, i) => { x.classList.toggle("sel", x === c); dots.children[i].classList.toggle("on", x === c); });
    const badges = [];
    if (c.dataset.games) badges.push(h("span", { class: "pbadge" }, h("b", {}, `${c.dataset.games} games`)));
    if (c.dataset.players) badges.push(playersBadge(c.dataset.players));
    if (c.dataset.adult) badges.push(h("span", { class: "pbadge adult" }, h("b", {}, "18+")));
    cap.replaceChildren(h("div", { class: "rm-title" }, (c.dataset.title || "").split(" · ")[0]), h("div", { class: "rm-badges" }, badges));
    open.disabled = c.classList.contains("soon");
    open.textContent = c.classList.contains("soon") ? "Coming soon" : "Open";
  };
  const centred = () => {
    const mid = row.scrollLeft + row.clientWidth / 2;
    let best = cards[0], d = Infinity;
    for (const c of cards) { const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (x < d) { d = x; best = c; } }
    return best;
  };
  const scrollTo = (c, smooth) => row.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - row.clientWidth / 2, behavior: smooth ? "smooth" : "auto" });
  row.addEventListener("scroll", () => {
    if (!isHost()) return;
    touched = Date.now();
    const c = centred();
    if (c.dataset.id !== selId) { mark(c); io.buzz(6); }
    clearTimeout(settle);
    settle = setTimeout(() => act("sel", { id: selId }), 90);
  }, { passive: true });
  cards.forEach((c) => c.addEventListener("click", (e) => {
    e.preventDefault();
    if (!isHost()) return;
    if (c.dataset.id === selId) { if (!c.classList.contains("soon")) act("open", { id: selId }); }
    else scrollTo(c, true);
  }));
  return {
    el,
    follow(sel, now) {
      const c = cards.find((x) => x.dataset.id === sel) || cards[0];
      if (isHost() && !now && Date.now() - touched < 900) return; // don't fight the host's own swipe
      mark(c);
      scrollTo(c, !now);
    },
    host() {
      row.classList.toggle("locked", !isHost());
      foot.replaceChildren(isHost() ? open : who());
    },
  };
}

/* ---------- a game's lobby: subject chips, START / RESUME and How to play ---------- */
function lobbyView(m) {
  const game = GAMES.find((g) => g.id === m.game);
  if (!game) return null;
  const logo = game.logo ? htmlEl(lobbyLogo(game.logo, game.name, "rm-logo")) : h("h2", { class: "rm-gname" }, game.name);
  let sel = m.sel || "mixed";
  const chips = m.subjects ? h("div", { class: "rm-subjects" }, SUBJECTS.map((s) => {
    const b = h("button", { type: "button", class: "rm-subj", "aria-label": s.name, "data-id": s.id, html: subjectChipSvg(s.id),
      onclick: () => { if (!isHost()) return; paint(s.id); act("subj", { id: s.id }); } });
    return b;
  })) : null;
  const name = h("div", { class: "rm-subjname" });
  const paint = (id) => {
    sel = id;
    chips?.querySelectorAll(".rm-subj").forEach((b) => b.classList.toggle("on", b.dataset.id === id));
    name.textContent = (SUBJECTS.find((s) => s.id === id) || {}).name || "";
  };
  const foot = h("div", { class: "rm-foot" });
  const btns = h("div", { class: "rm-btns" },
    mq(m.resume ? "Resume" : "Start", () => act("start")),
    m.resume ? h("button", { type: "button", class: "rm-round", "aria-label": "Start a new game", html: RESTART, onclick: () => act("restart") }) : null,
    h("button", { type: "button", class: "rm-round", "aria-label": "How to play", onclick: () => act("howto") }, "?"));
  const el = h("div", { class: "rm-view rm-lobby" },
    h("div", { class: "rm-head" }, h("button", { type: "button", class: "rm-back", "aria-label": "Back", html: BACK, onclick: () => act("back") }), logo),
    m.subjects ? h("div", { class: "rm-lbl" }, "Pick a subject") : h("div", { class: "rm-lbl" }, "Ready?"),
    chips, m.subjects ? name : null,
    m.extra ? h("p", { class: "rm-note" }, "More options are on the TV. Use the remote button at the top to reach them.") : null,
    foot);
  return {
    el,
    follow(id) { paint(id || sel); },
    host() {
      el.classList.toggle("locked", !isHost());
      el.querySelector(".rm-back").hidden = !isHost();
      foot.replaceChildren(isHost() ? btns : who());
    },
  };
}

/* ---------- any other TV screen: what's on, and the remote for the host ---------- */
function tvView(m) {
  const game = m.game && GAMES.find((g) => g.id === m.game);
  const logo = game && game.logo ? htmlEl(lobbyLogo(game.logo, game.name, "rm-logo")) : null;
  const pad = h("div", { class: "rm-inline" });
  const el = h("div", { class: "rm-view rm-tv" }, logo, h("p", { class: "wait-text" }, logo ? (m.sub || "") : (m.title || "")),
    !logo && m.sub ? h("p", { class: "explain" }, m.sub) : null, pad);
  return { el, follow() {}, host() { pad.replaceChildren(...(isHost() ? [remotePad()] : [])); } };
}

/** Add the remote under whatever the host's phone is showing (e.g. a game's own setup screen on the TV). */
export function hostPad() {
  const w = document.querySelector("#pad .wait");
  if (!w || !isHost() || w.querySelector(".rm-remote")) return;
  w.append(h("div", { class: "rm-inline" }, remotePad()));
}

/* ---------- the remote: arrows, OK and Back ---------- */
function remotePad() {
  const arrow = (k, cls, label) => h("button", { type: "button", class: "rm-key " + cls, "aria-label": label, onclick: () => act("key", { k }) },
    htmlEl(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 14l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`));
  return h("div", { class: "rm-remote" },
    h("div", { class: "rm-dpad" },
      arrow("ArrowUp", "up", "Up"), arrow("ArrowLeft", "left", "Left"),
      h("button", { type: "button", class: "rm-key ok", "aria-label": "OK", onclick: () => act("ok") }, "OK"),
      arrow("ArrowRight", "right", "Right"), arrow("ArrowDown", "down", "Down")),
    mq("Back", () => act("back"), "rm-backbtn"));
}
let sheet = null;
function openRemote() {
  if (sheet) return;
  const close = () => { sheet?.remove(); sheet = null; };
  sheet = h("div", { class: "menu-sheet rm-sheet", role: "dialog", "aria-label": "TV remote", onclick: (e) => { if (e.target === sheet) close(); } },
    h("div", { class: "menu-card" }, h("div", { class: "rm-lbl" }, "TV remote"), remotePad(), mq("Close", close)));
  document.body.append(sheet);
}
let fab = null;
function remoteBtn() {
  if (!fab) {
    fab = h("button", { type: "button", class: "rm-fab", "aria-label": "TV remote", title: "TV remote", html: PAD, onclick: openRemote });
    const top = document.querySelector(".phone-top");
    top && top.querySelector("#me") ? top.insertBefore(fab, top.querySelector("#me")) : document.body.append(fab);
  }
  fab.hidden = !isHost();
  if (!isHost() && sheet) { sheet.remove(); sheet = null; }
}

/* ---------- marquee buttons along the bottom of the host's phone (Next, Play again, Other games) ---------- */
let barEl = null;
export function navBar(m) {
  const btns = (m.btns || []).filter((b) => b && b.id);
  if (!btns.length || !isHost()) { barEl?.remove(); barEl = null; document.body.classList.remove("rm-barred"); return; }
  if (!barEl) { barEl = h("div", { class: "rm-bar" }); document.body.append(barEl); }
  barEl.replaceChildren(...btns.map((b, i) => mq(b.label, (e) => { e.currentTarget.disabled = true; act("bar", { id: b.id }); }, i ? "alt" : "")));
  document.body.classList.add("rm-barred");
}
