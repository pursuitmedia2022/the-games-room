// What the players say to each other on the bridge in Double Bill, after every two questions (Kevin 2026-12-25: "them on the bridge making a joke or
// encouraging each other"; "do a bunch of those. Dont have the crocodile pop up in those though"). They may talk ABOUT Gerald, but he never appears.
// One chat = [who, words, who, words, ...]. who: a, b, c = anybody (all different); lead = has the most popcorn, last = has the least, wet = has just been
// in the river, dry = was on the right bridge. {a}, {b}, {lead}... = that player's name. Lines stay short: they are read off a TV across the room.
const GROUP = [
  // jokes
  ["a", "Is this bridge safe?", "b", "It held Gerald’s lunch.", "a", "We ARE Gerald’s lunch."],
  ["a", "Don’t look down.", "b", "Why not?", "a", "You owe the river an apology."],
  ["a", "Who built these bridges?", "b", "The lowest bidder."],
  ["a", "How old is this rope?", "b", "It’s holding on by a thread.", "a", "Please say that’s a joke."],
  ["a", "What does Gerald eat?", "b", "Anyone who asks questions.", "a", "No further questions."],
  ["a", "I’m not scared of heights.", "b", "Good!", "a", "I’m scared of widths."],
  ["a", "Did that plank just creak?", "b", "That was my knees."],
  ["a", "Knock knock.", "b", "Please don’t knock on the bridge."],
  ["a", "I spy something beginning with C.", "b", "Clouds?", "a", "Keep walking, {b}."],
  ["a", "Nice view up here.", "b", "Lovely.", "a", "Shame about the screaming."],
  ["a", "Why did the chicken cross the bridge?", "b", "It didn’t.", "a", "Oh. Poor chicken."],
  ["a", "Whose idea was this?", "b", "The map’s.", "a", "I’m never trusting a map again."],
  ["a", "My horoscope said to avoid water.", "b", "And?", "a", "And crocodiles. It was very specific."],
  ["a", "Thousand-year-old popcorn?", "b", "It’s vintage.", "a", "It’s a health hazard."],
  ["a", "Do you think it’s salted or sweet?", "b", "I think it’s expired."],
  ["a", "I’ve got a sinking feeling.", "b", "Stop leaning on the rope, then."],
  ["a", "Has anyone got a snack?", "b", "Technically, we all are."],
  ["a", "My insurance won’t cover this.", "b", "What does it cover?", "a", "Hats."],
  ["a", "I told my mum I was at the library.", "b", "This IS educational."],
  ["a", "Is it much further?", "b", "Don’t start.", "a", "Is it much further now?"],
  ["a", "I need the loo.", "b", "You should have gone before the jungle."],
  ["a", "This is a suspension bridge.", "b", "Yes, the suspense is awful."],
  ["a", "What’s the plan?", "b", "Not that way.", "a", "Which way is that way?"],
  ["a", "I packed a parachute.", "b", "Clever!", "a", "It’s in the car."],
  ["a", "I’d give this bridge one star.", "b", "Out of five?", "a", "Out of pity."],
  ["a", "Did anyone bring rope?", "b", "We’re standing on it."],
  ["a", "I came for the popcorn.", "b", "And the friendship?", "a", "I came for the popcorn."],
  ["a", "Is it me or is it swaying?", "b", "It’s you. Stop dancing."],
  ["a", "I think my hat’s heavier than me.", "b", "Lean the other way!"],
  ["a", "Crocodiles are more scared of us...", "b", "He wears a hat, {a}.", "a", "Fair point."],
  ["a", "Let’s split up.", "b", "Has that ever worked?", "a", "Not once."],
  ["a", "I’ve got a really good feeling.", "b", "That’s a mosquito."],
  // pep talks
  ["a", "We can do this!", "b", "Yeah!", "a", "Well, I can. Good luck, {b}."],
  ["a", "Believe in yourself, {b}.", "b", "Thank you.", "a", "Somebody has to."],
  ["a", "You’re braver than you look.", "b", "How brave do I look?", "a", "Let’s keep moving."],
  ["a", "Deep breaths, everyone.", "b", "In...", "a", "And don’t fall out."],
  ["a", "Teamwork makes the dream work!", "b", "So which bridge do you pick?", "a", "I’m not telling you."],
  ["a", "I believe in us.", "b", "Aww.", "a", "Mostly in me, but also in us."],
  ["a", "One step at a time, {b}.", "b", "What if there’s no step?", "a", "Then one scream at a time."],
  ["a", "If I don’t make it, take my hat.", "b", "I’ve always wanted that hat.", "a", "You could look sadder."],
  ["a", "Together to the end?", "b", "Together to the end!", "a", "Then every chip for themselves."],
  ["a", "You’ve got this, {b}!", "b", "You really think so?", "a", "No, but I said it nicely."],
  ["a", "I’ll catch you if you fall.", "b", "You haven’t got any arms.", "a", "It’s the thought that counts."],
  ["a", "Think of the treasure!", "b", "I am.", "a", "Now think of sharing it.", "b", "I’m not."],
  ["a", "Group hug?", "b", "With what?", "a", "Group lean?"],
  // three of them
  ["a", "I say left.", "b", "I say right.", "c", "I say we go home."],
  ["a", "Who’s the bravest here?", "b", "Me.", "c", "Me.", "a", "Great. After you."],
  ["a", "All for one!", "b", "And one for all!", "c", "And the popcorn for me!"],
  ["a", "Everyone stand still.", "b", "Why?", "c", "I can’t. I’ve got an itch."],
  ["a", "Shall we sing a song?", "b", "No.", "c", "No.", "a", "Tough crowd."],
  ["a", "Quick vote. Who’s scared?", "b", "Not me.", "c", "Can I vote twice?"],
  // the score
  ["last", "How much popcorn have you got?", "lead", "Lots.", "last", "Can I have some?", "lead", "Lots of no."],
  ["a", "{lead}’s winning.", "lead", "Thank you.", "a", "It was a warning to the others."],
  ["last", "I’m not losing. I’m pacing myself.", "lead", "Very slowly."],
  ["lead", "It’s lonely at the top.", "last", "It’s busy down here. Come and join us."],
  ["last", "This is my comeback.", "a", "Is it?", "last", "It’s about to be."],
  ["a", "What’s your secret, {lead}?", "lead", "I guess, but confidently."],
  ["a", "Chin up, {last}. Plenty of bridges left.", "last", "That’s what worries me."],
  // just out of the river
  ["dry", "You’re dripping on the bridge.", "wet", "I was in a crocodile, {dry}."],
  ["dry", "How was the river?", "wet", "Wet.", "dry", "And Gerald?", "wet", "Also wet."],
  ["dry", "What’s it like inside Gerald?", "wet", "Dark. Smells of popcorn."],
  ["wet", "I meant to do that.", "dry", "Of course you did."],
  ["dry", "Are you all right, {wet}?", "wet", "He burped me out.", "dry", "How rude."],
  ["wet", "He chewed my hat.", "dry", "It looks better, honestly."],
  ["wet", "Is there something in my teeth?", "dry", "Is there something in HIS teeth?"],
  ["wet", "Next time I’m following you.", "dry", "Next time I’m guessing."],
];
// On your own you talk to yourself, the bridge and the scenery.
const ALONE = [
  ["a", "Hello, echo!", "a", "...", "a", "Rude."],
  ["a", "I’m doing really well.", "a", "Thanks, me."],
  ["a", "Don’t look down.", "a", "I looked down."],
  ["a", "Nobody to share the popcorn with.", "a", "Perfect."],
  ["a", "Left foot, right foot.", "a", "Hang on. What feet?"],
  ["a", "Nice bridge. Good bridge.", "a", "Please be a good bridge."],
  ["a", "I should have brought a friend.", "a", "Or a slower friend."],
  ["a", "I’m not lost.", "a", "I’m exploring very quietly."],
  ["a", "Was that a creak or a croak?", "a", "I don’t like either."],
  ["a", "I can see the temple!", "a", "It can’t see me. I’m hiding."],
  ["a", "Great explorers never panic.", "a", "I’m a very good explorer.", "a", "AAARGH!"],
  ["a", "The map said “scenic route”.", "a", "The map lied."],
  ["a", "Best holiday ever.", "a", "Two stars."],
  ["a", "If I win, I’m buying a boat.", "a", "And a much bigger bridge."],
  ["a", "I’m brave. I’m strong.", "a", "I’m talking to a rope."],
  ["a", "Come on, you can do this!", "a", "All right, no need to shout."],
];
const wet = ["a", "I’m fine. Totally fine.", "a", "I smell like a crocodile’s lunch."], wet2 = ["a", "Been there, done that.", "a", "Got eaten in the T-shirt."];
export const CHATS = [...GROUP, ...ALONE, wet, wet2];

const shuffle = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const decks = { group: [], alone: [] };
/** The next chat that fits these players, as [[index into players, words], ...]. No chat comes back until all that fit have been used.
 *  players = [{ name, score }], fell = the indexes of those who were in the river. */
export function nextChat(players, fell = []) {
  const n = players.length, all = players.map((_, i) => i), pick = (l) => l[Math.floor(Math.random() * l.length)];
  if (n === 1) { const pool = [...ALONE, ...(fell.length ? [wet, wet2] : [])]; if (!decks.alone.some((c) => pool.includes(c))) decks.alone.push(...shuffle([...ALONE, wet, wet2])); const c = decks.alone.find((x) => pool.includes(x)); decks.alone.splice(decks.alone.indexOf(c), 1); return lines(c, { a: 0 }, players); }
  const top = Math.max(...players.map((p) => p.score)), low = Math.min(...players.map((p) => p.score)), dry = all.filter((i) => !fell.includes(i));
  const leads = all.filter((i) => players[i].score === top), lasts = all.filter((i) => players[i].score === low);
  const cast = (c) => { // who plays whom, or null when it doesn't fit
    const need = [...new Set(c.filter((_, i) => i % 2 === 0))], who = {}; for (const m of c.join(" ").matchAll(/\{(\w+)\}/g)) if (!need.includes(m[1])) need.push(m[1]);
    if ((need.includes("lead") || need.includes("last")) && (top === low || (need.includes("lead") && leads.length > 1) || (need.includes("last") && lasts.length > 1))) return null;
    if ((need.includes("wet") && !fell.length) || (need.includes("dry") && !dry.length)) return null;
    const free = shuffle([...all]), take = (l) => { const i = free.findIndex((x) => l.includes(x)); return i < 0 ? null : free.splice(i, 1)[0]; };
    for (const r of [...need].sort((x, y) => (x.length === 1) - (y.length === 1))) { const i = take({ lead: leads, last: lasts, wet: fell, dry }[r] || all); if (i == null) return null; who[r] = i; }
    return who;
  };
  for (const fresh of [false, true]) {
    if (fresh) decks.group = shuffle([...GROUP]);
    const fits = decks.group.filter((c) => cast(c)); if (!fits.length) continue;
    const timely = fits.filter((c) => /wet|lead|last/.test(c.filter((_, i) => i % 2 === 0).join())), c = timely.length && Math.random() < .4 ? pick(timely) : fits[0]; // now and then something about what has just happened
    decks.group.splice(decks.group.indexOf(c), 1); return lines(c, cast(c), players);
  }
  return null;
}
const lines = (c, who, players) => c.flatMap((r, i) => (i % 2 ? [] : [[who[r], c[i + 1].replace(/\{(\w+)\}/g, (_, k) => players[who[k]].name)]]));
