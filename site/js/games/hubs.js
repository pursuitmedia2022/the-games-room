// The four hubs on the home table. Each is a court card; its games are dealt as cards inside it.
// Games not built yet are listed under `soon` and show as "Coming soon" cards.
export const HUBS = [
  { id: "party", players: "1–8", name: "Party Games", rank: "K", suit: "♥", logo: "/brand/hubs/party-games.svg", emblem: "party",
    blurb: "Quick-fire trivia and game-show fun for friends and family.",
    games: ["final-reel", "one-take", "picture-this", "lie-detector", "double-bill", "sound-check", "timeline", "odd-one-out", "close-call", "the-ladder"] },
  { id: "classic", players: "1–6", name: "Classic Games", rank: "Q", suit: "♠", logo: "/brand/hubs/classic-games.svg", emblem: "classic",
    blurb: "Chess, cards, dice and board games. Your phone is your private hand.",
    soon: [
      { name: "Chess", kind: "Board game", blurb: "Play the computer or a friend. Move with the remote or your phone.", players: "1 to 2 players" },
      { name: "Checkers", kind: "Board game", blurb: "The classic jump-and-crown game against the computer or a friend.", players: "1 to 2 players" },
      { name: "Broadside", kind: "Sea battle", blurb: "Hide your fleet on your phone and call your shots on the big screen.", players: "2 players or teams" },
      { name: "Backlot", kind: "Property trading", blurb: "Buy up the studio lot, build sound stages and charge rent.", players: "2 to 6 players" },
      { name: "Crazy Eights", kind: "Card game", blurb: "Match the suit or the number. Eights are wild.", players: "2 to 6 players" },
      { name: "Gin Rummy", kind: "Card game", blurb: "Build sets and runs, then knock. Your hand stays on your phone.", players: "2 players" },
      { name: "Five Dice", kind: "Dice game", blurb: "Roll five dice three times and fill your score card.", players: "1 to 6 players" },
    ] },
  { id: "casino", players: "1–8", name: "Casino Games", rank: "A", suit: "♦", logo: "/brand/hubs/casino-games.svg", emblem: "casino",
    blurb: "Hold'em, blackjack, roulette and more. Played for chips, never real money.",
    soon: [
      { name: "Hold'em", kind: "Poker", blurb: "Texas Hold'em. Your two cards stay secret on your phone.", players: "2 to 8 players" },
      { name: "Blackjack", kind: "Card game", blurb: "Beat the dealer to 21. Everyone plays at once from their phones.", players: "1 to 8 players" },
      { name: "Roulette", kind: "Table game", blurb: "Bet from your phone, then watch the wheel spin on the TV.", players: "1 to 8 players" },
      { name: "Craps", kind: "Dice game", blurb: "Take turns on the dice while everyone bets along.", players: "1 to 8 players" },
      { name: "Baccarat", kind: "Card game", blurb: "Player or banker? Quick rounds, big swings.", players: "1 to 8 players" },
      { name: "Slots", kind: "Reels", blurb: "Our own reels and symbols. One spin per press.", players: "1 player" },
      { name: "Three Card Poker", kind: "Poker", blurb: "Fast poker against the dealer.", players: "1 to 8 players" },
    ] },
  { id: "drinking", players: "1–8", name: "Drinking Games", rank: "J", suit: "♣", logo: "/brand/hubs/drinking-games.svg", emblem: "drinking", adult: true,
    blurb: "Kings Cup, Ride the Bus and more party drinking games. 18+, play responsibly.",
    soon: [
      { name: "Kings Cup", kind: "Card rules", blurb: "Draw a card, follow its rule. Edit the rules for your crowd.", players: "3+ players" },
      { name: "Ride the Bus", kind: "Card guessing", blurb: "Red or black, higher or lower, in or out, suit. Loser rides the bus.", players: "2 to 8 players" },
      { name: "Never Have I Ever", kind: "Confessions", blurb: "Tap 'I have' on your phone. Everyone who has, sips.", players: "3+ players" },
      { name: "Most Likely To", kind: "Group vote", blurb: "Everyone votes on their phone. Most votes takes a sip.", players: "3+ players" },
      { name: "Truth or Sip", kind: "Questions", blurb: "Answer honestly or take a sip. Mild, spicy or wild.", players: "2+ players" },
      { name: "Last Orders", kind: "Pub quiz", blurb: "Trivia with pub rules: get it wrong, take a sip.", players: "1 to 8 players" },
    ] },
];
export const RANKS = ["A", "K", "Q", "J", "10", "9", "8", "7", "6", "5", "4", "3", "2"];
