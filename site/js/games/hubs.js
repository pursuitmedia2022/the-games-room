// The four hubs on the home table. Each is a court card; its games are dealt as cards inside it.
// Games not built yet are listed under `soon` and show as "Coming soon" cards.
export const HUBS = [
  { id: "party", players: "1–8", name: "Party Games", rank: "K", suit: "♥", logo: "/brand/hubs/party-games.svg", emblem: "party",
    blurb: "Quick-fire trivia and game-show fun for friends and family.",
    // Fixed shuffled order (Kevin 2026-12-06). Picture This removed by Kevin.
    // Kevin 2026-12-08: One Take moved up into the first few cards; Final Reel moved to Classic.
    games: ["timeline", "one-take", "sound-check", "the-ladder", "doodle-duel", "odd-one-out", "inside-job", "phony", "lie-detector", "double-bill", "close-call", "spectrum"] },
  { id: "classic", players: "1–8", name: "Classic Games", rank: "Q", suit: "♠", logo: "/brand/hubs/classic-games.svg", emblem: "classic",
    blurb: "Chess, cards, dice and board games. Your phone is your private hand.",
    games: ["capitalism", "final-reel", "last-card", "chess", "checkers", "five-dice", "broadside", "motive", "wordsmith", "outrank"],
    soon: [
      { name: "Gin Rummy", kind: "Card game", blurb: "Build sets and runs, then knock. Your hand stays on your phone.", players: "2 players" },
    ] },
  { id: "casino", players: "1–8", name: "Casino Games", rank: "A", suit: "♦", logo: "/brand/hubs/casino-games.svg", emblem: "casino",
    blurb: "Hold'em, blackjack, roulette and more. Played for chips, never real money.",
    // Baccarat and Three Card Poker removed by Kevin 2026-12-07.
    games: ["blackjack", "roulette", "slots"],
    soon: [
      { name: "Hold'em", kind: "Poker", blurb: "Texas Hold'em. Your two cards stay secret on your phone.", players: "2 to 8 players" },
      { name: "Craps", kind: "Dice game", blurb: "Take turns on the dice while everyone bets along.", players: "1 to 8 players" },
    ] },
  { id: "drinking", players: "1–8", name: "Drinking Games", rank: "J", suit: "♣", logo: "/brand/hubs/drinking-games.svg", emblem: "drinking", adult: true,
    blurb: "Kings Cup, Ride the Bus and more party drinking games. 18+, play responsibly.",
    games: ["balls-deep", "kings-cup", "ride-the-bus", "never-have-i-ever", "most-likely-to", "truth-or-sip", "last-orders"] },
];
export const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];
