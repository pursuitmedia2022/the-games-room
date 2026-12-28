// Who's who in Greedwich (Kevin 2026-12-26: "I love the characters!"): the eight tycoons the players choose from, and which
// 3D picture belongs to each square. Pictures: brand/capitalism/ (made in tools/capitalism/world, packed by pack.py).
import { SPACES } from "../lib/capart.js";

export const TYCOONS = [
  { id: "tiffany", name: "Tiffany Trustfund", short: "Tiffany", line: "Never worked a day. Exhausted.", col: "#ff5fa8" },
  { id: "rex", name: "Rex Leverage", short: "Rex", line: "Owes everyone. Owns everything.", col: "#f03a45" },
  { id: "harry", name: "Hedge Fund Harry", short: "Harry", line: "Bets against you. Waters it daily.", col: "#36c25a" },
  { id: "chip", name: "Chip Offshore", short: "Chip", line: "Lives wherever the tax isn't.", col: "#27c4c4" },
  { id: "duchess", name: "Duchess Dividend", short: "The Duchess", line: "Inherited it. All of it.", col: "#a667ff" },
  { id: "judy", name: "Crude Judy", short: "Judy", line: "Drill first. Apologise never.", col: "#ffb224" },
  { id: "max", name: "Max Beta", short: "Max", line: "Moved fast. Broke everything.", col: "#4a8dff" },
  { id: "rhett", name: "Rhett Hike", short: "Rhett", line: "Fixed the damp with a rent rise.", col: "#d5834a" },
];
export const TYCOON = Object.fromEntries(TYCOONS.map((t) => [t.id, t]));
const DIR = "/brand/capitalism";
/** The small picture (pieces, cards) and the big one (the full screens; also banker, mayor and audrey). */
export const tyPic = (id) => `${DIR}/tok/${id}.webp`;
export const tyBig = (id) => `${DIR}/cast/${id}.webp`;

/* ---------- each square: its picture (brand/capitalism/city/p-<pic>), where that building stands on the 1920 x 1080 page
   [how wide, the middle, the bottom], where its paper tag is tied and hangs [x, y, x, y, tilt], and a line about the place ---------- */
const S = (pic, at, tag, line) => ({ pic, at, tag, line });
const PLACE = {
  "Overdraft Alley": S("overdraft", [698, 480, 1078], [575, 470, 663, 536, -12], "Everything here is borrowed."), "Feet Pics Close": S("feet", [846, 480, 1072], [729, 430, 817, 496, -12], "Honest work. Mostly the left one."),
  "Kidney Sale Lane": S("kidney", [778, 480, 1076], [711, 400, 799, 466, -12], "You've got two. That's just hoarding."), "Repo Man Row": S("repo", [877, 480, 1041], [656, 440, 744, 506, -12], "Nice car. Was it yours?"), "Bin Fire Alley": S("binfire", [614, 480, 1079], [676, 440, 776, 496, -12], "The only heating on the block."),
  "Vape Street": S("vape", [825, 480, 1077], [672, 440, 780, 500, -12], "Now in bubblegum."), "Artisan Toast Yard": S("toast", [873, 480, 1038], [690, 500, 790, 560, -12], "Sourdough from $24 a slice."), "Slumlord Square": S("slumlord", [611, 480, 1069], [652, 440, 740, 506, -12], "The mould is original."),
  "One Night Strand": S("strand", [868, 480, 1034], [796, 500, 850, 566, -12], "No names, please."), "Hangover Square": S("hangover", [732, 480, 1075], [668, 510, 790, 560, -12], "Brunch starts at 3pm."), "Walk of Shame": S("shame", [775, 480, 1080], [664, 452, 770, 500, -12], "Same outfit as last night."),
  "Thirst Trap Terrace": S("thirst", [877, 480, 1041], [789, 440, 850, 506, -12], "The pool is for photos only."), "Sugar Daddy Drive": S("sugar", [723, 480, 1069], [703, 470, 791, 536, -12], "True love, with a monthly allowance."),
  "Hush Money Mews": S("hush", [797, 480, 1072], [763, 440, 850, 506, -12], "Nothing happened here. Sign this."), "Cooked Books Corner": S("books", [811, 480, 1072], [704, 430, 792, 496, -12], "Profits, medium rare."), "Golden Parachute Place": S("chute", [833, 480, 1076], [743, 518, 796, 596, -12], "Fail upwards in comfort."),
  "Midlife Crisis Marina": S("midlife", [881, 480, 1044], [770, 520, 850, 586, -12], "It's not a phase. It's a powerboat."), "Third Wife Terrace": S("wife", [728, 480, 1071], [701, 560, 789, 626, -12], "The first two got the houses."), "Nepotism Close": S("nepotism", [886, 480, 1065], [806, 560, 848, 626, -12], "Hired by Dad."),
  "Tax Dodge Quay": S("quay", [567, 480, 1073], [633, 400, 721, 466, -12], "Tax rate: zero."), "Big Deck Energy": S("deck", [810, 480, 1079], [690, 500, 790, 560, -12], "The neighbours measured. They cried."), "God Complex": S("god", [827, 480, 1077], [728, 630, 802, 690, -12], "Built in his own image."),
  "Big Tobacco": S("tobacco", [800, 480, 1066], [716, 560, 806, 626, -12], "Trusted by doctors (in 1952)."), "Power Grab": S("power", [720, 480, 1070], [690, 560, 780, 626, -12], "Shocking prices."), "Big Pharma": S("pharma", [760, 480, 1070], [716, 560, 806, 626, -12], "Side effects may include profit."),
  "Big Oil": S("oil", [590, 480, 1075], [660, 540, 750, 606, -12], "Record profits, again."), "Tap Water Co": S("tap", [690, 480, 1072], [716, 600, 806, 666, -12], "It falls from the sky. We charge for the landing."), "Big Tech": S("tech", [780, 480, 1062], [716, 560, 806, 626, -12], "We're always listening."),
};
export const place = (i) => PLACE[SPACES[i].name] || {};
/** A picture of the new city (tools/capitalism/city/art.py). */
export const cityPic = (n) => `${DIR}/city/${n}.webp`;
export const buildingPic = (i) => cityPic("p-" + place(i).pic);
export const gemPic = (c) => `${DIR}/gem/${c}.webp`;
/* ---------- the silk sash across a tile, and its gold letters (tools/capitalism/world/sash.py) ---------- */
export const sashPic = (c) => `${DIR}/sash/${c}.webp`;
/** The letters' sheet has 9 to a row. Each one: [how far on the next letter starts, where in its square it starts] in letter sizes, and its place on the sheet. */
export const LETTERS = { "A": [0.563, 0.150, 0], "B": [0.547, 0.072, 1], "C": [0.643, 0.120, 2], "D": [0.651, 0.072, 3], "E": [0.501, 0.072, 4], "F": [0.494, 0.072, 5], "G": [0.670, 0.112, 6], "H": [0.619, 0.072, 7], "I": [0.247, 0.072, 8], "J": [0.307, 0.170, 9], "K": [0.529, 0.070, 10], "L": [0.441, 0.072, 11], "M": [0.742, 0.102, 12], "N": [0.629, 0.121, 13], "O": [0.721, 0.118, 14], "P": [0.542, 0.072, 15], "Q": [0.724, 0.118, 16], "R": [0.569, 0.070, 17], "S": [0.425, 0.118, 18], "T": [0.430, 0.130, 19], "U": [0.621, 0.075, 20], "V": [0.568, 0.150, 21], "W": [0.757, 0.138, 22], "X": [0.540, 0.141, 23], "Y": [0.475, 0.151, 24], "Z": [0.504, 0.149, 25], "0": [0.519, 0.103, 26], "1": [0.266, 0.113, 27], "2": [0.435, 0.121, 28], "3": [0.429, 0.102, 29], "4": [0.468, 0.137, 30], "5": [0.442, 0.117, 31], "6": [0.467, 0.105, 32], "7": [0.408, 0.128, 33], "8": [0.474, 0.099, 34], "9": [0.466, 0.119, 35], "$": [0.443, 0.109, 36], "+": [0.496, 0.117, 37], "-": [0.318, 0.117, 38], ".": [0.182, 0.101, 39], "!": [0.218, 0.097, 40], ",": [0.186, 0.134, 41] };
