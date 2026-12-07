// CAPITALISM event pages (Kevin 2026-12-06): every space that isn't a street gets its own full screen, like the
// For Sale / Rent Due pages. One entry per event in EVENTS below. Each page has the same three parts:
//   logo  - a flat lockup in the middle (icon the height of the text block, name, one small tagline)
//   card  - the card on the left (corner rule card, the Scandal card or the Insider Tip card)
//   doc   - a paper prop that springs up from the bottom (cheque, statement, envelope, case file, newspaper, demand)
// capitalism.js opens a page with evEvent(key, ctx) and stamps the result on the doc (CASHED, APPROVED, +$100K...).
// To restyle an event, change its entry here and its .cap-ed-<key> rules in css/capitalism.css. Nothing else.
import { icon, T, wrap, DEFS, GOLD, money, PAYDAY, BRIBE, LAWYER, SPACES } from "./capart.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const first = (p) => (p ? String(p.name).split(" ")[0] : "");
const NM = (c) => first(c.who).toUpperCase(); // "YOU" in solo
const space = (what) => SPACES.find((s) => s.what === what) || {};

/* ---------- the events ----------
   name:  lines of the logo name.  tag: the small line under it.  tone: the event's own colour (icon, tagline, card strip)
   icon:  a board icon (capart ICON key).  rules: lines on the left card.  status(ctx): the caption top right.
   doc(ctx): the HTML of the prop. Put the {STAMP} placeholder where the result stamp should land. */
export const EVENTS = {
  payday: {
    name: ["PAYDAY"], tag: "THE BIG MONEY", tone: "#5fc98d", icon: "pay2",
    rules: ["Pass it and collect", `${money(PAYDAY)}.`, "Land on it and frame", "the cheque."],
    status: (c) => `${NM(c)} GOT PAID`,
    doc: (c) => `<div class="cap-ed-cheque"><div class="cap-ed-row"><b>BANK OF GREEDWICH</b><span>No. ${String(1000 + (c.turn || 7) * 37).slice(-4)}</span></div>
      <div class="cap-ed-row cap-ed-pay"><span>PAY</span><i>${esc(c.who.name)}</i></div>
      <div class="cap-ed-row"><span class="cap-ed-words">Two hundred grand. Don't spend it all on one yacht.</span><div class="cap-lpamt">${money(PAYDAY)}</div></div>
      <div class="cap-ed-sign"><span>THE MANAGEMENT</span><svg viewBox="0 0 160 40"><path d="M4 30 q10 -26 20 -6 t18 -4 q8 -18 14 2 q6 14 16 -10 q6 -10 12 6 q8 18 22 -8 q6 -8 14 0 q10 8 36 -6" fill="none" stroke="#1a130a" stroke-width="2.2" stroke-linecap="round"/></svg></div>{STAMP}</div>`,
  },
  haven: {
    name: ["TAX HAVEN"], tag: "COLLECT THE POT", tone: "#46c2c6", icon: "palm",
    rules: ["Every tax, fine and", "bribe ends up here.", "First one to wash up", "takes the lot."],
    status: (c) => `${NM(c)} WASHED UP`,
    doc: (c) => `<div class="cap-ed-slip cap-ed-statement"><div class="cap-lphd">OFFSHORE ACCOUNT</div>
      <div class="cap-lpsmall">Registered on an island<br>you can't pronounce</div><div class="cap-lprule"></div>
      <div class="cap-lpsmall">BALANCE</div><div class="cap-lpamt">${money(c.amount || 0)}</div><div class="cap-lprule"></div>
      <div class="cap-lpsmall">Account holder: whoever gets here first</div>{STAMP}</div>`,
  },
  hall: {
    name: ["BRIBE", "CITY HALL"], tag: "PLANNING, SORTED", tone: GOLD, icon: "hall",
    rules: [`Slip them ${money(BRIBE)}`, "and a free luxury floor", "appears on a street", "you've gentrified."],
    status: (c) => `${NM(c)} AT CITY HALL`,
    doc: () => `<div class="cap-ed-envelope"><svg viewBox="0 0 440 300" class="cap-ed-flap"><path d="M0 0 L220 150 L440 0" fill="none" stroke="rgba(60,35,10,.35)" stroke-width="3"/></svg>
      <div class="cap-ed-scrawl">${money(BRIBE)}</div><div class="cap-ed-to">FOR THE PLANNING DEPT.<br>NO QUESTIONS</div>{STAMP}</div>`,
  },
  jail: {
    name: ["UNDER AUDIT"], tag: "LAWYER UP", tone: "#e0455a", icon: "glass",
    rules: ["Stuck here until you", `pay a lawyer ${money(LAWYER)}`, "or roll a double.", "Rent still rolls in."],
    status: (c) => `${NM(c) === "YOU" ? "YOU'RE" : NM(c) + " IS"} IN TROUBLE`,
    doc: (c) => `<div class="cap-ed-folder"><div class="cap-ed-tab">AUDIT FILE</div><div class="cap-ed-file">
      <div class="cap-ed-line"><span>SUBJECT</span><b>${esc(c.who.name)}</b></div>
      <div class="cap-ed-line"><span>CASE No.</span><b>GW-${String(4400 + (c.turn || 17) * 13).slice(-4)}</b></div>
      <div class="cap-ed-line"><span>CHARGE</span><b>${esc(c.why || "Getting caught")}</b></div>
      <div class="cap-ed-line"><span>BAIL</span><b>${money(LAWYER)} lawyer or a double</b></div>
      <div class="cap-ed-redact"></div><div class="cap-ed-redact short"></div></div>{STAMP}</div>`,
  },
  scandal: {
    name: ["SCANDAL"], tag: "THE GREEDWICH GAZETTE", tone: "#f2c230", icon: "paper",
    status: (c) => `${NM(c)} MADE THE NEWS`,
    doc: (c) => `<div class="cap-ed-paper"><div class="cap-ed-mast">The Greedwich Gazette</div><div class="cap-ed-strap"><span>EXCLUSIVE</span><span>TODAY · ${money(1)}</span></div>
      <div class="cap-ed-head">${c.card.head.map(esc).join("<br>")}</div>
      <div class="cap-ed-story"><div class="cap-ed-photo">${c.chip || ""}</div><div><b>${esc(c.who.name)}</b><p>${c.card.body.map(esc).join(" ")}</p></div></div>{STAMP}</div>`,
  },
  tip: {
    name: ["INSIDER TIP"], tag: "KEEP IT QUIET", tone: "#a98bf0", icon: "tip",
    status: (c) => `${NM(c)} GOT A TIP`,
    doc: (c) => `<div class="cap-ed-envelope cap-ed-white${c.secret ? "" : " open"}">${c.secret ? "" : `<div class="cap-ed-note"><b>${esc(c.tip.title)}</b><span>${c.tip.body.map(esc).join(" ")}</span></div>`}
      <div class="cap-ed-front"><svg viewBox="0 0 440 300" class="cap-ed-flap"><path d="M0 0 L220 150 L440 0" fill="none" stroke="rgba(60,35,10,.25)" stroke-width="3"/></svg>
      <div class="cap-ed-seal">$</div><div class="cap-ed-to">PRIVATE &amp; CONFIDENTIAL<br>FOR ${esc(NM(c))}'S EYES ONLY</div></div>{STAMP}</div>`,
  },
  tax: {
    name: (c) => wrap(c.space.name.toUpperCase(), 10), tag: "PAYABLE TO THE POT", tone: "#f08a3c", icon: "tax",
    rules: (c) => c.space.pct ? [`Lose ${c.space.pct}% of your cash.`, "It all goes into the", "Tax Haven pot."] : [`Pay ${money(c.space.amount)}.`, "It all goes into the", "Tax Haven pot."],
    status: (c) => `${NM(c)} GOT A LETTER`,
    doc: (c) => `<div class="cap-ed-slip cap-ed-demand"><div class="cap-lphd">FINAL DEMAND</div><div class="cap-lpsmall">Greedwich Revenue · ${esc(c.space.name)}</div><div class="cap-lprule"></div>
      <div class="cap-lpsmall">Amount due from ${esc(first(c.who))}</div><div class="cap-lpamt">${money(c.amount || 0)}</div><div class="cap-lprule"></div>
      <div class="cap-lpsmall">Into the Tax Haven pot.<br>Obviously.</div>{STAMP}</div>`,
  },
};

const pick = (v, c) => (typeof v === "function" ? v(c) : v);

/* ---------- logo lockup: icon as tall as the text block, close to the words (like the street logos) ---------- */
let cv;
function textW(t, font, ls) {
  try { cv = cv || document.createElement("canvas").getContext("2d"); cv.font = font; return cv.measureText(t).width + ls * t.length; }
  catch { return t.length * parseFloat(font.match(/(\d+)px/)[1]) * .72 + ls * t.length; }
}
export function eventLogo(key, c = {}) {
  const e = EVENTS[key], lines = pick(e.name, c), tag = pick(e.tag, c);
  const FS = 64, CAP = 46, LH = 62, TS = 21, PAD = 4;
  const nameW = Math.max(...lines.map((l) => textW(l, `800 ${FS}px "Open Sans"`, FS * .08)));
  const tagW = textW(tag, `700 ${TS}px "Open Sans"`, TS * .24);
  const blockH = CAP + (lines.length - 1) * LH + 14 + TS * .72;
  const s = blockH / 36, iw = 36 * s, gap = 22, tx = PAD + iw + gap;
  const W = tx + Math.max(nameW, tagW) + PAD, H = blockH + PAD * 2;
  let g = icon(e.icon, PAD + iw / 2, PAD + blockH / 2, s, 5.5 / s).replace(`stroke="${GOLD}"`, `stroke="${e.tone}"`);
  lines.forEach((l, j) => g += T(tx, PAD + CAP + j * LH, l, { a: "start", s: FS, w: 800, c: "#f4ecd8", ls: ".08em" }));
  g += T(tx, PAD + CAP + (lines.length - 1) * LH + 14 + TS * .72, tag, { a: "start", s: TS, w: 700, c: e.tone, ls: ".24em" });
  return `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" class="cap-edlogo">${g}</svg>`;
}

/* ---------- the rule card on the left (250 x 330, same frame as the deeds) ---------- */
export function eventCard(key, c = {}) {
  const e = EVENTS[key], w = 250, lines = pick(e.name, c), rules = pick(e.rules, c) || [];
  let g = `<rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="#0d0c0d"/><path d="M3 80 V16 Q3 3 16 3 H${w - 16} Q${w - 3} 3 ${w - 3} 16 V80 Z" fill="${e.tone}"/><rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="none" stroke="url(#capgd)" stroke-width="3"/>`;
  g += T(w / 2, lines.length > 1 ? 30 : 34, key === "tax" ? "TAX" : "GREEDWICH", { s: 10.5, w: 800, c: "#140f08", ls: ".26em" });
  const nm = lines.join(" ");
  g += T(w / 2, lines.length > 1 ? 56 : 58, nm, { s: nm.length > 16 ? 13 : 15, w: 800, c: "#140f08", ls: ".12em" });
  g += icon(e.icon, w / 2, 145, 2.3, 1.6).replace(`stroke="${GOLD}"`, `stroke="${e.tone}"`);
  rules.forEach((l, j) => g += T(w / 2, 214 + j * 20, l, { s: 13.5, w: j ? 400 : 700, op: j ? .8 : 1 }));
  g += `<path d="M20 296 H${w - 20}" stroke="${GOLD}" stroke-opacity=".35"/>` + T(w / 2, 316, pick(e.tag, c), { s: 10, w: 800, c: GOLD, ls: ".22em" });
  return `<svg class="cap-card" viewBox="0 0 ${w} 330">${DEFS}${g}</svg>`;
}

/* ---------- the prop: returns HTML; the stamp element replaces {STAMP} ---------- */
// newspaper fonts for the Gazette (Kevin): blackletter masthead, old-style serif headline
const PAPER_FONTS = "https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&display=swap";
function paperFonts() { try { if (!document.getElementById("capev-fonts")) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: PAPER_FONTS, id: "capev-fonts" })); } catch { /* no DOM */ } }
paperFonts();
export const eventDoc = (key, c = {}) => `<div class="cap-eddoc cap-ed-${key}"><div class="cap-edsway">${EVENTS[key].doc(c).replace("{STAMP}", '<div class="cap-lpstamp"></div>')}</div></div>`;
export const eventStatus = (key, c = {}) => EVENTS[key].status(c);

/* ---------- themed edges (Kevin 2026-12-07): the page keeps its green felt; things pile up round the EDGES only
   (notes for Payday, sand + flip flops + sunglasses for Tax Haven, receipts for Under Audit...), fading out before
   the middle, with the usual dark dim over them. One entry per event in EDGES. ---------- */
const seed = (n) => () => ((n = (n * 16807) % 2147483647) / 2147483647);
// n things round the edges: placed outside an ellipse round the middle, biggest in the corners
function edge(n, sym, R, { w, h, sc = [1, 1], rot = 180, inner = 1 } = {}) {
  let out = "", tries = 0;
  while (n > 0 && tries++ < n * 40) {
    const px = R() * 1720 - 60, py = R() * 1020 - 60, d = ((px - 800) / 690) ** 2 + ((py - 450) / 360) ** 2;
    if (d < inner) continue;
    const s = (sc[0] + R() * (sc[1] - sc[0])) * Math.min(1.25, .8 + (d - inner) * .25);
    out += `<use href="#${sym}" width="${w}" height="${h}" transform="translate(${px.toFixed(0)} ${py.toFixed(0)}) rotate(${((R() - .5) * rot).toFixed(0)}) scale(${s.toFixed(2)}) translate(${-w / 2} ${-h / 2})"/>`;
    n--;
  }
  return out;
}
const lines = (x, y0, n, gap, w, col, sw = 3) => Array.from({ length: n }, (_, j) => `<path d="M${x} ${y0 + j * gap} h${w * (j % 3 === 2 ? .6 : 1)}" stroke="${col}" stroke-width="${sw}"/>`).join("");
const SYM = {
  note: `<symbol id="e-note" viewBox="0 0 240 112"><rect x="2" y="2" width="236" height="108" rx="8" fill="#cfe5c4" stroke="#9fc49a" stroke-width="2"/><rect x="10" y="10" width="220" height="92" rx="5" fill="none" stroke="#2f7d55" stroke-width="3"/><ellipse cx="120" cy="56" rx="34" ry="36" fill="#2f7d55"/><text x="120" y="74" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="52" fill="#cfe5c4">$</text><text x="22" y="40" font-family="Arial" font-weight="700" font-size="24" fill="#2f7d55">200</text><text x="218" y="92" text-anchor="end" font-family="Arial" font-weight="700" font-size="24" fill="#2f7d55">200</text></symbol>`,
  sand: `<symbol id="e-sand" viewBox="0 0 400 260"><path d="M20 140 C40 40 160 10 230 40 C330 20 400 110 370 180 C350 250 200 260 120 240 C40 230 0 200 20 140Z" fill="#e7cf9a"/><g fill="#c9ad72">${Array.from({ length: 40 }, (_, i) => `<circle cx="${60 + (i * 53) % 290}" cy="${70 + (i * 37) % 150}" r="${1.5 + (i % 3)}"/>`).join("")}</g></symbol>`,
  flop: `<symbol id="e-flop" viewBox="0 0 120 240"><path d="M60 6 C100 6 112 50 108 100 C104 150 96 170 96 200 C96 228 80 236 60 236 C40 236 24 228 24 200 C24 170 14 150 12 100 C8 50 20 6 60 6Z" fill="#f05a7e" stroke="#c23a5e" stroke-width="4"/><path d="M60 64 L20 120 M60 64 L100 120" stroke="#fff3d6" stroke-width="12" stroke-linecap="round"/><circle cx="60" cy="64" r="9" fill="#fff3d6"/></symbol>`,
  flop2: `<symbol id="e-flop2" viewBox="0 0 120 240"><path d="M60 6 C100 6 112 50 108 100 C104 150 96 170 96 200 C96 228 80 236 60 236 C40 236 24 228 24 200 C24 170 14 150 12 100 C8 50 20 6 60 6Z" fill="#2fb7c9" stroke="#1d8796" stroke-width="4"/><path d="M60 64 L20 120 M60 64 L100 120" stroke="#ffd15c" stroke-width="12" stroke-linecap="round"/><circle cx="60" cy="64" r="9" fill="#ffd15c"/></symbol>`,
  shades: `<symbol id="e-shades" viewBox="0 0 260 110"><path d="M10 30 H250" stroke="#1a1a1a" stroke-width="10" stroke-linecap="round"/><path d="M18 30 h96 c0 40 -14 66 -48 66 c-34 0 -48 -26 -48 -66Z M146 30 h96 c0 40 -14 66 -48 66 c-34 0 -48 -26 -48 -66Z" fill="#1d1d24" stroke="#e2c07f" stroke-width="5"/><path d="M40 44 l24 -6 M168 44 l24 -6" stroke="#9ad7e8" stroke-width="6" stroke-linecap="round" opacity=".6"/></symbol>`,
  star: `<symbol id="e-star" viewBox="0 0 120 120"><path d="M60 6 L74 44 L114 46 L82 70 L94 110 L60 86 L26 110 L38 70 L6 46 L46 44Z" fill="#f08a3c" stroke="#c96a22" stroke-width="4" stroke-linejoin="round"/></symbol>`,
  drink: `<symbol id="e-drink" viewBox="0 0 140 220"><path d="M20 40 H120 L80 110 V180 H104 V194 H36 V180 H60 V110Z" fill="#bfeff0" fill-opacity=".85" stroke="#fff" stroke-width="4"/><path d="M34 56 H106 L80 100 H60Z" fill="#ff8a5c"/><path d="M96 40 L130 0" stroke="#7a4a20" stroke-width="5"/><path d="M98 6 q32 -12 46 14 q-24 -10 -46 -14Z" fill="#f05a7e"/></symbol>`,
  rc: `<symbol id="e-rc" viewBox="0 0 110 300"><path d="M0 0 H110 V290 l-9 10 -9 -10 -9 10 -9 -10 -9 10 -9 -10 -9 10 -9 -10 -9 10 -9 -10 -9 10 -10 -10 Z" fill="#f6f3ea" stroke="#d8d2c0" stroke-width="1.5"/><rect x="22" y="16" width="66" height="8" fill="#888"/>${lines(12, 44, 14, 15, 86, "#b9b2a0", 4)}<path d="M12 262 h86" stroke="#555" stroke-width="5"/></symbol>`,
  tx: `<symbol id="e-tx" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fbf8f0" stroke="#d6cfbd"/><rect x="18" y="18" width="110" height="14" fill="#c8243a"/>${lines(18, 80, 9, 18, 174, "#c9c1ad", 4)}<rect x="110" y="250" width="82" height="26" fill="none" stroke="#c8243a" stroke-width="3"/></symbol>`,
  np: `<symbol id="e-np" viewBox="0 0 300 400"><rect width="300" height="400" fill="#efe9da" stroke="#cfc6b0"/><rect x="16" y="14" width="268" height="26" fill="#2b2622"/><rect x="16" y="54" width="200" height="34" fill="#2b2622"/><rect x="16" y="96" width="150" height="34" fill="#2b2622"/><rect x="180" y="100" width="104" height="120" fill="#8d857a"/>${[16, 106].map((x) => lines(x, 150, 14, 14, 78, "#a8a090", 4)).join("")}<rect x="16" y="350" width="268" height="6" fill="#c8243a"/></symbol>`,
  env: `<symbol id="e-env" viewBox="0 0 220 150"><rect width="220" height="150" rx="6" fill="#f3ecdc" stroke="#d6cbb3"/><path d="M0 0 L110 76 L220 0" fill="none" stroke="#cbbf9f" stroke-width="3"/><circle cx="110" cy="76" r="18" fill="#6f4fd0"/></symbol>`,
  brown: `<symbol id="e-brown" viewBox="0 0 220 150"><rect width="220" height="150" rx="6" fill="#c69a5e" stroke="#9d7442"/><path d="M0 0 L110 76 L220 0" fill="none" stroke="#8a6434" stroke-width="3"/><text x="110" y="128" text-anchor="middle" font-family="Georgia,serif" font-size="34" fill="#3a2410">$50K</text></symbol>`,
  plan: `<symbol id="e-plan" viewBox="0 0 300 220"><rect width="300" height="220" fill="#2a64a8" stroke="#a9c8ef" stroke-width="3"/><g stroke="#cfe0f5" stroke-opacity=".3">${Array.from({ length: 14 }, (_, j) => `<path d="M${j * 22} 0 V220"/>`).join("")}${Array.from({ length: 10 }, (_, j) => `<path d="M0 ${j * 22} H300"/>`).join("")}</g><g fill="none" stroke="#eaf3ff" stroke-width="3"><rect x="40" y="70" width="70" height="130"/><rect x="130" y="30" width="60" height="170"/><rect x="210" y="100" width="56" height="100"/><path d="M130 30 l30 -24 l30 24"/></g></symbol>`,
  stamp: `<symbol id="e-stamp" viewBox="0 0 140 140"><rect x="10" y="10" width="120" height="120" rx="12" fill="none" stroke="#c8243a" stroke-width="7"/><text x="70" y="82" text-anchor="middle" font-family="Open Sans,Arial" font-weight="800" font-size="24" fill="#c8243a" letter-spacing="2">PAID</text></symbol>`,
};
export const EDGES = {
  payday: (R) => [["note"], edge(150, "e-note", R, { w: 240, h: 112, sc: [.8, 1.1], rot: 360 })],
  haven: (R) => [["sand", "flop", "flop2", "shades", "star", "drink"], edge(26, "e-sand", R, { w: 400, h: 260, sc: [1, 1.5], rot: 60, inner: 1.15 }) + edge(7, "e-flop", R, { w: 120, h: 240, sc: [.8, 1], rot: 360, inner: 1.2 }) + edge(5, "e-flop2", R, { w: 120, h: 240, sc: [.8, 1], rot: 360, inner: 1.2 }) + edge(6, "e-shades", R, { w: 260, h: 110, sc: [.7, .9], rot: 80, inner: 1.2 }) + edge(7, "e-star", R, { w: 120, h: 120, sc: [.6, .9], rot: 360, inner: 1.2 }) + edge(3, "e-drink", R, { w: 140, h: 220, sc: [.8, 1], rot: 30, inner: 1.3 })],
  hall: (R) => [["plan", "brown"], edge(30, "e-plan", R, { w: 300, h: 220, sc: [.8, 1.1], rot: 70 }) + edge(34, "e-brown", R, { w: 220, h: 150, sc: [.8, 1.1], rot: 80, inner: 1.1 })],
  jail: (R) => [["rc"], edge(200, "e-rc", R, { w: 110, h: 300, sc: [.75, 1.15], rot: 140 })],
  tax: (R) => [["tx", "stamp"], edge(80, "e-tx", R, { w: 210, h: 297, sc: [.8, 1.1], rot: 80 }) + edge(10, "e-stamp", R, { w: 140, h: 140, sc: [.7, .9], rot: 60, inner: 1.2 })],
  scandal: (R) => [["np"], edge(50, "e-np", R, { w: 300, h: 400, sc: [.8, 1.15], rot: 90 })],
  tip: (R) => [["env"], edge(70, "e-env", R, { w: 220, h: 150, sc: [.7, 1.05], rot: 100 })],
};
export const eventBg = (key) => {
  const f = EDGES[key]; if (!f) return "";
  const [syms, body] = f(seed(key.length * 977 + 13));
  return `<svg class="cap-evbg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${syms.map((s) => SYM[s]).join("")}
    <radialGradient id="e-fade" cx="50%" cy="50%" r="62%"><stop offset=".55" stop-color="#000"/><stop offset=".8" stop-color="#fff"/></radialGradient><mask id="e-mask"><rect width="1600" height="900" fill="url(#e-fade)"/></mask></defs>
    <g mask="url(#e-mask)">${body}</g></svg>`;
};
