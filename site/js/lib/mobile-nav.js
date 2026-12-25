/* Phones (Kevin 2026-12-05): the header buttons fold into a hamburger menu, with The Games Room logo back at the top left.
   The buttons themselves stay the same elements (join room, full screen, sound, back); on a phone CSS turns
   .top-actions into a drop-down list and this module gives each button a written label. TV and desktop never see it. */
import { h } from "./util.js";

const MENU_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const CLOSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

function labelFor(el) {
  if (el.classList.contains("room-btn")) {
    const code = el.querySelector(".code");
    const n = el.querySelector(".n");
    return code ? `Room ${code.textContent} · ${n ? n.textContent : 0} joined` : "Play together";
  }
  if (el.classList.contains("sound-btn")) return el.getAttribute("aria-pressed") === "true" ? "Sound on" : "Sound off";
  if (el.classList.contains("fs-btn")) return el.getAttribute("aria-label") || "Full screen";
  if (el.classList.contains("hdr-close")) return document.body.classList.contains("hubpage") ? "Back to the table" : "Leave game";
  return el.getAttribute("title") || el.getAttribute("aria-label") || "";
}

const phoneQ = matchMedia("(max-width: 640px)");

export function mobileNav(topbar) {
  const actions = topbar.querySelector(".top-actions");
  const btn = h("button", { type: "button", class: "icon-btn menu-btn", "aria-label": "Menu", "aria-expanded": "false", "aria-controls": "top-actions" });
  actions.id = "top-actions";
  topbar.append(btn);
  const paint = () => {
    const open = document.body.classList.contains("nav-open");
    btn.innerHTML = open ? CLOSE_ICON : MENU_ICON;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Menu");
  };
  // The rows sit in one gold line box, so the first and last row on show get its rounded top and bottom.
  const edges = () => {
    const rows = [...actions.querySelectorAll(".icon-btn, .hdr-close")].filter((el) => el.getClientRects().length);
    for (const el of actions.querySelectorAll(".mrow-first, .mrow-last")) el.classList.remove("mrow-first", "mrow-last");
    rows[0]?.classList.add("mrow-first"); rows.at(-1)?.classList.add("mrow-last");
  };
  const set = (open) => { document.body.classList.toggle("nav-open", open); paint(); if (open) edges(); };
  btn.addEventListener("click", () => set(!document.body.classList.contains("nav-open")));
  // The menu now covers the screen, so a row that does its job (full screen, cast, leave...) closes it.
  // Sound flips in place and the room button opens its QR card, so those leave it open.
  actions.addEventListener("click", (e) => {
    const row = e.target.closest(".icon-btn, .hdr-close");
    if (row && !row.matches(".sound-btn, .room-btn") && phoneQ.matches) set(false);
  });
  // Close it on navigation, Escape, or a tap anywhere outside the header (the room's QR pop-up counts as inside).
  window.addEventListener("hashchange", () => set(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("nav-open")) set(false); });
  document.addEventListener("pointerdown", (e) => { if (document.body.classList.contains("nav-open") && !topbar.contains(e.target)) set(false); });

  // Written labels beside each icon, kept in step as the buttons repaint themselves (sound on/off, room code...).
  const relabel = () => {
    for (const el of actions.querySelectorAll(".icon-btn, .hdr-close")) {
      const t = labelFor(el);
      if (el.dataset.label !== t) el.dataset.label = t;
    }
  };
  new MutationObserver(relabel).observe(actions, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-label", "aria-pressed", "class"] });
  new MutationObserver(relabel).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  relabel();
  paint();

  // A swiped row of cards: the card that settles in the middle becomes the chosen one, so the caption follows it.
  const phone = matchMedia("(max-width: 640px)");
  let t = 0;
  document.addEventListener("scroll", (e) => {
    const row = e.target;
    if (!phone.matches || !(row instanceof Element) || !row.classList.contains("deal")) return;
    clearTimeout(t);
    t = setTimeout(() => {
      const mid = row.getBoundingClientRect().left + row.clientWidth / 2;
      let best = null, d = Infinity;
      for (const c of row.querySelectorAll(".pcard")) { const r = c.getBoundingClientRect(); const x = Math.abs(r.left + r.width / 2 - mid); if (x < d) { d = x; best = c; } }
      if (best && !best.classList.contains("sel")) best.dispatchEvent(new Event("mouseenter"));
    }, 120);
  }, true);
}
