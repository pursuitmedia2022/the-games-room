// Concept cast for Hold'em, Craps and Gin Rummy. Same build as the other chip casts: poker chip, dot eyes, no hands, props.
const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
const STY = `<style>.ka{transform-box:fill-box}.kb{animation:kb 2.2s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes kb{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
.ks{animation:ks 1.6s ease-in-out infinite}@keyframes ks{0%,100%{transform:scale(.6);opacity:.4}50%{transform:scale(1.15);opacity:1}}
.kd{animation:kd 1.1s ease-in-out infinite alternate;transform-origin:50% 50%}@keyframes kd{from{transform:rotate(-12deg) translateY(0)}to{transform:rotate(14deg) translateY(-4px)}}</style>`;
const wrap = (inner) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${STY}${inner}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;
const eyes = (c, y = 46, r = 3.5, a = 39, b = 61) => `<circle cx="${a}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${b}" cy="${y}" r="${r}" fill="${c}"/>`;
const die = (x, y, s, rot, pips = 5, cls = "") => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><g class="ka ${cls}"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="#f7f3ea" stroke="#5a0c12" stroke-width="1.4"/>${({ 1: [[0, 0]], 2: [[-4, -4], [4, 4]], 3: [[-4.5, -4.5], [0, 0], [4.5, 4.5]], 5: [[-4.5, -4.5], [4.5, -4.5], [0, 0], [-4.5, 4.5], [4.5, 4.5]], 6: [[-4, -5], [4, -5], [-4, 0], [4, 0], [-4, 5], [4, 5]] })[pips].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#c8102e"/>`).join("")}</g></g>`;
const card = (x, y, rot, t, s, red) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-9" y="-12.5" width="18" height="25" rx="2.5" fill="#111" stroke="#d4b07a" stroke-width="1.2"/><text x="-5" y="-3" font-size="8" font-weight="800" font-family="Open Sans" fill="${red ? "#e0465c" : "#f4f1ea"}">${t}</text><text x="0" y="8" font-size="9" text-anchor="middle" fill="${red ? "#e0465c" : "#f4f1ea"}">${s}</text></g>`;

export const CAST = {
  // ---------------- Hold'em ----------------
  dealer: { game: "holdem", name: "The Dealer", role: "Hosts the table. Green eyeshade, bow tie, seen it all. Calls the flop, turn and river.",
    lines: ["Cards in the air.", "Here comes the river. Hold on to something."],
    svg: wrap(`${chip("#0f6b3e", "#f3ead6", "#06301b")}
      ${F("M14 20 Q50 -4 86 20 L80 26 Q50 12 20 26 Z", "rgba(60,220,140,.75)", `stroke="#06301b" stroke-width="1.6"`)}${L("M14 20 Q50 2 86 20", "#06301b", 1.2)}
      ${L("M32 37 L45 38", "#06180e", 2.6)}${L("M55 38 L68 37", "#06180e", 2.6)}${eyes("#06180e")}
      ${L("M41 63 Q50 66 59 63", "#06180e", 2.6)}
      ${F("M38 84 L50 89 L38 94 Z M62 84 L50 89 L62 94 Z", "#c8102e", `stroke="#3a0610" stroke-width="1.2"`)}<circle cx="50" cy="89" r="2.6" fill="#c8102e" stroke="#3a0610" stroke-width="1"/>
      <g class="ka kd">${card(90, 60, 14, "A", "♠")}</g>`) },
  shark: { game: "holdem", name: "The Shark", role: "Never smiles, never blinks. Fin on top, mirror shades. Raises everything.",
    lines: ["I smell chips.", "Nice hand. Shame it's mine now."],
    svg: wrap(`${F("M40 10 Q52 -26 70 -30 Q62 -10 66 10 Z", "#5d7894", `stroke="#1c2a3a" stroke-width="1.8" stroke-linejoin="round"`)}
      ${chip("#5d7894", "#e8eef5", "#1c2a3a")}
      ${F("M25 40 H48 L46 51 Q37 55 28 51 Z", "#0c1520")}${F("M52 40 H75 L72 51 Q63 55 54 51 Z", "#0c1520")}${L("M48 42 H52", "#0c1520", 2.4)}${L("M29 43 L37 49 M56 43 L64 49", "rgba(180,220,255,.7)", 1.6)}
      ${F("M33 62 L67 62 L64 68 L36 68 Z", "#0c1520")}${L("M37 62 L40 66 L43 62 L46 66 L49 62 L52 66 L55 62 L58 66 L61 62 L64 66", "#f7f3ea", 1.4)}
      ${L("M66 64 L84 58", "#d9b98a", 2.2)}`) },
  tex: { game: "holdem", name: "Tex", role: "Big hat, bigger bluffs. Chews a toothpick and goes all in far too often.",
    lines: ["Well butter my biscuit. All in.", "Fold 'em, partner. Nobody'll know."],
    svg: wrap(`${chip("#a8642a", "#f3ead6", "#4a2608")}
      <g transform="rotate(-6 50 10)">${F("M30 14 Q28 -14 38 -16 Q50 -8 62 -16 Q72 -14 70 14 Z", "#6a3d16", `stroke="#2a1505" stroke-width="1.8"`)}<rect x="30" y="6" width="40" height="5" fill="#d4b07a"/>${F("M4 14 Q8 22 26 20 Q50 24 74 20 Q92 22 96 14 Q90 10 78 15 Q50 18 22 15 Q10 10 4 14 Z", "#6a3d16", `stroke="#2a1505" stroke-width="1.8"`)}</g>
      ${L("M32 39 Q38 37 45 40", "#2a1505", 2.4)}${L("M55 40 Q62 37 68 39", "#2a1505", 2.4)}${eyes("#2a1505", 47)}
      ${L("M38 64 Q50 70 60 63", "#2a1505", 2.8)}${L("M58 64 L80 72", "#e8d2a0", 2.2)}`) },
  lou: { game: "holdem", name: "Lucky Lou", role: "Plays any two cards because they feel lucky. Clover in his hat, horseshoe on a chain.",
    lines: ["I asked the river nicely.", "Seven-deuce. My lucky hand!"],
    svg: wrap(`${chip("#2f8f4e", "#f2c230", "#0f3a1e")}
      ${F("M28 14 Q30 -6 50 -8 Q70 -6 72 14 Z", "#1d5c33", `stroke="#0b2414" stroke-width="1.6"`)}<rect x="28" y="7" width="44" height="5" fill="#f2c230"/>${F("M18 14 H82 Q84 18 80 19 H20 Q16 18 18 14 Z", "#1d5c33", `stroke="#0b2414" stroke-width="1.6"`)}
      <g transform="translate(64 2)"><g class="ka ks">${[0, 90, 180, 270].map((r) => `<circle cx="0" cy="-3.6" r="3.6" fill="#7cc242" transform="rotate(${r})"/>`).join("")}</g></g>
      ${L("M33 39 Q39 35 45 39", "#0b1f10", 2.4)}${L("M55 39 Q61 35 67 39", "#0b1f10", 2.4)}${eyes("#0b1f10")}
      ${F("M37 60 Q50 74 63 60 Z", "#0b1f10")}${F("M41 61 H59 L58 63.5 H42 Z", "#f7f3ea")}
      <g transform="translate(86 74)"><g class="ka kb">${L("M0 -18 L0 -6", "#d4b07a", 1.4)}${L("M-7 8 Q-9 -6 0 -7 Q9 -6 7 8", "#c9ccd2", 4.2)}</g></g>`) },
  // ---------------- Craps ----------------
  stickman: { game: "craps", name: "The Stickman", role: "Runs the dice. Waistcoat, bow tie, his hooked stick floats beside him. Never stops calling.",
    lines: ["Coming out! New shooter!", "Yo-leven! Pay the field!"],
    svg: wrap(`${chip("#7a1420", "#f3ead6", "#320409")}
      ${F("M30 14 Q30 0 50 -1 Q70 0 70 14 Z", "#141416", `stroke="#d4b07a" stroke-width="1.4"`)}<rect x="30" y="8" width="40" height="5" fill="#d4b07a"/>${F("M22 14 H78 Q80 18 76 18 H24 Q20 18 22 14 Z", "#141416", `stroke="#d4b07a" stroke-width="1.4"`)}
      ${L("M32 37 Q39 34 45 37", "#f3ead6", 2.4)}${L("M55 37 Q61 34 68 37", "#f3ead6", 2.4)}${eyes("#f3ead6", 45)}
      ${F("M38 58 Q50 72 62 58 Q50 62 38 58 Z", "#f3ead6")}
      ${L("M40 54 Q45 50 50 54 Q55 50 60 54", "#f3ead6", 2.6)}
      ${F("M38 84 L50 89 L38 94 Z M62 84 L50 89 L62 94 Z", "#d4b07a", `stroke="#3a2a10" stroke-width="1.2"`)}
      <g transform="translate(92 70) rotate(-14)"><g class="ka kb">${L("M0 34 L0 -26 Q0 -34 -8 -32", "#d9b98a", 3.4)}${L("M0 34 L0 -26 Q0 -34 -8 -32", "#7a5530", 1)}</g></g>`) },
  luck: { game: "craps", name: "Lady Luck", role: "Sparkles, fluttery lashes, dice earrings. Blows on the shooter's dice and gloats when they land.",
    lines: ["Blow on them, darling.", "Six the hard way. I felt that."],
    svg: wrap(`${chip("#e0457b", "#fff3c4", "#6b1232")}
      ${F("M30 12 L36 -4 L43 8 L50 -10 L57 8 L64 -4 L70 12 Q50 6 30 12 Z", "#fff3c4", `stroke="#8a5a12" stroke-width="1.2"`)}<circle cx="50" cy="-10" r="3.4" fill="#8fe3ff"/>
      ${eyes("#2a0a16", 45.5, 3.3)}${L("M35 43 L32 39.5 M38 42 L37 38 M65 43 L68 39.5 M62 42 L63 38", "#2a0a16", 1.4)}
      ${F("M41 61 Q50 55 59 61 Q50 69 41 61 Z", "#c8102e", `stroke="#4a0a20" stroke-width="1"`)}
      ${die(6, 72, .8, -14, 6, "kd")}${die(94, 72, .8, 16, 1, "kd")}
      <g class="ka ks">${`<path transform="translate(88 20) scale(.5)" d="M0 -10 L2.9 -3.1 L9.5 -3.1 L4.2 1.2 L6.2 8 L0 4 L-6.2 8 L-4.2 1.2 L-9.5 -3.1 L-2.9 -3.1 Z" fill="#fff3c4"/>`}</g>`) },
  snake: { game: "craps", name: "Snake Eyes", role: "A grumpy chip with a snake curled round it. Turns up for a 2 and hisses on a seven-out.",
    lines: ["Two. Snake eyes. My favourite.", "Sssseven out. Ssssorry. Not sorry."],
    svg: wrap(`${chip("#2a2a30", "#7cc242", "#000")}
      ${L("M10 70 Q-4 40 18 18 Q40 -2 66 4 Q86 10 92 28", "#5aa432", 9)}${L("M10 70 Q-4 40 18 18 Q40 -2 66 4 Q86 10 92 28", "#2f6a14", 1.2)}
      <g transform="translate(94 32)">${F("M-8 -6 Q4 -12 12 -2 Q4 8 -8 4 Z", "#5aa432", `stroke="#2f6a14" stroke-width="1.2"`)}<circle cx="3" cy="-3" r="1.6" fill="#000"/>${L("M12 -2 L19 -2 M19 -2 L22 -5 M19 -2 L22 1", "#c8102e", 1.4)}</g>
      ${L("M32 40 L45 43", "#c9e8b0", 2.6)}${L("M55 43 L68 40", "#c9e8b0", 2.6)}${eyes("#c9e8b0", 48, 3.6)}
      ${L("M40 66 Q50 60 60 66", "#c9e8b0", 2.8)}`) },
  // ---------------- Gin Rummy ----------------
  ron: { game: "gin", name: "Rummy Ron", role: "Flat cap, big moustache, pencil behind his ear. Keeps score and argues every point.",
    lines: ["Gin! Write that down.", "Don't pick up my discards. That's rude."],
    svg: wrap(`${chip("#3b5a8a", "#f3ead6", "#14223a")}
      ${F("M22 18 Q26 -4 54 -4 Q78 -2 80 14 Q92 16 94 22 Q70 26 22 18 Z", "#8a7a64", `stroke="#3a2f20" stroke-width="1.6"`)}${L("M30 6 Q52 0 76 8", "#3a2f20", 1)}
      <g transform="translate(16 30) rotate(-60)"><rect x="-2.6" y="-14" width="5.2" height="24" fill="#f2c230" stroke="#5a4a10" stroke-width="1"/>${F("M-2.6 10 L0 15 L2.6 10 Z", "#e8d2a0")}</g>
      ${L("M32 38 Q39 35 45 38", "#0e1626", 2.6)}${L("M55 38 Q61 35 68 38", "#0e1626", 2.6)}${eyes("#0e1626", 46)}
      ${F("M50 56 C42 52 32 56 28 63 C36 61 42 62 50 60 C58 62 64 61 72 63 C68 56 58 52 50 56 Z", "#e8e4dc", `stroke="#5a5a5a" stroke-width="1"`)}
      ${L("M44 68 Q50 70 56 68", "#0e1626", 2.2)}`) },
};
export const NANA_NOTE = "Nana Gin (from Balls Deep) hosts Gin Rummy: the name fits.";
