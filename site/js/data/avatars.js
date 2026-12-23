// Player avatars (Kevin 2026-12-23): the player's poker chip is a character, drawn like the app's chip cast
// (lib/chipcast.js): a face on the chip, something on its head and one prop. Dot eyes, no hands.
// Each is based on the icon it replaced, and the ids are still the old token ids, so everyone's saved pick carries over.
// Coordinates are the chip's own (0-100, chip centre 50,50). back = behind the chip, front(c) = on it; c = the face colour.
const K = "#1b1216";
const L = (d, c, w = 3.2) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, w = 2) => `<path d="${d}" fill="${c}"${w ? ` stroke="${K}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
const C = (x, y, r, c, w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${w ? ` stroke="${K}" stroke-width="${w}"` : ""}/>`;
const at = (x, y, rot, s, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
const eyes = (c, y = 46, a = 38, b = 62) => C(a, y, 4.3, c, 0) + C(b, y, 4.3, c, 0);
const lashes = (c, y = 46) => L(`M33 ${y - 3} L29 ${y - 7} M36 ${y - 5} L34 ${y - 10} M67 ${y - 3} L71 ${y - 7} M64 ${y - 5} L66 ${y - 10}`, c, 2);
const brows = (c, l, r) => L(`M31 ${35 + l[0]} L44 ${35 + l[1]} M56 ${35 + r[0]} L69 ${35 + r[1]}`, c, 3.2);
const smile = (c, y = 61, d = 9, a = 37, b = 63) => L(`M${a} ${y} Q50 ${y + d} ${b} ${y}`, c, 3.4);
const grin = (y = 58) => F(`M35 ${y} Q50 ${y + 3} 65 ${y} Q63 ${y + 17} 50 ${y + 17} Q37 ${y + 17} 35 ${y}Z`, "#3a0a12") + F(`M38 ${y + 1.6} Q50 ${y + 4} 62 ${y + 1.6} L61 ${y + 5.5} Q50 ${y + 8} 39 ${y + 5.5}Z`, "#fff", 0) + F(`M42 ${y + 14.5} Q50 ${y + 9} 58 ${y + 14.5} Q50 ${y + 18} 42 ${y + 14.5}Z`, "#f0647f", 0);
const cheeks = C(29, 57, 4.6, "rgba(255,128,140,.82)", 0) + C(71, 57, 4.6, "rgba(255,128,140,.82)", 0);
const note = (x, y, s, c) => at(x, y, 8, s, L("M0 0 V-16 L11 -19 V-3", K, 6) + C(-3, 0, 5.4, K, 0) + C(8, -3, 5.4, K, 0) + L("M0 0 V-16 L11 -19 V-3", c, 3) + C(-3, 0, 3.8, c, 0) + C(8, -3, 3.8, c, 0));
const star = (r) => "M" + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join("L") + "Z";
const puff = (x, y, s = 1) => at(x, y, (x * 7) % 90, s, F("M-7 1 Q-10 -6 -3 -7 Q1 -11 5 -6 Q11 -4 7 2 Q7 8 0 7 Q-6 9 -7 1Z", "#fff3c9") + L("M-2 -1 Q1 2 4 -1", "#e0a92e", 2));

export const AVATARS = [
  { id: "fedora", n: "Olive", was: "Cocktail", // martini glass balanced on the head
    front: (c) => at(50, 12, 7, 1, F("M-12 2 Q0 -3 12 2 L12 5 Q0 1 -12 5Z", "#dff4f7") + L("M0 0 V-18", K, 6) + L("M0 0 V-18", "#dff4f7", 2.6) + F("M-26 -44 H26 L0 -16Z", "#dff4f7") + F("M-18 -38 H18 L0 -19Z", "#ffcf4d", 0) + L("M-9 -30 L20 -52", "#8a5a22", 2.4) + C(2, -37, 6.5, "#7fb53c") + C(4, -38.5, 2, "#e0262f", 0))
      + eyes(c) + brows(c, [2, -1], [-3, -1]) + cheeks + L("M38 62 Q52 71 63 58", c, 3.4) },
  { id: "vader", n: "Disco", was: "Disco ball", // mirror-ball hair
    back: C(50, 7, 37, "#cfe3f4", 2.4) + F("M44 -18 h13 v11 h-13Z M28 -7 h16 v12 h-16Z M72 -7 h13 v12 h-13Z", "#ff8fc8", 0) + F("M28 -18 h16 v11 h-16Z M57 -7 h15 v12 h-15Z M44 -28 h13 v10 h-13Z", "#ffd76a", 0) + F("M57 -18 h15 v11 h-15Z M15 -7 h13 v12 h-13Z M44 -7 h13 v12 h-13Z", "#fff", 0) + L("M14 -7 H86 M20 -18 H80 M13 5 H87 M28 -22 Q20 0 24 20 M44 -29 Q41 0 42 14 M57 -29 Q60 0 58 14 M72 -22 Q80 0 76 20", K, 1.5),
    front: (c) => eyes(c) + lashes(c) + smile(c, 60, 13) + at(92, -20, 0, 1, F(star(9), "#fff", 1.6)) + at(7, -12, 10, .8, F(star(9), "#ffd76a", 1.8)) },
  { id: "t800", n: "Crooner", was: "Microphone",
    front: (c) => F("M19 24 Q14 -2 40 -12 Q74 -26 84 -4 Q88 12 72 14 Q80 6 70 3 Q56 2 48 14 Q32 16 19 24Z", "#2b1a14") + L("M34 2 Q50 -10 68 -8", "#7a5238", 3)
      + eyes(c, 43) + brows(c, [-1, -3], [-5, -1]) + grin(55)
      + at(80, 80, -38, 1, F("M-5 0 H5 L3.5 30 H-3.5Z", "#2a2a30") + C(0, -7, 11.5, "#d7dce2") + L("M-9 -10 H9 M-10 -5 H10 M-4 -17 V3 M4 -17 V3", "#7b828c", 1.4) + F("M-9 2 H9 V6 H-9Z", "#f6c445", 1.6)) },
  { id: "hover", n: "Champ", was: "Trophy",
    front: (c) => at(50, 14, -5, 1, L("M-17 -43 C-34 -44 -32 -22 -12 -21 M17 -43 C34 -44 32 -22 12 -21", K, 8) + L("M-17 -43 C-34 -44 -32 -22 -12 -21 M17 -43 C34 -44 32 -22 12 -21", "#f6c445", 4) + F("M-5 -16 H5 V-6 H-5Z", "#e0a92e") + F("M-16 -6 H16 V3 H-16Z", "#7a4a1e") + F("M-19 -48 H19 V-34 Q17 -15 0 -14 Q-17 -15 -19 -34Z", "#ffd257") + L("M-12 -42 V-33 Q-11 -26 -7 -23", "#fff6d6", 3.2) + at(3, -33, 0, .75, F(star(9), "#fff", 1.6)))
      + eyes(c, 47) + brows(c, [-1, 1], [-5, -3]) + L("M36 60 Q50 74 64 60 Q50 65 36 60Z", c, 3.2) },
  { id: "ring", n: "Floaty", was: "Balloon",
    back: L("M50 6 L20 -8 M50 6 V-16 M50 6 L80 -8", "#fff", 1.8) + F("M19 -34 a14 15 0 1 1 -.1 0Z", "#3aa0ff") + F("M81 -34 a14 15 0 1 1 -.1 0Z", "#ffcf3d") + F("M50 -45 a15.500 17 0 1 1 -.1 0Z", "#ff4b5c") + L("M42 -34 Q40 -30 41 -25 M12 -25 Q10 -21 11 -18 M74 -25 Q72 -21 73 -18", "#fff", 2.6),
    front: (c) => F("M44 8 L50 1 L56 8 L50 11Z", "#fff", 1.8) + eyes(c, 45) + brows(c, [-3, -6], [-6, -3]) + F("M50 57 a7 8 0 1 1 -.1 0Z", "#3a0a12") + cheeks },
  { id: "saber", n: "Strummer", was: "Guitar",
    back: F("M20 26 L8 4 L25 11 L22 -16 L39 2 L46 -27 L55 0 L74 -18 L73 9 L92 2 L80 26Z", "#ff4b8b", 2.2),
    front: (c) => eyes(c, 42) + brows(c, [3, 0], [-4, -1]) + L("M37 57 Q48 66 60 55", c, 3.4)
      + at(70, 80, 48, 1.05, F("M-3 -46 H3 V-8 H-3Z", "#7a4a1e", 1.8) + F("M-6 -56 H6 L4 -44 H-4Z", "#3a2010", 1.8) + F("M0 -16 C9 -18 13 -10 9 -3 C18 2 17 18 0 18 C-17 18 -18 2 -9 -3 C-13 -10 -9 -18 0 -16Z", "#f0a030") + C(0, 0, 4.6, "#3a2010", 0) + L("M-6 10 H6", "#3a2010", 2.4) + L("M-1.200 -44 V10 M1.200 -44 V10", "#fff3d0", .8)) },
  { id: "flux", n: "Chef", was: "Pizza",
    front: (c) => F("M26 16 L23 -6 Q8 -10 14 -23 Q22 -34 34 -27 Q42 -40 55 -33 Q68 -38 75 -26 Q90 -24 86 -11 Q84 -5 77 -5 L74 16 Q50 8 26 16Z", "#fff", 2.2) + L("M39 -4 V4 M50 -7 V2 M61 -4 V4", "#c9cdd3", 2.4)
      + eyes(c, 43) + brows(c, [-1, -3], [-3, -1]) + F("M50 57 Q42 50 34 57 Q28 62 24 54 Q24 68 37 66 Q46 65 50 60 Q54 65 63 66 Q76 68 76 54 Q72 62 66 57 Q58 50 50 57Z", "#2b1a14", 0) + L("M44 71 Q50 74 56 71", c, 3)
      + at(84, 82, 24, 1, F("M-17 -14 Q0 -22 17 -14 L0 22Z", "#ffd257") + F("M-19 -13 Q0 -24 19 -13 L17 -8 Q0 -17 -17 -8Z", "#c9772c", 1.8) + C(-5, -4, 3.8, "#e0262f", 0) + C(6, -2, 3.8, "#e0262f", 0) + C(0, 8, 3.3, "#e0262f", 0)) },
  { id: "fin", n: "Shades", was: "Sunglasses",
    front: (c) => F("M16 24 Q12 -8 48 -11 Q90 -12 85 24 Q74 8 56 8 Q40 6 30 14 Q22 18 16 24Z", "#2b1a14") + L("M30 2 Q48 -5 68 0", "#7a5238", 3)
      + L("M8 38 H92", K, 5) + F("M17 34 H48 V42 Q46 57 32 57 Q18 57 17 42Z", "#15151b", 0) + F("M52 34 H83 V42 Q82 57 68 57 Q54 57 52 42Z", "#15151b", 0) + L("M17 34 H48 V42 Q46 57 32 57 Q18 57 17 42Z M52 34 H83 V42 Q82 57 68 57 Q54 57 52 42Z", "#f6c445", 2.6) + L("M23 48 L32 39 M58 48 L67 39", "#fff", 3)
      + L("M39 68 Q52 73 62 64", c, 3.4) },
  { id: "specs", n: "Butler", was: "Bow tie",
    front: (c) => F("M16 26 Q14 -8 48 -9 Q87 -9 84 26 Q74 10 42 5 Q26 12 16 26Z", "#2b1a14") + L("M42 5 Q42 -2 46 -8", "#7a5238", 2)
      + eyes(c, 44) + brows(c, [0, 0], [-5, -4]) + `<circle cx="62" cy="44" r="10" fill="rgba(255,255,255,.18)" stroke="#f6c445" stroke-width="2.8"/>` + L("M72 47 Q82 58 78 72", "#f6c445", 1.8) + F("M50 58 Q42 54 35 61 Q43 65 50 61 Q57 65 65 61 Q58 54 50 58Z", c, 0) + L("M45 68 H55", c, 3)
      + at(50, 87, 0, 1, F("M0 0 L-25 -13 Q-29 0 -25 13Z M0 0 L25 -13 Q29 0 25 13Z", "#fff", 2.2) + F("M-6 -7 H6 V7 H-6Z", "#f6c445", 2.2)) },
  { id: "shield", n: "Party Animal", was: "Party hat",
    front: (c) => at(50, 14, 10, 1, F("M0 -50 L23 1 Q0 9 -23 1Z", "#ff4b8b") + F("M-6 -37 L9 -30 L13 -21 L-10 -28Z M-14 -20 L17 -12 L20 -4 L-18 -11Z", "#ffe14d", 0) + L("M0 -50 L23 1 Q0 9 -23 1Z", K, 2) + C(0, -51, 7, "#fff"))
      + eyes(c, 45) + brows(c, [-2, -4], [-4, -2]) + cheeks + C(50, 62, 4.6, "#3a0a12", 0)
      + at(52, 62, 8, 1, F("M0 -3.500 L34 -7 V7 L0 3.500Z", "#3aa0ff", 1.8) + L("M9 -4 V4 M19 -5 V5 M28 -6 V6", "#ffe14d", 3) + L("M34 0 H48 a8 8 0 1 0 -8 -9", K, 9) + L("M34 0 H48 a8 8 0 1 0 -8 -9", "#ffe14d", 5)) },
  { id: "hammer", n: "Bubbly", was: "Champagne",
    front: (c) => at(76, 6, 18, 1, F("M0 10 C-20 -8 -13 -36 4 -46 C16 -30 16 -8 0 10Z", "#fff") + L("M0 8 Q3 -16 3 -36", "#c9cdd3", 2)) + F("M11 27 Q50 -9 89 27 L85 34 Q50 4 15 34Z", "#f6c445") + C(76, 16, 4.6, "#ff4b8b", 1.6)
      + eyes(c, 47) + lashes(c, 47) + F("M39 62 Q45 57 50 60 Q55 57 61 62 Q56 70 50 70 Q44 70 39 62Z", "#e8183a", 1.6)
      + at(16, 84, -24, 1, F("M-9 20 V-6 Q-9 -14 -4.500 -20 V-32 H4.500 V-20 Q9 -14 9 -6 V20Z", "#2f8f4e") + F("M-5 -33 H5 V-21 H-5Z", "#f6c445", 1.8) + F("M-9 -3 H9 V11 H-9Z", "#fff3d0", 1.6)) + C(-4, 38, 3.4, "#fff3b0", 1.4) + C(-11, 28, 2.6, "#fff3b0", 1.3) + C(2, 26, 2.4, "#fff3b0", 1.3) },
  { id: "batsig", n: "Birthday", was: "Cake",
    front: (c) => F("M50 -46 Q60 -34 50 -28 Q40 -34 50 -46Z", "#ff9d2e", 1.8) + F("M46 -28 H54 V-13 H46Z", "#8fdcff", 1.8) + L("M46 -19 L54 -24", "#fff", 2.4) + F("M22 -12 Q50 -20 78 -12 V14 Q50 4 22 14Z", "#c98148") + F("M20 -13 Q50 -22 80 -13 V-3 Q76 5 72 -3 Q67 -7 63 -1 Q58 7 53 -2 Q48 -6 44 0 Q39 8 35 -1 Q31 -6 28 0 Q23 6 20 -3Z", "#ffb3d4") + C(32, -11, 2.4, "#fff", 0) + C(66, -11, 2.4, "#fff", 0)
      + eyes(c, 44) + brows(c, [-2, -4], [-4, -2]) + cheeks + grin(56) },
  { id: "slipper", n: "Poppy", was: "Popcorn",
    front: (c) => puff(28, -13) + puff(42, -20, 1.15) + puff(57, -21, 1.15) + puff(72, -13) + puff(50, -10, 1.1) + puff(35, -8) + puff(64, -9) + F("M22 -9 H78 L72 17 Q50 8 28 17Z", "#fff", 2.2) + F("M33 -8 H44 L45 11 Q40 12 36 14Z M56 -8 H67 L64 14 Q60 12 55 11Z", "#e0262f", 0) + L("M22 -9 H78 L72 17 Q50 8 28 17Z", K, 2.2) + puff(92, -20, .85) + puff(10, -26, .75)
      + eyes(c, 45) + lashes(c, 45) + grin(56) },
  { id: "moonbike", n: "Surprise", was: "Gift",
    front: (c) => F("M42 3 H58 V17 Q50 15 42 17Z M42 83 Q50 85 58 83 V97 Q50 99 42 97Z", "#ffd257", 1.8) + F("M48 0 C38 -30 8 -34 11 -13 C13 0 34 4 48 4Z M52 0 C62 -30 92 -34 89 -13 C87 0 66 4 52 4Z", "#ffd257", 2.2) + F("M42 -5 C36 -18 22 -21 22 -13 C23 -6 32 -4 42 -5Z M58 -5 C64 -18 78 -21 78 -13 C77 -6 68 -4 58 -5Z", "#b67a12", 0) + F("M42 -7 H58 V8 H42Z", "#fff0b3", 2)
      + eyes(c, 45) + brows(c, [-4, -6], [-6, -4]) + F("M41 57 Q50 53 59 57 Q61 72 50 72 Q39 72 41 57Z", "#3a0a12") + F("M44 69 Q50 63 56 69 Q50 73 44 69Z", "#f0647f", 0) },
  { id: "ticket", n: "Maestro", was: "Music note",
    back: F("M50 -12 Q30 -26 22 -10 Q2 -16 6 4 Q-12 10 -3 26 Q-14 40 0 48 Q0 60 12 58 L88 58 Q100 60 100 48 Q114 40 103 26 Q112 10 94 4 Q98 -16 78 -10 Q70 -26 50 -12Z", "#f1efe9", 2.4) + L("M10 8 Q18 4 24 10 M90 8 Q82 4 76 10 M3 30 Q8 26 12 30 M97 30 Q92 26 88 30", "#b9b6ae", 2.4),
    front: (c) => eyes(c, 47) + brows(c, [-4, 2], [2, -4]) + F("M42 60 Q50 57 58 60 Q59 70 50 70 Q41 70 42 60Z", "#3a0a12")
      + L("M66 90 L104 62", K, 5.4) + L("M66 90 L104 62", "#fff", 2.6) + C(66, 90, 5, "#c9772c", 1.8) + note(4, 92, .9, "#ffd257") + note(92, -16, .8, "#ffd257") },
  { id: "gauntlet", n: "Beats", was: "Headphones",
    front: (c) => F("M17 20 Q22 -14 50 -14 Q78 -14 83 20 Q50 2 17 20Z", "#3aa0ff", 2.2) + F("M40 8 Q50 -4 60 8 Q50 5 40 8Z", K, 0) + C(50, -14, 3, "#ffd257", 1.6)
      + L("M3 46 Q-2 -23 50 -23 Q102 -23 97 46", K, 10) + L("M3 46 Q-2 -23 50 -23 Q102 -23 97 46", "#f4f4f6", 5.4) + F("M-8 34 Q-8 30 -4 30 H9 Q14 30 14 36 V60 Q14 66 9 66 H-4 Q-8 66 -8 62Z", "#ff4b5c", 2.2) + F("M108 34 Q108 30 104 30 H91 Q86 30 86 36 V60 Q86 66 91 66 H104 Q108 66 108 62Z", "#ff4b5c", 2.2) + L("M-1 38 V58 M101 38 V58", "#ffc2c8", 3)
      + eyes(c, 46) + brows(c, [-1, -3], [-3, -1]) + L("M36 60 Q46 72 63 59", c, 3.4) },
  { id: "chocs", n: "Sundae", was: "Ice cream",
    front: (c) => at(50, 8, -9, 1, F("M0 -54 L20 -12 H-20Z", "#e0a04c") + L("M-11 -31 L9 -13 M-5 -43 L16 -21 M11 -31 L-9 -13 M5 -43 L-16 -21", "#9c5f1d", 1.7) + F("M-31 2 Q-32 -19 -12 -18 Q0 -25 12 -18 Q32 -19 31 2 Q31 13 25 12 Q20 11 19 5 Q14 1 10 6 Q9 18 3 17 Q-2 16 -3 6 Q-8 0 -13 5 Q-14 13 -20 13 Q-29 13 -31 2Z", "#ffb3d4", 2.2) + L("M-23 -4 Q-20 -11 -13 -11", "#fff", 3.2))
      + eyes(c, 46) + lashes(c, 46) + smile(c, 59, 11) + F("M50 65 H61 V71 Q60 78 55.500 78 Q51 78 50 71Z", "#ff5d7a", 1.8) },
  { id: "tricorn", n: "Sprinkles", was: "Donut",
    front: (c) => at(50, 2, -8, 1, F("M-40 2 Q-40 -22 0 -22 Q40 -22 40 2 Q40 20 0 20 Q-40 20 -40 2Z", "#dd9a4a", 2.2) + F("M-38 -3 Q-36 -23 0 -23 Q36 -23 38 -3 Q36 9 29 5 Q22 1 17 8 Q10 15 3 9 Q-4 5 -10 10 Q-18 15 -23 7 Q-28 3 -33 6 Q-38 6 -38 -3Z", "#ff7eb6", 1.8) + F("M-13 -8 Q-12 -14 0 -14 Q12 -14 13 -8 Q11 -3 0 -3 Q-11 -3 -13 -8Z", "#7a4a1e", 1.8) + L("M-28 -9 L-23 -12 M-20 0 L-15 2 M22 -13 L27 -10 M18 1 L23 -2", "#fff", 3) + L("M-14 -18 L-8 -18 M27 -3 L31 0 M2 3 L7 3 M-31 0 L-28 -3", "#ffe14d", 3) + L("M10 -19 L16 -17 M-6 3 L-10 1", "#3aa0ff", 3))
      + eyes(c, 48) + brows(c, [4, 2], [2, 4]) + cheeks + L("M41 64 Q46 68 50 64 Q54 68 59 64", c, 3.4) },
  { id: "top", n: "Rock Star", was: "Star",
    back: F("M50 26 L8 48 L15 30 L-10 24 L10 14 L-6 -8 L18 0 L16 -26 L36 -8 L50 -36 L64 -8 L84 -26 L82 0 L106 -8 L90 14 L110 24 L85 30 L92 48Z", "#7a2be0", 2.4),
    front: (c) => at(34, 43, -6, 1, F(star(17), "#ffd257", 2.4)) + at(66, 43, 6, 1, F(star(17), "#ffd257", 2.4)) + at(34, 44, 0, 1, F(star(9), "#15151b", 0)) + at(66, 44, 0, 1, F(star(9), "#15151b", 0)) + L("M46 41 H54", "#ffd257", 3) + grin(61) },
  { id: "pills", n: "Snapper", was: "Camera",
    front: (c) => at(50, 12, -7, 1, F("M-25 0 Q-26 -29 -8 -29 Q0 -23 8 -29 Q26 -29 25 0Z", "#b58a52", 2.2) + F("M-25 -9 H25 V0 H-25Z", "#3a2010", 1.6) + F("M-44 2 Q-30 8 0 4 Q30 8 44 2 Q40 -4 24 -2 H-24 Q-40 -4 -44 2Z", "#b58a52", 2.2) + at(15, -13, 12, 1, F("M-9 -7 H9 V6 H-9Z", "#fff", 1.6) + L("M-5 -2.500 H5 M-5 2 H3", "#e0262f", 2.2)))
      + eyes(c, 43) + brows(c, [1, 2], [-4, -5]) + L("M36 58 Q46 64 56 57", c, 3.4)
      + at(76, 80, -8, 1, F("M-11 -13 L-7 -20 H7 L11 -13Z", "#4a4e58") + F("M-23 -13 H23 V15 H-23Z", "#2e3138", 2.2) + C(0, 1, 11, "#d7dce2") + C(0, 1, 6.5, "#3aa0ff", 1.8) + C(-2.500, -1.500, 2, "#fff", 0) + F("M13 -10 H20 V-5 H13Z", "#ffe14d", 1.2)) + at(103, 56, 0, 1, F(star(10), "#fffbe0", 1.6)) },
];
export const AVATAR_BY_ID = Object.fromEntries(AVATARS.map((t) => [t.id, t]));

/** The face colour that reads on a chip colour: cream on the deep colours, near-black on the light ones. */
const DARK_FACE = new Set(["--p4", "--p6", "--p7", "--p8", "--gold"]);
export function faceInk(color) {
  const m = /^#([0-9a-f]{6})$/i.exec(color || "");
  if (m) { const v = parseInt(m[1], 16); return ((v >> 16) * .3 + ((v >> 8) & 255) * .59 + (v & 255) * .11) > 125 ? K : "#fff6e2"; }
  return DARK_FACE.has(color) ? K : "#fff6e2";
}
/** The character's two layers for a chip: what goes behind it and what goes on it. */
export function avatarLayers(id, color) {
  const t = AVATAR_BY_ID[id] || AVATARS[0];
  return { back: t.back || "", front: t.front(faceInk(color)) };
}
