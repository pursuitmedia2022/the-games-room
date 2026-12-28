// Game registry. Each game's title-card logo lives in /brand/games/.
// "classic" = rebuilt from The Collection, "new" = new for The Games Room.
export const GAMES = [
  { id: "final-reel", kind: "Board game · 1 to 8 players", logo: "/brand/games/final-reel.webp", name: "Final Reel", emoji: "🎬", group: "classic", color: "--game-9",
    blurb: "Roll the dice, race round the reel and win a piece in every subject.",
    load: () => import("./final-reel.js") },
  // One Take until Kevin renamed it (2026-12-25). The id stays, because the high scores are kept under it.
  { id: "one-take", kind: "Quiz show · online or party", logo: "/brand/games/one-take.svg", name: "Live at Eight", emoji: "📺", group: "classic", color: "--game-1",
    blurb: "A live quiz show where one wrong answer opens your trapdoor.",
    load: () => import("./one-take.js") },
  // Kevin 2026-12-26: "I think it should just be about climbing the mountain. 20 steps." It was Get Off My Mountain!, with a goat, for a day.
  { id: "uphill-battle", kind: "Mountain race · 1 to 8 players", logo: "/brand/games/uphill-battle.webp", name: "Uphill Battle", emoji: "🏔️", group: "new", color: "--game-2",
    blurb: "Twenty steps to the flag. Quick answers score more, and wrong ones hurt.",
    load: () => import("./uphill-battle.js") },
  { id: "sound-check", kind: "All music · 1 to 8 players", logo: "/brand/games/sound-check.webp", name: "Sound Check", emoji: "🎧", group: "new", color: "--game-7",
    blurb: "A music quiz at the opera. Keep your candles lit, because the Phantom is blowing them out.",
    load: () => import("./sound-check.js") },
  { id: "timeline", kind: "History · 1 to 8 players", logo: "/brand/games/timeline.webp", name: "Timeline", emoji: "🗓️", group: "new", color: "--game-4",
    blurb: "You broke history. Put it back in order to get home to today.",
    load: () => import("./timeline.js") },
  { id: "odd-one-out", kind: "Brain teaser · 1 to 8 players", logo: "/brand/games/odd-one-out.webp", name: "Odd One Out", emoji: "🧩", group: "new", color: "--game-5",
    blurb: "Your balloon is sinking over a sea of sharks. Throw the odd one overboard to climb.",
    load: () => import("./odd-one-out.js") },
  { id: "last-million", kind: "Money quiz · 1 to 8 players", logo: "/brand/games/last-million.svg", name: "The Last Million", emoji: "💰", group: "new", color: "--game-8",
    blurb: "Fill the tank with money. One wrong answer and you're out, so walk while you can.",
    load: () => import("./last-million.js") },
  { id: "sum-of-the-gods", kind: "Maths game · 1 to 8 players", logo: "/brand/games/sum-of-the-gods.webp", name: "Sum of the Gods", emoji: "🏛️", group: "new", color: "--game-4",
    blurb: "Zeus is bored. Do your sums, grow your column and take on the gods’ challenges.",
    load: () => import("./sum-of-the-gods.js") },
];

// Classic, Casino and Drinking hub games (2026-12-05). Logos are the hub game logos in /brand/hubs/games/.
const L = (id) => `/brand/hubs/games/${id}.webp`;
const T = (id, name, hub, kind, players, blurb) => ({ id, name, hub, kind, players, blurb, logo: L(id), emoji: "", color: "--game-1", load: () => import(`./table/${id}.js`) });
GAMES.push(
  { ...T("doodle-duel", "Doodle Duel", "party", "Drawing · 1 to 8 players", "1–8", "One draws on their phone, everyone else guesses. Or let The House doodle."), logo: "/brand/games/doodle-duel.webp", load: () => import("./doodle-duel.js") },
  { ...T("spectrum", "Spectrum", "party", "Colour clues · 1 to 8 players", "1–8", "One word, one secret colour. Put your chip on the square you think it is."), logo: "/brand/games/spectrum.svg", load: () => import("./spectrum.js") },
  { ...T("last-card", "Last Card!", "classic", "Card game · 1 to 8 players", "1–8", "Match the colour or the number, hit them with action cards, and shout LAST CARD! before they catch you."), logo: "/brand/games/last-card.svg", load: () => import("./last-card.js") },
  { ...T("inside-job", "Inside Job", "party", "Hidden roles · 5 to 8 players", "1–8", "The Family against the Rats and a secret Inside Man. Vote, deal, and trust nobody."), logo: "/brand/games/inside-job.svg" },
  { ...T("phony", "Phony", "party", "Secret word · 3 to 8 players", "3–8", "Everyone knows the secret word except the Phony. Give a clue, then find the faker."), logo: "/brand/games/phony.svg" },
  { ...T("double-bill", "Snakes Alive!", "classic", "Jungle dice race · 1 to 8 players", "1–8", "Race through the jungle to a temple full of gold. Climb the ladders, dodge the snakes and curse your friends."), logo: "/brand/games/double-bill.webp", load: () => import("./double-bill.js") },
  T("chess", "Chess", "classic", "Board game · solo or two players", "1–2", "Play the computer or a friend. Move with the remote or your phone."),
  T("five-dice", "Five Dice", "classic", "Dice game · 1 to 8 players", "1–8", "Roll five dice, fill your score card and become the most wanted player in the West."),
  T("broadside", "Broadside", "classic", "Sea battle · 1 to 8 players", "1–8", "Pick a ridiculous captain, hide your ships and open fire. Last one afloat wins."),
  T("motive", "Motive", "classic", "Murder mystery · 1 to 8 players", "1–8", "A murder at the Grand Hotel. Question the suspects, search in the dark and catch the killer."),
  T("wordsmith", "Wordsmith", "classic", "Word game · 1 to 4 players", "1–4", "Build crossing words from your seven letter tiles. Big words, big cheers."),
  T("capitalism", "Capitalism", "classic", "Property trading · 1 to 6 players", "1–6", "Buy up Greedwich, gentrify the neighbourhood and bleed your friends dry on rent."),
  T("outrank", "Outrank", "classic", "Strategy · 1 to 8 players", "1–8", "The king is dead and the throne is empty. Sneak your secret courtiers onto it before midnight."),
  T("blackjack", "Blackjack", "casino", "Card game · 1 to 8 players", "1–8", "A night at Club 21. Beat the DJ to 21 without going bust. Hit, stand, double or split. Play chips only."),
  T("roulette", "Roulette", "casino", "Table game · 1 to 8 players", "1–8", "Place your bet, then watch the wheel spin. Play chips only."),
  T("holdem", "Doghouse Poker", "casino", "Texas Hold'em · 1 to 8 players", "1–8", "Poker in a private club run by dogs. Your two cards stay secret on your phone. Go bust and it's the kennel."),
  T("take-me-to-your-letter", "Take Me to Your Letter", "classic", "Word game · 1 to 8 players", "1–8", "Aliens have hacked our voicemail. Flick the saucer, call a letter and work out the message before you’re abducted."),
  T("mines-bigger", "Mine’s Bigger", "classic", "Tower building · 1 to 8 players", "1–8", "Build the tallest tower in Egypt for a fussy Pharaoh. Tap to drop each stone, and try to keep it straight."),
  { ...T("greedy-guts", "Greedy Guts", "casino", "Card game · 1 to 8 players", "1–8", "Pile up a dragon’s treasure, one card at a time, and be first to run out of cards. Just don’t wake him."), load: () => import("./greedy-guts.js") },
  { ...T("chickens", "Don’t Count Your Chickens", "classic", "Eggs and offers · 1 to 8 players", "1–8", "Twenty-four eggs, up to a million dollars in each, and a fox who wants to buy yours. Sell it, or sit on it?"), load: () => import("./chickens.js") },
  T("bums-on-seats", "Bums on Seats", "party", "Crowd guessing · 1 to 8 players", "1–8", "Two teams and a studio audience of a hundred. Guess what they’re thinking to get their bums on your seats."),
  T("kings-cup", "Kings Cup", "drinking", "Card rules · party", "2–8", "Draw a card, follow its rule. Whoever draws the fourth King finishes the cup."),
  T("ride-the-bus", "Ride the Bus", "drinking", "Card guessing · 1 to 8 players", "1–8", "Red or black, higher or lower, inside or outside, then the suit. Wrong guesses sip."),
  T("never-have-i-ever", "Never Have I Ever", "drinking", "Confessions · 1 to 8 players", "1–8", "Own up on your phone. Everyone who has, sips."),
  T("most-likely-to", "Most Likely To", "drinking", "Group vote · party", "3–8", "Everyone votes on who's most likely to. Most votes makes the front page, and takes a sip."),
  T("truth-or-sip", "Truth or Sip", "drinking", "Questions · party", "2–8", "Confess to Father Pint or take a sip. The room decides if it believes you."),
  T("last-orders", "Last Orders", "drinking", "Pub quiz · 1 to 8 players", "1–8", "A pub quiz with pub rules: get it wrong, take a sip."),
  T("balls-deep", "Balls Deep", "drinking", "Beer pong · 1 to 8 players", "1–8", "Beer pong with a filthy mouth. Win the challenge, throw the ball, sink their cups."),
);
