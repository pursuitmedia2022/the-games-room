// CAPITALISM (Classic hub, Kevin 2026-12-06): the city of Greedwich, its 40 spaces, the Scandal and Insider Tip
// decks, and the drawings shared by the TV and the phones (board, deed card, tabloid card, tip card).
// Everything here is our own: own city, streets, tones, cards and pieces (players use their poker chips).
// Money is kept in thousands ($1,240K). The board itself is lib/capisle.js, the pages are lib/cappages.js.

export const GOLD = "#e2c07f";
export const START_CASH = 1500, PAYDAY = 200, LAWYER = 50, BRIBE = 50;

/* ---------- the eight districts, cheapest first: c = the colour, lo = its dark end, ink = its writing on paper ---------- */
const D = (n, c, lo, ink) => ({ n, c, lo, ink });
export const DISTRICTS = {
  gut: D("The Gutter", "#9a6bd8", "#51298c", "#3b1b6b"), skid: D("Skid Row", "#f07a2c", "#b9430c", "#7a2a06"), cool: D("Up & Coming", "#8fb4c9", "#4c7189", "#2b4a5e"),
  strip: D("The Strip", "#e2324a", "#9c0f25", "#7d0b1d"), inf: D("Influencer Bay", "#ff6fb5", "#c0267a", "#8a1455"), fin: D("The Square Mile", "#1fb079", "#07674a", "#0d4a33"),
  old: D("Old Money Hill", "#4583f2", "#173f9f", "#122f7a"), bill: D("Billionaires' Row", "#f7cf6a", "#c58a1c", "#7a4f08"),
};

/* ---------- the 40 spaces, clockwise from the top-left corner (Kevin 2026-12-28: "fit the proper amount of tiles in"; names his picks) ---------- */
const C = (name, sub, icon, what) => ({ kind: "corner", name, sub, icon, what });
const St = (name, price, d, icon) => ({ kind: "st", name, price, d, icon });
const Big = (name, icon, price = 200) => ({ kind: "big", name, price, icon });
const Scandal = () => ({ kind: "scandal", name: "Scandal", icon: "paper" }), Tip = () => ({ kind: "tip", name: "Insider Tip", icon: "tip" });
export const SPACES = [
  C("Payday", "Collect $200K", "pay2", "payday"),
  St("Overdraft Alley", 40, "gut", "wallet"), Tip(), St("Feet Pics Close", 50, "gut", "foot"), { kind: "tax", name: "Stealth Tax", sub: "Pay $100K", amount: 100, icon: "tax" }, Big("Big Tobacco", "smoke"),
  St("Kidney Sale Lane", 80, "skid", "kidney"), Scandal(), St("Repo Man Row", 80, "skid", "hook"), St("Bin Fire Alley", 100, "skid", "bin"), St("Vape Street", 120, "cool", "vape"), Big("Power Grab", "bolt", 150),
  C("Under Audit", "Lawyer up", "glass", "jail"),
  St("Artisan Toast Yard", 120, "cool", "toast"), St("Slumlord Square", 140, "cool", "crown"), Big("Big Pharma", "pill"), St("One Night Strand", 150, "strip", "bed"), Tip(), St("Hangover Square", 150, "strip", "cocktail"), St("Walk of Shame", 170, "strip", "heel"),
  C("Tax Haven", "Collect the pot", "palm", "haven"),
  St("Thirst Trap Terrace", 180, "inf", "trap"), Scandal(), St("Sugar Daddy Drive", 180, "inf", "sugar"), St("Hush Money Mews", 200, "fin", "zip"), Big("Big Oil", "drop"), St("Cooked Books Corner", 200, "fin", "pot"), St("Golden Parachute Place", 220, "fin", "chute"), Big("Tap Water Co", "tap", 150),
  St("Midlife Crisis Marina", 240, "old", "shades"), St("Third Wife Terrace", 240, "old", "ring3"), St("Nepotism Close", 260, "old", "dummy"),
  C("Bribe City Hall", "$50K, free house", "hall", "hall"),
  Tip(), St("Tax Dodge Quay", 280, "bill", "palmcase"), Big("Big Tech", "eye"), Scandal(), St("Big Deck Energy", 320, "bill", "deck"), { kind: "tax", name: "Divorce Settlement", sub: "Lose 10%", pct: 10, icon: "tax" }, St("God Complex", 400, "bill", "halo"),
].map((s, i) => ({ ...s, i }));
export const N = SPACES.length;
/** The space with this name, or the corner that does this. */
export const spaceOf = (x) => SPACES.findIndex((s) => s.name === x || s.what === x || s.kind === x);
export const JAIL = spaceOf("jail");
export const inDistrict = (d) => SPACES.filter((s) => s.d === d).map((s) => s.i);
export const BIGS = SPACES.filter((s) => s.kind === "big").map((s) => s.i);

/** Rent table for a street: bare land, 1 house, 2 houses, a complex, a hotel. */
export const rents = (p) => [Math.round(p / 10), Math.round(p * .45 / 5) * 5, Math.round(p * 1.25 / 5) * 5, Math.round(p * 3.4 / 10) * 10, Math.round(p * 4.7 / 10) * 10];
export const floorCost = (p) => Math.round(p / 2 / 10) * 10;
export const BIG_RENT = [0, 40, 80, 120, 170, 230, 300]; // for each Big its owner has
export const FLOOR_LABEL = ["Bare land", "1 house", "2 houses", "Complex", "Hotel"];
/** What the next one is called, and the same with "a" in front: a house, a second house, a complex, a hotel. */
export const NEXT_LABEL = ["House", "2nd house", "Complex", "Hotel"], A_LABEL = ["bare land", "a house", "two houses", "a complex", "a hotel"];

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
  { head: ["Tenants", "unionise"], body: ["Pay $25K a house", "and $100K a hotel."], fx: { repairs: [25, 100] } },
  { head: ["Rich aunt", "remembers you"], body: ["The one you never visited.", "Collect $200K."], fx: { get: 200 } },
  { head: ["Startup", "pivots to AI"], body: ["Investors throw money", "at it. Collect $120K."], fx: { get: 120 } },
  { head: ["Golf buddy", "made a judge"], body: ["Keep a free", "Bribe the Judge tip."], fx: { tip: "judge" } },
  { head: ["Shareholders", "revolt"], body: ["Buy them off.", "Pay $100K."], fx: { pay: 100 } },
  { head: ["Ponzi scheme", "pays out"], body: ["For now. Collect $50K", "from every player."], fx: { getEach: 50 } },
  { head: ["Tycoon says", "“I am God”"], body: ["Advance to God Complex.", "Pay up if it's owned."], fx: { goto: N - 1 } },
  { head: ["Back to", "the day job"], body: ["Advance to Payday", "and collect $200K."], fx: { goto: 0 } },
  { head: ["Surprise", "tax audit"], body: ["Pay 10% of your cash", "into the Tax Haven pot."], fx: { losePct: 10, toPot: true } },
  { head: ["Influencer", "marriage ends"], body: ["Lawyers are expensive.", "Pay $80K."], fx: { pay: 80 } },
];
// Insider Tips: private, shown only on your phone (or the TV in solo). keep = held until it's useful.
export const TIPS = {
  judge: { title: "Bribe the Judge", body: ["Walk free from", "Under Audit"], keep: true },
  freeze: { title: "Rent Freeze", body: ["Skip the next rent", "you owe. Used for you."], keep: true },
  permit: { title: "Planning Permission", body: ["One free house", "when you gentrify"], keep: true },
  parachute: { title: "Golden Parachute", body: ["Go bust once and", "walk away with $200K"], keep: true },
  loophole: { title: "Tax Loophole", body: ["Dodge the next tax", "or settlement"], keep: true },
  takeover: { title: "Hostile Takeover", body: ["Buy a rival's bare street", "at +50%. No refusing"], keep: true },
  trading: { title: "Insider Trading", body: ["Act fast.", "Collect $150K now."], get: 150 },
  pump: { title: "Pump and Dump", body: ["Collect $40K from", "every other player"], getEach: 40 },
};
export const TIP_DECK = ["judge", "judge", "freeze", "freeze", "permit", "permit", "parachute", "loophole", "loophole", "takeover", "takeover", "trading", "trading", "pump"];

/* ---------- drawing ---------- */
export const ICON = {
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
  // the streets' own icons (Kevin 2026-12-28)
  bin: `<path d="M-12 1 H12 L9.5 20 H-9.5 Z M-15 1 H15 M-4 6 L-3 15 M4 6 L3 15"/><path d="M-9 -3 C-14 -10 -6 -12 -7 -19 C-1 -16 -2 -11 0 -9 C2 -11 2 -14 1 -16 C9 -13 12 -8 8 -3"/>`,
  vape: `<path d="M-19 15 L3 2 M-16 20 L6 7 M-19 15 L-16 20 M3 2 L6 7 M4 4 L10 1"/><path d="M4 -7 q-6 0 -6 -5 t6 -5 q2 -4 7 -2.5 q5 -1 6 4 q4 1.5 3 5.5 q-1.5 3 -6 3 Z"/>`,
  toast: `<path d="M-12 18 V-1 q-6 -2 -5 -9 q2 -8 17 -8 t17 8 q1 7 -5 9 V18 Z"/><path d="M-3.5 0 h7 v7 h-7 Z"/>`,
  cocktail: `<path d="M-15 -11 H15 L0 6 Z M0 6 V18 M-8 18 H8 M-10 -5.5 H10"/><path d="M4 -5 L13 -20"/><circle cx="3" cy="-3" r="2"/>`,
  heel: `<path d="M-17 -15 C-13 -1 -4 7 8 9 q9 1 12 6 H4 C-4 14 -9 9 -13 4 L-14 16 H-17 L-19 -5 Z"/>`,
  chute: `<path d="M-20 -4 C-20 -24 20 -24 20 -4 q-3.5 -4 -7 0 q-6.5 -5 -13 0 q-6.5 -5 -13 0 q-3.5 -4 -7 0 Z M-20 -4 L-5 10 M20 -4 L5 10 M0 -4 V9 M-6 10 H6 V19 H-6 Z"/>`,
  dummy: `<path d="M-15 -1 q15 -7 30 0 q-1 8 -8 9 q-7 -3 -14 0 q-7 -1 -8 -9 Z"/><path d="M-4 -5 q-4 -5 -3 -9 q1 -5 7 -5 t7 5 q1 4 -3 9"/><circle cx="0" cy="13.5" r="6.5"/>`,
  wallet: `<path d="M-17 -9 H12 q4 0 4 4 V11 q0 4 -4 4 H-13 q-4 0 -4 -4 Z M-17 -9 q0 -5 5 -5 H9 V-9 M16 -2 H7 q-4 0 -4 4.5 T7 7 H16 M8 2.5 h.1"/>`,
  foot: `<path d="M-6 17 C-14 17 -13 8 -11 3 C-9 -2 -13 -5 -10 -9 C-6 -13 6 -10 8 -3 C10 4 2 5 2 11 C2 15 -1 17 -6 17 Z M-10 -14 a3.4 3.4 0 1 0 .1 0 M-2.5 -16 a2.4 2.4 0 1 0 .1 0 M3.5 -14.5 a2 2 0 1 0 .1 0 M8.5 -11.5 a1.8 1.8 0 1 0 .1 0 M12 -7.5 a1.5 1.5 0 1 0 .1 0"/>`,
  kidney: `<path d="M-2 -15 C-14 -19 -19 -4 -14 6 C-10 15 1 17 5 11 C8 6 0 4 1 -1 C2 -6 9 -4 8 -9 C7 -13 2 -14 -2 -15 Z M3 1 C9 1 11 6 11 17 M-10 -4 C-10 -8 -8 -10 -5 -10"/>`,
  hook: `<path d="M0 -18 a3.5 3.5 0 1 0 .1 0 M0 -11 V-3 C0 1 9 1 9 8 A9 9 0 0 1 -9 8 L-9 5 L-13 9 M-9 5 L-5 9 M-4 -3 H4"/>`,
  crown: `<path d="M-16 12 L-18 -8 L-8 1 L0 -14 L8 1 L18 -8 L16 12 Z M-16 17 H16 M0 -18 h.1 M-18 -12 h.1 M18 -12 h.1"/>`,
  bed: `<path d="M-18 14 V-10 M-18 8 H18 V14 M18 8 V2 q0 -4 -4 -4 H-4 V8 M-14 3 a3.5 3.5 0 1 0 .1 0 M7 -8 C2 -12 4 -17 7 -14 C10 -17 12 -12 7 -8 Z"/>`,
  trap: `<path d="M-13 -13 H13 L0 3 Z M0 3 V15 M-8 16 H8 M-8 -7 H8 M5 -13 L10 -19 M-3 -10 h.1"/>`,
  sugar: `<path d="M-14 -2 H14 Q14 14 4 14 H-4 Q-14 14 -14 -2 Z M-7 18 H7 M-14 1 q-5 0 -4 4 t6 3 M14 1 q5 0 4 4 t-6 3 M-10 -2 V-10 H-2 V-2 M1 -2 V-8 H9 V-2 M-4 -10 V-17 H4 V-8"/>`,
  zip: `<path d="M-18 0 C-12 -10 -5 -12 0 -7 C5 -12 12 -10 18 0 C10 13 -10 13 -18 0 Z M-18 0 H12 M-12 -2.5 V2.5 M-7 -2.5 V2.5 M-2 -2.5 V2.5 M3 -2.5 V2.5 M8 -2.5 V2.5 M13 0 L17 6"/>`,
  pot: `<path d="M-13 -1 H13 V11 q0 5 -5 5 H-8 q-5 0 -5 -5 Z M-17 -1 H17 M-13 5 H-18 M13 5 H18 M-8 -1 L-10 -13 L-2 -15 L0 -1 M4 -1 L9 -14 M10 -17 a2 2 0 1 0 .1 0"/>`,
  shades: `<path d="M-18 -6 H18 M-16 -6 Q-17 9 -9 9 Q-1 9 -2 -6 M16 -6 Q17 9 9 9 Q1 9 2 -6 M-13 -2 L-9 4"/>`,
  ring3: `<path d="M0 -2 a9.5 9.5 0 1 0 .1 0 M-7 -13 L-4 -18 H4 L7 -13 L0 -4 Z M-7 -13 H7"/>`,
  palmcase: `<path d="M-16 2 H16 V16 H-16 Z M-16 8 H16 M-2 8 h4 M0 2 C-1 -4 0 -8 2 -11 M2 -11 C-3 -17 -9 -15 -11 -10 M2 -11 C7 -17 13 -14 14 -9 M2 -11 C2 -16 5 -19 9 -19 M2 -11 C-2 -10 -5 -7 -5 -3"/>`,
  deck: `<path d="M-19 5 H20 Q14 16 5 16 H-13 Q-18 12 -19 5 Z M-13 5 V-2 H6 L11 5 M-8 -2 V-8 H0 L4 -2 M-3 -8 V-16"/>`,
  halo: `<ellipse cx="0" cy="-14" rx="11" ry="4"/><path d="M-12 18 V4 L-16 -4 L-6.5 2 L0 -6 L6.5 2 L16 -4 L12 4 V18 Z M-12 12.5 H12"/>`,
  bolt: `<path d="M3 -16 L-9 3 H-1 L-4 16 L9 -4 H1 Z"/>`,
  tap: `<path d="M-15 -8 H4 q8 0 8 8 v3 h-7 v-2 q0 -2 -2 -2 H-15 Z M-5 -8 v-6 M-11 -14 H1"/><path d="M8.5 8 q-4 5 0 7 q4 -2 0 -7z"/>`,
};
export const icon = (k, x, y, s = 1, sw = 2, col = GOLD) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</g>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#39;");
export const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-family="${o.f || "Open Sans, sans-serif"}" font-weight="${o.w || 600}" font-size="${o.s || 12}" fill="${o.c || "#f7f3ea"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}>${esc(t)}</text>`;
export const wrap = (s, n = 13) => { const out = [""]; String(s).split(" ").forEach((x) => { if ((out[out.length - 1] + " " + x).trim().length > n) out.push(x); else out[out.length - 1] = (out[out.length - 1] + " " + x).trim(); }); return out; };
export const DEFS = `<defs><linearGradient id="capgd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".45" stop-color="#e2c07f"/><stop offset=".55" stop-color="#a87a35"/><stop offset="1" stop-color="#f2d58e"/></linearGradient>
 <filter id="capglow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;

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
