// The four hubs on the home table. Each is a court card; its games are dealt as cards inside it.
// Games not built yet are listed under `soon` and show as "Coming soon" cards.
export const HUBS = [
  { id: "party", players: "1–8", name: "Party Games", rank: "K", suit: "♥", logo: "/brand/hubs/party-games.svg", emblem: "party",
    blurb: "Quick-fire trivia and game-show fun for friends and family.",
    games: ["final-reel", "one-take", "picture-this", "lie-detector", "double-bill", "sound-check", "timeline", "odd-one-out", "close-call", "the-ladder"] },
  { id: "classic", players: "1–6", name: "Classic Games", rank: "Q", suit: "♠", logo: "/brand/hubs/classic-games.svg", emblem: "classic",
    blurb: "Chess, cards, dice and board games. Your phone is your private hand.",
    games: ["five-dice", "crazy-eights", "checkers"],
    soon: [
      { name: "Chess", kind: "Board game", blurb: "Play the computer or a friend. Move with the remote or your phone.", players: "1 to 2 players" },
      { name: "Backlot", kind: "Property trading", blurb: "Buy up the studio lot, build sound stages and charge rent.", players: "2 to 6 players" },
      { name: "Gin Rummy", kind: "Card game", blurb: "Build sets and runs, then knock. Your hand stays on your phone.", players: "2 players" },
    ] },
  { id: "casino", players: "1–8", name: "Casino Games", rank: "A", suit: "♦", logo: "/brand/hubs/casino-games.svg", emblem: "casino",
    blurb: "Hold'em, blackjack, roulette and more. Played for chips, never real money.",
    games: ["blackjack", "three-card-poker", "baccarat", "roulette", "slots"],
    soon: [
      { name: "Hold'em", kind: "Poker", blurb: "Texas Hold'em. Your two cards stay secret on your phone.", players: "2 to 8 players" },
      { name: "Craps", kind: "Dice game", blurb: "Take turns on the dice while everyone bets along.", players: "1 to 8 players" },
    ] },
  { id: "drinking", players: "1–8", name: "Drinking Games", rank: "J", suit: "♣", logo: "/brand/hubs/drinking-games.svg", emblem: "drinking", adult: true,
    blurb: "Kings Cup, Ride the Bus and more party drinking games. 18+, play responsibly.",
    games: ["kings-cup", "ride-the-bus", "never-have-i-ever", "most-likely-to", "truth-or-sip", "last-orders"] },
];
export const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];
