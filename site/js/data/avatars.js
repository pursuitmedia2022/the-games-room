// Player avatars (Kevin 2026-12-07, "Party night"): chunky sticker icons, white shapes with a thick dark outline and gold fills,
// drawn on the player's poker chip. 64x64 each. Generated from the concept sheet (project files games-room/player-icons/new-concepts/icons.mjs).
// The ids are the old Final Reel token ids, so everyone's saved pick still points at an icon (fedora = cocktail, the default).
export const AVATARS = [
  { id: "fedora", n: "Cocktail",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M10 12h44L32 36Z\"/><path d=\"M32 36v16M22 54h20\" fill=\"none\"/></g><g fill=\"#f6c445\"><path d=\"M17 18h30L32 32Z\"/><circle cx=\"46\" cy=\"10\" r=\"5\"/></g></g>" },
  { id: "vader", n: "Disco ball",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><circle cx=\"32\" cy=\"34\" r=\"20\"/></g><g fill=\"#f6c445\"><path d=\"M32 4v10\" fill=\"none\"/><path d=\"M14 28h36M13 38h38M20 20q12 16 0 30M44 20q-12 16 0 30M32 14v40\" fill=\"none\" stroke-width=\"2\"/></g></g>" },
  { id: "t800", n: "Microphone",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><rect x=\"24\" y=\"30\" width=\"16\" height=\"28\" rx=\"4\"/></g><g fill=\"#f6c445\"><circle cx=\"32\" cy=\"20\" r=\"13\"/><path d=\"M24 15h16M22 22h20\" fill=\"none\" stroke-width=\"2\"/></g></g>" },
  { id: "hover", n: "Trophy",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M14 12c-6 0-8 4-8 7 0 7 8 12 14 13M50 12c6 0 8 4 8 7 0 7-8 12-14 13\" fill=\"none\"/><path d=\"M26 42h12v8H26Z\"/><rect x=\"18\" y=\"50\" width=\"28\" height=\"8\" rx=\"2\"/></g><g fill=\"#f6c445\"><path d=\"M16 8h32v12c0 12-7 22-16 22S16 32 16 20Z\"/></g></g>" },
  { id: "ring", n: "Balloon",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M32 56c-2-6 4-8 0-14\" fill=\"none\"/></g><g fill=\"#f6c445\"><path d=\"M32 6c11 0 18 9 18 19 0 10-8 18-18 19-10-1-18-9-18-19 0-10 7-19 18-19Z\"/><path d=\"M29 44h6l-3 4Z\"/><path d=\"M24 18q-4 5-2 10\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\"/></g></g>" },
  { id: "saber", n: "Guitar",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M40 8l16 16-6 4-14-14Z\"/><path d=\"M38 22 26 34\" fill=\"none\"/></g><g fill=\"#f6c445\"><path d=\"M30 24c-6 0-9 4-10 8-6 0-12 4-12 12 0 8 6 13 13 13 8 0 12-6 12-12 4-1 8-4 8-10Z\"/><circle cx=\"23\" cy=\"42\" r=\"4\" fill=\"#fff\"/></g></g>" },
  { id: "flux", n: "Pizza",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M8 14q24-10 48 0L32 58Z\"/></g><g fill=\"#f6c445\"><path d=\"M8 14q24-10 48 0l-3 6q-21-8-42 0Z\"/><circle cx=\"26\" cy=\"26\" r=\"4\"/><circle cx=\"38\" cy=\"28\" r=\"4\"/><circle cx=\"32\" cy=\"40\" r=\"4\"/></g></g>" },
  { id: "fin", n: "Sunglasses",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M4 24h56\" fill=\"none\"/></g><g fill=\"#f6c445\"><path d=\"M8 24h20v6c0 8-4 12-10 12S8 38 8 30Z\"/><path d=\"M36 24h20v6c0 8-4 12-10 12s-10-4-10-12Z\"/><path d=\"M12 29l5-4M40 29l5-4\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.5\"/></g></g>" },
  { id: "specs", n: "Bow tie",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M6 18l22 10v8L6 46Z\"/><path d=\"M58 18 36 28v8l22 10Z\"/></g><g fill=\"#f6c445\"><rect x=\"27\" y=\"25\" width=\"10\" height=\"14\" rx=\"3\"/></g></g>" },
  { id: "shield", n: "Party hat",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M32 10 50 54H14Z\"/></g><g fill=\"#f6c445\"><path d=\"M26 24l12 6M21 36l18 9M17 47l8 4\" fill=\"none\" stroke-width=\"3.5\" stroke=\"#f6c445\"/><circle cx=\"32\" cy=\"8\" r=\"5\"/><path d=\"M12 54h40\" fill=\"none\"/></g></g>" },
  { id: "hammer", n: "Champagne",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M26 22h12v30a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4Z\"/><path d=\"M28 10h8v12h-8Z\"/></g><g fill=\"#f6c445\"><path d=\"M26 34h12v10H26Z\"/><path d=\"M40 12l6-6M42 16h8M38 8V2\" fill=\"none\" stroke=\"#f6c445\" stroke-width=\"3\"/></g></g>" },
  { id: "batsig", n: "Cake",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><rect x=\"10\" y=\"32\" width=\"44\" height=\"22\" rx=\"3\"/></g><g fill=\"#f6c445\"><path d=\"M10 40q5.5 5 11 0t11 0 11 0 11 0v-8H10Z\"/><rect x=\"29\" y=\"18\" width=\"6\" height=\"14\" rx=\"1.5\" fill=\"#fff\"/><path d=\"M32 6c4 4 4 8 0 10-4-2-4-6 0-10Z\"/></g></g>" },
  { id: "slipper", n: "Popcorn",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M14 26h36l-5 30H19Z\"/><path d=\"M23 26l2 30M41 26l-2 30M32 26v30\" fill=\"none\" stroke-width=\"2.5\"/></g><g fill=\"#f6c445\"><circle cx=\"19\" cy=\"22\" r=\"6\"/><circle cx=\"28\" cy=\"17\" r=\"7\"/><circle cx=\"38\" cy=\"18\" r=\"7\"/><circle cx=\"46\" cy=\"23\" r=\"6\"/></g></g>" },
  { id: "moonbike", n: "Gift",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><rect x=\"10\" y=\"26\" width=\"44\" height=\"30\" rx=\"2\"/><rect x=\"7\" y=\"18\" width=\"50\" height=\"10\" rx=\"2\"/></g><g fill=\"#f6c445\"><path d=\"M28 18h8v38h-8Z\"/><path d=\"M32 18c-4-10-14-12-14-6 0 4 6 6 14 6 8 0 14-2 14-6 0-6-10-4-14 6Z\"/></g></g>" },
  { id: "ticket", n: "Music note",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M24 14l26-6v34\" fill=\"none\"/><path d=\"M24 14v34\" fill=\"none\"/></g><g fill=\"#f6c445\"><ellipse cx=\"18\" cy=\"48\" rx=\"8\" ry=\"6\"/><ellipse cx=\"44\" cy=\"42\" rx=\"8\" ry=\"6\"/><path d=\"M24 14l26-6v8l-26 6Z\"/></g></g>" },
  { id: "gauntlet", n: "Headphones",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M10 40v-8a22 22 0 0 1 44 0v8\" fill=\"none\" stroke-width=\"6\" stroke=\"#18181c\"/><path d=\"M10 40v-8a22 22 0 0 1 44 0v8\" fill=\"none\" stroke-width=\"2.5\" stroke=\"#fff\"/></g><g fill=\"#f6c445\"><rect x=\"6\" y=\"34\" width=\"14\" height=\"20\" rx=\"5\"/><rect x=\"44\" y=\"34\" width=\"14\" height=\"20\" rx=\"5\"/></g></g>" },
  { id: "chocs", n: "Ice cream",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><path d=\"M18 30h28L32 60Z\"/><path d=\"M22 36l16 10M26 46l10-8\" fill=\"none\" stroke-width=\"2\"/></g><g fill=\"#f6c445\"><circle cx=\"24\" cy=\"26\" r=\"9\"/><circle cx=\"40\" cy=\"26\" r=\"9\"/><circle cx=\"32\" cy=\"16\" r=\"9\"/><circle cx=\"32\" cy=\"5\" r=\"3.5\" fill=\"#e0262f\"/></g></g>" },
  { id: "tricorn", n: "Donut",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><circle cx=\"32\" cy=\"32\" r=\"24\"/></g><g fill=\"#f6c445\"><path d=\"M32 12c12 0 21 8 21 18 0 4-3 5-5 3-3-3-6 1-9 0-3-1-5-4-7-2-3 2-6-2-9 0s-8 3-10-1c-2-10 7-18 19-18Z\"/><circle cx=\"32\" cy=\"32\" r=\"8\" fill=\"#fff\"/><path d=\"M24 20l3 2M38 18l-2 3M44 26l3 1M20 28l3-1\" fill=\"none\" stroke=\"#e0262f\" stroke-width=\"2.5\"/></g></g>" },
  { id: "top", n: "Rock star",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"></g><g fill=\"#f6c445\"><path d=\"M32.0 7.0L38.5 24.1L56.7 25.0L42.5 36.4L47.3 54.0L32.0 44.0L16.7 54.0L21.5 36.4L7.3 25.0L25.5 24.1Z\"/><path d=\"M22 34q10 8 20 0\" fill=\"none\" stroke-width=\"3\"/><circle cx=\"26\" cy=\"28\" r=\"2.5\" fill=\"#18181c\"/><circle cx=\"38\" cy=\"28\" r=\"2.5\" fill=\"#18181c\"/></g></g>" },
  { id: "pills", n: "Camera",
    art: "<g stroke=\"#18181c\" stroke-width=\"3.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><g fill=\"#ffffff\"><rect x=\"6\" y=\"20\" width=\"52\" height=\"34\" rx=\"5\"/><path d=\"M22 20l4-8h12l4 8Z\"/></g><g fill=\"#f6c445\"><circle cx=\"32\" cy=\"37\" r=\"12\"/><circle cx=\"32\" cy=\"37\" r=\"5\" fill=\"#fff\"/><rect x=\"45\" y=\"25\" width=\"7\" height=\"5\" rx=\"1\"/></g></g>" },
];
export const AVATAR_BY_ID = Object.fromEntries(AVATARS.map((t) => [t.id, t]));

/** An avatar as an <svg>. pos = extra attributes (x/y/width/height) when it sits inside a chip. */
export function avatarSvg(id, pos = "") {
  const t = AVATAR_BY_ID[id] || AVATARS[0];
  return `<svg${pos} viewBox="0 0 64 64" overflow="visible" aria-hidden="true">${t.art}</svg>`;
}
