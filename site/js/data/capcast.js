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
