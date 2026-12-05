// Game registry. Each game's title-card logo lives in /brand/games/.
// "classic" = rebuilt from The Collection, "new" = new for The Games Room.
export const GAMES = [
  { id: "final-reel", kind: "Board game · 1 to 8 players", logo: "/brand/games/final-reel.svg", name: "Final Reel", emoji: "🎬", group: "classic", color: "--game-9",
    blurb: "Roll the dice, race round the reel and win a piece in every subject.",
    load: () => import("./final-reel.js") },
  { id: "one-take", kind: "Rapid fire · solo or party", logo: "/brand/games/one-take.svg", name: "One Take", emoji: "⚡", group: "classic", color: "--game-1",
    blurb: "Rapid-fire questions against the clock, where one wrong answer ends your run.",
    load: () => import("./one-take.js") },
  { id: "picture-this", kind: "Picture round · solo or party", logo: "/brand/games/picture-this.svg", name: "Picture This", emoji: "🖼️", group: "classic", color: "--game-2",
    blurb: "Name the picture hidden under the tiles before it's fully revealed.",
    load: () => import("./picture-this.js") },
  { id: "lie-detector", kind: "True or false · solo or party", logo: "/brand/games/lie-detector.svg", name: "Lie Detector", emoji: "🕵️", group: "classic", color: "--game-3",
    blurb: "Call each claim truth or lie before your three lives run out.",
    load: () => import("./lie-detector.js") },
  { id: "double-bill", kind: "Head to head · solo or party", logo: "/brand/games/double-bill.svg", name: "Double Bill", emoji: "⚖️", group: "classic", color: "--game-10",
    blurb: "Two choices and one right answer, so pick left or right, fast.",
    load: () => import("./double-bill.js") },
  { id: "sound-check", kind: "All music · solo or party", logo: "/brand/games/sound-check.svg", name: "Sound Check", emoji: "🎧", group: "new", color: "--game-7",
    blurb: "Three rounds of music: trivia, name the decade and guess the artist from clues.",
    load: () => import("./sound-check.js") },
  { id: "timeline", kind: "History · solo or party", logo: "/brand/games/timeline.svg", name: "Timeline", emoji: "🗓️", group: "new", color: "--game-4",
    blurb: "Put four moments from history in the right order.",
    load: () => import("./timeline.js") },
  { id: "odd-one-out", kind: "Brain teaser · solo or party", logo: "/brand/games/odd-one-out.svg", name: "Odd One Out", emoji: "🧩", group: "new", color: "--game-5",
    blurb: "Spot the one answer of four that doesn't belong with the rest.",
    load: () => import("./odd-one-out.js") },
  { id: "close-call", kind: "Closest wins · solo or party", logo: "/brand/games/close-call.svg", name: "Close Call", emoji: "🎯", group: "new", color: "--game-6",
    blurb: "Nobody knows the exact number, so get closest to score big.",
    load: () => import("./close-call.js") },
  { id: "the-ladder", kind: "Risk it all · solo or party", logo: "/brand/games/the-ladder.svg", name: "The Ladder", emoji: "🪜", group: "new", color: "--game-8",
    blurb: "Climb for bigger points, then bank them or risk them.",
    load: () => import("./the-ladder.js") },
];

// Classic, Casino and Drinking hub games (2026-12-05). Logos are the hub game logos in /brand/hubs/games/.
const L = (id) => `/brand/hubs/games/${id}.webp`;
const T = (id, name, hub, kind, players, blurb) => ({ id, name, hub, kind, players, blurb, logo: L(id), emoji: "", color: "--game-1", load: () => import(`./table/${id}.js`) });
GAMES.push(
  T("five-dice", "Five Dice", "classic", "Dice game · solo or party", "1–6", "Roll five dice three times a turn and fill your score card."),
  T("crazy-eights", "Crazy Eights", "classic", "Card game · solo or party", "1–6", "Match the suit or the number, eights are wild, and empty your hand first."),
  T("checkers", "Checkers", "classic", "Board game · solo or two players", "1–2", "Jump, capture and crown your pieces against the computer or a friend."),
  T("blackjack", "Blackjack", "casino", "Card game · solo or party", "1–8", "Beat the dealer to 21 without going bust. Play chips only."),
  T("three-card-poker", "Three Card Poker", "casino", "Poker · solo or party", "1–8", "Three cards each against the dealer. Play or fold. Play chips only."),
  T("baccarat", "Baccarat", "casino", "Card game · solo or party", "1–8", "Back the Player, the Banker or a Tie and watch the cards fall. Play chips only."),
  T("roulette", "Roulette", "casino", "Table game · solo or party", "1–8", "Place your bet, then watch the wheel spin. Play chips only."),
  T("slots", "Slots", "casino", "Reels · solo or party", "1–8", "Our own reels and symbols. Pick your stake and spin. Play chips only."),
  T("kings-cup", "Kings Cup", "drinking", "Card rules · party", "2–8", "Draw a card, follow its rule. Whoever draws the fourth King finishes the cup."),
  T("ride-the-bus", "Ride the Bus", "drinking", "Card guessing · solo or party", "1–8", "Red or black, higher or lower, inside or outside, then the suit. Wrong guesses sip."),
  T("never-have-i-ever", "Never Have I Ever", "drinking", "Confessions · solo or party", "1–8", "Own up on your phone. Everyone who has, sips."),
  T("most-likely-to", "Most Likely To", "drinking", "Group vote · party", "3–8", "Everyone votes on who's most likely to. Most votes takes a sip."),
  T("truth-or-sip", "Truth or Sip", "drinking", "Questions · party", "2–8", "Answer the question honestly or take a sip. Mild, spicy or wild."),
  T("last-orders", "Last Orders", "drinking", "Pub quiz · solo or party", "1–8", "A pub quiz with pub rules: get it wrong, take a sip."),
);
