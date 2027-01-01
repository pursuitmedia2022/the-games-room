// Final Reel data: the six categories, their board icons and the player colours. The pieces are the player characters (data/avatars.js).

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
