// Final Reel data: the six categories, their board icons, the player pieces and the computer players' names.
// The pieces are the same simple drawings of famous movie props as Final Reel in The Collection (original art, not official).

/* Six categories, in The Collection's order, coloured like the spaces on the board picture. `subjects` are the question banks each one draws from. */
export const CATS = [
  { id: "gen", name: "General Knowledge", short: "General", color: "#e3b456", subjects: ["general", "screen"] },
  { id: "his", name: "History", short: "History", color: "#e0364c", subjects: ["history"] },
  { id: "geo", name: "Geography", short: "Geography", color: "#3a9bea", subjects: ["geography"] },
  { id: "mus", name: "Music", short: "Music", color: "#9a68f5", subjects: ["music"] },
  { id: "sci", name: "Science & Nature", short: "Science", color: "#27b98f", subjects: ["science"] },
  { id: "spo", name: "Sport", short: "Sport", color: "#f07a24", subjects: ["sport"] },
];

/* Original simple category icons. catIcon(id, fg, bg) -> SVG markup centred on 0,0, about 56 units across.
   fg = icon colour, bg = colour of the cut-outs. */
export function catIcon(id, fg, bg) {
  const F = ` fill="${fg}"`, SB = ` stroke="${bg}"`, SF = ` stroke="${fg}"`, B = ` fill="${bg}"`;
  switch (id) {
    case "gen": // light bulb
      return `<circle cx="0" cy="-8" r="15"${F}/><path d="M-8 2 L8 2 L7 13 L-7 13 Z"${F}/>` +
        `<path d="M-7 7 L7 7 M-7 11 L7 11" stroke-width="2.4"${SB} fill="none"/>` +
        `<rect x="-5" y="14" width="10" height="6" rx="2.5"${F}/>` +
        `<path d="M-4 -12 Q0 -16 4 -12 M0 -14 L0 -1" stroke-width="2.6" stroke-linecap="round"${SB} fill="none"/>`;
    case "his": // classical temple
      return `<path d="M-25 -10 L0 -25 L25 -10 Z"${F}/><rect x="-25" y="-9" width="50" height="5"${F}/>` +
        `<rect x="-20" y="-2" width="7" height="18"${F}/><rect x="-8.5" y="-2" width="7" height="18"${F}/>` +
        `<rect x="1.5" y="-2" width="7" height="18"${F}/><rect x="13" y="-2" width="7" height="18"${F}/>` +
        `<rect x="-26" y="17" width="52" height="6" rx="1.5"${F}/><circle cx="0" cy="-15" r="2.6"${B}/>`;
    case "geo": // globe
      return `<circle cx="0" cy="0" r="23"${F}/>` +
        `<ellipse cx="0" cy="0" rx="10" ry="23" stroke-width="2.6"${SB} fill="none"/>` +
        `<path d="M-23 0 L23 0 M-20 -11 Q0 -6 20 -11 M-20 11 Q0 6 20 11" stroke-width="2.6"${SB} fill="none"/>`;
    case "mus": // two beamed notes
      return `<path d="M-9 13 L-9 -16 L17 -23 L17 7" stroke-width="4.2" stroke-linejoin="round"${SF} fill="none"/>` +
        `<path d="M-9 -16 L17 -23 L17 -14 L-9 -7 Z"${F}/>` +
        `<ellipse cx="-15" cy="14" rx="8.5" ry="6.5" transform="rotate(-22 -15 14)"${F}/>` +
        `<ellipse cx="11" cy="8" rx="8.5" ry="6.5" transform="rotate(-22 11 8)"${F}/>`;
    case "sci": // flask with bubbles
      return `<path d="M-6 -22 L-6 -7 L-21 17 Q-23 23 -16 23 L16 23 Q23 23 21 17 L6 -7 L6 -22 Z"${F}/>` +
        `<rect x="-10" y="-26" width="20" height="5" rx="2.5"${F}/>` +
        `<path d="M-14 9 L14 9" stroke-width="2.6"${SB}/>` +
        `<circle cx="-4" cy="15" r="2.6"${B}/><circle cx="6" cy="16" r="2"${B}/><circle cx="1" cy="-2" r="2"${B}/>`;
    case "spo": // trophy
      return `<path d="M-14 -22 L14 -22 L14 -9 Q14 6 0 8 Q-14 6 -14 -9 Z"${F}/>` +
        `<path d="M-14 -16 Q-25 -16 -23 -6 Q-21 1 -12 1 M14 -16 Q25 -16 23 -6 Q21 1 12 1" stroke-width="3.6"${SF} fill="none"/>` +
        `<rect x="-3.5" y="7" width="7" height="9"${F}/><rect x="-13" y="15" width="26" height="7" rx="2"${F}/>` +
        `<path d="M-5 -15 L-5 -6" stroke-width="2.6" stroke-linecap="round"${SB}/>`;
  }
  return "";
}

/* Player colours (behind each piece on the scoreboard). */
export const COLORS = [
  { c: "#d4b07a", n: "Gold" }, { c: "#c8475b", n: "Crimson" }, { c: "#4f9fd8", n: "Blue" }, { c: "#4fb39a", n: "Jade" },
  { c: "#9b7be0", n: "Violet" }, { c: "#e08a4a", n: "Amber" }, { c: "#e07fb3", n: "Rose" }, { c: "#c9c4bb", n: "Silver" },
];

/* Computer players, one joins when only one person plays. */
export const VILLAINS = ["Darth Vader", "Hannibal Lecter", "The Joker", "Lord Voldemort", "Hans Gruber", "Agent Smith", "The Terminator",
  "Nurse Ratched", "Norman Bates", "Gollum", "Thanos", "Annie Wilkes", "HAL 9000", "Freddy Krueger", "Cruella de Vil", "Scar"];

/* Player pieces. */
const S = 'stroke="#2e2e33" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const F = 'fill="url(#frPewter)" ' + S;
const DK = 'fill="url(#frPewterDk)" ' + S;
const LN = 'stroke="#2e2e33" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const svg = (body) => '<svg viewBox="0 0 64 64" aria-hidden="true">' + body + "</svg>";

export const TOKENS = [
  { id: "vader", n: "Dark Lord helmet", f: "Star Wars", s: svg(
    '<path d="M32 6 Q14 6 13 26 L12 40 Q8 47 5 54 L19 56 L23 50 L41 50 L45 56 L59 54 Q56 47 52 40 L51 26 Q50 6 32 6 Z" ' + DK + "/>" +
    '<path d="M32 9 Q19 10 17 25 L47 25 Q45 10 32 9 Z" ' + F + "/>" +
    '<path d="M17 27 L29 26 L28 34 L19 34 Z M47 27 L35 26 L36 34 L45 34 Z" fill="#1d1d21" stroke="#2e2e33" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M32 27 L27 44 L37 44 Z" ' + F + "/>" +
    '<path d="M27 44 L24 50 M37 44 L40 50 M29 47 L35 47" ' + LN + ' stroke-width="1.4"/>') },
  { id: "t800", n: "Robot skull", f: "The Terminator", s: svg(
    '<path d="M32 5 Q12 5 12 27 L13 37 Q15 41 18 42 L19 50 Q20 57 32 58 Q44 57 45 50 L46 42 Q49 41 51 37 L52 27 Q52 5 32 5 Z" ' + F + "/>" +
    '<circle cx="23" cy="29" r="6" fill="#1d1d21" stroke="#2e2e33" stroke-width="1.4"/><circle cx="41" cy="29" r="6" fill="#1d1d21" stroke="#2e2e33" stroke-width="1.4"/>' +
    '<circle cx="23" cy="29" r="2.4" fill="#e5484d"/><circle cx="41" cy="29" r="2.4" fill="#e5484d"/>' +
    '<path d="M32 34 L29 41 L35 41 Z" fill="#1d1d21"/>' +
    '<path d="M20 46 L44 46 M23 46 L23 53 M27 46 L27 55 M32 46 L32 56 M37 46 L37 55 M41 46 L41 53" ' + LN + ' stroke-width="1.3"/>' +
    '<path d="M14 22 Q32 16 50 22" ' + LN + ' stroke-width="1.1" opacity=".5"/>') },
  { id: "hover", n: "Hoverboard", f: "Back to the Future Part II", s: svg(
    '<defs><clipPath id="frHbClip"><rect x="-23" y="-8.5" width="46" height="17" rx="8.5"/></clipPath></defs>' +
    '<g transform="translate(32 33) rotate(-28)">' +
    '<rect x="-27" y="-7.5" width="54" height="19" rx="9.5" fill="#a8235f" stroke="#2e2e33" stroke-width="1.4"/>' +
    '<rect x="-27" y="-11" width="54" height="22" rx="11" fill="#e8337e" stroke="#2e2e33" stroke-width="1.6"/>' +
    '<g clip-path="url(#frHbClip)"><rect x="-24" y="-9" width="48" height="18" fill="#f6f0f3"/>' +
    '<path d="M-20 -10 L-13 -10 L-21 10 L-28 10 Z M-6 -10 L1 -10 L-7 10 L-14 10 Z M14 -10 L19 -10 L11 10 L6 10 Z" fill="#ff4fa3"/>' +
    '<path d="M-11 -10 L-8 -10 L-16 10 L-19 10 Z M5 -10 L10 -10 L2 10 L-3 10 Z M22 -10 L26 -10 L18 10 L14 10 Z" fill="#f5d54a"/>' +
    '<path d="M-2 9 L8 -1 L22 -1" fill="none" stroke="#2fae6a" stroke-width="2.2" stroke-linejoin="round"/></g>' +
    '<circle cx="-12" cy="0" r="6.4" fill="#2f4a3b" stroke="#1d1d21" stroke-width="1.2"/>' +
    '<rect x="-16.5" y="-8.5" width="9" height="17" rx="1.5" fill="#e23b3b" stroke="#2e2e33" stroke-width="1.1"/>' +
    "</g>") },
  { id: "fedora", n: "Adventurer's fedora", f: "Raiders of the Lost Ark", s: svg(
    '<ellipse cx="32" cy="45" rx="29" ry="9" ' + F + "/>" +
    '<path d="M15 44 Q14 24 21 17 Q26 12 32 15 Q38 12 43 17 Q50 24 49 44 Q32 50 15 44 Z" ' + F + "/>" +
    '<path d="M32 15 Q30 24 32 31" ' + LN + ' stroke-width="1.3" opacity=".6"/>' +
    '<path d="M15.5 36 Q32 41 48.5 36 L49 43 Q32 48 15 43 Z" ' + DK + "/>" +
    '<path d="M44 55 Q56 58 60 50 Q63 44 58 40" ' + LN + ' stroke-width="2.2"/>') },
  { id: "ring", n: "The ring", f: "The Lord of the Rings", s: svg(
    '<ellipse cx="32" cy="34" rx="25" ry="21" fill="#e7c46b" stroke="#2e2e33" stroke-width="1.6"/>' +
    '<ellipse cx="32" cy="35" rx="16" ry="12.5" fill="#141416" stroke="#2e2e33" stroke-width="1.6"/>' +
    '<path d="M12 28 Q32 14 52 28" ' + LN + ' stroke-width="1.2" opacity=".5"/>' +
    '<path d="M15 44 Q32 56 49 44" fill="none" stroke="#f0d9a8" stroke-width="1.2" stroke-dasharray="2 2.5" opacity=".75"/>') },
  { id: "saber", n: "Laser sword", f: "Star Wars", s: svg(
    '<path d="M43 7 L50 14 L27 37 L20 30 Z" fill="#cfe8ff" stroke="#6fb2ff" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M45 10 L47 12 L26 33 L24 31 Z" fill="#ffffff" opacity=".85"/>' +
    '<path d="M20 30 L27 37 L14 50 L7 43 Z" ' + F + "/>" +
    '<path d="M18 28 L29 39 L26 42 L15 31 Z" ' + DK + "/>" +
    '<path d="M7 43 L14 50 L10 54 L3 47 Z" ' + DK + "/>" +
    '<path d="M12 39 L16 43 M15 36 L19 40" ' + LN + ' stroke-width="1.3"/>') },
  { id: "flux", n: "Time circuit Y", f: "Back to the Future", s: svg(
    '<rect x="9" y="7" width="46" height="50" rx="5" ' + DK + "/>" +
    '<rect x="13" y="11" width="38" height="42" rx="3" fill="#1d1d21" stroke="#2e2e33" stroke-width="1.2"/>' +
    '<path d="M20 17 L32 32 L44 17 M32 32 L32 48" stroke="url(#frPewter)" stroke-width="5" stroke-linecap="round" fill="none"/>' +
    '<path d="M20 17 L32 32 L44 17 M32 32 L32 48" stroke="#ffe9a8" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".9"/>' +
    '<circle cx="20" cy="17" r="3.5" ' + F + '/><circle cx="44" cy="17" r="3.5" ' + F + '/><circle cx="32" cy="48" r="3.5" ' + F + "/>") },
  { id: "fin", n: "Shark fin", f: "Jaws", s: svg(
    '<path d="M14 46 Q22 30 26 10 Q40 22 48 46 Z" ' + F + "/>" +
    '<path d="M26 10 Q30 30 28 46" ' + LN + ' stroke-width="1.1" opacity=".5"/>' +
    '<path d="M3 47 Q9 43 15 47 T27 47 T39 47 T51 47 T61 47" ' + LN + ' stroke-width="2"/>' +
    '<path d="M7 54 Q13 50 19 54 T31 54 T43 54 T55 54" ' + LN + ' stroke-width="1.6" opacity=".6"/>') },
  { id: "specs", n: "Round glasses", f: "Harry Potter", s: svg(
    '<circle cx="18" cy="38" r="11" fill="none" stroke="url(#frPewter)" stroke-width="4.5"/><circle cx="46" cy="38" r="11" fill="none" stroke="url(#frPewter)" stroke-width="4.5"/>' +
    '<circle cx="18" cy="38" r="11" ' + LN + ' stroke-width="1"/><circle cx="46" cy="38" r="11" ' + LN + ' stroke-width="1"/>' +
    '<path d="M29 37 Q32 33 35 37" fill="none" stroke="url(#frPewter)" stroke-width="3.5"/>' +
    '<path d="M7 36 L3 33 M57 36 L61 33" ' + LN + ' stroke-width="3"/>' +
    '<path d="M34 4 L27 14 L33 14 L26 25 L38 11 L32 11 L38 4 Z" fill="#f0d9a8" stroke="#2e2e33" stroke-width="1.2" stroke-linejoin="round"/>') },
  { id: "shield", n: "Star shield", f: "Captain America", s: svg(
    '<circle cx="32" cy="32" r="27" ' + F + '/><circle cx="32" cy="32" r="20" ' + DK + '/><circle cx="32" cy="32" r="13" ' + F + "/>" +
    '<path d="M32 21 L34.6 28.4 L42.5 28.6 L36.2 33.4 L38.5 41 L32 36.5 L25.5 41 L27.8 33.4 L21.5 28.6 L29.4 28.4 Z" fill="#f4f4f6" stroke="#2e2e33" stroke-width="1.2" stroke-linejoin="round"/>') },
  { id: "hammer", n: "Thunder hammer", f: "Thor", s: svg(
    '<path d="M29 30 L35 30 L36 55 Q36 58 32 58 Q28 58 28 55 Z" ' + DK + "/>" +
    '<path d="M28 36 L36 40 M28 42 L36 46 M28 48 L36 52" ' + LN + ' stroke-width="1.2" opacity=".7"/>' +
    '<path d="M10 8 L54 8 Q57 8 57 11 L57 29 Q57 32 54 32 L10 32 Q7 32 7 29 L7 11 Q7 8 10 8 Z" ' + F + "/>" +
    '<path d="M7 14 L57 14 M7 26 L57 26" ' + LN + ' stroke-width="1.2" opacity=".55"/>' +
    '<circle cx="32" cy="20" r="3" fill="none" stroke="#2e2e33" stroke-width="1.2" opacity=".6"/>') },
  { id: "batsig", n: "Bat signal", f: "Batman", s: svg(
    '<ellipse cx="32" cy="32" rx="28" ry="20" fill="#f0d9a8" stroke="#2e2e33" stroke-width="1.6"/>' +
    '<path d="M8 32 Q14 25 20 26 Q19 30 22 32 Q25 27 28 28 L30 23 L31.5 26 L32.5 26 L34 23 L36 28 Q39 27 42 32 Q45 30 44 26 Q50 25 56 32 Q50 33 47 38 Q44 35 40 37 Q36 37 32 43 Q28 37 24 37 Q20 35 17 38 Q14 33 8 32 Z" ' + DK + "/>") },
  { id: "slipper", n: "Ruby slipper", f: "The Wizard of Oz", s: svg(
    '<path d="M6 42 Q6 34 14 33 Q24 32 32 26 Q38 22 44 24 L52 40 L55 54 L51 54 L48 45 Q44 47 36 47 Q22 48 12 47 Q6 47 6 42 Z" fill="#c8475b" stroke="#2e2e33" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M48 45 L51 54 L55 54 L52 40 Z" ' + DK + "/>" +
    '<path d="M30 28 Q34 34 42 30" fill="none" stroke="#ffd0d6" stroke-width="1.4"/>' +
    '<circle cx="18" cy="38" r="1.3" fill="#ffd0d6"/><circle cx="24" cy="36" r="1.3" fill="#ffd0d6"/><circle cx="14" cy="42" r="1.3" fill="#ffd0d6"/><circle cx="22" cy="42" r="1.3" fill="#ffd0d6"/><circle cx="30" cy="40" r="1.3" fill="#ffd0d6"/>' +
    '<path d="M34 25 L37 20 L40 25 L37 23 Z" fill="#f4f4f6" stroke="#2e2e33" stroke-width="1"/>') },
  { id: "moonbike", n: "Bike across the moon", f: "E.T.", s: svg(
    '<circle cx="32" cy="30" r="26" fill="#f0d9a8" stroke="#2e2e33" stroke-width="1.6"/>' +
    '<circle cx="20" cy="38" r="6" fill="none" stroke="#1d1d21" stroke-width="2.2"/><circle cx="42" cy="38" r="6" fill="none" stroke="#1d1d21" stroke-width="2.2"/>' +
    '<path d="M20 38 L28 30 L38 30 L42 38 M28 30 L31 38 L38 30 M36 26 L39 26" fill="none" stroke="#1d1d21" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="31" cy="19" r="3" fill="#1d1d21"/><path d="M31 22 L30 30 L34 33 M31 25 L37 27" fill="none" stroke="#1d1d21" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M37 21 Q40 16 44 19 Q44 25 39 25 Z" fill="#1d1d21"/>') },
  { id: "ticket", n: "Golden ticket", f: "Willy Wonka & the Chocolate Factory", s: svg(
    '<path d="M5 18 L59 18 L59 26 Q55 26 55 32 Q55 38 59 38 L59 46 L5 46 L5 38 Q9 38 9 32 Q9 26 5 26 Z" fill="#e7c46b" stroke="#2e2e33" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<rect x="13" y="22" width="38" height="20" rx="2" fill="none" stroke="#8a6a1e" stroke-width="1.2"/>' +
    '<path d="M18 29 L46 29 M21 35 L43 35" stroke="#8a6a1e" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M32 22 L33.2 25 L32 24.4 L30.8 25 Z" fill="#8a6a1e"/>') },
  { id: "gauntlet", n: "Stone gauntlet", f: "Avengers: Infinity War", s: svg(
    '<path d="M17 58 L17 40 Q12 34 13 27 L15 22 Q18 20 20 23 L21 28 L21 12 Q21 8 25 8 Q28 8 28 12 L28 24 L29 9 Q29 5 33 5 Q36 5 36.5 9 L36 24 L38 11 Q38.5 7 42 7.5 Q45 8 44.5 12 L43 26 L46 17 Q47 14 50 15 Q53 16 52 20 L48 40 L47 58 Z" fill="#e7c46b" stroke="#2e2e33" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<circle cx="32" cy="40" r="3.4" fill="#e5a33b" stroke="#2e2e33" stroke-width="1"/>' +
    '<circle cx="24.5" cy="17" r="1.8" fill="#4f9fd8"/><circle cx="32.5" cy="15" r="1.8" fill="#c8475b"/><circle cx="41" cy="17" r="1.8" fill="#9b7be0"/><circle cx="48.5" cy="22" r="1.8" fill="#4fb39a"/><circle cx="17.5" cy="28" r="1.8" fill="#f2d14b"/>' +
    '<path d="M17 50 L47 50" ' + LN + ' stroke-width="1.3" opacity=".6"/>') },
  { id: "chocs", n: "Box of chocolates", f: "Forrest Gump", s: svg(
    '<path d="M5 24 L59 24 L55 52 L9 52 Z" fill="#c8475b" stroke="#2e2e33" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M5 24 L59 24 L57 30 L7 30 Z" fill="#a33447" stroke="#2e2e33" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<circle cx="18" cy="21" r="6" fill="#5a3a26" stroke="#2e2e33" stroke-width="1.3"/><circle cx="32" cy="20" r="6" fill="#7a4e33" stroke="#2e2e33" stroke-width="1.3"/><circle cx="46" cy="21" r="6" fill="#5a3a26" stroke="#2e2e33" stroke-width="1.3"/>' +
    '<path d="M28 18 Q32 15 36 18 M14 20 L22 20" fill="none" stroke="#f0d9a8" stroke-width="1.1"/>' +
    '<path d="M25 38 Q32 32 39 38 Q32 46 25 38 Z" fill="#f0d9a8" stroke="#2e2e33" stroke-width="1"/>') },
  { id: "tricorn", n: "Pirate captain's hat", f: "Pirates of the Caribbean", s: svg(
    '<path d="M3 36 Q14 34 20 22 Q32 10 44 22 Q50 34 61 36 Q50 50 32 47 Q14 50 3 36 Z" ' + DK + "/>" +
    '<path d="M3 36 Q16 44 32 41 Q48 44 61 36" ' + LN + ' stroke-width="1.6"/>' +
    '<circle cx="32" cy="30" r="5" ' + F + "/>" +
    '<path d="M28 37 L36 33 M28 33 L36 37" ' + LN + ' stroke="#d4d4d8" stroke-width="1.6"/>' +
    '<circle cx="30.3" cy="29.5" r="1" fill="#2e2e33"/><circle cx="33.7" cy="29.5" r="1" fill="#2e2e33"/>') },
  { id: "top", n: "Spinning top", f: "Inception", s: svg(
    '<path d="M32 6 L32 16" ' + LN + ' stroke-width="3.4"/>' +
    '<path d="M32 15 Q50 17 54 30 Q50 38 32 58 Q14 38 10 30 Q14 17 32 15 Z" ' + F + "/>" +
    '<path d="M10 30 Q32 38 54 30" ' + LN + ' stroke-width="1.4" opacity=".7"/>' +
    '<path d="M16 22 Q32 27 48 22" ' + LN + ' stroke-width="1.1" opacity=".45"/>' +
    '<path d="M4 46 Q8 40 4 34 M60 46 Q56 40 60 34" ' + LN + ' stroke-width="1.4" opacity=".45"/>') },
  { id: "pills", n: "Red pill, blue pill", f: "The Matrix", s: svg(
    '<g transform="rotate(-30 20 32)"><rect x="6" y="25" width="28" height="14" rx="7" fill="#c8475b" stroke="#2e2e33" stroke-width="1.6"/><path d="M20 25 L20 39" stroke="#2e2e33" stroke-width="1.2" opacity=".6"/><rect x="10" y="28" width="7" height="3" rx="1.5" fill="#fff" opacity=".5"/></g>' +
    '<g transform="rotate(30 44 32)"><rect x="30" y="25" width="28" height="14" rx="7" fill="#4f9fd8" stroke="#2e2e33" stroke-width="1.6"/><path d="M44 25 L44 39" stroke="#2e2e33" stroke-width="1.2" opacity=".6"/><rect x="34" y="28" width="7" height="3" rx="1.5" fill="#fff" opacity=".5"/></g>' +
    '<path d="M8 56 L8 50 M14 58 L14 48 M50 58 L50 50 M56 56 L56 46" stroke="#4fb39a" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>') },
];

export const TOKEN_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  '<linearGradient id="frPewter" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f6"/><stop offset=".38" stop-color="#b9b9be"/><stop offset=".7" stop-color="#7b7b82"/><stop offset="1" stop-color="#d4d4d8"/></linearGradient>' +
  '<linearGradient id="frPewterDk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4b4ba"/><stop offset=".6" stop-color="#5f5f66"/><stop offset="1" stop-color="#9a9aa0"/></linearGradient>' +
  "</defs></svg>";

export const TOKEN_BY_ID = Object.fromEntries(TOKENS.map((t) => [t.id, t]));
