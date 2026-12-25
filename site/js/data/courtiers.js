// The eight at court in Outrank: The Empty Throne (Kevin 2026-12-25). Everybody picks one and is that character all game.
// Only a poker chip with a face, a hat and a prop: no bodies, no hands. id = the pictures in /brand/outrank and the lines below,
// col = their courtiers' colour (the order matters: it is the order of the columns in pieces.webp), mum = their mumble (lib/samples.js) and its speed.
export const COURTIERS = [
  { id: "mumsy", name: "Queen Mumsy", short: "Mumsy", col: "#8e3fb0", hello: "I’m not grieving. I’m redecorating.", mum: "mum-fondue" },
  { id: "timothy", name: "Prince Timothy", short: "Timothy", col: "#e08a1e", hello: "The crown fits. Nearly.", mum: "mum-gouda" },
  { id: "clank", name: "Sir Clanksalot", short: "Sir Clanksalot", col: "#7d8b9c", hello: "Brave. Loud. Rusting.", mum: "mum-buck" },
  { id: "prunella", name: "Duchess Prunella", short: "the Duchess", col: "#2f9a58", hello: "I have outlived nine husbands. I can outlive a buffet.", mum: "mum-olga" },
  { id: "backstab", name: "Lord Backstab", short: "Backstab", col: "#3a3f58", hello: "It’s pronounced Bax-tub.", mum: "mum-wigglesworth" },
  { id: "fumbles", name: "Fumbles the Fool", short: "Fumbles", col: "#d8324a", hello: "I’ve heard everything. I’ve told everyone.", mum: "mum-churro" },
  { id: "keith", name: "Keith the Wizard", short: "Keith", col: "#2f6bd0", hello: "I foresaw all of this. I should have said something.", mum: "mum-dregs" },
  { id: "crumb", name: "Mrs Crumb", short: "Mrs Crumb", col: "#c9a23a", hello: "Nobody told me to peel the grape.", mum: "mum-baguette" },
];
export const WHO = Object.fromEntries(COURTIERS.map((c, i) => [c.id, { ...c, i }]));
/** Somebody nobody has picked yet. */
export const spareWho = (taken) => { const free = COURTIERS.filter((c) => !taken.includes(c.id)); return free[Math.floor(Math.random() * free.length)].id; };

// What they say. {rival} = the player on the other end of it. One deck per moment, no repeats until it runs out.
export const COURT_LINES = {
  mumsy: {
    win: ["Do mind the stairs, {rival}. There are ninety of them.", "I’ve fired better people before breakfast.", "Take that one away. It clashes with the curtains."],
    lose: ["I never liked that one. Send flowers. Cheap ones.", "How dare you. I’d only just learned his name.", "That’s quite all right. I have the receipt."],
    maid: ["The maid did it? Give her Tuesday off.", "Never argue with whoever washes your pants.", "She found his diary. Page nine was enough."],
    sit: ["Ooh, it’s still warm. Horrid. I’ll take it.", "This chair needs a cushion and I need a kingdom.", "I’ve been sitting next to this thing for forty years."],
    off: ["I was getting up anyway.", "You’ve dented my dignity and my hair.", "That chair was in the family. My family."],
    tie: ["Well, that’s two fewer for dinner.", "How embarrassing for everyone but me.", "Neither of them could dance either."],
    champ: ["Long live me. I plan to.", "First law: nobody mentions the grape.", "I’d like to thank Gerald, for chewing badly."],
    beaten: ["The dungeon? In these curls?", "I’ll need a bigger cell. The hair has its own room.", "Gerald would have hated this. That’s something."] },
  timothy: {
    win: ["Mummy, I did one!", "I read about that move in a pop-up book.", "Ha! Who can’t tie their laces now, {rival}?"],
    lose: ["That’s not fair, I wasn’t looking!", "I’m telling. I don’t know who, but I’m telling.", "He was my favourite. He knew where the biscuits were."],
    maid: ["She used to cut my crusts off. Now look at her go.", "The maid knows about the frog. Everybody be nice.", "I KNEW it wasn’t the ghost that tidied up."],
    sit: ["My feet don’t reach the floor. I don’t have feet!", "It spins! No. It doesn’t. But it could.", "I’m the king! Can I stay up late?"],
    off: ["I had it first!", "But I’d only just warmed it up.", "You pushed! Everybody saw the pushing!"],
    tie: ["Can they both have a sticker?", "Oh. Is it bedtime for them?", "They bumped heads. I do that."],
    champ: ["New law: every day is my birthday. Except grapes.", "I’m going to make a pony the Prime Minister.", "Told you it fits. Nearly."],
    beaten: ["Is there a night light in the dungeon?", "I didn’t want to be king anyway. I wanted a boat.", "Does the dungeon have a gift shop?"] },
  clank: {
    win: ["VICTORY! Sorry. It echoes in here.", "Have at you, {rival}! And have it back to me by Friday.", "My visor was shut. Did I win?"],
    lose: ["A flesh wound! Well. A tin wound.", "He died as he lived. Squeaking.", "I shall avenge him! Which one was he?"],
    maid: ["Beaten by a duster! The bravest weapon of all.", "I fear no dragon. I fear that maid.", "She oils my hinges. I say nothing."],
    sit: ["I have sat! And I may be stuck.", "Somebody fetch a crowbar. And a crown.", "The throne is mine! The squeaking is also mine."],
    off: ["I fell off with HONOUR.", "That was me, going down the stairs. All of them.", "I’d get up, but I’ve rusted in this position."],
    tie: ["A noble draw! Both of them flat on their backs.", "They charged. They met. They clanged.", "Splendid. Nobody won. That’s what wars are for."],
    champ: ["King Clanksalot! It’s on my helmet now.", "I hereby declare war on rain.", "My first act: a longer ladder for the short horse."],
    beaten: ["The dungeon’s damp! I’ll be a teapot by spring.", "Defeated! But very shiny.", "I’ve guarded that dungeon. The soup is a warning."] },
  prunella: {
    win: ["Charming, {rival}. You’d have made a lovely tenth.", "Black suits me, {rival}. You’ll be seeing a lot of it.", "I sent a wreath this morning. I like to be early."],
    lose: ["I’ve buried better.", "Pity. He was next in the will. Mine, not his.", "Careful, darling. I remember faces."],
    maid: ["She’s poured my tea for years. I always let her sip first.", "Never trust a quiet girl with keys.", "I’d hire her, but I like living."],
    sit: ["Finally, a seat that won’t die on me.", "It’s a little firm. So was husband number four.", "I wore this hat so you’d all have a target."],
    off: ["You’ll regret that. They generally do.", "I’ve been thrown out of better chairs.", "I’ll just write your name down. In the usual book."],
    tie: ["Two funerals. I’ll need the other hat.", "How efficient.", "I knew them both. Briefly."],
    champ: ["Queen Prunella. Do try the soup.", "I’ll rule for life. I’m very good at outliving.", "You may all kiss the hat."],
    beaten: ["A dungeon? Again? I had it repainted last time.", "I give the new one until Thursday.", "Lock the door, darling. For your sake."] },
  backstab: {
    win: ["Nothing personal, {rival}. It’s simply who I am.", "{rival} turned round. It’s practically an invitation.", "I shook on it. I also crossed something."],
    lose: ["I was going to betray him anyway.", "Interesting. Somebody else can do it too.", "I’m not angry. I’m taking notes."],
    maid: ["She has read my letters. ALL my letters. Excuse me.", "I offered her money. She offered me silence. For now.", "Even I say good morning to the maid."],
    sit: ["I’ve only ever stood behind this chair. Holding something.", "Lovely view. I can see everybody’s back.", "I’m on the throne. Nobody stand behind me."],
    off: ["From behind? Honestly. I’m almost proud.", "Et tu, {rival}?", "That was my move. I invented that move."],
    tie: ["They trusted each other. Adorable.", "I told each of them the other one was asleep.", "Two birds. I didn’t even need a stone."],
    champ: ["I promise to be honest from now on. There goes the first one.", "It’s pronounced ‘Your Majesty’.", "I’d like to thank everybody who turned round."],
    beaten: ["I demand a cell against the wall.", "I have a plan. It involves all of your backs.", "Bax-tub. It’s on the cell door wrong as well."] },
  fumbles: {
    win: ["Knock knock, {rival}. Who’s there? Nobody now!", "That’s what I call a punch line.", "I was juggling and {rival} got in the way."],
    lose: ["He was my straight man. Now he’s my flat man.", "Tough crowd. Really tough. They hit people.", "I laugh so I don’t cry. Also, I’m paid to."],
    maid: ["The maid’s got better material than I have.", "She swept him off his feet. He hasn’t got any!", "A king, a maid and a mop walk into a bar. Only two walk out."],
    sit: ["A fool on the throne! Just like last time.", "Is this seat taken? It is now.", "Bring me a cushion. No, the one that makes the noise."],
    off: ["I’ve been booed off, but never thrown.", "That’s the biggest laugh I’ve had all year.", "Was it the cushion? It was the cushion."],
    tie: ["Boom, boom! That’s one each.", "They fell for each other.", "I’ve seen better double acts."],
    champ: ["I’m the king! No, really. Why’s nobody laughing?", "Every joke is funny now. It’s the law.", "From fool to rule. I’ve been saving that one."],
    beaten: ["At last, a captive audience.", "I’m here all week. And every other week. For life.", "The dungeon? I’ve played worse rooms."] },
  keith: {
    win: ["Abracada... oh, gone already. Good.", "The stars told me to hit you, {rival}. Quite hard.", "I foresaw that. I was as surprised as you were."],
    lose: ["I foresaw that. I was hoping I’d foreseen it wrong.", "Bother. I turned the wrong one invisible.", "He’ll be back as a newt. They usually are."],
    maid: ["No spell can stop her. I’ve tried. She dusted it.", "She found my crystal ball. She’s seen my browsing.", "That mop is more magic than my staff."],
    sit: ["Ah. The chair from the prophecy. I thought it would be bigger.", "I shall rule wisely. Has anyone seen my glasses?", "My beard’s caught in the armrest. Nobody panic."],
    off: ["You shall not... oh, you have.", "I meant to vanish. I meant to vanish UPWARDS.", "That wasn’t in the tea leaves. It was in the biscuits."],
    tie: ["They have cancelled each other out. That’s maths.", "Balance is restored. The carpet isn’t.", "Two prophecies, one tile. It happens."],
    champ: ["King Keith! The prophecy said Kenneth. Close enough.", "I decree a second breakfast. It is written. I just wrote it.", "I saw this coming. I even wore the hat."],
    beaten: ["I could magic us out. I left my wand in my other beard.", "I foresaw the dungeon. I packed a sandwich.", "The door’s locked. My unlocking spell only does jam jars."] },
  crumb: {
    win: ["That’s you toasted, {rival}. Lightly buttered.", "That’s what you get for skipping pudding.", "Out of my kitchen. This is all my kitchen."],
    lose: ["Well, that’s one less for supper.", "He never did finish his greens.", "Ooh, you’ll be getting the burnt bit tonight."],
    maid: ["That’s my Doris! She’s got a key to everything.", "We girls downstairs hear it all, dear.", "I’d have used the rolling pin, but a mop’s fine."],
    sit: ["I’ve been on my feet all... I haven’t got feet. Lovely sit down, though.", "Somebody mind the oven. I’m ruling.", "Ooh, there’s crumbs down here. No relation."],
    off: ["Right. No pie for you. Ever.", "I’d just got comfy!", "You’ll want to check your soup, dear."],
    tie: ["Too many cooks. I always say.", "That’s a proper scrambled mess.", "Two eggs, one pan."],
    champ: ["Queen Crumb! Wipe your shoes.", "First law: everybody chews.", "I only came up to collect the plates."],
    beaten: ["I’ve seen the dungeon kitchen. I’m not eating that.", "I’ll have a pie on by six. Pass me the bucket. No, the other one.", "Fine. But who’s going to do your breakfast, then?"] },
};
