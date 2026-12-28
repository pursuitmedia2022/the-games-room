// Who is at the banquet in Dinner with the Enemy (Kevin 2026-12-28: "nazis vs the west", "i like the fake moustache visual... but i want the
// secret hitler game to be the game", "Needs to not be a duck, needs to be just another character").
// Eight Allied agents in bad moustaches, every one a poker chip with a hat and props, no bodies. Which character you are is for everyone
// to see; whose side you're on isn't, so nobody's look or lines may give a side away.
// Pictures: /brand/fake-moustache/<id>-<idle|wow|ally|nazi>.webp, cut out by tools/fake-moustache/pack.py.
// hello = their line when you choose them. say = what they come out with at the table: {host}, {waiter} and {name} are players.
export const CAST = [
  { id: "brew", name: "Sir Reginald Brew", short: "Reginald", col: "#a3121d", about: "Britain’s finest. Never travels without a pot.", hello: "Guten… teatime.",
    say: ["Awfully good banquet. Shame about the entire guest list.", "{name}, your moustache is on upside down. Or is that your face?", "I am as German as a cucumber sandwich.", "One doesn’t like to point, so I shall nod very hard at {name}.", "The pretzels are burnt and there’s no milk. This is war.", "I’d trust {waiter} with my life, but not with my scone."] },
  { id: "buzz", name: "Buzz Bubblegum", short: "Buzz", col: "#b87a10", about: "American pilot. Parked the plane in the soup.", hello: "Howdy. I mean, guten howdy.",
    say: ["Sure I’m local. I’m from Berlin, Texas.", "{name}, blink twice if that thing’s glued on.", "I can’t talk now. My moustache is stuck to my gum.", "{host}, whatever you’re serving, I’ll take mine to go.", "I left the engine running. Just saying.", "Anybody else’s lip itching? No? Me neither."] },
  { id: "bruce", name: "Bruce Corker", short: "Bruce", col: "#2a5bd0", about: "Australian. The corks are for the flies.", hello: "G’day. Nein, wait. Guten g’day.",
    say: ["Nah yeah, love a pretzel. Bit well done, but.", "{name} looks dodgier than a servo pie.", "Back home we’d have thrown the lot of ’em to the magpies.", "I’m not sweating, mate. That’s the glue.", "{waiter}’s a top bloke. Or a dirty rotter. One of the two.", "It’s minus twelve out there and I’m wearing thongs."] },
  { id: "rosie", name: "Rosie Rouge", short: "Rosie", col: "#7a3f9c", about: "Star of stage and sabotage. Her tape is failing.", hello: "Darling, I was born with this moustache.",
    say: ["I’ve kissed worse moustaches than {name}’s.", "Nobody look at my lip. Everybody look at {name}.", "I do all my own stunts and most of my own lying.", "{host}, sweetie, that was a terrible decision and you did it beautifully.", "If anybody asks, the lipstick is camouflage.", "I’ve played a colonel twice. The reviews were mixed."] },
  { id: "pierre", name: "Pierre Baguette", short: "Pierre", col: "#c25a12", about: "French Resistance. Also resists the food.", hello: "I am ’ow you say… very German.",
    say: ["In France we would not serve this pretzel to a pigeon.", "It is not a baguette. It is a… military baguette.", "{name}, you ’ave the eyes of a man who overcooks fish.", "I ’ave bitten my disguise. Twice.", "Trust {host}? I do not even trust the cheese.", "I am not nervous. I am marinating."] },
  { id: "maple", name: "Sergeant Maple", short: "Maple", col: "#1f7a45", about: "Canadian. Nobody has mentioned the beaver.", hello: "Sorry. Sorry! Sorry, is this seat taken?",
    say: ["Sorry, {name}, but I think you might be evil. Sorry.", "What beaver?", "The beaver has a bad feeling about {name}.", "I’d never accuse anybody. The beaver would, though.", "Please don’t feed him the furniture.", "{waiter}, that was lovely, and I didn’t believe a word."] },
  { id: "morag", name: "Morag McTash", short: "Morag", col: "#8c3fa8", about: "Scottish. The moustache might actually be hers.", hello: "Aye. I mean, ja. Aye.",
    say: ["I’ve seen better sausages on a wet dog.", "{name}, yer bum’s oot the windae and so’s yer story.", "This is no a disguise. This is Tuesday.", "Whoever’s lying, ma granny’s coming for ye.", "Pass the haggis. Oh. Nobody brought haggis. Suspicious.", "{host}, I’d follow ye anywhere. Mostly to keep an eye on ye."] },
  { id: "norman", name: "Normal Norman", short: "Norman", col: "#b3202c", about: "Looks as guilty as they come. Always has.", hello: "I am a normal guest with a normal eye.",
    say: ["This is simply how my face looks.", "Why is everybody staring at me? Stop it. Carry on.", "I have done nothing. Tonight.", "{name} looks innocent. Nobody looks that innocent.", "My eyebrow does that by itself.", "I’m told I have a trustworthy ear."] },
];
export const LEADER = { id: "leader", name: "Field Marshal von Strudel", short: "The portrait", col: "#a5141c" };
export const WHO = { ...Object.fromEntries(CAST.map((c) => [c.id, c])), leader: LEADER };
/** Someone nobody has taken yet. */
export const spareCast = (gone) => { const l = CAST.filter((c) => !gone.includes(c.id)); return l[Math.floor(Math.random() * l.length)].id; };
export const face = (id, look = "idle") => `/brand/fake-moustache/${id}-${look}.webp`;

/** What the portrait on the wall says: he is also at the table, in disguise, and very pleased about it. */
export const PORTRAIT = {
  hello: ["Welcome to my banquet. I am at this table tonight, in disguise. Even I don’t know which one is me."],
  random: ["Is somebody at this table wearing glue? I smell glue.", "Sit up straight. I am watching. I am a painting. It’s all I do.", "The one with the moustache is a spy. No, the other one with the moustache.", "I invaded a bakery once. We had to withdraw. It was closed.", "Who tilted me? I am a very important rectangle.", "My real moustache has its own bedroom.", "I ordered roast goose. This is a jelly."],
  plan: ["Who served that? That was my top secret map!", "Stop reading my plans! They’re private! Page four is a poem!", "That is not a dish! That is the invasion!"],
  pretzel: ["Mmm. Burnt. Exactly how I like it.", "Another pretzel! Everything is going to plan. My plan, not the ones you’re stealing.", "Finally, somebody at this table can cook badly."],
  danger: ["Three pretzels! Now make me Waiter and I win. Hypothetically. Whoever I am."],
  smashed: ["You are breaking my good glasses!", "Every vote, more glass. Who is going to sweep this?", "In my day we just did what I said."],
  chaos: ["Three times! Enough! The kitchen will decide!"],
  thrown: ["Out! Into the snow! I hope that wasn’t me."],
};
