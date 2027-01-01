// Who is at the banquet in Dinner with the Enemy (Kevin 2026-12-29: "come up with some more interesting characters... you need to choose who you want to be",
// "a bit more in the style of our existing characters", "the signatures need to be unique"). Twelve Allied agents, all poker chips with hats and props, no bodies.
// Which character you are is for everyone to see; whose side you're on isn't, so nobody's look or lines may give a side away.
// Pictures: /brand/dinner/<id>.webp, <id>-shock and <id>-sly, packed by tools/dinner/pack.py; sig/<id>.svg is their signature.
// hello = their line when you choose them. papers = when somebody checks theirs. say = what they come out with at the table: {host}, {waiter} and {name} are players.
export const CAST = [
  { id: "vera", name: "Dame Vera Loud", short: "Vera", col: "#b3262c", about: "Breaks glasses, eardrums and enemy codes.", hello: "I’ll be undercover. Everybody will hear how undercover I am.", papers: "My papers are in the key of G.",
    say: ["I’ve sung for worse crowds. Not many.", "{name} blinked. Spies blink.", "I can hold a secret for eleven seconds. Same as a high C.", "{host}, darling, that was flat.", "I know a liar when I hear one. {name}, say something.", "If the windows go, that was me."] },
  { id: "major", name: "Major Disaster", short: "Major", col: "#2a5bd0", about: "Aimed for France. Hit an owl.", hello: "Reporting for duty. Is this France?", papers: "The owl ate them.",
    say: ["Nobody mention the owl.", "I had a plan. It’s in a tree now.", "{name} looks shifty. So does the owl.", "I’d follow {host} anywhere. I have no map.", "My parachute opened this morning. Better late than never.", "The owl votes no."] },
  { id: "baroness", name: "Baroness von Bark", short: "Baroness", col: "#b8407f", about: "The dog outranks her.", hello: "Sit. Not you, I was talking to everybody.", papers: "Talk to the dog. He handles that.",
    say: ["He only growls at liars. And at stairs.", "{name}, he’s smelling your shoes. Don’t move.", "I’ve buried husbands with better table manners.", "My dog doesn’t trust {waiter}. He liked the soup.", "Who’s a good boy? Nobody at this table.", "We do not beg. We wait near the sausages."] },
  { id: "nobody", name: "Mister Nobody", short: "Mr Nobody", col: "#4b566b", about: "You never saw him. He’d like that in writing.", hello: "I was never here. Two sugars, please.", papers: "I have no papers. I have no face.",
    say: ["Don’t look at me. Most people don’t.", "{name}, we’ve never met. Say hello to your mother.", "I’ve said too much.", "I saw what {host} did. I wasn’t here, but I saw it.", "My name is classified. So is my sandwich.", "If anybody asks, I’m the coat stand."] },
  { id: "lamp", name: "Lampshade Larry", short: "Larry", col: "#a8741a", about: "Has sat in on forty secret meetings. As a lamp.", hello: "Act natural. I’m a lamp.", papers: "Lamps don’t carry papers. Click.",
    say: ["I’m a lamp. Carry on.", "You’d be amazed what people say near a lamp.", "{name}, you’re standing in your own shadow. Suspicious.", "I shed light on things. It’s all I’ve got.", "{waiter} went pale. That wasn’t my bulb.", "Nobody switch me off. I’m listening."] },
  { id: "boom", name: "Professor Kaboom", short: "Kaboom", col: "#c25a12", about: "Nine great inventions. No eyebrows left.", hello: "It’s perfectly safe. Step back.", papers: "They were here a second ago. So was my desk.",
    say: ["Nobody light anything. I’ve been near the soup.", "I’ve made a lie detector. It detected me.", "{name} is either guilty or ticking.", "In theory, {host} is honest. I’ve tested theories.", "Was that a cork? Please say that was a cork.", "Nine out of ten of my ideas don’t explode. I’m on number ten."] },
  { id: "granny", name: "Granny Static", short: "Granny", col: "#7a4fb0", about: "Knits you a scarf. Radios it to London.", hello: "Hello, dear. Speak into the knitting.", papers: "I’ve knitted them, dear. They’re a cardigan.",
    say: ["Say that again, dear. Slower. Towards the wool.", "{name}, you’ve got a liar’s ears. I knit for ears.", "That’s lovely, dear. London says you’re lying.", "Knit one, purl one, report {name}.", "I’d trust {waiter} with my grandchildren. I don’t like them much.", "Hush. I’m getting the cricket."] },
  { id: "chef", name: "Chef Flambé", short: "Flambé", col: "#b8331f", about: "Knows exactly what’s in the soup. Won’t say.", hello: "Everything is fine. The hat is meant to do that.", papers: "Cooked them. Medium rare.",
    say: ["Don’t eat the soup. Don’t ask.", "I smell a rat. It’s the main course.", "{name}, you have the face of a man who salts water.", "{host} is cooking something up. Badly.", "My hat is on fire. It’s called style.", "Trust me. I’m holding a very hot pan."] },
  { id: "magic", name: "The Great Fibbini", short: "Fibbini", col: "#5f3aa8", about: "Can make anything disappear, except suspicion.", hello: "Pick a card. That’s my file. Put it back.", papers: "Are these your papers? Ta-da.",
    say: ["I never lie. That was the trick.", "{name}, is this your alibi? It was behind your ear.", "The rabbit knows who it is. The rabbit wants money.", "Watch {host}’s hands. I always do.", "I once sawed a general in half. He got two votes.", "Nothing up my sleeve. I’m a chip."] },
  { id: "pigeon", name: "Penny Pigeon", short: "Penny", col: "#1f8578", about: "Her best agent is a bird. So is her worst.", hello: "He’s very well trained. Sorry about your hat.", papers: "He flew off with them. He’ll be back. Probably.",
    say: ["He delivers messages. Mostly to the same statue.", "The bird says {name}. The bird also says coo.", "Somebody’s leaking. It might be the bird.", "{waiter}, he likes you. Look up. Don’t look up.", "We’ve lost good pigeons tonight. What’s in this pie?", "I trust {host} about as far as he can fly. He walks."] },
  { id: "doug", name: "Double Agent Doug", short: "Doug", col: "#3b6ea8", about: "Works for both sides. Has forgotten which is which.", hello: "I’m on your side. Which side is that?", papers: "I have two sets. Which would you like?",
    say: ["I’m one of us. Or one of them. Let me check.", "I’ve handed in my notice twice. Nobody knows where.", "{name}, blink if you’re paying me.", "I agree with {host}. I also disagree with {host}.", "My left half trusts {waiter}.", "Wait, which cloth is this? Right. Carry on."] },
  { id: "dot", name: "Dot Dash", short: "Dot", col: "#c0392f", about: "Heard everything. Told everybody.", hello: "I don’t gossip. I transmit.", papers: "Dot dash dot. That’s a yes in some countries.",
    say: ["I shouldn’t say. So listen closely.", "{name} sighed in code. It was rude.", "I’ve got {host} on line one and {host}’s alibi on line two.", "You didn’t hear it from me. Everybody else did.", "Please hold. I’m judging {waiter}.", "That’s a secret, so I only told the building."] },
];
export const LEADER = { id: "marshal", name: "Field Marshal von Strudel", short: "The Field Marshal", col: "#a5141c" };
export const WHO = { ...Object.fromEntries(CAST.map((c) => [c.id, c])), marshal: LEADER };
/** Someone nobody has taken yet. */
export const spareCast = (gone) => { const l = CAST.filter((c) => !gone.includes(c.id)); return l[Math.floor(Math.random() * l.length)].id; };
/** look: "" (at ease), "shock" or "sly" */
export const face = (id, look = "") => `/brand/dinner/${id}${look ? "-" + look : ""}.webp`;
export const signature = (id) => `/brand/dinner/sig/${id}.svg`;

/** What the portrait on the wall says: he is also at the table, in disguise, and very pleased about it. */
export const PORTRAIT = {
  hello: ["Welcome to my banquet. I am at this table tonight, in disguise. Even I don’t know which one is me."],
  random: ["Sit up straight. I am watching. I am a painting. It’s all I do.", "The one on the left is a spy. Or my left. Or yours.", "I invaded a bakery once. We had to withdraw. It was closed.", "Who tilted me? I am a very important rectangle.", "I have medals for things you have never heard of. Neither have I.", "I ordered roast goose. This is a jelly.", "My hat has its own bedroom."],
  plan: ["Who served that? That was my top secret map!", "Stop reading my plans! They’re private! Page four is a poem!", "That is not a dish! That is the invasion!"],
  order: ["My orders! Finally, somebody at this table can read.", "Another order! Everything is going to plan. My plan, not the ones you’re stealing.", "Excellent. I wrote that one in the bath."],
  danger: ["Three orders! Now make me Waiter and I win. Hypothetically. Whoever I am."],
  smashed: ["You are breaking my good glasses!", "Every vote, more glass. Who is going to sweep this?", "In my day we just did what I said."],
  chaos: ["Three times! Enough! The kitchen will decide!"],
  thrown: ["Out! Into the snow! I hope that wasn’t me."],
};
