// The "how to play" page before each game starts (lib/brief.js on the TV, phone/brief.js on the phones). Kevin 2026-12-26, after the sign in Uphill Battle:
// "a sign or page of the main protagonist... setting the scene and explaining the basic point of the game. Then you can press next or start... Make it funny, fun and easy to read/understand",
// then "Needs to be a variation of ways to explain the game" and "simply and quickly". So: a few short lines, and a different way of saying them in each game.
//
// kind = how it is told on the TV:  screen  the words are on something in the painted scene (screen: [left, top, width, height] of it, as parts of the picture)
//                                   bubbles the host says it, a bubble at a time        chat   two or three characters say it to each other
//                                   stage   a whole scene drawn for the game (lib/briefstage.js)
//                                   steps   one, two, three, each on an object from the game (stack: one above the other)        paper  a page from the game's world
// who = the host's name (picture: brand/brief/<game>.webp, made by tools/brief/hosts.py), bg = the scene behind, title + say = the joke, go = the button,
// rules = [a word or two, how it works, how it works on your own ("" = leave it out)]. Three or four, and nine words or so each. Colours and shapes: css/brief.css, .br-<game>.
// pics = a picture beside each rule (brand/brief/<name>.webp).
// Not here: Uphill Battle (its own trail sign) and Capitalism (the Banker explains it, and everybody signs his contract).
export const BRIEFS = {
  /* ---------- on something in the scene ---------- */
  // on the phones only: the TV has the hotel's own intro (lib/reelscenes.js)
  "final-reel": { kind: "paper", who: "Mr Ding", title: "Welcome to the hotel", say: "Six jewels. One penthouse. No refunds.",
    rules: [["Roll", "and go either way round."], ["Right?", "Roll again. Wrong? Wait your turn."], ["Jewels", "go to whoever lands there and gets it right."], ["Then", "one last question for the penthouse."]], go: "Check in" },
  "one-take": { kind: "screen", screen: [.333, .262, .335, .28], who: "MC Nana", bg: "one-take/stage.webp", right: true, title: "Smile! You’re live on TV", say: "And you’re standing on a trapdoor. Surprise!",
    rules: [["Right", "You stay on air. Be quick!"], ["Wrong", "Down you go. Bye bye!"], ["To win", "Be the last one standing."]], go: "Go live!" },
  "doodle-duel": { kind: "screen", screen: [.255, .09, .475, .61], who: "The Mammoth", bg: "doodle-duel/cave.webp", title: "Words not invented yet", say: "So everybody draw. Nobody draw me fat.",
    rules: [["One draw", "the secret word on their phone.", "Me draw. Me very good."], ["All guess", "Fast guess, more points.", "Fast guess, more points."], ["No writing!", "Writing not invented either.", ""]], go: "Ugg! Start!" },
  "truth-or-sip": { kind: "screen", screen: [.275, .415, .45, .225], who: "Father Pint", bg: "confession/room.webp", right: true, title: "Come in and confess", say: "",
    rules: [["Tell the truth", "If they believe you, you get a halo."], ["Caught fibbing?", "Take a sip."], ["Too rude to say?", "Take a sip."]], go: "Bless me, Father!" },

  /* ---------- the host says it ---------- */
  "last-card": { kind: "bubbles", who: "The Baron", bg: "", title: "Mwah ha ha! I’ll win this!", say: "",
    rules: [["Match", "the colour or the number."], ["Be mean!", "Skip them. Make them pick up four."], ["One left?", "Shout LAST CARD! or pick up two."], ["No cards left?", "You win. Curses!"]], go: "Pow! Let’s go!" },
  "sum-of-the-gods": { kind: "stage", who: "Zeus", bg: "gods/film/olympus.webp", right: true, title: "I’m bored. Do some sums", say: "",
    rules: [["Right answers", "make your column taller."], ["Harder sums", "score more. Or cost you more!"], ["My lightning", "picks the rounds. Never the same twice!"], ["Tallest column", "wins. I might even clap."]], go: "Amuse Zeus!" },
  "rich-pickings": { kind: "studio", who: "Dickie Velour", bg: "bums/set.webp", title: "Win my money. Go on, I dare you.", say: "",
    rules: [["Pick a square", "More money, harder question."], ["Buzz first", "to answer it."], ["Right?", "You win the money. Wrong? You lose it."], ["To win", "Be the richest at the end."]], go: "Roll the cameras!" },
  "kings-cup": { kind: "bubbles", who: "The King", bg: "kings-cup/film/ballroom.webp", title: "Do you mind? I’m in the bath", say: "",
    rules: [["Draw a card", "and do what the TV says."], ["Draw a King", "Tip some drink in my bath. Thanks a lot."], ["The fourth King", "Whoever draws it drinks my bathwater!"]], go: "Run the bath!" },
  "broadside": { kind: "orders", who: "Admiral Buck", bg: "broadside/scenes/bg-sky.webp", title: "Listen up! I can’t swim", say: "", // its own page: lib/bsorders.js
    pics: ["bs-hide", "bs-fire", "bs-three", "bs-sink"], rules: [["Hide your ships", "Anywhere on the sea. I won’t look."], ["Pick a square and fire", "You’ll hear a splash, or a boom."], ["Hit three times in a row", "Your next shot is a great big one."], ["Sink them all", "Before they sink us!"]], go: "Fire!" },

  /* ---------- an argument: [picture, name, what they say] ---------- */
  "chess": { kind: "cuts", who: "", bg: "", left: "chess/bar/m/queen.webp", title: "Fancy a quiet game?", say: "",
    rules: [["Take Turns", "Pick a piece and see where it can go."], ["Knight Cap", "Land on the other side’s piece and it’s off the board."], ["Checkmate, Neat", "Corner the other king and you win."]], go: "Cheers!" },
  "timeline": { kind: "chat", who: "The Pharaoh", bg: "timeline/tunnel.webp", title: "You broke history!", say: "",
    lines: [["timeline/film/pharaoh", "The Pharaoh", "Who put a spaceman in my bath?"], ["timeline/film/spaceman", "The spaceman", "Is this not the moon?"], ["timeline/film/gudrun", "The Viking", "I live in the fridge now."]],
    rules: [["Put four moments in order", "oldest first."], ["Get them right", "and jump closer to today."], ["To win", "Be the first one home."]], go: "Fix it!" },

  /* ---------- one, two, three ---------- */
  "five-dice": { kind: "steps", who: "The Sheriff", bg: "five-dice/saloon.webp", title: "Who robbed my bank?!", say: "Everybody’s a suspect. Get rolling.",
    rules: [["Roll", "five dice, up to three times. Keep the good ones."], ["Score", "in one box on your card."], ["Wanted", "The biggest score has the biggest bounty, and wins."]], go: "Draw!" },
  "odd-one-out": { kind: "stage", who: "Barry", bg: "", right: true, title: "Which one’s going overboard?", say: "Three belong together. Throw out the odd one and up you go!",
    rules: [["Four crates", "Three belong together."], ["Throw one out", "Get the odd one and up you go!"], ["Got it wrong?", "Say hello to the sharks."]], go: "Up, up and away!" },
  "spectrum": { kind: "stage", who: "Flo Mingo", bg: "spectrum/bench.webp", title: "I used to be white", say: "Then somebody left the lid off the pink.",
    rules: [["Get a clue", "One word about a secret colour."], ["Guess it", "Put your chip on that colour."], ["Get close", "The closer you are, the more you score."]], go: "Lids off!" },
  "take-me-to-your-letter": { kind: "paper", who: "The Alien", bg: "letter/field.webp", title: "Dear Humans,", say: "Your voicemail makes no sense!", pics: ["letter-wheel", "letter-hi", "letter-chum"], sign: "Love, us. xx",
    rules: [["1. Spin the saucer", "Land on some money, then call a letter."], ["2. Work out the message", "Solve it for a big bonus. Vowels cost $250."], ["3. Don’t get abducted", "This round’s money goes up with you."]], go: "Beam me in!" },
  "ride-the-bus": { kind: "steps", who: "The Driver", bg: "ride-the-bus/cliff.webp", title: "I’ve only crashed twice", say: "All right, three times. Hold on to your drinks!",
    rules: [["Guess the card", "Red or black? Higher or lower?"], ["Right", "Points! Lovely scenery, too."], ["Wrong", "Take a sip. It gets worse each time."]], go: "Start the engine!" },
  "last-orders": { kind: "steps", who: "Leaky Len", bg: "last-orders/film/room.webp", title: "I only turned it a bit!", say: "Now the pub’s filling up with beer.",
    rules: [["Right", "Your stool goes up. Nice and dry."], ["Wrong", "Down you go. Take a sip!"], ["To win", "Have the highest stool at last orders."]], go: "Bottoms up!" },
  "greedy-guts": { kind: "stage", who: "The Dragon", bg: "greedy/cave.webp", title: "Hands off my treasure", say: "I counted it. Twice. Now I’m having a nap.",
    rules: [["Your pile", "First to get rid of it wins."], ["Next number", "Piles go up from 1 to 12."], ["Stuck?", "Save a card. Turn’s over."], ["A 12", "wakes me up. Prank time!"]], go: "Go on, steal it!" },
  "chickens": { kind: "steps", stack: true, who: "The Fox", bg: "chickens/s-stage.webp", title: "Trust me, I’m a farmer", say: "One of these eggs has a million dollars in it.",
    rules: [["Keep one egg", "Don’t ask me what’s in it."], ["Crack the rest", "Hope for small prices."], ["I make offers", "Sell it, or sit on it."], ["Most money", "wins. Second place gets corn."]], go: "Open the henhouse!" },
  "mines-bigger": { kind: "steps", stack: true, who: "The Pharaoh", bg: "pyramid/film/throne.webp", title: "Mine’s bigger", say: "Go on, then. Build me something taller.",
    rules: [["Tap", "to drop. I roll the stones."], ["Keep it balanced", "or it falls on the cat."], ["Tallest tower", "wins. I’ll pretend I’m not jealous."]], go: "Build it!" },
  "mischief": { kind: "steps", who: "The Bee", bg: "mischief/garden.webp", title: "Psst. We’ve got out", say: "The gallery’s shut and nobody’s looking. Race you home!",
    rules: [["Roll", "two dice."], ["Choose", "which of your two creatures takes each one."], ["Land on somebody", "and back they go. Oh dear!"], ["Both home first", "wins the window."]], go: "Let’s misbehave!" },
  "double-bill": { kind: "stage", who: "Ten-Gallon Ted", bg: "double-bill/board/plate.webp", right: true, title: "Don’t look now, Ted", say: "There’s gold in there. And one of these.",
    rules: [["Roll", "and race to the temple."], ["Green stones", "are good. Ladders!"], ["Red stones", "are bad. SNAKES!"], ["First one there", "gets the gold."]], go: "Into the jungle!" },
  "never-have-i-ever": { kind: "steps", stack: true, who: "Nick", bg: "liftdown/film/basement.webp", title: "Going down?", say: "I’ve got your room ready. It’s warm.",
    rules: [["Never done it?", "Stay up in heaven. Boring!"], ["Done it?", "Own up, take a sip and go down."], ["Biggest sinner", "wins. Finally, it pays!"]], go: "Doors closing!" },

  /* ---------- a page from the game's world ---------- */
  "balls-deep": { kind: "paper", who: "Mum", bg: "balls-deep/room.webp", title: "Kids,", say: "We’re away for the weekend. NO PARTIES. And definitely do not:",
    rules: [["1.", "Split into two teams.", "Take on The House."], ["2.", "Win challenges to throw a ball."], ["3.", "Sink all six of their cups."], ["4.", "Make anybody drink. Or break my vase!"]], sign: "I’ll know. Love, Mum x", go: "Party time!" },
  "most-likely-to": { kind: "paper", who: "Scoop", bg: "disgrace/film/office.webp", right: true, title: "Nothing happened today", say: "“So I’ll make something up about one of you,” says our man Scoop.",
    rules: [["Vote", "Who’s most likely to do it?"], ["Most votes", "makes the front page and takes a sip."], ["Vote with the room", "to score points."]], go: "Stop the press!" },
  "inside-job": { kind: "paper", who: "Field Marshal von Strudel", bg: "dinner/sky.webp", title: "Tonight’s menu", say: "Welcome to my banquet. Some of you are not on the guest list.",
    rules: [["To start", "Check in secret: are you an Ally or the enemy?"], ["Main course", "Vote on who gets to serve the next course."], ["Allies win", "with five secret plans, or by throwing me out in the snow."], ["The enemy win", "with six enemy orders, or by making me the Waiter once three are out."]], go: "Take my coat" },
  "outrank": { kind: "paper", who: "The late King Gerald", bg: "outrank/hall.webp", right: true, title: "My last wishes", say: "I choked on a grape. The throne’s still warm. Get on it.",
    rules: [["Your five courtiers", "have secret ranks. Move one each bell."], ["Bump into somebody?", "The higher rank stays."], ["But the Maid", "beats the King. She knows things."], ["To win", "Be on the throne at midnight."]], go: "Long live me!" },
  "phony": { kind: "paper", who: "A real guest", bg: "phony/film/hall.webp", right: true, title: "You are invited", say: "All but one of you. We don’t know who. Awkward!",
    rules: [["Everybody", "gets a secret word. Not the Phony!"], ["Say one word", "about it. Don’t give it away!"], ["Vote", "for whoever’s faking it."]], go: "Masks on!" },
  "sound-check": { kind: "paper", who: "The Phantom", bg: "sound-check/house.webp", title: "Tonight: a disaster", say: "I live in the basement and I hate your singing.",
    rules: [["Act one", "You get three candles."], ["Act two", "A wrong answer, and I blow one out. Pfft!"], ["The finale", "Last candle burning wins."]], go: "Curtain up!" },
  "wordsmith": { kind: "paper", who: "Wizzo the Unwise", bg: "wordsmith/film/stage.webp", right: true, title: "spell", say: "Something I can’t do. Hence the frog.",
    rules: [["Make words", "from your seven tiles."], ["Join them on", "to a word that’s already there."], ["Coloured squares", "score extra."], ["Most points", "wins."]], go: "Spell it out!" },
  "last-million": { kind: "paper", who: "The Auctioneer", bg: "last-million/gallery/room.webp", title: "Tonight’s lots", say: "“Raise a paddle. Try not to raise eyebrows.”",
    rules: [["Choose", "See the subject. Go for a little, half as much again, or double."], ["Get it right", "It lands on your pile. Up you go!"], ["Get it wrong", "Lose half of what you went for."]], go: "Start the bidding!" },
  "holdem": { kind: "paper", who: "The Baron", bg: "doghouse/film/hall.webp", right: true, title: "Club rules", say: "No barking. No sniffing. No eating the cards. Again.",
    rules: [["Two cards", "are yours. Don’t show anybody."], ["Five more", "are shared. Make your best hand."], ["Bet, bluff or fold", "Most chips wins."], ["Lose the lot?", "It’s the kennel for you."]], go: "Good dog. Deal!" },
};
/** The rules for this many people: [[what, how it works], ...]. */
export const rulesFor = (b, solo) => b.rules.map(([what, all, alone]) => [what, solo && alone !== undefined ? alone : all]).filter(([, how]) => how);
