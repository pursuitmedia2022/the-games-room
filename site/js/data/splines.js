// What Spectrum's chip cast says (Kevin 2026-12-12). {name} = the player in question, {giver} = who gave the clue,
// {clue} = the clue, {square} = the answer square. Dealt from shuffled decks by lib/chipcast.js line().
export const SPLINES = {
  tint: {
    intro: ["Right, dust sheets down. Let's find some colours.", "Evening all. One word, one colour, one very messy board.", "Measure twice, guess once. Let's go.", "Brushes ready? Lovely. Let's get painting."],
    turn: ["{giver}'s got the brush. One word, love.", "Over to {giver}. Pick a colour, any colour. Not that one.", "{giver}, you're the decorator now. Make it clear.", "Your turn with the swatches, {giver}. No pressure."],
    soloIntro: ["I'll give the clues, you find the colour. Lock in early for double.", "Ten clues from me. Trust your first coat and it pays double."],
    solo: ["Pistachio's my favourite. Not that I'm helping.", "Steady hand now. Nobody likes a drip.", "Two coats and you're done."],
    win: ["{name}, smooth as fresh gloss. I'd hire you.", "That's the job done. {name} takes the pot!", "{name} wins. Lovely finish, not a streak on it."],
    soloWin: ["Smooth as fresh gloss. Good work.", "Not a drip on it. Lovely job.", "I'd let you paint my front room. High praise."],
  },
  swatch: {
    far: ["{name}, darling. That's not the colour. That's a cry for help.", "{name}, I've seen beige with more ambition.", "Oh, {name}. Bold. Wrong, but bold.", "{name} went for that? I need to sit down.", "{name}, that's not a colour, that's a municipal pool."],
    none: ["Nobody? I've hung curtains with better aim.", "Darlings, the colour was right there. Clearly I'm wasted here."],
  },
  ray: {
    clue: ["{clue}, man. I can feel it.", "{clue}. Whoa. Deep.", "Ooh, {clue}. Every colour's got a home.", "{clue}. Let it flow, don't force it.", "{clue}? Groovy. Somewhere warm, I reckon. Or not."],
  },
  vermilion: {
    bull: ["Sold! To {name}, right on the square.", "{name}, a masterpiece. I'd frame that.", "Bullseye, {name}. Hang it in the gallery.", "Exquisite, {name}. Not a hair out of place."],
    keep: ["{name} kept the first chip. Confidence. I approve.", "No second thoughts from {name}. Very old money."],
  },
  saffron: {
    clue: ["{clue}! Now we are cooking.", "{clue}. I can almost taste it.", "{clue}? Hmm. Needs salt."],
    far: ["{name}, that is raw. Underdone. Try again.", "{name}, that's not mustard, that's a crime."],
  },
  indigo: {
    clue: ["{clue}, eh? Steady as she goes.", "Arr, {clue}. I've sailed past that one."],
    near: ["One square off, {name}. Close enough to wave at.", "{name}, nearly ashore. Just one square to port."],
  },
  nikki: {
    bull: ["Yes, {name}! Feel the burn! Bullseye!", "{name}, that's electric! Literally!", "Woo! {name} nailed it! High five! Well, high chip."],
    keep: ["{name} kept it! No sweat, all double!", "{name} held the pose! Double points, babe!"],
    clue: ["{clue}! And STRETCH to the board!", "{clue}! Pick a colour and feel it!"],
  },
  beige: {
    none: ["Nobody. Noted. Filed. Thrilling.", "No points. I once saw a colour. Didn't care for it either.", "Nobody got close. Beige would never do this to you."],
    far: ["{name}. Hm. Interesting. Not really.", "{name} was miles off. I'll make a note. Several."],
  },
  smudge: {
    near: ["{name}, lowkey nearly a masterpiece.", "{name}, one off. Honestly still a vibe.", "Close, {name}. I'd still paint it."],
    clue: ["{clue}? That's a whole mood.", "{clue}. Okay, okay, I see the vision."],
  },
};
