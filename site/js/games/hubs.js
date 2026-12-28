// The four hubs on the home table. Kevin 2026-12-23: Party, Classic and Casino became Trivia, Board and Card Games; Card Games became Card & Casino, then Card & Dice (2026-12-26).
// Their ids stay "party", "classic" and "casino" so links and open rooms keep working.
// Each is a court card; its games are dealt as cards inside it.
// Games not built yet are listed under `soon` and show as "Coming soon" cards.
export const HUBS = [
  { id: "party", players: "1–8", name: "Trivia Games", rank: "K", suit: "♥", logo: "/brand/hubs/trivia-games.svg", emblem: "party",
    blurb: "Quick-fire quizzes and game-show fun for friends and family.",
    // Fixed shuffled order (Kevin 2026-12-06). Picture This removed by Kevin.
    // Kevin 2026-12-08: One Take moved up into the first few cards; Final Reel moved to Classic.
    // Lie Detector, Full House and Take Your Pick removed by Kevin 2026-12-27.
    // Rich Pickings first, and Timeline fifth: Kevin 2026-12-28, "Move timeline card on menu down 4-5 spots".
    games: ["rich-pickings", "uphill-battle", "one-take", "sound-check", "timeline", "last-million", "odd-one-out"] },
  { id: "classic", players: "1–8", name: "Board Games", rank: "Q", suit: "♠", logo: "/brand/hubs/board-games.svg", emblem: "classic",
    blurb: "Boards, dice, drawing and hidden roles. Your phone is your private hand.",
    // Gin Rummy (coming soon) removed by Kevin 2026-12-13 "for the moment".
    // Double Bill moved here from Trivia when it became a dice race, 2026-12-27.
    // Fixed shuffled order, Capitalism first (Kevin 2026-12-23), Take Me to Your Letter second because it is the newest, then Sum of the Gods (Kevin 2026-12-26). Checkers removed by Kevin 2026-12-26.
    games: ["capitalism", "take-me-to-your-letter", "sum-of-the-gods", "chickens", "double-bill", "spectrum", "broadside", "five-dice", "inside-job", "wordsmith", "doodle-duel", "chess", "phony", "motive", "final-reel", "outrank"] },
  { id: "casino", players: "1–8", name: "Card & Dice", rank: "A", suit: "♦", logo: "/brand/hubs/card-games.svg", emblem: "casino",
    blurb: "Greedy Guts, Last Card, Mine’s Bigger and Doghouse Poker. Played for chips, never real money.",
    // Greedy Guts comes first because it is the newest (2026-12-28).
    // Baccarat and Three Card Poker removed by Kevin 2026-12-07.
    // Hold'em built 2026-12-13 (Kevin picked layout A + rail C). Craps (Seven's Up) removed by Kevin 2026-12-26.
    // Slots removed by Kevin 2026-12-24, Blackjack and Roulette 2026-12-28.
    games: ["greedy-guts", "last-card", "mines-bigger", "holdem"] },
  { id: "drinking", players: "1–8", name: "Drinking Games", rank: "J", suit: "♣", logo: "/brand/hubs/drinking-games.svg", emblem: "drinking", adult: true,
    blurb: "Kings Cup, Ride the Bus and more party drinking games. 18+, play responsibly.",
    games: ["balls-deep", "kings-cup", "ride-the-bus", "never-have-i-ever", "most-likely-to", "truth-or-sip", "last-orders"] },
];
// Kevin 2026-12-28: "Lets hide drinking games for the moment, and turn that card into the vault". They are all still here: true brings them back
// (and then the vault wants another way in). ?drinks in the address does it for one page, for the tests.
const DRINKS_ON = false || (typeof location !== "undefined" && /[?&]drinks\b/.test(location.search));
/** Games that are put away for now: their addresses go to the home table. */
export const HIDDEN = new Set(DRINKS_ON ? [] : HUBS.find((x) => x.id === "drinking").games);
/** The vault's card on the home table, where Drinking Games was (lib/vaultroom.js). */
export const VAULT = DRINKS_ON ? null : { id: "vault", name: "The Vault", rank: "J", suit: "♣", logo: "/brand/the-vault.webp", emblem: "vault", blurb: "Every trophy you’ve won, and the ones you haven’t." };
export const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];

// Membership (Kevin 2026-12-26: "ditch the casino games"): tableOn(false) puts away Doghouse Poker
// and moves Greedy Guts, Last Card and Mine's Bigger in with the Board Games. Nothing is deleted. HUBS itself is changed, so every list follows.
const FULL = HUBS.map((x) => ({ hub: x, games: [...x.games] }));
export function tableOn(casino) {
  const [party, classic, cards, drinking] = FULL;
  classic.hub.games = casino ? [...classic.games] : [...classic.games.slice(0, 4), "greedy-guts", "last-card", "mines-bigger", ...classic.games.slice(4)];
  HUBS.splice(0, HUBS.length, ...(casino ? [party, classic, cards, drinking] : [party, classic, drinking]).filter((x) => x !== drinking || DRINKS_ON).map((x) => x.hub));
}
tableOn(true);
