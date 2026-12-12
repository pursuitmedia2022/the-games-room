const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
const STYLE = `<style>.cc-a{transform-box:fill-box}
.sp-sw{animation:spsw 1.8s ease-in-out infinite alternate;transform-origin:50% 0%}@keyframes spsw{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
.sp-st{animation:spst .9s ease-in-out infinite alternate;transform-origin:50% 100%}@keyframes spst{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
.sp-fl{animation:spfl .5s steps(2) infinite alternate}@keyframes spfl{to{opacity:.55}}
.sp-bo{animation:spbo 1.2s ease-in-out infinite alternate;transform-origin:50% 50%}@keyframes spbo{from{transform:translateY(-2px)}to{transform:translateY(2px)}}
.sp-dr{animation:spdr 1.6s ease-in infinite}@keyframes spdr{0%{transform:translateY(0);opacity:1}100%{transform:translateY(14px);opacity:0}}
.sp-sm{animation:spsm 2.4s ease-out infinite}@keyframes spsm{0%{transform:translateY(0) scale(.6);opacity:.8}100%{transform:translateY(-16px) scale(1.3);opacity:0}}</style>`;
const wrap = (i) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${STYLE}${i}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, x = "") => `<path d="${d}" fill="${c}" ${x}/>`;
const eyes = (c = "#111", y = 45, dx = 11, r = 4) => `<circle cx="${50 - dx}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${50 + dx}" cy="${y}" r="${r}" fill="${c}"/>`;
export const CAST2 = [
  { id: "vermilion", name: "Sir Vermilion", role: "Posh gallery owner. Top hat, monocle, cravat, a gilt picture frame that swings. Judges every guess like an auction lot.",
    lines: ["Sold! To the gentleman in K-22.", "A bold choice. Wrong, but framed beautifully.", "I've hung worse. Not many."],
    svg: wrap(`${chip("#c8321f", "#f4e3c1", "#5a1207")}
      <rect x="28" y="-30" width="44" height="40" rx="3" fill="#141414"/><rect x="28" y="0" width="44" height="6" fill="#c8321f"/><rect x="18" y="9" width="64" height="7" rx="3.5" fill="#141414"/>
      ${eyes("#1a0805", 45, 11, 3.8)}<circle cx="61" cy="45" r="8.5" fill="rgba(255,255,255,.18)" stroke="#e2c07f" stroke-width="2"/>${L("M68 51 Q74 64 70 80", "#e2c07f", 1.2)}
      ${L("M41 63 Q50 60 59 63", "#1a0805", 2.6)}${F("M40 80 L50 88 L60 80 L56 96 L50 90 L44 96 Z", "#f4e3c1", `stroke="#8c6a3a" stroke-width="1.2"`)}
      <g transform="translate(-12 56)"><g class="cc-a sp-sw"><rect x="0" y="0" width="24" height="30" fill="none" stroke="#e2c07f" stroke-width="4"/><rect x="4" y="4" width="16" height="22" fill="#3d7dd8"/>${F("M4 26 L11 15 L15 20 L20 13 L20 26 Z", "#2e9d55")}</g></g>`) },
  { id: "saffron", name: "Chef Saffron", role: "Hot-tempered chef. Tall white hat, curly moustache, a wooden spoon stirring a steaming pot. Thinks every colour is a food.",
    lines: ["Pistachio! Now you're cooking.", "That's not mustard, that's a crime.", "Raw. Underdone. Try again."],
    svg: wrap(`${chip("#f2a516", "#fff4d6", "#7a4d06")}
      ${F("M24 10 Q14 -6 28 -14 Q30 -34 50 -30 Q70 -34 72 -14 Q86 -6 76 10 Z", "#fbfaf6", `stroke="#cfc8b8" stroke-width="1.5"`)}<rect x="24" y="6" width="52" height="10" rx="2" fill="#efece4" stroke="#cfc8b8" stroke-width="1.2"/>
      ${eyes("#2a1400", 44, 11, 3.8)}${L("M30 56 Q38 50 50 56 Q62 50 70 56 M30 56 q-6 -2 -4 -7 M70 56 q6 -2 4 -7", "#3a1a06", 3.2)}${F("M42 64 Q50 70 58 64 Q50 66 42 64 Z", "#5a1a0c")}
      <g transform="translate(72 66)"><path d="M0 8 H28 L25 26 Q14 30 3 26 Z" fill="#2d2d33" stroke="#e2c07f" stroke-width="1.2"/>${F("M2 8 Q14 4 26 8 Q14 11 2 8 Z", "#e8b22a")}
        <g class="cc-a sp-st"><rect x="13" y="-14" width="3.4" height="24" rx="1.7" fill="#a0703a"/></g><g class="cc-a sp-sm"><circle cx="7" cy="0" r="3" fill="rgba(255,255,255,.5)"/></g><g class="cc-a sp-sm" style="animation-delay:-1.2s"><circle cx="21" cy="-2" r="2.6" fill="rgba(255,255,255,.5)"/></g></g>`) },
  { id: "indigo", name: "Captain Indigo", role: "Salty sea captain. Peaked cap, white beard, a telescope that sweeps the board. Every blue is a stretch of ocean he's sailed.",
    lines: ["Arr, that's North Sea grey, not Caribbean!", "Land ho! Right on the square.", "Steady as she goes, one square to port."],
    svg: wrap(`${chip("#27318f", "#e9eefc", "#0c1240")}
      ${F("M18 14 Q20 -14 50 -16 Q80 -14 82 14 Z", "#f6f6f2")}<rect x="16" y="8" width="68" height="9" rx="2" fill="#16163a"/>${F("M20 16 Q50 26 80 16 L74 22 Q50 30 26 22 Z", "#16163a")}<circle cx="50" cy="0" r="5" fill="#e2c07f"/>
      ${eyes("#fff", 44, 11, 3.8)}${F("M24 58 Q26 92 50 94 Q74 92 76 58 Q66 70 50 68 Q34 70 24 58 Z", "#f4f4f0", `stroke="#cfcfc8" stroke-width="1"`)}${L("M42 64 Q50 68 58 64", "#0c1240", 2.6)}
      <g transform="translate(78 40)"><g class="cc-a sp-sw" style="animation-duration:3s"><rect x="0" y="-4" width="12" height="9" rx="1.5" fill="#a0703a"/><rect x="11" y="-5" width="12" height="11" rx="1.5" fill="#e2c07f"/><rect x="22" y="-6.5" width="8" height="14" rx="2" fill="#c9a24a"/><ellipse cx="30" cy="0.5" rx="1.6" ry="7" fill="#bfe3ff"/></g></g>`) },
  { id: "nikki", name: "Neon Nikki", role: "Eighties aerobics queen. Sweatband, huge hoops, a buzzing neon sign. Shouts the clue like a workout and cheers every chip.",
    lines: ["Feel the burn! Pick a pink!", "And STRETCH to the next square!", "That's electric! Literally, babe."],
    svg: wrap(`${chip("#ff2fa8", "#2ef2ff", "#5a0035")}
      ${F("M16 30 Q8 -10 36 -18 Q60 -28 80 -8 Q96 10 84 30 Q80 6 50 4 Q22 6 16 30 Z", "#ffd23f")}<rect x="16" y="14" width="68" height="10" rx="5" fill="#2ef2ff"/>${L("M20 19 H80", "#ff2fa8", 1.6)}
      ${eyes("#2a0018", 45, 11, 4)}${L("M33 39 L28 36 M67 39 L72 36", "#2a0018", 2)}${F("M38 60 Q50 74 62 60 Q50 64 38 60 Z", "#fff")}${L("M38 60 Q50 74 62 60", "#2a0018", 2.4)}
      <circle cx="12" cy="66" r="9" fill="none" stroke="#2ef2ff" stroke-width="3"/><circle cx="88" cy="66" r="9" fill="none" stroke="#2ef2ff" stroke-width="3"/>
      <g transform="translate(76 -26)" class="cc-a sp-fl"><rect x="0" y="0" width="34" height="16" rx="4" fill="#16081a" stroke="#ff2fa8" stroke-width="1.6"/><text x="17" y="12" text-anchor="middle" font-family="Montserrat,Arial" font-weight="900" font-size="10" fill="#2ef2ff">WOW</text></g>`) },
  { id: "beige", name: "Mr Beige", role: "The most boring chip in the building. Comb-over, half-glasses, brown tie, a clipboard. Deadpan. Secretly loves this game.",
    lines: ["Beige. Again. Wonderful.", "Noted. Filed. Thrilling.", "I once saw a colour. Didn't care for it."],
    svg: wrap(`${chip("#c9b48f", "#efe6d3", "#6b5a3a")}
      ${L("M28 20 Q48 8 74 18 M30 24 Q50 14 72 22", "#6b5a3a", 2.4)}
      ${eyes("#3a2e1a", 46, 11, 3.6)}${L("M30 46 H46 M54 46 H70 M46 46 H54", "#6b5a3a", 2)}${L("M42 64 H58", "#3a2e1a", 2.6)}
      ${F("M46 82 L54 82 L57 100 L50 106 L43 100 Z", "#7a5a32")}${F("M44 78 L56 78 L54 84 L46 84 Z", "#5e4426")}
      <g transform="translate(-14 52)"><g class="cc-a sp-bo"><rect x="0" y="0" width="22" height="30" rx="2" fill="#a0703a"/><rect x="2.5" y="5" width="17" height="23" fill="#f6f2e8"/><rect x="6" y="-2" width="10" height="6" rx="1.5" fill="#9a9a9a"/>${L("M5 11 H17 M5 15 H17 M5 19 H13", "#9b8f7a", 1.2)}</g></g>`) },
  { id: "smudge", name: "Smudge", role: "Art-school kid. Slouchy beanie, paint everywhere, a dripping brush. Calls every guess 'a vibe' and wants to paint you.",
    lines: ["Lowkey a masterpiece.", "That guess? A whole vibe.", "Can I paint you? You look like F-9."],
    svg: wrap(`${chip("#2fb8a0", "#ffe15a", "#0b4a40")}
      ${F("M16 22 Q12 -14 50 -16 Q86 -14 84 18 Q70 6 50 6 Q30 6 16 22 Z", "#e8505b")}<circle cx="78" cy="-12" r="7" fill="#e8505b"/>${L("M22 12 Q50 2 80 10", "#b93a43", 2)}
      ${eyes("#08302a", 46, 11, 4)}${F("M38 62 Q50 70 62 60", "none", `stroke="#08302a" stroke-width="3" stroke-linecap="round"`)}
      <circle cx="33" cy="58" r="3" fill="#ffe15a"/><circle cx="70" cy="36" r="2.4" fill="#8e44c9"/><circle cx="26" cy="36" r="2" fill="#e8505b"/>
      <g transform="translate(80 50) rotate(30)"><rect x="-2" y="0" width="5" height="34" rx="2" fill="#2d2d33"/><rect x="-3" y="-4" width="7" height="6" fill="#c0c0c8"/>${F("M-3 -4 Q0.5 -16 4 -4 Z", "#8e44c9")}<g class="cc-a sp-dr"><circle cx="0.5" cy="-1" r="2" fill="#8e44c9"/></g></g>`) },
];

const BL="#f6d36b", BLd="#d9a93a", BLl="#fff0b0";
const longHair = `<path d="M20 20 Q4 30 6 60 Q4 84 -6 100 Q10 104 18 92 Q14 104 26 104 Q30 90 28 76 Q20 52 26 30 Z" fill="${BL}" stroke="${BLd}" stroke-width="1.4"/><path d="M80 20 Q96 30 94 60 Q96 84 106 100 Q90 104 82 92 Q86 104 74 104 Q70 90 72 76 Q80 52 74 30 Z" fill="${BL}" stroke="${BLd}" stroke-width="1.4"/>${L("M10 50 Q8 70 0 92 M90 50 Q92 70 100 92 M16 40 Q14 64 20 90 M84 40 Q86 64 80 90", BLd, 1.4)}`;
const crown = (band) => `<path d="M14 34 Q6 -12 50 -18 Q94 -12 86 34 Q82 14 66 10 Q72 22 60 24 Q58 10 46 10 Q42 22 30 20 Q34 12 30 10 Q16 16 14 34 Z" fill="${BL}" stroke="${BLd}" stroke-width="1.4"/>${L("M30 -10 Q40 -16 56 -14 M24 0 Q36 -8 48 -6 M60 -6 Q72 -6 80 4", BLl, 1.6)}${band?'<rect x="14" y="16" width="72" height="9" rx="4.5" fill="#2ef2ff" transform="rotate(-4 50 20)"/>'+L("M18 21 H82", "#ff2fa8", 1.4).replace("<path","<path transform=\"rotate(-4 50 20)\""):""}`;
const nikkiFace = `<circle cx="39" cy="46" r="4" fill="#2a0018"/><circle cx="61" cy="46" r="4" fill="#2a0018"/>${L("M33 40 L28 37 M67 40 L72 37", "#2a0018", 2)}<path d="M38 60 Q50 74 62 60 Q50 64 38 60 Z" fill="#fff"/>${L("M38 60 Q50 74 62 60", "#2a0018", 2.4)}`;
const hoops = `<circle cx="12" cy="68" r="9" fill="none" stroke="#2ef2ff" stroke-width="3"/><circle cx="88" cy="68" r="9" fill="none" stroke="#2ef2ff" stroke-width="3"/>`;
const wow = `<g transform="translate(76 -30)" class="cc-a sp-fl"><rect x="0" y="0" width="34" height="16" rx="4" fill="#16081a" stroke="#ff2fa8" stroke-width="1.6"/><text x="17" y="12" text-anchor="middle" font-family="Montserrat,Arial" font-weight="900" font-size="10" fill="#2ef2ff">WOW</text></g>`;
export const NIKKI = [
  { name: "A · Long waves + sweatband", svg: wrap(`${longHair}${chip("#ff2fa8", "#2ef2ff", "#5a0035")}${crown(true)}${nikkiFace}${hoops}${wow}`) },
  { name: "B · Long waves, no band", svg: wrap(`${longHair}${chip("#ff2fa8", "#2ef2ff", "#5a0035")}${crown(false)}${nikkiFace}${hoops}${wow}`) },
  { name: "C · Big side-swept flick", svg: wrap(`${longHair.replace(/M80 20/,"M80 14")}${chip("#ff2fa8", "#2ef2ff", "#5a0035")}<path d="M10 40 Q0 -20 56 -20 Q100 -14 90 30 Q84 6 64 6 Q40 4 30 16 Q20 26 10 40 Z" fill="${BL}" stroke="${BLd}" stroke-width="1.4"/>${L("M24 -4 Q44 -16 70 -10 M20 8 Q36 -4 54 -2", BLl, 1.6)}${nikkiFace}${hoops}${wow}`) },
];
const PX="#f6d36b", PXd="#c9962c", PXl="#fff3bf";
const pixCap = `<path d="M8 44 Q2 -6 50 -10 Q98 -6 92 44 L88 34 L84 42 L80 26 Q70 12 56 14 L60 28 L50 18 L46 30 L38 16 L32 26 L28 16 Q20 24 18 34 L14 30 L12 44 Z" fill="${PX}" stroke="${PXd}" stroke-width="1.4" stroke-linejoin="round"/>${L("M24 2 Q40 -6 58 -4 M62 0 Q74 4 82 12 M30 10 L36 4", PXl, 1.6)}`;
const sweep = `<path d="M8 46 Q0 -4 50 -10 Q98 -8 92 40 L86 30 Q78 14 60 12 Q42 12 30 22 Q24 28 22 38 L16 30 L12 46 Z" fill="${PX}" stroke="${PXd}" stroke-width="1.4" stroke-linejoin="round"/><path d="M60 10 Q40 8 26 26 Q22 32 22 40 Q36 22 58 18 Z" fill="${PX}" stroke="${PXd}" stroke-width="1.2"/>${L("M22 4 Q42 -6 66 -2 M70 4 Q80 10 86 20", PXl, 1.6)}`;
const spiky = `<path d="M8 44 Q4 10 16 0 L14 -14 L24 -6 L26 -22 L36 -10 L42 -26 L50 -12 L58 -26 L64 -10 L74 -22 L76 -6 L86 -14 L84 0 Q96 10 92 44 L86 32 L82 40 L78 26 Q66 16 50 18 Q34 16 22 26 L18 40 L14 32 Z" fill="${PX}" stroke="${PXd}" stroke-width="1.4" stroke-linejoin="round"/>${L("M26 -2 L30 -12 M48 -4 L50 -14 M70 -2 L72 -12", PXl, 1.6)}`;
const band2 = `<g transform="rotate(-4 50 24)"><rect x="12" y="20" width="76" height="9" rx="4.5" fill="#2ef2ff"/>${L("M16 24.5 H84", "#ff2fa8", 1.4)}</g>`;
const face2 = `<circle cx="39" cy="48" r="4" fill="#2a0018"/><circle cx="61" cy="48" r="4" fill="#2a0018"/><path d="M38 62 Q50 76 62 62 Q50 66 38 62 Z" fill="#fff"/>${L("M38 62 Q50 76 62 62", "#2a0018", 2.4)}`;
const hoops2 = `<circle cx="12" cy="68" r="9" fill="none" stroke="#2ef2ff" stroke-width="3"/><circle cx="88" cy="68" r="9" fill="none" stroke="#2ef2ff" stroke-width="3"/>`;
const wow2 = `<g transform="translate(78 -34)" class="cc-a sp-fl"><rect x="0" y="0" width="34" height="16" rx="4" fill="#16081a" stroke="#ff2fa8" stroke-width="1.6"/><text x="17" y="12" text-anchor="middle" font-family="Montserrat,Arial" font-weight="900" font-size="10" fill="#2ef2ff">WOW</text></g>`;
const base = chip("#ff2fa8", "#2ef2ff", "#5a0035");
export const PIXIE = [
  { name: "A · Pixie + sweatband", svg: wrap(base + pixCap + band2 + face2 + hoops2 + wow2) },
  { name: "B · Side-swept pixie", svg: wrap(base + sweep + face2 + hoops2 + wow2) },
  { name: "C · Spiky pixie", svg: wrap(base + spiky + face2 + hoops2 + wow2) },
];