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

/* ---------- each square's big tile: picture, jewel colour and a line about the place ---------- */
const S = (pic, line) => ({ pic, line });
const PLACE = {
  "Pawnshop Parade": S("pawn", "We buy gold. No questions."), "Payday Loan Lane": S("loan", "Only 1,294% interest. Cash in minutes."), "Bin Fire Alley": S("bin", "The only heating on the block."),
  "Vape Street": S("vape", "Now in bubblegum."), "Artisan Toast Yard": S("toast", "Sourdough from $24 a slice."), "Gentrified Mews": S("mews", "Previously affordable."),
  "Hangover Square": S("hang", "Brunch starts at 3pm."), "Velvet Rope Row": S("rope", "Strictly no poor people."), "Walk of Shame": S("shame", "Same outfit as last night."),
  "Insider Lane": S("insider", "You didn't hear it from us."), "Bonus Plaza": S("bonus", "Paid even when we lose."), "Golden Parachute Place": S("chute", "Fail upwards in comfort."),
  "Trust Fund Terrace": S("trust", "Earned it the hard way: at birth."), "Polo Club Drive": S("polo", "Members and their horses only."), "Nepotism Close": S("nep", "Hired by Dad."),
  "Loophole Quay": S("loop", "Tax rate: zero."), "Ivory Tower": S("ivory", "Out of touch since 1902."), "Ego Spire": S("ego", "The view is private."),
  "Big Tobacco": S("smoke", "Trusted by doctors (in 1952)."), "Big Pharma": S("pharma", "Side effects may include profit."), "Big Oil": S("oil", "Record profits, again."), "Big Tech": S("tech", "We're always listening."),
  Scandal: S("scandal", ""), "Insider Tip": S("tip", ""), "Stealth Tax": S("tax", "You didn't see it coming. That's the stealth part."), "Divorce Settlement": S("divorce", "Your ex keeps the house, the yacht and a slice of your fortune."),
  "Tax Haven": S("haven", "Every tax, fine and bribe washes up here."), "Bribe City Hall": S("hall", "Slip the Mayor $50K and a luxury floor turns up on your street. No questions."), "Under Audit": S("audit", "Audrey found your other set of books."),
  Payday: S("payday", ""),
};
const GEM = { haven: "teal", hall: "strip", audit: "steel", scandal: "scandal", tip: "old", tax: "gold", divorce: "pink", smoke: "smoke", pharma: "pharma", oil: "oil", tech: "tech", payday: "pharma" };
export const place = (i) => { const s = SPACES[i], p = PLACE[s.name]; return { ...p, gem: s.kind === "st" ? s.d : GEM[p.pic] }; };
export const scenePic = (pic) => `${DIR}/scene/${pic}.webp`;
export const namePic = (pic) => `${DIR}/name/${pic}.webp`;
export const gemPic = (c) => `${DIR}/gem/${c}.webp`;
/* ---------- the silk sash across a tile, and its gold letters (tools/capitalism/world/sash.py) ---------- */
export const sashPic = (c) => `${DIR}/sash/${c}.webp`;
/** The letters' sheet has 9 to a row. Each one: [how far on the next letter starts, where in its square it starts] in letter sizes, and its place on the sheet. */
export const LETTERS = { "A": [0.563, 0.150, 0], "B": [0.547, 0.072, 1], "C": [0.643, 0.120, 2], "D": [0.651, 0.072, 3], "E": [0.501, 0.072, 4], "F": [0.494, 0.072, 5], "G": [0.670, 0.112, 6], "H": [0.619, 0.072, 7], "I": [0.247, 0.072, 8], "J": [0.307, 0.170, 9], "K": [0.529, 0.070, 10], "L": [0.441, 0.072, 11], "M": [0.742, 0.102, 12], "N": [0.629, 0.121, 13], "O": [0.721, 0.118, 14], "P": [0.542, 0.072, 15], "Q": [0.724, 0.118, 16], "R": [0.569, 0.070, 17], "S": [0.425, 0.118, 18], "T": [0.430, 0.130, 19], "U": [0.621, 0.075, 20], "V": [0.568, 0.150, 21], "W": [0.757, 0.138, 22], "X": [0.540, 0.141, 23], "Y": [0.475, 0.151, 24], "Z": [0.504, 0.149, 25], "0": [0.519, 0.103, 26], "1": [0.266, 0.113, 27], "2": [0.435, 0.121, 28], "3": [0.429, 0.102, 29], "4": [0.468, 0.137, 30], "5": [0.442, 0.117, 31], "6": [0.467, 0.105, 32], "7": [0.408, 0.128, 33], "8": [0.474, 0.099, 34], "9": [0.466, 0.119, 35], "$": [0.443, 0.109, 36], "+": [0.496, 0.117, 37], "-": [0.318, 0.117, 38], ".": [0.182, 0.101, 39], "!": [0.218, 0.097, 40], ",": [0.186, 0.134, 41] };
