// The join plaque (Kevin 2026-12-07): a black art-deco casino plaque at the bottom centre of the home and hub tables with the
// room's QR code and 4-letter code, a red deco plaque peeking out from under it. The menu opens a room quietly so phones can
// join straight away, and that room carries on into whichever game is picked. Players' chips sit left and right of it.
// Mock + screenshots: tools/plaque/plaque.cjs (MODE=centre V=A).
import { party, serverAvailable } from "./party.js";
import { tableDeco } from "./table.js";

const W = 340, H = 220, G = "#dcbd7a";
const SITE = "https://www.thegamesroom.online";
/* global qrcode */
let qrLoaded;
const loadQr = () => (qrLoaded ||= new Promise((res) => {
  if (typeof qrcode === "function") return res();
  const s = document.createElement("script"); s.src = "/vendor/qrcode.js"; s.onload = res; s.onerror = res; document.head.append(s);
}));

function frame(body, dark, inner) {
  const L = (d, w = 1.6, o = 1) => `<path d="${d}" fill="none" stroke="${G}" stroke-width="${w}" opacity="${o}"/>`;
  let s = `<rect x="2" y="9" width="${W - 4}" height="${H - 4}" rx="20" fill="${dark}"/><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="20" fill="${body}"/>`;
  s += `<rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="12" fill="none" stroke="${G}" stroke-width="2"/><rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="8" fill="none" stroke="${G}" stroke-width="1"/>`;
  s += L(`M18 18L120 ${H / 2}L18 ${H - 18}M${W - 18} 18L${W - 120} ${H / 2}L${W - 18} ${H - 18}`);
  s += L(`M60 18L${W / 2} 70L${W - 60} 18M60 ${H - 18}L${W / 2} ${H - 70}L${W - 60} ${H - 18}`);
  for (let i = 0; i < 5; i++) { const k = i * 7; s += L(`M${70 - k} ${H / 2}L${110 - k * .3} ${60 - k}H${W - 110 + k * .3}L${W - 70 + k} ${H / 2}L${W - 110 + k * .3} ${H - 60 + k}H${110 - k * .3}Z`, .9, .75); }
  return `<svg viewBox="0 0 ${W} ${H + 8}" aria-hidden="true">${s}${inner}</svg>`;
}
const UNDER = frame("#b3202c", "#7a141c", `<rect x="${W / 2 - 92}" y="${H / 2 - 24}" width="184" height="48" fill="#b3202c" stroke="${G}" stroke-width="2"/><text x="${W / 2}" y="${H / 2 + 10}" text-anchor="middle" font-family="Open Sans, sans-serif" font-weight="800" font-size="28" letter-spacing="4" fill="${G}">5,000</text>`);
function top(code, url) {
  const qr = qrcode(0, "M"); qr.addData(url); qr.make();
  const n = qr.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  const t = (y, size, w, ls, fill, txt) => `<text x="${W / 2 + 66}" y="${y}" text-anchor="middle" font-family="Open Sans, sans-serif" font-weight="${w}" font-size="${size}" letter-spacing="${ls}" fill="${fill}">${txt}</text>`;
  return frame("#15161c", "#050506", `<rect x="${W / 2 - 140}" y="${H / 2 - 72}" width="280" height="144" rx="4" fill="#15161c" stroke="${G}" stroke-width="2"/>
    <rect x="${W / 2 - 134}" y="${H / 2 - 64}" width="128" height="128" rx="6" fill="#fff"/><g transform="translate(${W / 2 - 128} ${H / 2 - 58}) scale(${116 / n})" shape-rendering="crispEdges"><path d="${d}" fill="#111"/></g>
    ${t(H / 2 - 24, 11, 700, 3, G, "SCAN TO JOIN")}${t(H / 2 + 16, 33, 800, 3, "#f0d58a", code)}${t(H / 2 + 42, 9.5, 600, 0, G, "thegamesroom.online/play")}`);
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
      el.innerHTML = `<div class="jp-under">${UNDER}</div><div class="jp-top">${top(room.code, `${SITE}/play?code=${room.code}`)}</div>`;
      el.setAttribute("aria-label", `Scan to join on your phone, or go to thegamesroom.online/play and enter ${room.code.split("").join(" ")}`);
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
