// The "Play together" panel on the home screen and the small room badge in the top bar.
import { h } from "./util.js";
import { party, serverAvailable, COLORS } from "./party.js";

/* global qrcode */
function qrSvg(text) {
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
function loadQr() {
  qrLoaded ||= new Promise((res) => {
    const s = document.createElement("script");
    s.src = "/vendor/qrcode.js";
    s.onload = res; s.onerror = res;
    document.head.append(s);
  });
  return qrLoaded;
}

/** Home screen panel. */
export function lobbyPanel() {
  const box = h("section", { class: "panel lobby" });
  const render = async () => {
    if (!(await serverAvailable())) { box.remove(); return; }
    if (!party.room) {
      box.replaceChildren(
        h("div", { class: "lobby-copy" },
          h("div", { class: "meta" }, "Play together"),
          h("h2", {}, "Use your phones as controllers"),
          h("p", { class: "explain" }, "Open a room, then everyone joins on their phone with the room code. Up to 8 players, and every game works with phones.")),
        h("div", { class: "btn-row" }, h("button", { class: "btn", onclick: async (e) => {
          e.target.disabled = true; e.target.textContent = "Opening…";
          try { await party.start(); } catch (err) { e.target.textContent = "Couldn't open a room. Try again"; e.target.disabled = false; return; }
          window.dispatchEvent(new Event("party:change"));
        } }, "📱 Open a room")));
      return;
    }
    await loadQr();
    const room = party.room;
    const url = party.joinUrl();
    const players = h("div", { class: "who-row big" });
    const drawPlayers = () => players.replaceChildren(...(room.roster.length
      ? room.roster.map((p) => h("span", { class: "who" + (p.online ? " in" : " away"), style: { "--c": `var(${COLORS[p.slot % COLORS.length]})` } },
          p.name, p.online ? null : " (away)"))
      : [h("span", { class: "explain" }, "Nobody yet. Grab your phones!")]));
    drawPlayers();
    room.addEventListener("roster", drawPlayers);
    box.replaceChildren(
      h("div", { class: "lobby-join" },
        h("div", {},
          h("div", { class: "meta" }, "Join on your phone"),
          h("p", { class: "join-url" }, `Go to ${location.host}/play`),
          h("div", { class: "meta" }, "Room code"),
          h("div", { class: "room-code", "aria-label": "Room code " + room.code.split("").join(" ") }, room.code)),
        h("div", { class: "qr-wrap" }, qrSvg(url), h("span", { class: "explain small" }, "or scan"))),
      h("div", {},
        h("div", { class: "meta" }, "Players"),
        players,
        h("div", { class: "btn-row" },
          h("button", { class: "btn secondary", onclick: () => { party.stop(); } }, "Close room"))));
  };
  render();
  window.addEventListener("party:change", render);
  window.addEventListener("hashchange", () => window.removeEventListener("party:change", render), { once: true });
  return box;
}

/** Small badge in the top bar while a room is open, on every screen. */
export function roomBadge(el) {
  const draw = () => {
    if (!party.room) { el.hidden = true; return; }
    el.hidden = false;
    const n = party.online().length;
    el.replaceChildren(h("span", { class: "code" }, party.room.code), h("span", {}, `📱 ${n}`));
    el.title = `Room ${party.room.code}: ${n} phone${n === 1 ? "" : "s"} connected. Join at ${location.host}/play`;
  };
  window.addEventListener("party:change", () => {
    draw();
    if (party.room && !party.room._badge) { party.room._badge = true; party.room.addEventListener("roster", draw); }
  });
  draw();
}
