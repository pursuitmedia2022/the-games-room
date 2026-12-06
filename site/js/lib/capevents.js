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
