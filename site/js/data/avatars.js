// Player avatars (Kevin 2026-12-25: "Choose 20. These look great"): solid 3D poker chips with a face, a hat and props. No bodies, no hands.
// Ready-made pictures, one per rim colour: /img/chips/<pic>-<1..9>.webp (the 8 player colours, then black).
// Made by tools/profile-chips (pack.py writes the pictures and prints the lines below; live.json is the line-up).
// Most ids are the old piece ids, so saved picks keep working. Six were renamed on 2027-01-01; currentId() turns a saved old one into the new one.
// short = what a player of the game's own is called when they are this character (Kevin 2026-12-28: never "the computer", always a character's name).
// box = x, y, width, height of the picture on the chip's own 100x100 square; hats stick out past it.
export const AVATARS = [
  { id: "fedora", n: "Ten-Gallon Ted", short: "Ted", pic: "ted", box: [-25.4, -52.0, 147.0, 150.7] },
  { id: "phil", n: "Funky Phil", short: "Phil", pic: "phil", box: [-21.4, -51.9, 147.4, 150.6] },
  { id: "tony", n: "Bony Tony", short: "Tony", pic: "tony", box: [-20.1, -30.6, 141.4, 129.4] },
  { id: "hover", n: "Olaf the Loud", short: "Olaf", pic: "olaf", box: [-22.2, -45.9, 148.2, 163.9] },
  { id: "ring", n: "Flo Mingo", short: "Flo", pic: "flo", box: [-4.0, -52.0, 120.9, 155.1] },
  { id: "steve", n: "Sparkle Steve", short: "Steve", pic: "steve", box: [-26.0, -47.7, 139.4, 160.4] },
  { id: "nacho", n: "El Nacho", short: "Nacho", pic: "nacho", box: [7.3, -52.0, 95.5, 150.7] },
  { id: "fin", n: "Chum", short: "Chum", pic: "chum", box: [-8.1, -52.0, 115.7, 150.6] },
  { id: "specs", n: "Wizzo the Unwise", short: "Wizzo", pic: "wizzo", box: [-26.0, -24.1, 131.7, 133.7] },
  { id: "shield", n: "Dino Dave", short: "Dave", pic: "dave", box: [-23.2, -49.2, 148.8, 163.1] },
  { id: "hammer", n: "Captain Bubbles", short: "Bubbles", pic: "bubbles", box: [-14.1, -52.0, 133.6, 159.5] },
  { id: "fuzz", n: "Fuzzbucket", short: "Fuzz", pic: "fuzz", box: [-21.8, -52.0, 142.8, 170.0] },
  { id: "slipper", n: "Queen Bea", short: "Bea", pic: "bea", box: [-9.7, -52.0, 119.1, 150.6] },
  { id: "mabel", n: "Medusa Mabel", short: "Mabel", pic: "mabel", box: [-25.0, -41.5, 151.0, 140.2] },
  { id: "ticket", n: "Betty Yeti", short: "Betty", pic: "yeti", box: [-26.0, -39.7, 151.6, 157.7] },
  { id: "gauntlet", n: "MC Nana", short: "Nana", pic: "nana", box: [-8.9, -15.9, 134.9, 133.9] },
  { id: "chocs", n: "Rita Rollers", short: "Rita", pic: "rita", box: [-12.0, -27.9, 124.0, 126.7] },
  { id: "tricorn", n: "Prince Ribbit", short: "Ribbit", pic: "ribbit", box: [3.1, -40.7, 122.9, 139.5] },
  { id: "top", n: "Prickly Pete", short: "Pete", pic: "pete", box: [12.8, -52.0, 75.9, 150.6] },
  { id: "pills", n: "Bamboo Lou", short: "Lou", pic: "lou", box: [-2.2, 2.6, 128.2, 96.0] },
];
export const AVATAR_BY_ID = Object.fromEntries(AVATARS.map((t) => [t.id, t]));
// Checksums of the six old ids -> the new ones, for picks saved before the change.
const RENAMED = { 367671: "phil", 975728: "tony", 595195: "steve", 610837: "nacho", 306398: "fuzz", 343049: "mabel" };
const sum = (s) => { let v = 7; for (const c of s) v = (v * 31 + c.charCodeAt(0)) % 1000003; return v; };
/** The id a character goes by now. */
export const currentId = (id) => (id && !AVATAR_BY_ID[id] && RENAMED[sum(id)]) || id;

const RIMS = ["#e0262f", "#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0", "#2b2b33"];
const rgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
/** Which rim picture (1-9) suits a colour: "--p1" to "--p8" are exact, any other colour gets the nearest one. */
export function rimOf(color) {
  const seat = /^--p([1-8])$/.exec(color || "");
  if (seat) return +seat[1];
  if (!/^#[0-9a-f]{6}$/i.test(color || "")) return 4;
  const c = rgb(color), far = RIMS.map((r) => rgb(r).reduce((t, v, i) => t + (v - c[i]) ** 2, 0));
  return far.indexOf(Math.min(...far)) + 1;
}

const kept = new Map(); // pictures stay loaded, so a redrawn chip never blinks
/** A character's picture for a chip colour: { src, box }. */
export function avatarPic(id, color) {
  const t = AVATAR_BY_ID[id] || AVATARS[0], src = `/img/chips/${t.pic}-${rimOf(color)}.webp`;
  if (!kept.has(src)) { const i = new Image(); i.src = src; kept.set(src, i); }
  return { src, box: t.box };
}
