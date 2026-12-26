// Most Likely To = The Daily Disgrace: every question with the front page it prints (Kevin 2026-12-26 picked the newspaper).
// A line is: what they're most likely to do | the headline | the line under it | the story.
// {N} = whoever got the most votes, "Ann" or "Ann and Gus" when it's a tie. [misses|miss] = one person | more than one.
// Stories stay in the past tense and never say he or she, so they fit anybody.
const page = (text) => text.trim().split("\n").map((l) => { const [what, head, sub, body] = l.split("|~|").map((s) => s.trim()); return { what, head, sub, body }; });

export const LIKELY = {
  mild: page(`
become famous |~| {N} [is|are] famous! Nobody knows why |~| “I was only buying milk,” [says|say] {N} |~| Crowds gathered outside the shop before breakfast. The milk has since been sold at auction for nine thousand dollars. The cow has hired an agent.
be late to their own wedding |~| {N} [misses|miss] own wedding |~| “Traffic,” [says|say] {N}, from next door |~| Guests waited four hours before starting on the cake. The band went home. {N} arrived at midnight and asked who was getting married.
survive a zombie apocalypse |~| Zombies fear {N} |~| “We just want to be left alone,” groans leader |~| The undead have asked for a fence. Witnesses say {N} chased eleven of them down the high street with a garden rake, shouting about parking.
cry at a film |~| {N} [floods|flood] cinema |~| Lifeboats sent to row G |~| It was a cartoon about a sad turnip. Staff handed out snorkels at the interval. The turnip was fine in the end, but nobody could hear over the sobbing.
win a game show |~| {N} [wins|win] big, [keeps|keep] shouting |~| Host now deaf in one ear |~| The final question was “What is your name?” and it still went to a tie-break. {N} left with a speedboat, a toaster and a warning.
forget where they parked |~| Day nine: {N} still looking for car |~| “It’s definitely grey,” [says|say] {N} |~| Rescue teams have searched four floors and a helipad. Late last night it emerged that {N} came by bus.
adopt ten cats |~| {N} outvoted by own cats |~| New house rules “not up for discussion” |~| The ten cats won the vote by a landslide. {N} may use the sofa on Tuesdays. The curtains could not be reached for comment, or found.
talk their way out of a parking ticket |~| {N} [gets|get] ticket, and officer’s watch |~| “I ended up apologising,” says Officer Daniels |~| The chat lasted six minutes. By the end the officer had cancelled the ticket, washed the car and lent {N} forty dollars.
become a millionaire |~| {N} [makes|make] first million |~| Second million spent on hats |~| Friends who were promised “a little something” each received a signed photo. {N} now [travels|travel] everywhere by llama.
get lost on a hike |~| {N} found after six days, 90 feet from car |~| “I was following the sun,” [says|say] {N} |~| Searchers found a camp, a flag and a small government. {N} had eaten all the snacks in the first ten minutes.
laugh at the wrong moment |~| {N} thrown out of funeral |~| “It was the hat,” [says|say] {N} |~| It began as a cough. By the second hymn {N} had to be carried out by the ushers, one of whom had also started to go.
start a band |~| {N} [starts|start] band. Neighbours [start|start] petition |~| First song called “Is This On?” |~| The debut concert was heard in three towns, none of which wanted it. Every dog in the area has asked for a refund.
eat something off the floor |~| {N} [eats|eat] floor chip in front of everyone |~| “Five second rule,” [says|say] {N}, after a week |~| Scientists have asked to study the chip. It was not {N}’s chip. It was not {N}’s house.
fall asleep first tonight |~| {N} asleep by 8:15 |~| Party “barely noticed” |~| Guests used {N} as a coat stand until midnight. The snoring was mistaken for a truck, and somebody went outside to move it.
run a marathon |~| {N} [finishes|finish] marathon in nine days |~| “I stopped for lunch,” [says|say] {N} |~| Officials had taken down the finish line, so {N} ran through a car wash instead. The medal is in the post. So are the knees.
move to another country on a whim |~| {N} [moves|move] abroad by lunchtime |~| Kettle still warm |~| The decision was made over a sandwich. {N} [speaks|speak] none of the language, but [has|have] already been elected mayor by accident.
win an argument they’re wrong about |~| Earth now flat, [confirms|confirm] {N} |~| Scientists too tired to go on |~| The debate lasted eleven hours. {N} had no facts, no evidence and one very loud voice. Three professors have retrained as florists.
spend all their money in one day |~| {N} [buys|buy] canoe. And another canoe |~| Bank sends flowers |~| It started with a coupon. By sunset {N} owned two canoes, a gong and half a horse. Nobody will say which half.
be a reality TV star |~| {N} voted off own show |~| “I wasn’t here to make friends” |~| Episode one had tears, a fight over yoghurt and a slammed door. Then the cameras arrived.
trip over nothing |~| {N} [falls|fall] over thin air |~| Air “did nothing wrong,” say police |~| Witnesses say the pavement was flat, dry and minding its own business. {N} looked back at it angrily for several minutes.
send a text to the wrong person |~| {N} [texts|text] boss “miss u baby” |~| Boss replies “new phone, who dis” |~| The message had nine hearts and a photo of a sandwich. A meeting has been set for Monday. {N} may bring a lawyer.
burn a salad |~| {N} [sets|set] fire to salad |~| “It said toss it” |~| Four fire engines attended. The cucumber did not make it. {N} [has|have] been asked not to go near the soup.
talk to a dog and ignore its owner |~| {N} [has|have] three-hour chat with dog |~| Owner “still standing there” |~| Topics included walks, ham and who is a good boy. The dog has asked us to say that it was mostly being polite.
be an undercover spy |~| {N} [is|are] a spy, [says|say] {N}, loudly |~| “Tell nobody,” crowd told |~| The secret came out during karaoke. Enemy agents applauded. {N} then handed out business cards marked SPY.
break something and say nothing |~| Vase “was like that,” [claims|claim] {N} |~| Glue found in both pockets |~| Detectives noted a trail of flowers, water and guilt. {N} blamed the cat. The family does not own a cat.
cheat at a board game |~| {N} caught with 14 spare banknotes |~| “They’re from another game” |~| Two hotels fell out of a sleeve and a third was found in a sock. The banker, also {N}, has declined to comment.
become a teacher’s worst nightmare |~| School bans {N} for life |~| Teacher now lives on a boat |~| The report card said only “No.” Forty years of teaching ended with one question about where the sun goes at night.
order food and then want everyone else’s |~| {N} “not hungry,” [eats|eat] nine dinners |~| Table left with one olive |~| It began with a single chip. Witnesses describe a blur of forks. {N} then asked if anybody was getting dessert.
lose their phone while holding it |~| Phone found in {N}’s own hand |~| Used phone’s torch to look for phone |~| The search took two hours and moved a piano. {N} rang the police to report it missing, on it.
get stuck in a children’s playground |~| {N} freed from baby swing |~| Butter used. A lot of butter |~| Firefighters called it the easiest rescue of the week and the hardest not to film. A four-year-old had been waiting for a go since noon.
`),
  spicy: page(`
text an ex tonight |~| {N} [texts|text] ex: “u up?” |~| Ex was up. Ex was laughing |~| It was sent at 1:14 a.m., deleted at 1:15 and screenshotted at 1:14 and a half. Friends had hidden the phone. {N} borrowed a stranger’s.
get kicked out of a bar |~| {N} thrown out of bar. Twice |~| Came back in wearing a moustache |~| The first time was for singing. The second was for singing about the first time. The moustache has been kept as evidence.
lie about where they are |~| “Five minutes away,” [says|say] {N}, from bath |~| Splashing heard on call |~| Asked about the noise, {N} said it was raining. Asked about the rubber duck, {N} hung up.
have a secret social media account |~| {N} unmasked as @SpicyBadger88 |~| Nine followers in shock |~| The account had 400 photos of the same sandwich and strong opinions about the neighbours. The neighbours were six of the followers.
go on three dates in one weekend |~| {N} [books|book] three dates, one table |~| Waiter “doing his best” |~| All went well until the starters met. The dates got on beautifully and have since gone on holiday together. {N} paid.
start drama at a wedding |~| {N} [objects|object]. To the cake |~| Bride “knew this would happen” |~| The vicar only asked out of habit. Eleven minutes later there was icing on the ceiling and an uncle in the pond.
forget someone’s name mid-conversation |~| {N} [calls|call] own mother “mate” |~| “And you are?” |~| The chat was going well until somebody else joined and needed introducing. {N} faked a coughing fit and climbed out of a window.
dance on a table |~| Table collapses under {N} |~| Table was “very brave” |~| The crowd roared. The table did not. {N} finished the routine on the floor, claimed it was part of the show, and bowed.
end up in the group chat for the wrong reasons |~| Group chat renamed “{N}, Why” |~| 312 unread messages |~| It began with one photo. By morning there were stickers, a poll and a T-shirt. {N} left the chat and was added straight back.
have the worst browser history |~| {N}’s laptop thrown into sea |~| Friends acted “as agreed” |~| Among the searches: “is it normal,” “how to look normal” and “moustache for elbow.” The sea has asked for it to be taken back.
flirt their way to the front of a queue |~| {N} [winks|wink] way to front of line |~| It was the line for the toilet |~| Six people stepped aside. One fainted. {N} blew a kiss at the door, which was locked.
lose their shoes on a night out |~| {N} home safe. Shoes still out |~| Left one seen dancing at 4 a.m. |~| {N} arrived home in two pizza boxes. The shoes are said to be having a lovely time and may not come back.
get a tattoo they regret |~| {N}’s new tattoo spelled wrong |~| “No Regerts” |~| It was meant to say something deep. It is also upside down. The artist, who was on his first day, called it “nearly.”
kiss someone at the office party |~| {N} caught kissing in stationery cupboard |~| Printer saw everything |~| The printer then printed everything, forty copies, both sides. Staff call it the most useful it has ever been.
drunk-order something ridiculous online |~| Alpaca arrives for {N} |~| “Rated five stars,” [says|say] {N}, weeping |~| The order was placed at 2 a.m. with next-day delivery. The alpaca is called Gary and has already taken the good chair.
look up an ex’s new partner online |~| {N} [likes|like] photo from 2014 |~| Thumb “slipped” |~| It took three hours to scroll back that far and one second to ruin it. {N} [has|have] moved to a cave with no signal.
fake being sick to skip work |~| “Ill” {N} spotted on roller coaster |~| Boss was in the seat behind |~| The voicemail had coughing, sneezing and, in the background, a brass band. {N} bought the photo.
cry in the toilets at a party |~| {N} [makes|make] eleven best friends in toilets |~| Nobody got any names |~| It started with one tear and a borrowed tissue. By midnight they had a group hug, a secret handshake and plans for a holiday in Spain.
sing karaoke and refuse to stop |~| {N} [enters|enter] hour six of karaoke |~| Staff unplugged it at hour two |~| Nobody had the heart to say. The final number was a slow one, with eye contact. Three people have been offered counselling.
leave a party without saying goodbye |~| {N} [vanishes|vanish] from party in puff of dip |~| Window open, sausage rolls gone |~| Last seen telling everyone “I’ll get the next round.” Police say the escape was planned for days and included a rope.
tell a secret within five minutes |~| {N} told secret at 9:00. Whole town knew by 9:04 |~| “I only told one person,” [says|say] {N}. “Each” |~| It has been in the church newsletter, on the side of a bus and, at noon, read out by a pilot.
flirt with a bartender for free drinks |~| {N} [flirts|flirt] for free drink, [gets|get] tap water |~| Bartender “heard it all before” |~| The wink took a run-up. {N} left a phone number on a napkin, which was used to mop up the water.
`),
  wild: page(`
marry someone they just met |~| {N} [marries|marry] stranger from bus stop |~| Bus also invited |~| They met at noon, were engaged by ten past and wed by two. The number 42 was best man and gave a moving speech.
have a secret tattoo |~| {N}’s secret tattoo seen by whole beach |~| “It was a very big wave” |~| It is a badger. It is winking. Lifeguards have asked not to be told where the tail goes.
get a holiday romance |~| {N} [finds|find] love at buffet |~| Eyes met over the prawns |~| It lasted seven days, all inclusive. There were tears at the airport, mostly about the baggage limit.
be the worst kisser |~| {N}’s kiss compared to car wash |~| Towel offered |~| One survivor spoke of “a lot of chin.” Another only made the noise. A training course has been set up by worried friends.
go skinny dipping |~| Naked {N} [startles|startle] ducks |~| Ducks “will never forget it” |~| It was dark, it was freezing and it was the town hall fountain. Clothes were later found on a statue, who wore them better.
wake up somewhere they don’t recognise |~| {N} [wakes|wake] up in Belgium |~| Went out for milk |~| There was a traffic cone, a sombrero and a hen. Only the hen would talk to police. {N} still [doesn’t|don’t] have the milk.
slide into a celebrity’s messages |~| {N} blocked by entire film cast |~| “Hey” sent 46 times |~| The 47th was a voice note, sung. One reply was received, from a lawyer, and {N} [has|have] had it framed.
date two people at once |~| {N}’s two dates compare notes |~| Same poem. Same restaurant. Same coat |~| A spreadsheet was found, colour-coded. The two are now in business together and the spreadsheet is on sale for $4.99.
have a one-night stand and forget the name |~| {N} [says|say] goodbye to “you” |~| Checked the post for clues |~| {N} tried “So how do you spell it?” The answer was “B, O, B.” Breakfast was quiet after that.
send a naughty photo to the family group chat |~| Grandma replies to {N}’s photo |~| “Put a jumper on” |~| It was up for nine seconds. Eleven relatives had seen it, and one uncle had asked about the wallpaper.
get caught in the act |~| {N} caught at it by window cleaner |~| Window now very clean |~| He was up there forty minutes. He has given it three stars and says the curtains would be a good idea.
flirt with a friend’s parent |~| {N} [calls|call] friend’s mum “lovely” nine times |~| Friend “moving out” |~| It started with praise for the lasagne. By dessert there was winking. Dad, also there, was called “a silver fox.”
end up in handcuffs |~| {N} in handcuffs. Key in sea |~| “Not what it looks like” |~| Firefighters say it was exactly what it looks like. {N} went to work on Monday with a bedpost.
have a drawer nobody should open |~| Moving men open {N}’s drawer |~| One has taken up religion |~| It was marked PRIVATE, then TAXES, then SPIDERS. The other man is said to be smiling, but will not say why.
make out with someone for a dare |~| {N} [kisses|kiss] on dare, [forgets|forget] to stop |~| Dare was “eat a lemon” |~| Friends counted to ten, then to two hundred, then went to get chips. The lemon is still on the table.
get thrown out of a strip club |~| {N} thrown out for joining in |~| Earned eleven dollars |~| The routine featured a mop and somebody’s hat. The dancers gave it a seven. Management gave it a lifetime ban.
use a terrible chat-up line and have it work |~| “Are you a parking ticket?” works for {N} |~| Experts “horrified” |~| The bar went silent. Then came a laugh and a phone number. Scientists have asked everyone else not to try this.
have a wild past they never mention |~| {N}’s past found in loft |~| Three passports, one feather boa |~| There were also a trophy marked “Biggest,” with no more details, and a thank-you card from a circus.
be on a first date and invite the ex |~| {N}’s ex turns up to first date |~| “I thought you’d get on” |~| They did. They have so much in common, mainly {N}. The bill was split two ways and {N} [was|were] neither of them.
flash the neighbours by accident |~| {N} [gives|give] neighbours full show |~| Third time this week |~| {N} said the curtains were closed. The curtains say otherwise. Number 9 has put out folding chairs.
`),
};

/** A story with the names put in: one person or a tie. */
export function printed(story, names) {
  const N = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0], many = names.length > 1;
  const set = (s) => s.replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, one, more) => (many ? more : one)).replaceAll("{N}", () => N);
  return { what: story.what, head: set(story.head), sub: set(story.sub), body: set(story.body) };
}
