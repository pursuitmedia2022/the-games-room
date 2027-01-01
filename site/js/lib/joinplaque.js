// The join plaque (Kevin 2026-12-07): a black lacquer casino plaque at the bottom centre of the home and hub tables with the
// room's QR code and 4-letter code, a red one peeking out from under it. The menu opens a room quietly so phones can
// join straight away, and that room carries on into whichever game is picked. Players' chips sit left and right of it.
import { party, serverAvailable, joinHost, joinOrigin } from "./party.js";
import { tableDeco } from "./table.js";
/* global qrcode */
let qrLoaded;
const loadQr = () => (qrLoaded ||= new Promise((res) => {
  if (typeof qrcode === "function") return res();
  const s = document.createElement("script"); s.src = "/vendor/qrcode.js"; s.onload = res; s.onerror = res; document.head.append(s);
}));

// The two plaques are pictures (black lacquer with small gold sunbursts, red under it: Kevin's pick, 2026-12-28), made by
// tools/plaque/luxe (calmline). Only the room's QR code and letters are drawn here, on the top one's ivory tile and black panel.
const pic = (k) => `<img src="/brand/plaque/gatsby-${k}.webp" alt="" draggable="false">`;
function print(code, url) {
  const qr = qrcode(0, "M"); qr.addData(url); qr.make();
  const n = qr.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1.04v1.04h-1.04z`; // a hair over, so no seams show on the tilted plaque
  const t = (y, size, w, ls, fill, txt) => `<text x="${239.5 + ls / 2}" y="${y}" text-anchor="middle" font-family="Open Sans, sans-serif" font-weight="${w}" font-size="${size}" letter-spacing="${ls}" fill="${fill}">${txt}</text>`;
  return `<svg viewBox="0 0 356 232" aria-hidden="true"><defs><linearGradient id="jpgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".48" stop-color="#f6cf78"/><stop offset=".52" stop-color="#e0a63f"/><stop offset="1" stop-color="#ffe39a"/></linearGradient></defs>
    <g transform="translate(8 7.4) scale(1 .961)"><g transform="translate(45 52) scale(${116 / n})"><path d="${d}" fill="#101010"/></g>
    ${t(82, 12, 800, 1.6, "#f3d592", "SCAN TO JOIN")}${t(122, 35, 800, 1.5, "url(#jpgold)", code)}${t(145, 9.2, 700, 0, "#f3d592", `${joinHost().replace(/^www\./, "")}/play`)}</g></svg>`;
}

export function joinPlaque() {
  const deco = tableDeco();
  const el = document.createElement("div");
  el.className = "jplaque"; el.hidden = true;
  el.setAttribute("role", "img");
  deco.append(el);
  let shown = "";
  const paint = async () => {
    const room = party.room;
    if (!room || !room.code) { el.hidden = true; shown = ""; document.body.classList.remove("has-plaque"); return; }
    if (shown !== room.code) {
      await loadQr();
      if (typeof qrcode !== "function") return;
      shown = room.code;
      el.innerHTML = `<div class="jp-under">${pic("under")}</div><div class="jp-top">${pic("top")}${print(room.code, `${joinOrigin()}/play?code=${room.code}`)}</div>`;
      el.setAttribute("aria-label", `Scan to join on your phone, or go to ${joinHost().replace(/^www\./, "")}/play and enter ${room.code.split("").join(" ")}`);
    }
    el.hidden = false;
    document.body.classList.add("has-plaque");
  };
  window.addEventListener("party:change", paint);
  paint();
}

/** On the home and hub tables: open a room quietly (when the server is there) so the plaque has a code to show. */
let opening = false;
export async function ensureRoom() {
  if (party.room || opening || window.matchMedia("(max-width: 760px)").matches) return;
  if (!(await serverAvailable())) return;
  opening = true;
  try { await party.start(); window.dispatchEvent(new Event("party:change")); } catch { /* try again next menu */ } finally { opening = false; }
}
