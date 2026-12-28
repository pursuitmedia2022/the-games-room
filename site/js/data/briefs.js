// The "how to play" page before each game starts (lib/brief.js on the TV, phone/brief.js on the phones). Kevin 2026-12-26, after the sign in Uphill Battle:
// "a sign or page of the main protagonist... setting the scene and explaining the basic point of the game. Then you can press next or start... Make it funny, fun and easy to read/understand",
// then "Needs to be a variation of ways to explain the game" and "simply and quickly". So: a few short lines, and a different way of saying them in each game.
//
// kind = how it is told on the TV:  screen  the words are on something in the painted scene (screen: [left, top, width, height] of it, as parts of the picture)
//                                   bubbles the host says it, a bubble at a time        chat   two or three characters say it to each other
//                                   steps   one, two, three, each on an object from the game (stack: one above the other)        paper  a page from the game's world
// who = the host's name (picture: brand/brief/<game>.webp, made by tools/brief/hosts.py), bg = the scene behind, title + say = the joke, go = the button,
// rules = [a word or two, how it works, how it works on your own ("" = leave it out)]. Three or four, and nine words or so each. Colours and shapes: css/brief.css, .br-<game>.
// pics = a picture beside each rule (brand/brief/<name>.webp).
// Not here: Uphill Battle (its own trail sign) and Capitalism (the Banker explains it, and everybody signs his contract).
export const BRIEFS = {
  /* ---------- on something in the scene ---------- */
  "final-reel": { kind: "screen", screen: [.322, .107, .36, .268], who: "Sparkle Steve", bg: "final-reel/film/palace.webp", title: "I do my own stunts!", say: "You just have to answer the questions.",
    rules: [["Roll", "and answer a question where you land."], ["Win", "a piece in every subject."], ["Then", "get the final question right. The end!"]], go: "Action!" },
  "one-take": { kind: "screen", screen: [.333, .262, .335, .28], who: "MC Nana", bg: "one-take/stage.webp", right: true, title: "Smile! You’re live on TV", say: "And you’re standing on a trapdoor. Surprise!",
    rules: [["Right", "You stay on air. Be quick!"], ["Wrong", "Down you go. Bye bye!"], ["To win", "Be the last one standing."]], go: "Go live!" },
  "doodle-duel": { kind: "screen", screen: [.255, .09, .475, .61], who: "The Mammoth", bg: "doodle-duel/cave.webp", title: "Words not invented yet", say: "So everybody draw. Nobody draw me fat.",
    rules: [["One draw", "the secret word on their phone.", "Me draw. Me very good."], ["All guess", "Fast guess, more points.", "Fast guess, more points."], ["No writing!", "Writing not invented either.", ""]], go: "Ugg! Start!" },
  "truth-or-sip": { kind: "screen", screen: [.275, .415, .45, .225], who: "Father Pint", bg: "confession/room.webp", right: true, title: "Come in and confess", say: "",
    rules: [["Tell the truth", "If they believe you, you get a halo."], ["Caught fibbing?", "Take a sip."], ["Too rude to say?", "Take a sip."]], go: "Bless me, Father!" },

  /* ---------- the host says it ---------- */
  "last-card": { kind: "bubbles", who: "The Baron", bg: "", title: "Mwah ha ha! I’ll win this!", say: "",
    rules: [["Match", "the colour or the number."], ["Be mean!", "Skip them. Make them pick up four."], ["One left?", "Shout LAST CARD! or pick up two."], ["No cards left?", "You win. Curses!"]], go: "Pow! Let’s go!" },
  "sum-of-the-gods": { kind: "bubbles", who: "Zeus", bg: "gods/film/olympus.webp", right: true, title: "I’m bored. Do some sums", say: "",
    rules: [["Right answers", "make your column taller."], ["Harder sums", "score more. Or cost you more!"], ["My friends", "have four nasty challenges for you."], ["Tallest column", "wins. I might even clap."]], go: "Amuse Zeus!" },
  "bums-on-seats": { kind: "bubbles", who: "Dickie Velour", bg: "bums/stand.webp", title: "Look at me. Now look at them", say: "",
    rules: [["A hundred people", "are thinking of an answer. Guess it!"], ["Get it right", "and they light up for your side."], ["Be quick", "Say it first, or the other side gets them."], ["Most seats", "after four rounds wins. I get the applause."]], go: "Roll the cameras!" },
  "kings-cup": { kind: "bubbles", who: "The King", bg: "kings-cup/film/ballroom.webp", title: "Do you mind? I’m in the bath", say: "",
    rules: [["Draw a card", "and do what the TV says."], ["Draw a King", "Tip some drink in my bath. Thanks a lot."], ["The fourth King", "Whoever draws it drinks my bathwater!"]], go: "Run the bath!" },
  "broadside": { kind: "bubbles", who: "Admiral Buck", bg: "broadside/deck-sun.webp", right: true, title: "Listen up! I can’t swim", say: "",
    rules: [["Hide", "your ships."], ["Pick a square", "Splash, or BOOM?"], ["Three hits in a row", "gets you a great big shot."], ["Sink them all", "before they sink us!"]], go: "Fire!" },
  "roulette": { kind: "bubbles", who: "Gaston", bg: "roulette/film/palace.webp", title: "I spin. You lose. We laugh", say: "",
    rules: [["Bet", "on a number or a colour."], ["One number", "is hard, but pays 35 to 1. Ooh là là!"], ["Red or black", "is easy, and doubles your chips."]], go: "Spin it!" },

  /* ---------- an argument: [picture, name, what they say] ---------- */
  "chess": { kind: "chat", who: "The Red King", bg: "chess/clash.webp", title: "It’s war!", say: "",
    lines: [["brief/chess", "Red King", "You stole my goose leg! This means war."], ["chess/film/b-king", "Blue King", "Finders keepers. Come and get it."]],
    rules: [["Take turns", "Pick a piece and see where it can go."], ["Land on an enemy", "and it’s off the table."], ["To win", "Trap the other king. Checkmate!"]], go: "Charge!" },
  "timeline": { kind: "chat", who: "The Pharaoh", bg: "timeline/tunnel.webp", title: "You broke history!", say: "",
    lines: [["timeline/film/pharaoh", "The Pharaoh", "Who put a spaceman in my bath?"], ["timeline/film/spaceman", "The spaceman", "Is this not the moon?"], ["timeline/film/gudrun", "The Viking", "I live in the fridge now."]],
    rules: [["Put four moments in order", "oldest first."], ["Get them right", "and jump closer to today."], ["To win", "Be the first one home."]], go: "Fix it!" },

  /* ---------- one, two, three ---------- */
  "five-dice": { kind: "steps", who: "The Sheriff", bg: "five-dice/saloon.webp", title: "Who took my moustache?!", say: "Everybody’s a suspect. Get rolling.",
    rules: [["Roll", "five dice, up to three times. Keep the good ones."], ["Score", "in one box on your card."], ["Wanted", "The biggest score has the biggest bounty, and wins."]], go: "Draw!" },
  "odd-one-out": { kind: "steps", who: "Barry", bg: "", right: true, title: "Slight problem. We’re sinking", say: "Also, those are sharks. Something has to go!",
    rules: [["Four crates", "Three belong together."], ["Throw one out", "Get the odd one and up you go!"], ["Got it wrong?", "Say hello to the sharks."]], go: "Up, up and away!" },
  "spectrum": { kind: "steps", who: "Flo Mingo", bg: "spectrum/bench.webp", title: "I used to be white", say: "Then somebody left the lid off the pink.",
    rules: [["Get a clue", "One word about a secret colour."], ["Guess it", "Put your chip on the colour you think it is."], ["Get close", "The closer you are, the more you score."]], go: "Lids off!" },
  "take-me-to-your-letter": { kind: "paper", who: "The Alien", bg: "letter/field.webp", title: "Dear Humans,", say: "Your voicemail makes no sense!", pics: ["letter-wheel", "letter-hi", "letter-chum"], sign: "Love, us. xx",
    rules: [["1. Spin the saucer", "Land on some money, then call a letter."], ["2. Work out the message", "Solve it for a big bonus. Vowels cost $250."], ["3. Don’t get abducted", "This round’s money goes up with you."]], go: "Beam me in!" },
  "ride-the-bus": { kind: "steps", who: "The Driver", bg: "ride-the-bus/cliff.webp", title: "I’ve only crashed twice", say: "All right, three times. Hold on to your drinks!",
    rules: [["Guess the card", "Red or black? Higher or lower?"], ["Right", "Points! Lovely scenery, too."], ["Wrong", "Take a sip. It gets worse each time."]], go: "Start the engine!" },
  "blackjack": { kind: "steps", who: "The DJ", bg: "club21/room.webp", right: true, title: "You’re on the list!", say: "Beat me and the drinks are on the house.",
    rules: [["Hit", "Take a card. Get close to 21."], ["Stand", "Stop there and look smug."], ["Bust", "Over 21? You’re out. Awkward."]], go: "Hit me!" },
  "last-orders": { kind: "steps", who: "Leaky Len", bg: "last-orders/film/room.webp", title: "I only turned it a bit!", say: "Now the pub’s filling up with beer.",
    rules: [["Right", "Your stool goes up. Nice and dry."], ["Wrong", "Down you go. Take a sip!"], ["To win", "Have the highest stool at last orders."]], go: "Bottoms up!" },
  "greedy-guts": { kind: "steps", stack: true, who: "The Dragon", bg: "greedy/cave.webp", title: "Hands off my treasure", say: "I counted it. Twice. Now I’m having a nap.",
    rules: [["Your pile", "First to get rid of it wins."], ["Next number", "Piles count up from 1 to 12."], ["Stuck?", "Save a card. Your turn is over."], ["A 12", "wakes me up. You get a prank."]], go: "Go on, steal it!" },
  "chickens": { kind: "steps", stack: true, who: "The Fox", bg: "chickens/s-stage.webp", title: "Trust me, I’m a farmer", say: "One of these eggs has a million dollars in it.",
    rules: [["Keep one egg", "Don’t ask me what’s in it."], ["Crack the rest", "Hope for small prices."], ["I make offers", "Sell it, or sit on it."], ["Most money", "wins. Second place gets corn."]], go: "Open the henhouse!" },
  "mines-bigger": { kind: "steps", stack: true, who: "The Pharaoh", bg: "pyramid/film/throne.webp", title: "Mine’s bigger", say: "Go on, then. Build me something taller.",
    rules: [["Tap", "to drop each stone."], ["Keep it straight", "or it falls on the cat."], ["Tallest tower", "wins. I’ll pretend I’m not jealous."]], go: "Build it!" },
  "double-bill": { kind: "steps", stack: true, who: "Ten-Gallon Ted", bg: "double-bill/board/plate.webp", right: true, title: "There’s gold in there", say: "I went in with a donkey once. I miss that donkey.",
    rules: [["Roll", "and race to the temple."], ["Green stones", "are good. Ladders!"], ["Red stones", "are bad. SNAKES!"], ["First one there", "gets the gold."]], go: "Into the jungle!" },
  "never-have-i-ever": { kind: "steps", stack: true, who: "Nick", bg: "liftdown/film/basement.webp", title: "Going down?", say: "I’ve got your room ready. It’s warm.",
    rules: [["Never done it?", "Stay up in heaven. Boring!"], ["Done it?", "Own up, take a sip and go down."], ["Biggest sinner", "wins. Finally, it pays!"]], go: "Doors closing!" },

  /* ---------- a page from the game's world ---------- */
  "balls-deep": { kind: "paper", who: "Mum", bg: "balls-deep/room.webp", title: "Kids,", say: "We’re away for the weekend. NO PARTIES. And definitely do not:",
    rules: [["1.", "Split into two teams.", "Take on The House."], ["2.", "Win challenges to throw a ball."], ["3.", "Sink all six of their cups."], ["4.", "Make anybody drink. Or break my vase!"]], sign: "I’ll know. Love, Mum x", go: "Party time!" },
  "most-likely-to": { kind: "paper", who: "Scoop", bg: "disgrace/film/office.webp", right: true, title: "Nothing happened today", say: "“So I’ll make something up about one of you,” says our man Scoop.",
    rules: [["Vote", "Who’s most likely to do it?"], ["Most votes", "makes the front page and takes a sip."], ["Vote with the room", "to score points."]], go: "Stop the press!" },
  "inside-job": { kind: "paper", who: "The Don", bg: "inside-job/room-police.webp", title: "Tonight’s menu", say: "One of you is a rat. And not the kind we cook.",
    rules: [["To start", "Check in secret if you’re Family or a Rat."], ["Main course", "Vote on who to trust with the cards."], ["Family wins", "with five good deals."], ["Rats win", "with six bad ones, or by sneaking their man to the top."]], go: "Pass the meatballs" },
  "outrank": { kind: "paper", who: "The late King Gerald", bg: "outrank/hall.webp", right: true, title: "My last wishes", say: "I choked on a grape. The throne’s still warm. Get on it.",
    rules: [["Your five courtiers", "have secret ranks. Move one each bell."], ["Bump into somebody?", "The higher rank stays."], ["But the Maid", "beats the King. She knows things."], ["To win", "Be on the throne at midnight."]], go: "Long live me!" },
  "motive": { kind: "paper", who: "Inspector Hunch", bg: "motive/r-lobby.webp", title: "Case no. 13: Sir Monty", say: "Dead. Very. I suspect everybody, including the piano.",
    rules: [["Snoop", "Pick a room and find a clue."], ["Cross it off", "Your notebook does it for you."], ["To win", "Name the killer, weapon and room."]], go: "Start snooping" },
  "phony": { kind: "paper", who: "A real guest", bg: "phony/film/hall.webp", right: true, title: "You are invited", say: "All but one of you. We don’t know who. Awkward!",
    rules: [["Everybody", "gets a secret word. Not the Phony!"], ["Say one word", "about it. Don’t give it away!"], ["Vote", "for whoever’s faking it."]], go: "Masks on!" },
  "sound-check": { kind: "paper", who: "The Phantom", bg: "sound-check/house.webp", title: "Tonight: a disaster", say: "I live in the basement and I hate your singing.",
    rules: [["Act one", "You get three candles."], ["Act two", "A wrong answer, and I blow one out. Pfft!"], ["The finale", "Last candle burning wins."]], go: "Curtain up!" },
  "wordsmith": { kind: "paper", who: "Wizzo the Unwise", bg: "wordsmith/film/stage.webp", right: true, title: "spell", say: "Something I can’t do. Hence the frog.",
    rules: [["Make words", "from your seven tiles."], ["Join them on", "to a word that’s already there."], ["Coloured squares", "score extra."], ["Most points", "wins."]], go: "Spell it out!" },
  "last-million": { kind: "paper", who: "Great Aunt Goldie", bg: "last-million/vault.webp", title: "I’m spending the lot!", say: "There’s a million left. Grab some before I buy a yacht.",
    rules: [["Right", "More money goes in the tank."], ["Wrong", "You’re out, with nothing. Oops!"], ["Each time", "Take the cash and run, or stay for more?"]], sign: "Goldie x", go: "Show me the money!" },
  "holdem": { kind: "paper", who: "The Baron", bg: "doghouse/film/hall.webp", right: true, title: "Club rules", say: "No barking. No sniffing. No eating the cards. Again.",
    rules: [["Two cards", "are yours. Don’t show anybody."], ["Five more", "are shared. Make your best hand."], ["Bet, bluff or fold", "Most chips wins."], ["Lose the lot?", "It’s the kennel for you."]], go: "Good dog. Deal!" },
};
/** The rules for this many people: [[what, how it works], ...]. */
export const rulesFor = (b, solo) => b.rules.map(([what, all, alone]) => [what, solo && alone !== undefined ? alone : all]).filter(([, how]) => how);
