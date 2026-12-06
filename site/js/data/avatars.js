// Player avatars (Kevin 2026-12-06): clean line art, white lines with one gold detail each, drawn on the player's chip.
// Same ids as Final Reel's TOKENS so saved picks carry over; Final Reel's own board pieces stay as they were.
// Each icon is 64x64: s = main outlines, l = detail lines (both white), a = the gold detail.

function star(cx, cy, R, r) {
  let d = "";
  for (let k = 0; k < 10; k++) {
    const ang = (-90 + k * 36) * Math.PI / 180, rad = k % 2 ? r : R;
    d += (k ? " L" : "M") + (cx + rad * Math.cos(ang)).toFixed(1) + " " + (cy + rad * Math.sin(ang)).toFixed(1);
  }
  return d + " Z";
}
const tips = (cx, cy, R) => Array.from({ length: 5 }, (_, k) => {
  const ang = (-90 + k * 72) * Math.PI / 180;
  return `<circle cx="${(cx + R * Math.cos(ang)).toFixed(1)}" cy="${(cy + R * Math.sin(ang)).toFixed(1)}" r="2.2"/>`;
}).join("");
const dot = (x, y) => `<path d="M${x} ${y} L${x + 0.1} ${y}"/>`;

export const AVATARS = [
  { id: "vader", n: "Space helmet",
    s: '<path d="M32 8 C18 8 11 18 11 31 C11 42 16 50 22 53 L42 53 C48 50 53 42 53 31 C53 18 46 8 32 8 Z"/>',
    l: '<path d="M18 30 C18 22 24 18 32 18 C40 18 46 22 46 30 C46 37 40 40 32 40 C24 40 18 37 18 30 Z"/><path d="M18 53 L18 57 L46 57 L46 53"/>',
    a: '<path d="M23 28 C24 24 27 22.5 30 22.5"/><path d="M14 45 L19 45"/>' },
  { id: "t800", n: "Robot skull",
    s: '<path d="M32 8 C18 8 14 17 14 28 L15 37 C16 40 18 42 20 42 L20 50 C20 55 26 57 32 57 C38 57 44 55 44 50 L44 42 C46 42 48 40 49 37 L50 28 C50 17 46 8 32 8 Z"/>',
    l: '<circle cx="24" cy="29" r="5.5"/><circle cx="40" cy="29" r="5.5"/><path d="M32 35 L29 40 L35 40 Z"/><path d="M22 47 L42 47 M27 47 L27 52 M32 47 L32 54 M37 47 L37 52"/>',
    a: '<circle cx="24" cy="29" r="1.6"/><circle cx="40" cy="29" r="1.6"/>' },
  { id: "hover", n: "Hoverboard",
    s: '<rect x="8" y="24" width="48" height="13" rx="6.5" transform="rotate(-20 32 30)"/>',
    l: '<g transform="rotate(-20 32 30)"><path d="M18 24 L18 37 M46 24 L46 37"/></g>',
    a: '<path d="M10 50 L24 45 M20 56 L36 50 M36 57 L48 52"/>' },
  { id: "fedora", n: "Fedora",
    s: '<path d="M18 42 C17 28 20 18 26 16 C29 15 31 18 32 18 C33 18 35 15 38 16 C44 18 47 28 46 42 Z"/>',
    l: '<path d="M18 42 C10 42 6 43 6 45 C6 49 18 52 32 52 C46 52 58 49 58 45 C58 43 54 42 46 42"/><path d="M32 19 L32 27"/>',
    a: '<path d="M18.2 35 C27 38.5 37 38.5 45.8 35"/>' },
  { id: "ring", n: "Gold ring",
    s: '<ellipse cx="32" cy="35" rx="23" ry="18"/>',
    l: '<ellipse cx="32" cy="36" rx="14" ry="10"/>',
    a: '<path d="M15 44 Q32 56 49 44" stroke-dasharray="1.5 3"/><path d="M52 8 L52 16 M48 12 L56 12"/>' },
  { id: "saber", n: "Laser sword",
    s: '<path d="M22 36 L28 42 L16 54 L10 48 Z"/>',
    l: '<path d="M25 35 L47 13 C49 11 53 15 51 17 L29 39"/><path d="M19 31 L33 45"/><path d="M15 45 L19 49"/>',
    a: '<path d="M30 36 L48 18"/>' },
  { id: "flux", n: "Lightning bolt",
    s: '<path d="M36 6 L14 36 L29 36 L24 58 L50 26 L35 26 Z"/>',
    l: "",
    a: '<path d="M47 10 L51 6 M52 16 L58 14 M10 48 L6 52 M12 55 L8 58"/>' },
  { id: "fin", n: "Shark fin",
    s: '<path d="M12 45 C22 36 30 22 42 9 C37 22 38 34 50 45 Z"/>',
    l: '<path d="M4 46 C9 42 13 42 18 46 S27 50 32 46 S41 42 46 46 S55 50 60 46"/>',
    a: '<path d="M10 54 C14 51 18 51 22 54 S30 57 34 54 S42 51 46 54 S52 57 56 54"/>' },
  { id: "specs", n: "Round glasses",
    s: '<circle cx="19" cy="36" r="11"/><circle cx="45" cy="36" r="11"/>',
    l: '<path d="M30 34 C31 30.5 33 30.5 34 34"/><path d="M8 33 L4 28 M56 33 L60 28"/>',
    a: '<path d="M13 33 C14 30 16 29 18 29 M39 33 C40 30 42 29 44 29"/>' },
  { id: "shield", n: "Sheriff star",
    s: `<path d="${star(32, 33, 25, 11.5)}"/>`,
    l: '<circle cx="32" cy="33" r="6.5"/>',
    a: tips(32, 33, 25) },
  { id: "hammer", n: "Hammer",
    s: '<rect x="10" y="10" width="44" height="18" rx="3"/><path d="M29 28 L35 28 L35 54 C35 58 29 58 29 54 Z"/>',
    l: '<path d="M17 10 L17 28 M47 10 L47 28"/>',
    a: '<path d="M29 40 L35 43 M29 46 L35 49"/>' },
  { id: "batsig", n: "Bat and moon",
    s: '<g transform="translate(32 44) scale(1.18) translate(-32 -42)"><path d="M8 42 C14 36 20 36 23 40 C25 36 28 35 30 37 L31 33 L33 33 L34 37 C36 35 39 36 41 40 C44 36 50 36 56 42 C51 42 48 45 47 48 C44 45 39 45 37 48 L32 44 L27 48 C25 45 20 45 17 48 C16 45 13 42 8 42 Z"/></g>',
    l: "",
    a: '<path d="M42 7 C34 9 32 21 40 25 C44 27 50 25 52 21 C46 23 40 17 42 7 Z"/>' },
  { id: "slipper", n: "High heel",
    s: '<path d="M8 48 C5 46 6 41 11 40 C19 38 26 36 32 30 C38 24 44 17 50 17 C54 17 57 21 57 26 L57 30 C53 30 51 33 51 37 L53 56 L49 56 L46 39 C41 42 35 47 29 48 Z"/>',
    l: '<path d="M15 39.5 C23 43 31 39 35 32"/>',
    a: dot(15, 44) + dot(21, 44) + dot(27, 43) + dot(18, 41.5) + dot(24, 41) },
  { id: "moonbike", n: "Flying saucer",
    s: '<ellipse cx="32" cy="32" rx="25" ry="8"/>',
    l: '<path d="M20 26.5 C21 15 43 15 44 26.5"/><path d="M24 42 L18 56 M40 42 L46 56"/>',
    a: '<circle cx="20" cy="33" r="1.6"/><circle cx="32" cy="35" r="1.6"/><circle cx="44" cy="33" r="1.6"/>' },
  { id: "ticket", n: "Golden ticket",
    s: '<path d="M6 18 L58 18 L58 26 C54 26 54 38 58 38 L58 46 L6 46 L6 38 C10 38 10 26 6 26 Z"/>',
    l: '<rect x="15" y="23.5" width="34" height="17" rx="2"/><path d="M21 32 L43 32"/>',
    a: '<path d="M32 26.5 L33.4 29 L32 28.4 L30.6 29 Z M26 36.5 L38 36.5"/>' },
  { id: "gauntlet", n: "Crown",
    s: '<path d="M8 22 L20 34 L32 14 L44 34 L56 22 L50 48 L14 48 Z"/>',
    l: '<path d="M14 54 L50 54"/>',
    a: '<circle cx="8" cy="20" r="2.6"/><circle cx="32" cy="11" r="2.6"/><circle cx="56" cy="20" r="2.6"/><circle cx="32" cy="40" r="2.6"/>' },
  { id: "chocs", n: "Box of chocolates",
    s: '<path d="M6 28 L58 28 L54 52 L10 52 Z"/>',
    l: '<path d="M7 34 L57 34"/><path d="M12 28 C12 20 24 20 24 28 M26 28 C26 19 38 19 38 28 M40 28 C40 20 52 20 52 28"/>',
    a: '<path d="M27 42 C27 38 32 38 32 42 C32 38 37 38 37 42 C37 46 32 48 32 48 C32 48 27 46 27 42 Z"/>' },
  { id: "tricorn", n: "Pirate hat",
    s: '<path d="M4 36 C14 34 20 24 22 20 C28 13 36 13 42 20 C44 24 50 34 60 36 C50 48 40 46 32 46 C24 46 14 48 4 36 Z"/>',
    l: '<path d="M4 36 C16 43 24 41 32 41 C40 41 48 43 60 36"/>',
    a: '<circle cx="32" cy="26" r="3.6"/><path d="M27 31 L37 36 M27 36 L37 31"/>' },
  { id: "top", n: "Spinning top",
    s: '<path d="M32 16 C44 16 52 22 54 30 C48 38 40 46 32 58 C24 46 16 38 10 30 C12 22 20 16 32 16 Z"/>',
    l: '<path d="M32 6 L32 16"/><path d="M10 30 C24 36 40 36 54 30"/>',
    a: '<path d="M4 46 C7 41 7 38 4 34 M60 46 C57 41 57 38 60 34"/>' },
  { id: "pills", n: "Two pills",
    s: '<rect x="7" y="25" width="28" height="14" rx="7" transform="rotate(-30 21 32)"/>',
    l: '<path d="M21 25 L21 39" transform="rotate(-30 21 32)"/><path d="M43 25 L43 39" transform="rotate(30 43 32)"/>',
    a: '<rect x="29" y="25" width="28" height="14" rx="7" transform="rotate(30 43 32)"/>' },
];
export const AVATAR_BY_ID = Object.fromEntries(AVATARS.map((t) => [t.id, t]));
export const GOLD = "#ffd66b";

const R = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
/** One avatar as standalone SVG markup. pos = ' x=".." y=".." width=".." height=".."' to place it inside a chip. */
export function avatarSvg(id, pos = "") {
  const t = AVATAR_BY_ID[id] || AVATARS[0];
  return `<svg${pos} viewBox="0 0 64 64" aria-hidden="true">` +
    `<g ${R} stroke="rgba(0,0,0,.28)" stroke-width="4.6">${t.s}${t.l}${t.a}</g>` +
    `<g ${R} stroke="#fff" stroke-width="2.6">${t.s}${t.l}</g>` +
    `<g ${R} stroke="${GOLD}" stroke-width="2.6">${t.a}</g></svg>`;
}
