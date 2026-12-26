// The "Play together" panel on the home screen and the small room badge in the top bar.
import { badge, iconFor } from "./players.js";
import { h } from "./util.js";
import { party, serverAvailable, COLORS, joinHost } from "./party.js";

/* global qrcode */
export function qrSvg(text) {
  if (typeof qrcode !== "function") return null;
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `-2 -2 ${n + 4} ${n + 4}`);
  svg.setAttribute("class", "qr");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "QR code to join on your phone");
  svg.innerHTML = `<rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#111"/>`;
  return svg;
}

let qrLoaded;
export function loadQr() {
  qrLoaded ||= new Promise((res) => {
    const s = document.createElement("script");
    s.src = "/vendor/qrcode.js";
    s.onload = res; s.onerror = res;
    document.head.append(s);
  });
  return qrLoaded;
}

const PHONES_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="9" height="16" rx="2"/><path d="M6.5 17h2"/><path d="M15 7.5h4a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-4"/><path d="M17 17h1"/></svg>';

/**
 * Play together: one round button in the top bar (on every screen). It opens a room and drops down a small panel
 * with the room code, a QR code and who has joined. While a room is open the button shows the code and phone count.
 */
export function roomButton() {
  const wrap = h("div", { class: "room-menu" });
  const btn = h("button", { type: "button", class: "icon-btn room-btn", "aria-haspopup": "dialog", "aria-expanded": "false" });
  const pop = h("div", { class: "room-pop", role: "dialog", "aria-label": "Play together", hidden: true });
  wrap.append(btn, pop);
  let open = false;
  const paintBtn = () => {
    if (party.room) {
      const n = party.online().length;
      btn.className = "icon-btn room-btn live";
      btn.innerHTML = PHONES_ICON + `<span class="code">${party.room.code}</span><span class="n">${n}</span>`;
      btn.setAttribute("aria-label", `Room ${party.room.code}, ${n} phone${n === 1 ? "" : "s"} connected. Show how to join`);
      btn.title = `Room ${party.room.code}: join at ${joinHost()}/play`;
    } else {
      btn.className = "icon-btn room-btn";
      btn.innerHTML = PHONES_ICON + '<span class="lbl">Play on phones</span>';
      btn.setAttribute("aria-label", "Play together on phones");
      btn.title = "Play together on phones";
    }
  };
  const close = () => { open = false; pop.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  const renderPop = async () => {
    if (!party.room) {
      pop.replaceChildren(
        h("div", { class: "meta" }, "Play together"),
        h("p", { class: "explain" }, "Up to 8 players join on their phones with a room code."),
        h("button", { class: "btn secondary small", onclick: async (e) => {
          e.target.disabled = true; e.target.textContent = "Opening…";
          try { await party.start(); } catch { e.target.textContent = "Couldn't open a room. Try again"; e.target.disabled = false; return; }
          window.dispatchEvent(new Event("party:change"));
        } }, "Open a room"));
      return;
    }
    await loadQr();
    const room = party.room;
    const players = h("div", { class: "who-row" });
    const drawPlayers = () => players.replaceChildren(...(room.roster.length
      ? room.roster.map((p) => badge({ ...p, icon: iconFor(p), color: COLORS[p.slot % COLORS.length] }, p.online ? "in" : "away"))
      : [h("span", { class: "explain" }, "Nobody yet. Grab your phones!")]));
    drawPlayers();
    if (!room._popWatch) { room._popWatch = true; room.addEventListener("roster", () => { drawPlayers(); paintBtn(); }); }
    pop.replaceChildren(
      h("div", { class: "pop-join" },
        h("div", { class: "meta" }, "Scan to join on your phone"),
        qrSvg(party.joinUrl()),
        h("p", { class: "join-url" }, "or go to ", h("b", {}, `${joinHost()}/play`), " and enter"),
        h("div", { class: "room-code", "aria-label": "Room code " + room.code.split("").join(" ") }, room.code)),
      h("div", { class: "meta" }, "Players"),
      players,
      h("button", { class: "btn secondary small", onclick: () => { party.stop(); } }, "Close room"));
  };
  btn.onclick = async () => {
    if (open) return close();
    open = true; pop.hidden = false; btn.setAttribute("aria-expanded", "true");
    await renderPop();
    const f = pop.querySelector("button"); if (f) f.focus();
  };
  document.addEventListener("pointerdown", (e) => { if (open && !wrap.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (open && (e.key === "Escape" || e.key === "Backspace") && !/INPUT/.test(e.target.tagName)) { close(); btn.focus(); } });
  window.addEventListener("hashchange", close);
  window.addEventListener("party:change", () => { paintBtn(); if (open) renderPop(); });
  paintBtn();
  serverAvailable().then((ok) => { if (!ok) wrap.hidden = true; });
  return wrap;
}
