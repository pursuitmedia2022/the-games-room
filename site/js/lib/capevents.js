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
    doc: (c) => `<div class="cap-ed-paper"><div class="cap-ed-mast">THE GREEDWICH GAZETTE</div><div class="cap-ed-strap"><span>EXCLUSIVE</span><span>TODAY · ${money(1)}</span></div>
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
export const eventDoc = (key, c = {}) => `<div class="cap-eddoc cap-ed-${key}"><div class="cap-edsway">${EVENTS[key].doc(c).replace("{STAMP}", '<div class="cap-lpstamp"></div>')}</div></div>`;
export const eventStatus = (key, c = {}) => EVENTS[key].status(c);

/* ---------- themed backgrounds (Kevin 2026-12-07 concept): a picture under the usual dark dim. One per event. ---------- */
const seed = (n) => () => ((n = (n * 16807) % 2147483647) / 2147483647);
const scatter = (n, sym, R, { w, h, sc = [1, 1], rot = 180 } = {}) => Array.from({ length: n }, () =>
  `<use href="#${sym}" width="${w}" height="${h}" transform="translate(${(R() * 1760 - 80).toFixed(0)} ${(R() * 1060 - 80).toFixed(0)}) rotate(${((R() - .5) * rot).toFixed(0)}) scale(${(sc[0] + R() * (sc[1] - sc[0])).toFixed(2)}) translate(${-w / 2} ${-h / 2})"/>`).join("");
const NOTE_SYM = `<symbol id="bgnote" viewBox="0 0 240 112" width="240" height="112"><rect x="2" y="2" width="236" height="108" rx="8" fill="#cfe5c4" stroke="#9fc49a" stroke-width="2"/><rect x="10" y="10" width="220" height="92" rx="5" fill="none" stroke="#2f7d55" stroke-width="3"/><ellipse cx="120" cy="56" rx="34" ry="36" fill="#2f7d55"/><text x="120" y="74" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="52" fill="#cfe5c4">$</text><text x="22" y="40" font-family="Arial" font-weight="700" font-size="24" fill="#2f7d55">200</text><text x="218" y="92" text-anchor="end" font-family="Arial" font-weight="700" font-size="24" fill="#2f7d55">200</text></symbol>`;
const lines = (x, y0, n, gap, w, col, sw = 3) => Array.from({ length: n }, (_, j) => `<path d="M${x} ${y0 + j * gap} h${w * (j % 3 === 2 ? .6 : 1)}" stroke="${col}" stroke-width="${sw}"/>`).join("");
export const BACKGROUNDS = {
  payday: (R) => `<defs>${NOTE_SYM}</defs><rect width="1600" height="900" fill="#173a26"/>${scatter(230, "bgnote", R, { w: 240, h: 112, sc: [.8, 1.15], rot: 360 })}`,
  haven: (R) => `<defs><linearGradient id="bgsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fc4c4"/><stop offset=".5" stop-color="#138a9e"/><stop offset="1" stop-color="#0b4f6e"/></linearGradient></defs><rect width="1600" height="900" fill="url(#bgsea)"/>
    ${Array.from({ length: 70 }, (_, j) => { const y = (j * 13 + R() * 10).toFixed(0), a = 6 + R() * 10, o = R() * 200; let d = `M${-o} ${y}`; for (let x = -o; x < 1700; x += 80) d += ` q20 ${-a} 40 0 t40 0`; return `<path d="${d}" fill="none" stroke="#bff3ee" stroke-opacity="${(.12 + R() * .3).toFixed(2)}" stroke-width="${(2 + R() * 3).toFixed(1)}"/>`; }).join("")}
    ${Array.from({ length: 90 }, () => `<ellipse cx="${(R() * 1600).toFixed(0)}" cy="${(R() * 900).toFixed(0)}" rx="${(4 + R() * 14).toFixed(0)}" ry="2" fill="#fff" opacity="${(.2 + R() * .5).toFixed(2)}"/>`).join("")}`,
  jail: (R) => `<defs><symbol id="bgrc" viewBox="0 0 110 300" width="110" height="300"><path d="M0 0 H110 V290 l-9 10 -9 -10 -9 10 -9 -10 -9 10 -9 -10 -9 10 -9 -10 -9 10 -9 -10 -9 10 -10 -10 Z" fill="#f6f3ea" stroke="#d8d2c0" stroke-width="1.5"/>
    <rect x="22" y="16" width="66" height="8" fill="#888"/>${lines(12, 44, 14, 15, 86, "#b9b2a0", 4)}<path d="M12 262 h86" stroke="#555" stroke-width="5"/><path d="M60 278 h38" stroke="#555" stroke-width="5"/></symbol></defs>
    <rect width="1600" height="900" fill="#e9e4d6"/>${scatter(170, "bgrc", R, { w: 110, h: 300, sc: [.75, 1.2], rot: 120 })}`,
  hall: (R) => `<rect width="1600" height="900" fill="#1f4e86"/><g stroke="#cfe0f5" stroke-opacity=".18">${Array.from({ length: 41 }, (_, j) => `<path d="M${j * 40} 0 V900"/>`).join("")}${Array.from({ length: 23 }, (_, j) => `<path d="M0 ${j * 40} H1600"/>`).join("")}</g>
    <g fill="none" stroke="#e8f1fb" stroke-opacity=".7" stroke-width="3">${Array.from({ length: 6 }, (_, k) => { const x = 60 + k * 270, w = 200 + R() * 40, hh = 260 + R() * 420, y = 860 - hh; return `<rect x="${x}" y="${y}" width="${w}" height="${hh}"/>${Array.from({ length: Math.floor(hh / 60) }, (_, r) => `<path d="M${x} ${y + 60 * r + 60} h${w}" stroke-opacity=".4"/>`).join("")}<path d="M${x + w / 2} ${y} v-40"/>${k % 2 ? `<path d="M${x - 10} ${y} l${w / 2 + 10} -50 l${w / 2 + 10} 50"/>` : ""}`; }).join("")}<path d="M0 860 H1600" stroke-width="4"/></g>
    <text x="1540" y="80" text-anchor="end" font-family="Open Sans" font-weight="800" font-size="22" letter-spacing="6" fill="#e8f1fb" opacity=".6">PLANNING APPLICATION · APPROVED IN ADVANCE</text>`,
  tax: (R) => `<defs><symbol id="bgtx" viewBox="0 0 210 297" width="210" height="297"><rect width="210" height="297" fill="#fbf8f0" stroke="#d6cfbd"/><rect x="18" y="18" width="110" height="14" fill="#c8243a"/><rect x="140" y="18" width="52" height="40" fill="none" stroke="#999" stroke-width="2"/>${lines(18, 80, 9, 18, 174, "#c9c1ad", 4)}<rect x="110" y="250" width="82" height="26" fill="none" stroke="#c8243a" stroke-width="3"/></symbol></defs>
    <rect width="1600" height="900" fill="#ddd5c2"/>${scatter(70, "bgtx", R, { w: 210, h: 297, sc: [.8, 1.1], rot: 70 })}`,
  scandal: (R) => `<defs><symbol id="bgnp" viewBox="0 0 300 400" width="300" height="400"><rect width="300" height="400" fill="#efe9da" stroke="#cfc6b0"/><rect x="16" y="14" width="268" height="26" fill="#2b2622"/><rect x="16" y="54" width="200" height="34" fill="#2b2622"/><rect x="16" y="96" width="150" height="34" fill="#2b2622"/><rect x="180" y="100" width="104" height="120" fill="#8d857a"/>
    ${[16, 106].map((x) => lines(x, 150, 14, 14, 78, "#a8a090", 4)).join("")}${lines(180, 236, 10, 14, 104, "#a8a090", 4)}<rect x="16" y="350" width="268" height="6" fill="#c8243a"/></symbol></defs>
    <rect width="1600" height="900" fill="#cfc8b6"/>${scatter(40, "bgnp", R, { w: 300, h: 400, sc: [.8, 1.2], rot: 80 })}`,
  tip: (R) => `<defs><symbol id="bgen" viewBox="0 0 220 150" width="220" height="150"><rect width="220" height="150" rx="6" fill="#f3ecdc" stroke="#d6cbb3"/><path d="M0 0 L110 76 L220 0" fill="none" stroke="#cbbf9f" stroke-width="3"/><circle cx="110" cy="76" r="18" fill="#6f4fd0"/></symbol></defs>
    <rect width="1600" height="900" fill="#241c38"/>${scatter(46, "bgen", R, { w: 220, h: 150, sc: [.7, 1.1], rot: 90 })}
    <g fill="#000" opacity=".3">${Array.from({ length: 12 }, (_, j) => `<rect x="-200" y="${j * 90 + 50}" width="2200" height="40" transform="rotate(-18 800 450)"/>`).join("")}</g>`,
};
export const eventBg = (key, c = {}) => { const f = BACKGROUNDS[key]; return f ? `<svg class="cap-evbg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${f(seed(key.length * 977 + 13))}</svg>` : ""; };
