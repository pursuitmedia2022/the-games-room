// CAPITALISM (Classic hub, Kevin 2026-12-06): the city of Greedwich, its 32 spaces, the Scandal and Insider Tip
// decks, and the drawings shared by the TV and the phones (board, deed card, tabloid card, tip card).
// Everything here is our own: own city, streets, tones, cards and pieces (players use their poker chips).
// Money is kept in thousands ($1,240K). Board coordinates are a 1090 x 736 ring road, read upright from the sofa.

export const GOLD = "#e2c07f";
export const START_CASH = 1500, PAYDAY = 200, LAWYER = 50, BRIBE = 50;

/* ---------- the districts, cheapest first ---------- */
export const DISTRICTS = {
  skid: { n: "Skid Row", c: "#c27a4a" }, cool: { n: "Up & Coming", c: "#8fa6b2" }, strip: { n: "The Strip", c: "#d23a4c" },
  fin: { n: "The Square Mile", c: "#2fae80" }, old: { n: "Old Money Hill", c: "#4a7de0" }, bill: { n: "Billionaires' Row", c: "#e8c372" },
};

/* ---------- the 32 spaces, clockwise from the top-left corner ---------- */
const C = (name, sub, icon, what) => ({ kind: "corner", name, sub, icon, what });
const St = (name, price, d) => ({ kind: "st", name, price, d });
const Big = (name, icon) => ({ kind: "big", name, price: 200, icon });
export const SPACES = [
  C("Payday", "Collect $200K", "pay2", "payday"),
  St("Pawnshop Parade", 60, "skid"), { kind: "scandal", name: "Scandal" }, St("Payday Loan Lane", 60, "skid"), St("Bin Fire Alley", 80, "skid"),
  Big("Big Tobacco", "smoke"), St("Vape Street", 100, "cool"), { kind: "tax", name: "Stealth Tax", sub: "Pay $100K", amount: 100 }, St("Artisan Toast Yard", 100, "cool"),
  C("Tax Haven", "Collect the pot", "palm", "haven"),
  St("Gentrified Mews", 120, "cool"), { kind: "tip", name: "Insider Tip" }, St("Hangover Square", 140, "strip"), Big("Big Pharma", "pill"), St("Velvet Rope Row", 140, "strip"), St("Walk of Shame", 160, "strip"),
  C("Bribe City Hall", "Pay $50K, free floor", "hall", "hall"),
  St("Insider Lane", 180, "fin"), { kind: "scandal", name: "Scandal" }, St("Bonus Plaza", 180, "fin"), St("Golden Parachute Place", 200, "fin"), Big("Big Oil", "drop"), St("Trust Fund Terrace", 220, "old"), { kind: "tip", name: "Insider Tip" }, St("Polo Club Drive", 220, "old"),
  C("Under Audit", "Lawyer up or roll a double", "glass", "jail"),
  St("Nepotism Close", 240, "old"), Big("Big Tech", "eye"), St("Loophole Quay", 280, "bill"), { kind: "tax", name: "Divorce Settlement", sub: "Lose 10%", pct: 10 }, St("Ivory Tower", 320, "bill"), St("Ego Spire", 400, "bill"),
].map((s, i) => ({ ...s, i }));
export const N = SPACES.length;
export const JAIL = SPACES.findIndex((s) => s.what === "jail");
export const BUYABLE = SPACES.filter((s) => s.kind === "st" || s.kind === "big").map((s) => s.i);
export const inDistrict = (d) => SPACES.filter((s) => s.d === d).map((s) => s.i);
export const BIGS = SPACES.filter((s) => s.kind === "big").map((s) => s.i);

/** Rent table for a street: bare, 1, 2, 3 luxury floors, tower. */
export const rents = (p) => [Math.round(p / 10), Math.round(p * .45 / 5) * 5, Math.round(p * 1.25 / 5) * 5, Math.round(p * 3.4 / 10) * 10, Math.round(p * 4.7 / 10) * 10];
export const floorCost = (p) => Math.round(p / 2 / 10) * 10;
export const BIG_RENT = [0, 40, 80, 150, 250];
export const FLOOR_LABEL = ["Bare land", "1 luxury floor", "2 luxury floors", "3 luxury floors", "Tower"];

/** "$1,240K" */
export const money = (n) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n)).toLocaleString("en-US") + "K";

/* ---------- decks ---------- */
// Scandal: public, read out on the TV and binned. fx tells the game what to do.
export const SCANDALS = [
  { head: ["Tycoon’s", "yacht sinks"], body: ["Uninsured, obviously."], fx: { pay: 150 } },
  { head: ["Caught on", "a hot mic"], body: ["Pay every player $50K", "for their silence."], fx: { payEach: 50 } },
  { head: ["Bailed out", "by taxpayers"], body: ["Collect $150K. Everyone", "else chips in $20K."], fx: { get: 150, othersPay: 20 } },
  { head: ["Crypto", "exchange vanishes"], body: ["Lose a quarter", "of your cash."], fx: { losePct: 25 } },
  { head: ["Leaked", "emails"], body: ["Go straight to", "Under Audit."], fx: { jail: true } },
  { head: ["Apology video", "goes viral"], body: ["Sponsors love it.", "Collect $100K."], fx: { get: 100 } },
  { head: ["Tenants", "unionise"], body: ["Pay $25K per luxury floor", "and $100K per tower."], fx: { repairs: [25, 100] } },
  { head: ["Rich aunt", "remembers you"], body: ["The one you never visited.", "Collect $200K."], fx: { get: 200 } },
  { head: ["Startup", "pivots to AI"], body: ["Investors throw money", "at it. Collect $120K."], fx: { get: 120 } },
  { head: ["Golf buddy", "made a judge"], body: ["Keep a free", "Bribe the Judge tip."], fx: { tip: "judge" } },
  { head: ["Shareholders", "revolt"], body: ["Buy them off.", "Pay $100K."], fx: { pay: 100 } },
  { head: ["Ponzi scheme", "pays out"], body: ["For now. Collect $50K", "from every player."], fx: { getEach: 50 } },
  { head: ["Private jet", "to the Spire"], body: ["Advance to Ego Spire.", "Pay up if it's owned."], fx: { goto: 31 } },
  { head: ["Back to", "the day job"], body: ["Advance to Payday", "and collect $200K."], fx: { goto: 0 } },
  { head: ["Surprise", "tax audit"], body: ["Pay 10% of your cash", "into the Tax Haven pot."], fx: { losePct: 10, toPot: true } },
  { head: ["Influencer", "marriage ends"], body: ["Lawyers are expensive.", "Pay $80K."], fx: { pay: 80 } },
];
// Insider Tips: private, shown only on your phone (or the TV in solo). keep = held until it's useful.
export const TIPS = {
  judge: { title: "Bribe the Judge", body: ["Walk free from", "Under Audit"], keep: true },
  freeze: { title: "Rent Freeze", body: ["Skip the next rent", "you owe. Used for you."], keep: true },
  permit: { title: "Planning Permission", body: ["One free luxury floor", "when you gentrify"], keep: true },
  parachute: { title: "Golden Parachute", body: ["Go bust once and", "walk away with $200K"], keep: true },
  loophole: { title: "Tax Loophole", body: ["Dodge the next tax", "or settlement"], keep: true },
  takeover: { title: "Hostile Takeover", body: ["Buy a rival's bare street", "at +50%. No refusing"], keep: true },
  trading: { title: "Insider Trading", body: ["Act fast.", "Collect $150K now."], get: 150 },
  pump: { title: "Pump and Dump", body: ["Collect $40K from", "every other player"], getEach: 40 },
};
export const TIP_DECK = ["judge", "judge", "freeze", "freeze", "permit", "permit", "parachute", "loophole", "loophole", "takeover", "takeover", "trading", "trading", "pump"];

/* ---------- drawing ---------- */
const ICON = {
  smoke: `<rect x="-14" y="-2" width="24" height="6" rx="1"/><path d="M10 -2 v6 M14 -6 q-3 -4 0 -8 q3 -4 0 -8"/>`,
  pill: `<rect x="-14" y="-6" width="28" height="12" rx="6" transform="rotate(-30)"/><path d="M0 -6 v12" transform="rotate(-30)"/>`,
  drop: `<path d="M0 -14 C-9 -2 -10 4 -10 6 a10 10 0 0 0 20 0 c0 -2 -1 -8 -10 -20z"/>`,
  eye: `<path d="M-15 0 q15 -14 30 0 q-15 14 -30 0z"/><circle r="5"/>`,
  paper: `<rect x="-12" y="-13" width="24" height="26" rx="1.5"/><path d="M-8 -7 h16 M-8 -2 h16 M-8 3 h10 M-8 8 h12"/>`,
  tip: `<rect x="-14" y="-9" width="28" height="18" rx="1.5"/><path d="M-14 -9 l14 11 l14 -11"/>`,
  tax: `<circle r="12"/><path d="M5 -6 q-2 -3 -5 -3 q-5 0 -5 3.5 q0 3 5 3.5 q5 .5 5 3.5 q0 3.5 -5 3.5 q-3.5 0 -5.5 -3 M0 -12 v24"/>`,
  pay2: `<rect x="-15" y="-6" width="32" height="18" rx="2"/><path d="M-18 7 V-10 H12"/><circle cx="1" cy="3" r="4.5"/>`,
  palm: `<path d="M0 16 q2 -14 -2 -24 M-2 -8 q-10 -6 -16 2 M-2 -8 q8 -8 16 -2 M-2 -8 q-4 -10 -12 -10 M-2 -8 q6 -10 12 -8"/><path d="M-14 16 h26"/>`,
  hall: `<path d="M-16 -6 l16 -10 l16 10 z M-12 -4 v14 M-4 -4 v14 M4 -4 v14 M12 -4 v14 M-17 12 h34"/>`,
  glass: `<circle cx="-3" cy="-3" r="10"/><path d="M4 4 l11 11"/>`,
  // street logos (concept 2026-12-06)
  pawn: `<path d="M-15 -17 h30 M0 -17 v6 M-9 -11 h18 M-9 -11 v5 M9 -11 v5 M0 -11 v15"/><circle cx="-9" cy="-1" r="5"/><circle cx="9" cy="-1" r="5"/><circle cx="0" cy="10" r="5"/>`,
  vape: `<g transform="rotate(-35)"><rect x="-16" y="-3.5" width="22" height="7" rx="3.5"/><path d="M6 -2 h5 v4 h-5"/></g><path d="M6 -12 q1 -5 6 -4 q3 -4 7 -1 q5 0 3 5 z"/>`,
  rope: `<path d="M-12 -10 V14 M12 -10 V14 M-17 14 h10 M7 14 h10 M-12 -6 q12 14 24 0"/><circle cx="-12" cy="-13" r="3"/><circle cx="12" cy="-13" r="3"/>`,
  chute: `<path d="M-17 -5 q17 -22 34 0 q-4.25 -4 -8.5 0 q-4.25 -4 -8.5 0 q-4.25 -4 -8.5 0 q-4.25 -4 -8.5 0 M-17 -5 l11 15 M17 -5 l-11 15 M0 -5 v15"/><rect x="-7" y="10" width="14" height="9" rx="1.5"/><path d="M-2.5 10 v-2.5 h5 v2.5"/>`,
  spire: `<path d="M0 -19 l3.5 8 v27 h-7 v-27 z M-3.5 -3 h7 M-3.5 5 h7 M-12 16 v-13 h6 v13 M6 16 v-9 h7 v9 M-16 16 h32"/>`,
};
export const STREET_LOGO = { "Pawnshop Parade": "pawn", "Vape Street": "vape", "Velvet Rope Row": "rope", "Golden Parachute Place": "chute", "Ego Spire": "spire" };
export let LOGOS = false; // street logos on tiles and deeds (concept)
export const setLogos = (on) => { LOGOS = on; };
export const icon = (k, x, y, s = 1, sw = 2, col = GOLD) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</g>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#39;");
export const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-family="${o.f || "Open Sans, sans-serif"}" font-weight="${o.w || 600}" font-size="${o.s || 12}" fill="${o.c || "#f7f3ea"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}>${esc(t)}</text>`;
export const wrap = (s, n = 13) => { const out = [""]; String(s).split(" ").forEach((x) => { if ((out[out.length - 1] + " " + x).trim().length > n) out.push(x); else out[out.length - 1] = (out[out.length - 1] + " " + x).trim(); }); return out; };
export const DEFS = `<defs><linearGradient id="capgd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".45" stop-color="#e2c07f"/><stop offset=".55" stop-color="#a87a35"/><stop offset="1" stop-color="#f2d58e"/></linearGradient>
 <filter id="capglow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;

/* ---------- board geometry ---------- */
export const BW = 1090, CW = 124, CH = 112;
// The board's height follows the screen's shape (Kevin: taller screens like a Surface): setBoardShape(w/h).
export let BH = 736, RECTS = [];
function layout() {
  const tw = (BW - 2 * CW) / 8, sh = (BH - 2 * CH) / 6, r = [];
  r.push([0, 0, CW, CH, "c"]);
  for (let i = 0; i < 8; i++) r.push([CW + i * tw, 0, tw, CH, "top"]);
  r.push([BW - CW, 0, CW, CH, "c"]);
  for (let i = 0; i < 6; i++) r.push([BW - CW, CH + i * sh, CW, sh, "right"]);
  r.push([BW - CW, BH - CH, CW, CH, "c"]);
  for (let i = 0; i < 8; i++) r.push([BW - CW - (i + 1) * tw, BH - CH, tw, CH, "bottom"]);
  r.push([0, BH - CH, CW, CH, "c"]);
  for (let i = 0; i < 6; i++) r.push([0, BH - CH - (i + 1) * sh, CW, sh, "left"]);
  RECTS = r;
}
layout();
/** Reshape the board to width/height ratio (clamped 1.15 to 1.75). Returns the ratio of the whole SVG. */
export function setBoardShape(ratio, min = 1.15) {
  const r = Math.min(1.75, Math.max(min, ratio || 1.47));
  BH = Math.round((BW + 16) / r - 16);
  layout();
  return (BW + 16) / (BH + 16);
}

// Tile colour style (concepts for Kevin): "inset" bar (live), "end" = the colour fills the end of the tile edge to edge,
// "tint" = "end" plus the whole tile washed with the colour at 15%.
export let TILE = "tint"; // Kevin picked B (2026-12-06)
export const setTile = (t) => { TILE = t; };
export let FRAME = false; // the gold line round the whole board (Kevin: off)
export const setFrame = (on) => { FRAME = on; };
// a band across one end of a tile, its outer corners rounded to match the tile
function endBand(x, y, w, h, side, col, t = 15, r = 5) {
  const X = x + 2, Y = y + 2, W = w - 4, H = h - 4;
  if (side === "top") return `<path d="M${X} ${Y + H - t} h${W} v${t - r} a${r} ${r} 0 0 1 ${-r} ${r} h${-(W - 2 * r)} a${r} ${r} 0 0 1 ${-r} ${-r}z" fill="${col}"/>`;
  if (side === "bottom") return `<path d="M${X} ${Y + t} h${W} v${-(t - r)} a${r} ${r} 0 0 0 ${-r} ${-r} h${-(W - 2 * r)} a${r} ${r} 0 0 0 ${-r} ${r}z" fill="${col}"/>`;
  if (side === "right") return `<path d="M${X + t} ${Y} v${H} h${-(t - r)} a${r} ${r} 0 0 1 ${-r} ${-r} v${-(H - 2 * r)} a${r} ${r} 0 0 1 ${r} ${-r}z" fill="${col}"/>`;
  return `<path d="M${X + W - t} ${Y} v${H} h${t - r} a${r} ${r} 0 0 0 ${r} ${-r} v${-(H - 2 * r)} a${r} ${r} 0 0 0 ${-r} ${-r}z" fill="${col}"/>`;
}

/** Where a piece stands for space i: ON the tile (Kevin), in the middle of the part that isn't the colour band, as % of
 * the board. Players sharing a tile sit side by side, three to a row. */
export function spot(i, k = 0, n = 1) {
  const [x, y, w, h, side] = RECTS[i], band = 15;
  let cx = x + w / 2, cy = y + h / 2;
  if (side === "top") cy = y + (h - band) / 2; else if (side === "bottom") cy = y + band + (h - band) / 2;
  else if (side === "right") cx = x + band + (w - band) / 2; else if (side === "left") cx = x + (w - band) / 2;
  const rows = Math.ceil(n / 3), r = Math.floor(k / 3), inRow = r < rows - 1 ? 3 : n - 3 * (rows - 1), c = k % 3;
  const px = cx + (c - (inRow - 1) / 2) * 30, py = cy + (r - (rows - 1) / 2) * 30;
  return { left: ((px + 8) / (BW + 16)) * 100, top: ((py + 8) / (BH + 16)) * 100 };
}

/** Where a tycoon's feet go on space i, and how tall they are, in % of the board (Kevin 2026-12-26: the characters stand ON
 * the tile, under its name). k = which of the n players here. */
export function stand(i, k = 0, n = 1) {
  const [x, y, w, h, side] = RECTS[i], flank = side === "left" || side === "right"; let X, foot, H;
  if (flank && n <= 2) { H = n === 1 ? Math.min(74, h - 6) : 54; X = side === "right" || SPACES[i].kind !== "st" ? x + 23 + k * 30 : x + w - 18 - k * 30; foot = y + h - (h > 100 ? h / 2 - H / 2 : 5); }
  else {
    const row = n <= 3 ? n : Math.ceil(n / 2), back = k >= row, c = back ? k - row : k, m = back ? n - row : row;
    H = n === 1 ? (side === "c" ? 48 : 52) : n === 2 ? 48 : n === 3 ? 44 : 40;
    X = x + w / 2 + (c - (m - 1) / 2) * (n === 2 ? 44 : n === 3 ? 34 : (w - 12) / row); foot = y + h - (side === "top" ? 7 : 5) - (back ? 32 : 0);
  }
  return { left: ((X + 8) / (BW + 16)) * 100, top: ((foot + 8) / (BH + 16)) * 100, h: (H / (BH + 16)) * 100, z: Math.round(foot) };
}

// The Payday corner (Kevin 2026-12-07 wants it to stand out as where each lap starts). "plain" = as it was.
export let PAYDAY_LOOK = "border"; // Kevin picked: a gold border with a shimmer running round it
// the Payday corner's gold border, with a bright glint travelling round it and a soft pulse
function paydayBorder(x, y, w, h) {
  const X = x + 2.5, Y = y + 2.5, W = w - 5, H = h - 5, per = 2 * (W + H);
  return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="none" stroke="url(#capgd)" stroke-width="3.2"/>` +
    `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="none" stroke="#fff6da" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${per * .14} ${per * .86}" filter="url(#capglow)"><animate attributeName="stroke-dashoffset" from="${per}" to="0" dur="3.6s" repeatCount="indefinite"/></rect>` +
    `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="none" stroke="#f6dc9c" stroke-width="7" opacity=".0"><animate attributeName="opacity" values="0;.28;0" dur="3.6s" repeatCount="indefinite"/></rect>`;
}
export const setPaydayLook = (v) => { PAYDAY_LOOK = v; };
const DK = "#1a130a";
function paydayLook(x, y, w, h) {
  const X = x + 2, Y = y + 2, W = w - 4, H = h - 4, cx = x + w / 2, v = PAYDAY_LOOK;
  const goldDefs = `<defs><linearGradient id="pdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".45" stop-color="#e2c07f"/><stop offset=".6" stop-color="#b8893f"/><stop offset="1" stop-color="#f2d58e"/></linearGradient>
    <linearGradient id="pdsh" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="pdclip"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5"/></clipPath></defs>`;
  const sheen = (op = 1) => `<g clip-path="url(#pdclip)" opacity="${op}"><rect x="${X - 60}" y="${Y - 20}" width="44" height="${H + 40}" fill="url(#pdsh)" transform="skewX(-20)"><animate attributeName="x" values="${X - 90};${X + W + 60};${X + W + 60}" keyTimes="0;.45;1" dur="3.2s" repeatCount="indefinite"/></rect></g>`;
  const arrow = (col, yy) => `<path d="M${cx - 26} ${yy} h44 m-8 -7 l8 7 l-8 7" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const label = (col, sub, subCol = col, top = 64) => T(cx, y + top, "PAYDAY", { w: 800, s: 12.5, c: col, ls: ".16em" }) + T(cx, y + top + 15, sub, { s: 9.5, w: 700, c: subCol, op: .85 });
  if (v === "gold") return goldDefs + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="url(#pdg)"/>` + icon("pay2", cx, y + 30, 1.05, 2.2, DK) + label(DK, "Collect $200K");
  if (v === "sheen") return goldDefs + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="url(#pdg)"/>` + sheen() + `<rect x="${X + 4}" y="${Y + 4}" width="${W - 8}" height="${H - 8}" rx="3" fill="none" stroke="${DK}" stroke-opacity=".35" stroke-width="1.2"/>` + icon("pay2", cx, y + 30, 1.05, 2.2, DK) + label(DK, "Collect $200K");
  if (v === "start") return goldDefs + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="rgba(0,0,0,.34)" stroke="url(#pdg)" stroke-width="3"/>` +
    `<g clip-path="url(#pdclip)">${Array.from({ length: 12 }, (_, k) => `<rect x="${X + W - 12}" y="${Y + k * 9.5}" width="6" height="4.75" fill="#f7f3ea"/><rect x="${X + W - 6}" y="${Y + k * 9.5 + 4.75}" width="6" height="4.75" fill="#f7f3ea"/>`).join("")}</g>` +
    icon("pay2", cx - 6, y + 26, .9, 2) + T(cx - 6, y + 56, "PAYDAY", { w: 800, s: 12.5, c: GOLD, ls: ".16em" }) + T(cx - 6, y + 70, "+$200K a lap", { s: 9.5, w: 700, op: .8 }) + arrow("#f6dc9c", y + 88) + T(cx - 6, y + 104, "START", { s: 9, w: 800, c: "#f6dc9c", ls: ".3em" });
  if (v === "note") return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="#cfe5c4"/><rect x="${X + 5}" y="${Y + 5}" width="${W - 10}" height="${H - 10}" rx="3" fill="none" stroke="#2f7d55" stroke-width="2"/><rect x="${X + 8}" y="${Y + 8}" width="${W - 16}" height="${H - 16}" rx="2" fill="none" stroke="#2f7d55" stroke-width=".8" stroke-dasharray="2 2"/>` +
    `<ellipse cx="${cx}" cy="${y + 38}" rx="20" ry="21" fill="#2f7d55"/><text x="${cx}" y="${y + 47}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="26" fill="#cfe5c4">$</text>` +
    T(x + 18, y + 22, "200", { s: 10, w: 800, c: "#2f7d55", a: "start" }) + T(x + w - 18, y + 22, "200", { s: 10, w: 800, c: "#2f7d55", a: "end" }) + label("#1f5a3c", "Collect $200K", "#1f5a3c", 76);
  if (v === "goldstart") return goldDefs + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="url(#pdg)"/>` + sheen(.8) + icon("pay2", cx, y + 24, .9, 2.2, DK) + T(cx, y + 54, "PAYDAY", { w: 800, s: 12.5, c: DK, ls: ".16em" }) + T(cx, y + 67, "+$200K", { s: 9.5, w: 800, c: DK, op: .8 }) +
    `<rect x="${cx - 38}" y="${y + 76}" width="76" height="22" rx="11" fill="${DK}"/>` + T(cx - 6, y + 91, "START", { s: 9, w: 800, c: "#f6dc9c", ls: ".25em" }) + `<path d="M${cx + 22} ${y + 82} l7 5 l-7 5" fill="none" stroke="#f6dc9c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (v === "neon") return `<defs><filter id="pdneon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="5" fill="#07130c" stroke="#f6dc9c" stroke-width="2" filter="url(#pdneon)"><animate attributeName="stroke-opacity" values="1;1;.35;1;1;.6;1" dur="4s" repeatCount="indefinite"/></rect>` +
    `<g filter="url(#pdneon)">${icon("pay2", cx, y + 30, 1.05, 2, "#f6dc9c")}${T(cx, y + 66, "PAYDAY", { w: 800, s: 14, c: "#fff2cc", ls: ".16em" })}</g>` + T(cx, y + 84, "Collect $200K", { s: 9.5, w: 700, c: "#f6dc9c", op: .85 });
  return "";
}
// Who owns a tile (Kevin 2026-12-07 concepts): "dot" (white-ringed dot in the corner, live), "line" (a strip of the owner's
// colour across the end opposite the district colour), "stub" (a short tab of it sticking out of that end), "edge" (the
// tile outlined in the owner's colour), "plot" (no dot: the buildings are in the owner's colour, a bare street shows a
// little owner-colour plot where they'll go).
export let OWNER = "edge"; // Kevin picked 4: the tile outlined in the owner's colour
export const setOwner = (v) => { OWNER = v; };
// Buildings on the side tiles: "below" the name (live) or "beside" it, on the side away from the colour strip.
export let BSIDE = "beside";
export const setBside = (v) => { BSIDE = v; };
function ownerMark(o, oc, x, y, w, h, side, k) {
  const X = x + 2, Y = y + 2, W = w - 4, H = h - 4;
  if (OWNER === "line") { const t = 6;
    if (side === "top") return `<path d="M${X} ${Y + t} v${-(t - 5)} a5 5 0 0 1 5 -5 h${W - 10} a5 5 0 0 1 5 5 v${t - 5}z" fill="${oc}"/>`;
    if (side === "bottom") return `<path d="M${X} ${Y + H - t} v${t - 5} a5 5 0 0 0 5 5 h${W - 10} a5 5 0 0 0 5 -5 v${-(t - 5)}z" fill="${oc}"/>`;
    if (side === "right") return `<path d="M${X + W - t} ${Y} h${t - 5} a5 5 0 0 1 5 5 v${H - 10} a5 5 0 0 1 -5 5 h${-(t - 5)}z" fill="${oc}"/>`;
    return `<path d="M${X + t} ${Y} h${-(t - 5)} a5 5 0 0 0 -5 5 v${H - 10} a5 5 0 0 0 5 5 h${t - 5}z" fill="${oc}"/>`; }
  if (OWNER === "stub") { const L = 34, T = 8, r = 3, st = `fill="${oc}" stroke="#f7f3ea" stroke-width="1.4"`;
    if (side === "top") return `<rect x="${x + w / 2 - L / 2}" y="${Y - T / 2}" width="${L}" height="${T}" rx="${r}" ${st}/>`;
    if (side === "bottom") return `<rect x="${x + w / 2 - L / 2}" y="${Y + H - T / 2}" width="${L}" height="${T}" rx="${r}" ${st}/>`;
    if (side === "right") return `<rect x="${X + W - T / 2}" y="${y + h / 2 - L / 2}" width="${T}" height="${L}" rx="${r}" ${st}/>`;
    return `<rect x="${X - T / 2}" y="${y + h / 2 - L / 2}" width="${T}" height="${L}" rx="${r}" ${st}/>`; }
  if (OWNER === "edge") return `<rect x="${X + 1}" y="${Y + 1}" width="${W - 2}" height="${H - 2}" rx="5" fill="none" stroke="${oc}" stroke-width="3"/>`;
  if (OWNER === "plot") {
    if (o.floors) return "";
    if (k === "big") { const ox = side === "left" ? x + 14 : x + w - 13, oy = side === "bottom" ? y + h - 13 : y + 13; return `<rect x="${ox - 7}" y="${oy - 3}" width="14" height="6" rx="2" fill="${oc}"/>`; }
    return ""; // drawn by floorsMark's spot (see plotMark)
  }
  const ox = side === "left" ? x + 14 : x + w - 13, oy = side === "bottom" ? y + h - 13 : y + 13;
  return `<circle cx="${ox}" cy="${oy}" r="6.5" fill="${oc}" stroke="#fff" stroke-width="1.6"/>`;
}
// Luxury floors + tower on a street tile. BUILD picks the style (Kevin 2026-12-07 asked for concepts; "bars" = the
// original tiny gold bars + small tower that he said looked like a glass).
export let BUILD = "owner"; // Kevin picked B: blocks of flats in the owner's colour, the spire for a tower
export const setBuild = (v) => { BUILD = v; };
const GD = "url(#capgd)";
// one block of flats: base at (x, by), w wide, hh tall, with a grid of windows
function flats(x, by, w, hh, fill = GD, line = "none", win = "#1a130a") {
  let g = `<rect x="${x}" y="${by - hh}" width="${w}" height="${hh}" rx="1" fill="${fill}" stroke="${line}" stroke-width="${line === "none" ? 0 : 1.4}"/>`;
  const cols = Math.max(1, Math.floor((w - 2) / 4)), rows = Math.max(1, Math.floor((hh - 3) / 5));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g += `<rect x="${x + 2 + c * ((w - 4) / cols) + .4}" y="${by - hh + 2.5 + r * 5}" width="${Math.max(1.2, (w - 4) / cols - 1.6)}" height="2.2" fill="${win}" opacity=".75"/>`;
  return g;
}
// the tower: stepped body, needle spire and two lower wings (echoes the game logo)
function spire(cx, by, hh, fill = GD, line = "none", win = "#1a130a") {
  const u = hh / 30, sw = line === "none" ? 0 : 1.4;
  let g = `<g stroke="${line}" stroke-width="${sw}" stroke-linejoin="round">`;
  g += `<rect x="${cx - 13 * u}" y="${by - 12 * u}" width="${7 * u}" height="${12 * u}" fill="${fill}"/><rect x="${cx + 6 * u}" y="${by - 16 * u}" width="${7 * u}" height="${16 * u}" fill="${fill}"/>`;
  g += `<path d="M${cx - 5 * u} ${by} V${by - 20 * u} L${cx - 3 * u} ${by - 23 * u} H${cx + 3 * u} L${cx + 5 * u} ${by - 20 * u} V${by} Z" fill="${fill}"/><path d="M${cx - .8 * u} ${by - 23 * u} L${cx} ${by - 30 * u} L${cx + .8 * u} ${by - 23 * u} Z" fill="${fill}"/></g>`;
  for (let r = 0; r < 4; r++) g += `<rect x="${cx - 2.6 * u}" y="${by - 18 * u + r * 4 * u}" width="${5.2 * u}" height="${1.6 * u}" fill="${win}" opacity=".75"/>`;
  return g;
}
function floorsMark(f, { x, y, w, h, side, tx, cx, sideways, beside }, oc) {
  const st = BUILD;
  // where the mark sits: base line + how tall it may be (beside: on the side away from the colour strip, centred)
  let X = sideways ? tx : cx, by = sideways ? y + h - 6 : side === "top" ? y + 73 : y + 87, mh = sideways ? 16 : 27;
  if (beside) { X = side === "right" ? x + w - 28 : x + 27; by = y + h / 2 + 15; mh = 30; }
  if (!f) { // a bare owned street (OWNER "plot"): the owner's plot of land
    return `<rect x="${X - 17}" y="${by - 4}" width="34" height="5" rx="2" fill="${oc}"/><path d="M${X - 13} ${by - 4} v-5 M${X + 13} ${by - 4} v-5" stroke="${oc}" stroke-width="1.6"/>`; }
  if (st === "bars") {
    if (f === 4) return `<path d="M${tx - 5} ${sideways ? y + h - 7 : side === "top" ? y + 70 : y + 76} v-10 l3 -3 v-5 h4 v5 l3 3 v10z" fill="${GD}"/>`;
    let g = ""; for (let q = 0; q < f; q++) g += sideways ? `<rect x="${tx - f * 5.5 + q * 11 + 1}" y="${y + h - 13}" width="8" height="5" rx="1" fill="${GD}"/>` : `<rect x="${cx - f * 6 + q * 12 + 1}" y="${side === "top" ? y + 58 : y + 64}" width="9" height="6" rx="1" fill="${GD}"/>`; return g;
  }
  if (st === "skyline" || st === "owner") {
    // A: a little skyline, one block per floor (each taller); the tower replaces them with the spire.
    // B: the same in the owner's colour with a gold outline
    const fill = st === "owner" ? oc : GD, line = st === "owner" ? "#f6dc9c" : "none", win = st === "owner" ? "rgba(255,255,255,.55)" : "#1a130a";
    if (f === 4) return spire(X, by, mh * 1.15, fill, line, win);
    const bw = sideways ? 9 : 13, gap = 3, H = [.55, .75, .95], tot = f * bw + (f - 1) * gap;
    let g = ""; for (let q = 0; q < f; q++) g += flats(X - tot / 2 + q * (bw + gap), by, bw, mh * H[q], fill, line, win); return g;
  }
  if (st === "stack") {
    // C: ONE building that grows a storey with each floor; the tower tops it with the spire needle
    const bw = sideways ? 18 : 24, fh = mh / 4.2;
    let g = ""; const n = Math.min(f, 3);
    for (let q = 0; q < n; q++) g += `<rect x="${X - bw / 2}" y="${by - (q + 1) * fh * 1.05}" width="${bw}" height="${fh}" rx="1" fill="${GD}"/>` + [0, 1, 2].map((c) => `<rect x="${X - bw / 2 + 2 + c * (bw - 4) / 3 + .5}" y="${by - (q + 1) * fh * 1.05 + fh * .3}" width="${(bw - 4) / 3 - 1.5}" height="${fh * .4}" fill="#1a130a" opacity=".75"/>`).join("");
    if (f === 4) { const top = by - 3 * fh * 1.05; g += `<path d="M${X - bw / 2 + 3} ${top} L${X - 3} ${top - fh * 1.1} H${X + 3} L${X + bw / 2 - 3} ${top} Z" fill="${GD}"/><path d="M${X - 1} ${top - fh * 1.1} L${X} ${top - fh * 2.4} L${X + 1} ${top - fh * 1.1} Z" fill="${GD}"/>`; }
    return g;
  }
  if (st === "badge") {
    // D: a word label: "1 FLOOR" / "3 FLOORS" in a dark pill, the tower as a solid gold pill with a little spire
    const lab = f === 4 ? "TOWER" : `${f} FLOOR${f > 1 ? "S" : ""}`, pw = f === 4 ? (sideways ? 50 : 58) : (sideways ? 54 : 64), ph = sideways ? 13 : 16, py = by - ph - (sideways ? 0 : 3);
    const gold = f === 4;
    return `<rect x="${X - pw / 2}" y="${py}" width="${pw}" height="${ph}" rx="${ph / 2}" fill="${gold ? GD : "rgba(0,0,0,.55)"}" stroke="${GOLD}" stroke-width="1.2"/>` + (gold ? spire(X - pw / 2 + 9, py + ph - 2, ph - 3, "#1a130a", "none", GOLD) : "") +
      `<text x="${X + (gold ? 6 : 0)}" y="${py + ph / 2 + (sideways ? 3.4 : 3.9)}" text-anchor="middle" font-family="Open Sans, sans-serif" font-weight="800" font-size="${sideways ? 8.5 : 9.5}" letter-spacing=".08em" fill="${gold ? "#1a130a" : "#f6dc9c"}">${lab}</text>`;
  }
  if (st === "meter") {
    // E: a 3-step progress meter (how far along the street is); the tower turns it into a gold spire badge
    if (f === 4) return `<circle cx="${X}" cy="${by - mh / 2}" r="${mh / 2 + 1}" fill="${GD}"/>` + spire(X, by - 3, mh - 5, "#1a130a", "none", GOLD);
    const sw = sideways ? 12 : 16, sh = sideways ? 12 : 18, gap = 3, tot = 3 * sw + 2 * gap; let g = "";
    for (let q = 0; q < 3; q++) { const on = q < f, bx = X - tot / 2 + q * (sw + gap), hh = sh * (.6 + q * .2); g += `<rect x="${bx}" y="${by - hh - 2}" width="${sw}" height="${hh}" rx="1.5" fill="${on ? GD : "none"}" stroke="${GOLD}" stroke-opacity="${on ? 0 : .55}" stroke-width="1.2"/>`; }
    return g;
  }
  if (st === "ghost") {
    // F: a big faint gold skyline rising behind the tile's words: higher with each floor, the whole spire for a tower
    const top = sideways ? y + 6 : side === "top" ? y + 6 : y + 20, bot = sideways ? y + h - 4 : side === "top" ? y + h - 20 : y + h - 4, full = bot - top;
    let g = `<g opacity=".3">`;
    if (f === 4) g += spire(X, bot, full, GD);
    else { const hs = [[.45, .3, .55], [.7, .5, .8], [.95, .75, 1]][f - 1], bw = sideways ? 22 : 24; [-1, 0, 1].forEach((d, q) => { g += flats(X + d * (bw + 2) - bw / 2, bot, bw, full * hs[q], GD); }); }
    return g + "</g>";
  }
  return "";
}
/**
 * The ring road as SVG. own: { [i]: { by, floors, pledged } }, colorOf(pid) -> CSS colour, hot: highlighted space.
 */
export function boardSvg({ own = {}, colorOf = () => GOLD, hot = -1, pick = null } = {}) {
  let g = !FRAME ? "" : `<rect x="2" y="2" width="${BW + 12}" height="${BH + 12}" rx="14" fill="none" stroke="${GOLD}" stroke-opacity=".55" stroke-width="2"/>`;
  RECTS.forEach((r, i) => { g += space(i, r, own[i], colorOf, i === hot, pick && pick.includes(i)); });
  return `<svg class="cap-boardsvg" viewBox="0 0 ${BW + 16} ${BH + 16}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}${g}</svg>`;
}
function space(i, [x0, y0, w, h, side], o, colorOf, on, can) {
  const x = x0 + 8, y = y0 + 8; // the frame sits 8px outside the tiles
  const s = SPACES[i], k = s.kind;
  let g = `<g class="cap-sp${can ? " can" : ""}" data-i="${i}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="5" fill="${on ? "rgba(246,220,156,.12)" : can ? "rgba(246,220,156,.07)" : "rgba(0,0,0,.34)"}" stroke="${on || can ? "#f6dc9c" : GOLD}" stroke-opacity="${on ? 1 : can ? .9 : .5}" stroke-width="${on ? 2.5 : can ? 2 : 1.2}"${on ? ' filter="url(#capglow)"' : ""}${can ? ' stroke-dasharray="6 4"' : ""}/>`;
  const cx = x + w / 2, sideways = side === "left" || side === "right";
  if (k === "corner" && i === 0 && PAYDAY_LOOK !== "plain" && PAYDAY_LOOK !== "border") return g + paydayLook(x, y, w, h) + "</g>";
  if (k === "corner") {
    g += icon(s.icon, cx, y + 30, 1.05, 1.8);
    const L = wrap(s.name.toUpperCase(), 11);
    L.forEach((l, j) => g += T(cx, y + 64 + j * 15, l, { w: 800, s: 11.5, c: GOLD, ls: ".14em" }));
    wrap(s.sub, 18).forEach((l, j) => g += T(cx, y + 66 + L.length * 15 + j * 12, l, { s: 9.5, w: 400, op: .65 }));
    if (i === 0 && PAYDAY_LOOK === "border") g += paydayBorder(x, y, w, h);
    return g + "</g>";
  }
  if (k === "st") {
    const col = DISTRICTS[s.d].c;
    if (TILE !== "inset") { if (TILE === "tint") g += `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="5" fill="${col}" fill-opacity=".15"/>`; g += endBand(x, y, w, h, side, col); }
    else {
    if (side === "top") g += `<rect x="${x + 6}" y="${y + h - 16}" width="${w - 12}" height="9" rx="2" fill="${col}"/>`;
    if (side === "bottom") g += `<rect x="${x + 6}" y="${y + 7}" width="${w - 12}" height="9" rx="2" fill="${col}"/>`;
    if (side === "right") g += `<rect x="${x + 7}" y="${y + 6}" width="8" height="${h - 12}" rx="2" fill="${col}"/>`;
    if (side === "left") g += `<rect x="${x + w - 15}" y="${y + 6}" width="8" height="${h - 12}" rx="2" fill="${col}"/>`;
    }
    const fb = (o && o.floors) || 0, beside = sideways && BSIDE === "beside" && BUILD !== "bars" && BUILD !== "ghost" && (fb || (OWNER === "plot" && o));
    const tx = beside ? (side === "right" ? x + 22 + (w - 30 - 36) / 2 - 2 : x + 40 + (w - 22 - 40) / 2) : side === "right" ? x + 22 + (w - 30) / 2 - 4 : side === "left" ? x + (w - 20) / 2 : cx;
    const lines = wrap(s.name, beside ? 10 : sideways ? 14 : 11);
    const lg = LOGOS && STREET_LOGO[s.name];
    const f0 = (o && o.floors) || 0, lift = f0 && sideways && !beside && BUILD !== "bars" && BUILD !== "ghost" ? 9 : 0;
    if (f0 && BUILD === "ghost") g += floorsMark(f0, { x, y, w, h, side, tx, cx, sideways }, o && colorOf(o.by));
    const ty = (side === "bottom" ? y + 36 : side === "top" ? y + 26 : y + h / 2 - (lines.length - 1) * 7 - 4 - lift) + (lg && sideways ? 14 : 0);
    lines.forEach((l, j) => g += T(tx, ty + j * 14, l, { s: 11.5, w: 700 }));
    const py = sideways ? ty + lines.length * 14 + 1 : side === "top" ? y + h - 26 : y + h - 12;
    if (lg) g += sideways ? icon(lg, tx, ty - 30, .6, 2.6) : icon(lg, cx, (ty + (lines.length - 1) * 14 + 4 + py - 11) / 2, lines.length > 2 ? .42 : .6, 2.6);
    g += T(tx, py, o && o.pledged ? "PLEDGED" : money(s.price), { s: o && o.pledged ? 9.5 : 11, w: 700, c: o && o.pledged ? "#ff8d8d" : GOLD, ls: o && o.pledged ? ".12em" : "" });
    const f = (o && o.floors) || 0;
    if (f && BUILD !== "ghost") g += floorsMark(f, { x, y, w, h, side, tx, cx, sideways, beside }, o && colorOf(o.by));
    else if (!f && o && OWNER === "plot") g += floorsMark(0, { x, y, w, h, side, tx, cx, sideways, beside }, colorOf(o.by));
  } else {
    const ic = k === "big" ? s.icon : k === "scandal" ? "paper" : k === "tip" ? "tip" : "tax";
    const label = k === "scandal" ? "SCANDAL" : k === "tip" ? "INSIDER TIP" : s.name;
    const plain = k === "big" || k === "tax";
    const sub = k === "big" ? (o && o.pledged ? "PLEDGED" : money(s.price)) : k === "tax" ? s.sub : "";
    const subC = o && o.pledged ? "#ff8d8d" : GOLD;
    if (sideways) {
      g += icon(ic, x + 24, y + h / 2, .8, 2);
      const ll = wrap(label, 11), ly = y + h / 2 - (sub ? 2 : -4) - (ll.length - 1) * 7;
      ll.forEach((l, j) => g += T(x + 44, ly + j * 13, l, { a: "start", s: plain ? 11.5 : 10, w: 800, c: plain ? "#f7f3ea" : GOLD, ls: plain ? "" : ".1em" }));
      if (sub) g += T(x + 44, ly + (ll.length - 1) * 13 + 15, sub, { a: "start", s: k === "tax" ? 9.5 : 11, w: 700, c: subC });
    } else {
      g += icon(ic, cx, y + (side === "top" ? 30 : 40), .95, 2);
      wrap(label, 10).forEach((l, j) => g += T(cx, y + (side === "top" ? 62 : 72) + j * 13, l, { s: plain ? 11.5 : 10, w: 800, c: plain ? "#f7f3ea" : GOLD, ls: plain ? "" : ".1em" }));
      if (sub) g += T(cx, y + h - 12, sub, { s: k === "tax" ? 9.5 : 11, w: 700, c: subC });
    }
  }
  if (o && o.by != null) g += ownerMark(o, colorOf(o.by), x, y, w, h, side, k);
  return g + "</g>";
}

/* ---------- the board in black glass and gold (Kevin 2026-12-26) ----------
   The tiles are pictures of a real 3D board (tools/capitalism/world/luxe.py), cut out one by one, so the board can still
   take the shape of any screen. Three shapes were made; the nearest one is used and only the side tiles stretch a little.
   Names, prices, owners and buildings are drawn over them as before. */
const SHAPES = [["wide", 650], ["mid", 835], ["tall", 1270]];
export const boardShape = () => SHAPES.slice().sort((a, b) => Math.abs(Math.log(a[1] / BH)) - Math.abs(Math.log(b[1] / BH)))[0][0];
const tileSrc = (shape, i) => `/brand/capitalism/tile/${shape}-${i}.webp`;
export const boardPics = () => SPACES.map((_, i) => tileSrc(boardShape(), i));
const WHITE = "#ffffff", PRICE = "#ffd982";
// a line of lettering squeezed to fit when it's too long for its tile
const fit = (x, y, t, room, o) => { const w = t.length * o.s * .59; return T(x, y, t, o).replace("<text ", `<text class="${o.k || "nm"}" ${w > room ? `textLength="${room}" lengthAdjust="spacingAndGlyphs" ` : ""}`); };
function glassSpace(i, [x0, y0, w, h, side], o, colorOf, on, can) {
  const x = x0 + 8, y = y0 + 8, s = SPACES[i], k = s.kind, cx = x + w / 2, flank = side === "left" || side === "right", f = (o && o.floors) || 0, big = k === "big";
  let g = `<g class="cap-sp${can ? " can" : ""}${flank ? " " + side : ""}" data-i="${i}"><image href="${tileSrc(boardShape(), i)}" x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" preserveAspectRatio="none"/>`;
  // squares with a symbol in the middle: when somebody stands here the symbol dims and the name moves up above their head
  const sym = k !== "st", lift = k === "corner" ? 40 : side === "top" ? 35 : 44;
  if (sym) g = g.replace('class="cap-sp', 'class="cap-sp sym').replace("<g ", `<g style="--up:-${lift}px" `) + `<rect class="veil" x="${x + 6}" y="${y + 6}" width="${flank ? 34 : w - 12}" height="${h - 12}" rx="6" fill="#0b0907"/>`;
  if (o && o.by != null) g += `<rect x="${x + 4.5}" y="${y + 4.5}" width="${w - 9}" height="${h - 9}" rx="6" fill="none" stroke="${colorOf(o.by)}" stroke-width="3"/>`;
  if (on) for (const [d, a] of [[13, .1], [9, .2], [5.5, .4], [2.5, 1]]) g += `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="7" fill="none" stroke="#ffdf95" stroke-opacity="${a}" stroke-width="${d}"/>`;
  if (can) g += `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="7" fill="rgba(246,220,156,.1)" stroke="#ffdf95" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  const nm = (a, b, t, room, sz = 14.2, more = {}) => fit(a, b, t, room, { s: sz, w: 800, c: WHITE, ...more }), pr = (a, b, t, more = {}) => T(a, b, t, { s: 13.6, w: 800, c: PRICE, ...more }).replace("<text ", '<text class="pr" ');
  const cost = o && o.pledged ? "PLEDGED" : k === "tax" ? s.sub : f ? "" : big || k === "st" ? money(s.price) : "", red = o && o.pledged ? { c: "#ff8d8d", s: 10.5, ls: ".1em" } : {};
  if (k === "corner") {
    const L = wrap(s.name.toUpperCase(), 11), sub = i === 0 ? ["Collect $200K"] : i === 9 ? ["Collect the pot"] : i === 16 ? ["$50K, free floor"] : ["Lawyer up or", "roll a double"];
    L.forEach((l, j) => { g += nm(cx, y + 64 + j * 14.5, l, w - 16, 12.6, { c: GOLD, ls: ".12em" }); });
    sub.forEach((l, j) => { g += T(cx, y + 65 + L.length * 15 + j * 12, l, { s: 10.2, w: 600, op: .9 }).replace("<text ", '<text class="pr" '); });
    if (i === 0) g += paydayBorder(x, y, w, h);
  } else if (flank) {
    const st = k === "st", mid = y + h / 2, beside = st && f, label = k === "scandal" ? "SCANDAL" : k === "tip" ? "INSIDER TIP" : s.name;
    const tx = st ? (side === "right" ? x + 22 + (w - 30) / 2 - (beside ? 17 : 1) : x + (w - 20) / 2 + (beside ? 15 : 1)) : x + 44, room = st ? w - (beside ? 62 : 34) : w - 52, a = st ? "middle" : "start";
    const L = wrap(label, st ? (beside ? 9 : 14) : 11), n = L.length + (cost ? 1 : 0), top = mid - (n - 1) * 8 + 5;
    L.forEach((l, j) => { g += nm(tx, top + j * 16, l, room, 13.6, { a, ...(k === "tip" || k === "scandal" ? { c: GOLD, ls: ".06em", s: 12 } : {}) }); });
    if (cost) g += pr(tx, top + L.length * 16 + .500, cost, { a, s: k === "tax" ? 11.5 : 13.2, ...red });
    if (f) g += floorsMark(f, { x, y, w, h, side, tx, cx, sideways: true, beside: true }, colorOf(o.by));
  } else {
    const st = k === "st", label = k === "scandal" ? "SCANDAL" : k === "tip" ? "INSIDER TIP" : s.name, L = wrap(label, 11), three = L.length > 2, py = side === "top" ? y + h - (st ? 27 : 13) : y + h - 13;
    const y1 = st ? (side === "bottom" ? y + (three ? 33 : 37) : y + 27) : y + (side === "top" ? 62 : 71);
    L.forEach((l, j) => { g += nm(cx, y1 + j * (three ? 13.5 : 16), l, w - 14, three ? 12.6 : st || big || k === "tax" ? 14.2 : 11.8, k === "scandal" || k === "tip" ? { c: GOLD, ls: ".08em" } : {}); });
    if (cost) g += pr(cx, py, cost, { ...(k === "tax" ? { s: 11.5 } : {}), ...red });
    if (f) g += floorsMark(f, { x, y: y + (side === "bottom" ? 1 : -1), w, h, side, tx: cx, cx, sideways: false }, colorOf(o.by));
  }
  return g + "</g>";
}
export function glassBoard({ own = {}, colorOf = () => GOLD, hot = -1, pick = null } = {}) {
  const order = SPACES.map((_, i) => i).sort((a, b) => (a === hot) - (b === hot)); // the glowing tile last, so its glow lies over its neighbours
  return `<svg class="cap-boardsvg" viewBox="0 0 ${BW + 16} ${BH + 16}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${DEFS}${order.map((i) => glassSpace(i, RECTS[i], own[i], colorOf, i === hot, pick && pick.includes(i))).join("")}</svg>`;
}

/** A street or Big Industry deed card (250 x 330). rentOn: highlighted row. */
export function deedSvg(i, { rentOn = -1, own = null, w = 250 } = {}) {
  const st = SPACES[i];
  let g = `<rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="#0d0c0d" stroke="url(#capgd)" stroke-width="3"/>`;
  if (st.kind === "big") {
    // Kevin: the Bigs get the same full-width colour strip as the streets, in gold (they're one set of four)
    g += `<path d="M3 80 V16 Q3 3 16 3 H${w - 16} Q${w - 3} 3 ${w - 3} 16 V80 Z" fill="${GOLD}"/><rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="none" stroke="url(#capgd)" stroke-width="3"/>`;
    g += T(w / 2, 34, "BIG INDUSTRY", { s: 10.5, w: 800, c: "#140f08", ls: ".26em" }) + T(w / 2, 58, st.name.toUpperCase(), { s: 15, w: 800, c: "#140f08", ls: ".14em" });
    ["Own 1", "Own 2", "Own 3", "Own all 4"].forEach((l, j) => { const yy = 115 + j * 30, on = j === rentOn;
      if (on) g += `<rect x="12" y="${yy - 20}" width="${w - 24}" height="28" rx="5" fill="rgba(246,220,156,.14)" stroke="#f6dc9c" stroke-width="1.2"/>`;
      g += T(24, yy, l, { a: "start", s: 13, w: on ? 700 : 500, c: on ? "#f6dc9c" : "#f7f3ea" }) + T(w - 24, yy, money(BIG_RENT[j + 1]), { a: "end", s: 13.5, w: 800, c: GOLD }); });
    g += `<path d="M20 248 H${w - 20}" stroke="${GOLD}" stroke-opacity=".35"/>` + T(w / 2, 274, "Rent grows with every Big you own", { s: 11.5, w: 600, op: .8 });
  } else {
    const d = DISTRICTS[st.d], r = rents(st.price);
    const lg = LOGOS && STREET_LOGO[st.name];
    if (lg) { g += `<rect x="12" y="12" width="${w - 24}" height="54" rx="6" fill="${d.c}"/>` + icon(lg, 38, 39, .78, 2.4).replace(`stroke="${GOLD}"`, 'stroke="#140f08"') + T(w / 2 + 14, 32, d.n.toUpperCase(), { s: 10, w: 800, c: "#140f08", ls: ".22em" }) + T(w / 2 + 16, 54, st.name.toUpperCase(), { s: st.name.length > 18 ? 10 : st.name.length > 14 ? 12 : 14, w: 800, c: "#140f08", ls: st.name.length > 18 ? ".04em" : ".1em" }); }
    else g += `<path d="M3 80 V16 Q3 3 16 3 H${w - 16} Q${w - 3} 3 ${w - 3} 16 V80 Z" fill="${d.c}"/><rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="none" stroke="url(#capgd)" stroke-width="3"/>` + T(w / 2, 34, d.n.toUpperCase(), { s: 10.5, w: 800, c: "#140f08", ls: ".26em" }) + T(w / 2, 58, st.name.toUpperCase(), { s: st.name.length > 18 ? 13 : 15, w: 800, c: "#140f08", ls: ".14em" });
    r.forEach((v, j) => { const yy = (lg ? 96 : 115) + j * 28.5, on = j === rentOn;
      if (on) g += `<rect x="12" y="${yy - 19}" width="${w - 24}" height="27" rx="5" fill="rgba(246,220,156,.14)" stroke="#f6dc9c" stroke-width="1.2"/>`;
      g += T(24, yy, FLOOR_LABEL[j], { a: "start", s: 13, w: on ? 700 : 500, c: on ? "#f6dc9c" : "#f7f3ea" }) + T(w - 24, yy, money(v), { a: "end", s: 13.5, w: 800, c: GOLD }); });
    g += `<path d="M20 251 H${w - 20}" stroke="${GOLD}" stroke-opacity=".35"/>` + T(w / 2, 272, `Gentrify: ${money(floorCost(st.price))} a floor`, { s: 12, w: 600, op: .8 }) + T(w / 2, 292, "Own the whole district and rent doubles", { s: 10.5, w: 400, op: .55 });
  }
  g += T(w / 2, 314, own && own.pledged ? "PLEDGED TO THE BANK" : `PRICE ${money(st.price)}`, { s: 11.5, w: 800, c: own && own.pledged ? "#ff8d8d" : GOLD, ls: ".2em" });
  return `<svg class="cap-card" viewBox="0 0 ${w} 330">${DEFS}${g}</svg>`;
}
/** The Scandal card: a tabloid front page in gold on black (250 x 330). */
export function scandalSvg(c, w = 250) {
  const g = `<rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="#0d0c0d" stroke="url(#capgd)" stroke-width="3"/>
  ${T(w / 2, 38, "SCANDAL", { s: 22, w: 800, c: GOLD, ls: ".38em" })}<path d="M18 54 H${w - 18} M18 59 H${w - 18}" stroke="${GOLD}" stroke-opacity=".6"/>
  ${T(w / 2, 76, "THE GREEDWICH GAZETTE · EXCLUSIVE", { s: 8.5, w: 700, c: GOLD, ls: ".18em", op: .8 })}
  ${c.head.map((l, j) => T(w / 2, 122 + j * 32, l, { s: 25, w: 800 })).join("")}
  ${c.body.map((l, j) => T(w / 2, 136 + c.head.length * 32 + j * 19, l, { s: 13.5, w: 400, op: .8 })).join("")}
  <path d="M18 300 H${w - 18}" stroke="${GOLD}" stroke-opacity=".35"/>${T(w / 2, 318, "READ ALOUD, THEN BIN IT", { s: 9, w: 700, c: GOLD, ls: ".22em", op: .7 })}`;
  return `<svg class="cap-card" viewBox="0 0 ${w} 330">${DEFS}${g}</svg>`;
}
/** An Insider Tip card (250 x 330), or its back when hidden. */
export function tipSvg(id, { hidden = false, w = 250 } = {}) {
  const c = TIPS[id] || { title: "", body: [] };
  let g = `<rect x="1.5" y="1.5" width="${w - 3}" height="327" rx="14" fill="#0d0c0d" stroke="url(#capgd)" stroke-width="3"/>${icon("tip", w / 2, 70, 2.2, 1.6)}${T(w / 2, 130, "INSIDER TIP", { s: 13, w: 800, c: GOLD, ls: ".3em" })}`;
  if (hidden) g += T(w / 2, 190, "Top secret.", { s: 18, w: 700 }) + T(w / 2, 216, "Only they know what it says.", { s: 12.5, w: 400, op: .7 });
  else { const L = wrap(c.title, 14); g += L.map((l, j) => T(w / 2, 180 + j * 28, l, { s: 23, w: 800 })).join("") + c.body.map((l, j) => T(w / 2, 200 + L.length * 28 + j * 18, l, { s: 13, w: 400, op: .75 })).join(""); }
  g += `<path d="M18 300 H${w - 18}" stroke="${GOLD}" stroke-opacity=".35"/>${T(w / 2, 318, hidden ? "KEEP IT QUIET" : TIPS[id] && TIPS[id].keep ? "KEEP IT TILL YOU NEED IT" : "USED STRAIGHT AWAY", { s: 9, w: 700, c: GOLD, ls: ".22em", op: .7 })}`;
  return `<svg class="cap-card" viewBox="0 0 ${w} 330">${DEFS}${g}</svg>`;
}
/** A die face as SVG markup. */
let dieN = 0; // each die gets its own gradient id: a hidden die's gradient can't paint a visible one (Kevin saw pips with no die)
export function dieSvg(n, s = 46) {
  const gid = "capivo" + (++dieN);
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n] || [];
  return `<svg width="${s}" height="${s}" viewBox="-50 -50 100 100"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ea"/><stop offset="1" stop-color="#e6dcc4"/></linearGradient></defs><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#f1e9d6"/><rect x="-46" y="-46" width="92" height="92" rx="18" fill="url(#${gid})"/>${P.map(([x, y]) => `<circle cx="${x * 25}" cy="${y * 25}" r="9.5" fill="#000"/>`).join("")}</svg>`;
}
