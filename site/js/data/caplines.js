// Capitalism: the Banker's lines (Kevin approved 2026-12-07). LINES = moments (key -> when + lines), PROP = the first-landing
// line for each street and Big. Tokens: {name} {owner} {other} {street} {district} {amount}. Source: games-room/capitalism/banker/lines.
export const LINES = {
 "rent_pay": {
  "when": "Pays rent over $100K",
  "lines": [
   "Pay up, peasant. {owner} needs a fourth holiday home.",
   "{name}, that's not rent. That's tribute.",
   "{amount} for one night on {street}? Should've slept in your car. Oh wait, you sold it.",
   "Don't think of it as losing {amount}. Think of it as funding {owner}'s second yacht.",
   "{owner} thanks you for your contribution to the trickle-down economy. Nothing will trickle down.",
   "{name} just paid {owner}'s mortgage. And their kids' school fees. And the nanny.",
   "Rent's due, {name}. Feelings aren't legal tender.",
   "The landlord is a parasite? Bold words from someone who can't afford {street}.",
   "{name}, consider this a donation to the {owner} Foundation for Not Paying Tax.",
   "That's {amount} you'll never see again, {name}. Much like your self-respect.",
   "Hand it over, {name}. {owner}'s horse needs new shoes. Gold ones.",
   "{name} pays {owner}. The circle of life, if the circle was a noose.",
   "Rent's gone up, {name}. Why? Because {owner} can.",
   "{owner} is very sorry, {name}. That's a lie. {owner} is thrilled.",
   "{amount}. For {street}. The carpet's not even included.",
   "{name}, you could've bought a house for that. Not here, obviously.",
   "Every dollar you pay {owner} is a dollar you'll never pay me. I'm devastated.",
   "Smile, {name}. You're part of {owner}'s retirement plan now.",
   "Ouch, {name}. That's going to leave a mark. On your credit score.",
   "The rent is too damn high, {name}. Good.",
   "{name} paid {amount}. {owner} didn't even look up from their phone.",
   "Think of {owner} as a landlord. Now think of them as a vampire. Same thing.",
   "{name}, the deposit's non-refundable. So is the rent. So is your soul.",
   "{name}, {owner} says thanks. Well, {owner}'s accountant does.",
   "That rent payment just became {owner}'s weekend in Monaco.",
   "{name}, you're not a tenant. You're a revenue stream.",
   "{amount}? On {street}? The mould alone should cost less.",
   "Pay up, {name}. The landlord's tears are very expensive to maintain."
  ]
 },
 "rent_collect": {
  "when": "Collects a big rent",
  "lines": [
   "{owner} didn't work for that. That's what makes it so beautiful.",
   "Passive income, {owner}. Active misery for everyone else.",
   "Another day, another peasant. Well done, {owner}.",
   "{owner} is now earning more asleep than {name} does awake.",
   "{owner}, you're not greedy. You're 'market-driven'.",
   "Another cheque for {owner}. Some people work. Some people own.",
   "{owner} has earned {amount} by existing. Incredible stuff.",
   "Ka-ching, {owner}. That's the sound of someone else's misery.",
   "{owner} collects. {name} weeps. Business as usual.",
   "{owner}, put that in the offshore account. You know the one.",
   "Lovely work, {owner}. The tenants hate you, which means you're doing it right.",
   "{owner}'s portfolio grows. So does the queue at the food bank.",
   "{owner} just got paid for owning dirt. Glorious.",
   "Money for nothing, {owner}. The dream of every heir.",
   "{owner} grows richer while you sleep. And while you cry.",
   "Thank you for your service, {name}. {owner} won't remember your name.",
   "{owner} cashes in. The rent was always the point."
  ]
 },
 "bust": {
  "when": "Goes bust (full screen)",
  "lines": [
   "Don't cry, {name}. Poverty builds character. Or so I'm told.",
   "{name} is out. Thoughts and prayers. Mostly prayers. Actually, neither.",
   "Bankrupt. On the bright side, {name}, you're finally relatable.",
   "{name} has been liquidated. Like an asset. Because that's all you were.",
   "Goodbye, {name}. Your streets are mine now. Your dignity was never on the table.",
   "{name} has gone bust. I'd offer a bailout, but you're not a bank.",
   "Rest in poverty, {name}. You'll be missed by absolutely no creditors.",
   "Another one bites the dust. And the dust is all {name} can afford now.",
   "{name} is bankrupt. Don't worry, there's always crypto.",
   "And just like that, {name} is a cautionary tale.",
   "{name} has left the game. Security will escort them off the premises.",
   "Bankrupt, {name}. Have you considered marrying rich? It worked for me.",
   "Well, {name}, at least you'll never have to pay rent again. Because you'll be living in a box.",
   "{name}'s empire has crumbled. It was more of a shed, honestly.",
   "Out you go, {name}. Leave the chip. It's worth more than you.",
   "{name}, you've gone from player to spectator. Much like the working class.",
   "We'll name a homeless shelter after you, {name}. Then sell it to developers.",
   "{name} is broke. In this economy? Shocking. Not really.",
   "The free market has spoken, {name}. It said 'get out'.",
   "{name}, you weren't too big to fail. You were too small to matter.",
   "Insolvent, {name}. Such an elegant word for 'skint'.",
   "Bye, {name}. Don't let the door hit your empty wallet on the way out.",
   "{name}'s assets have been seized. I'll be taking the chip. And the chair.",
   "{name} is out. Their chip will be melted down for my cufflinks.",
   "Game over, {name}. Have you tried an unpaid internship?",
   "{name} has gone under. Like the Titanic, but with less dignity.",
   "Broke, {name}. In Greedwich we call that 'gone to live with your parents'.",
   "{name}, you can't spell bankrupt without 'bank'. And I'm laughing."
  ]
 },
 "audit": {
  "when": "Sent to Under Audit (full screen)",
  "lines": [
   "When I hide money it's tax planning. When you do it, it's prison.",
   "Under Audit, {name}. You forgot the golden rule: always bribe before you hide.",
   "{name}, the taxman would like a word. Several, actually. Mostly 'fraud'.",
   "Amateur hour, {name}. Real crooks have accountants.",
   "{name}'s off to Under Audit. Should've donated to the right campaign.",
   "The rules are for the poor, {name}. And right now, that's you.",
   "Caught red-handed. Next time, try being rich enough to be above the law.",
   "{name}, the auditors would like to see your receipts. All of them. Since birth.",
   "Under Audit. Don't worry, {name}, they only check the poor ones.",
   "{name}, you should have hidden it in a trust. Like a grown-up.",
   "Off you pop, {name}. Your accountant has already left the country.",
   "{name} is under investigation. Say nothing. Deny everything. Blame the intern.",
   "The tax office called, {name}. They want their money. And your firstborn.",
   "{name}, you're being audited. I'm being knighted. Life's funny like that.",
   "A paper trail, {name}? Amateur. Real money leaves no footprints.",
   "{name}'s been flagged. Probably for being too poor to know better.",
   "Sit tight, {name}. The audit will take three to five years. Or one roll of a double.",
   "Ooh, {name}, you're in trouble. Have you tried crying in a nice suit?",
   "{name}, the rules are simple: steal a little, go to jail. Steal a lot, go to Davos.",
   "{name}, please hold. Your call is important to the tax office. Very important.",
   "Under Audit, {name}. Should've incorporated in a tax haven. Rookie.",
   "The auditors are here, {name}. Hide the receipts. Too late.",
   "{name}, the system is rigged. Just not in your favour.",
   "Audited, {name}. The rich get loopholes, you get paperwork."
  ]
 },
 "audit_out": {
  "when": "Gets out of Under Audit",
  "lines": [
   "{name} lawyered up. Justice, like everything else, is for sale.",
   "Released on a technicality. The technicality was money.",
   "{name} is free. The system works, as long as you pay it.",
   "{name} paid the lawyer. The lawyer paid the judge. Everyone's happy.",
   "Free at last, {name}. Your legal fees will haunt your grandchildren.",
   "{name} rolled a double. The court calls it 'luck'. I call it 'suspicious'.",
   "Charges dropped. Funny how that happens when the cheque clears.",
   "{name} walks free. Innocent until proven poor.",
   "Out on bail, {name}. Do try to commit your next crime more expensively.",
   "{name} is free. The lawyer's new boat is called 'Your Case'.",
   "Acquitted, {name}. Money talks, and the judge was listening.",
   "{name} walks. Somewhere, a public defender sighs.",
   "Case closed, {name}. The evidence was very affordable to lose.",
   "{name}'s out. Crime pays, but lawyers pay better."
  ]
 },
 "payday": {
  "when": "Passes Payday",
  "lines": [
   "$200K for doing f*ck all. Congratulations, you're management now.",
   "Payday, {name}. Don't spend it all on rent. Actually, do. That's the point.",
   "Here's your wage, {name}. Adjusted for inflation, it's worth slightly less than an insult.",
   "{name} collects $200K. That's roughly one CEO's lunch.",
   "Another lap of the rat race, {name}. Here's your cheese.",
   "Payday! Enjoy it, {name}. {owner} will have it by Tuesday.",
   "Payday, {name}. Here's $200K. I've already spent it for you.",
   "$200K, {name}. That's almost a deposit on a garage in Old Money Hill.",
   "Your salary has arrived, {name}. Your landlord says thanks.",
   "{name} gets paid. The economy holds its breath. Nothing happens.",
   "Payday! The one day a lap you feel rich, {name}. Enjoy the next four seconds.",
   "Here you go, {name}. Don't call it a handout. Call it a 'performance bonus'.",
   "$200K for walking in a circle, {name}. Just like a real job.",
   "{name}, you've earned this. Well, no. But here it is anyway.",
   "That's your wage, {name}. Mine was $200 million. For the same lap.",
   "Payday, {name}. Remember, money can't buy happiness. But it can buy {street}.",
   "Another lap, another paycheque, another step closer to the grave, {name}.",
   "Payday, {name}. Feel that? That's the brief sensation of solvency.",
   "Here's $200K, {name}. Pretend you earned it.",
   "Payday! {name}, try to keep it longer than one lap this time.",
   "Your pay rise has been denied, {name}. Here's the usual.",
   "$200K, {name}. Mine came with a bonus. Yours comes with rent."
  ]
 },
 "haven": {
  "when": "Lands on Tax Haven",
  "lines": [
   "Welcome to Tax Haven, {name}. Sun, sand and absolutely no questions.",
   "{name} has discovered offshore banking. I've never been prouder.",
   "Taxes are for people without a beach house. Grab the pot, {name}.",
   "{name} scoops the pot. It's not stealing if it's in the Caribbean.",
   "Tax Haven, {name}. Where the money goes to get a tan.",
   "{name} is offshore now. Please speak to them only through their lawyer.",
   "Sunshine, cocktails and zero accountability. Enjoy, {name}.",
   "{name}, sign here, here and here. Don't read it. Nobody reads it.",
   "Hide it, {name}. The government's got enough. Well, it hasn't, but who cares.",
   "{name} found the pot. Finders keepers, taxpayers weepers.",
   "Welcome to paradise, {name}. Population: eleven billionaires and a parrot.",
   "Tax Haven, {name}. The beach is private. So is the bank account.",
   "{name} is sunning themselves while the public purse goes dry.",
   "Offshore, {name}. Where money goes to avoid responsibility.",
   "{name}, the island has more shell companies than shells.",
   "Paradise found, {name}. Taxes lost."
  ]
 },
 "bribe": {
  "when": "Lands on Bribe City Hall",
  "lines": [
   "Laws are just prices you haven't paid yet, {name}.",
   "The mayor sends his regards, {name}. And his account number.",
   "That's not a bribe, {name}. That's a 'consultancy fee'.",
   "Democracy in action. And by action I mean cash in an envelope.",
   "Pay the council, {name}, and suddenly that zoning problem disappears.",
   "{name}, the councillor says your planning permission has been 'expedited'.",
   "A brown envelope, {name}? How retro. I prefer wire transfers.",
   "{name} bribed City Hall. In other news, water is wet.",
   "Corruption is such an ugly word, {name}. We prefer 'lobbying'.",
   "Pay up, {name}. The mayor's mistress needs a new car.",
   "{name}, you've just made a 'campaign contribution'. Congratulations, you own a politician.",
   "City Hall thanks you for your generosity, {name}. They'll forget all about that 'incident'.",
   "{name}, every man has his price. Turns out the mayor's is quite reasonable.",
   "{name}, that envelope is very thick. The mayor approves.",
   "Bribe accepted, {name}. Your parking tickets have been 'lost'.",
   "{name} greased the wheels. City Hall runs smoothly now.",
   "Corruption, {name}? No, no. Relationship building.",
   "{name}, you've bought a councillor. Keep the receipt. Actually, don't."
  ]
 },
 "tax": {
  "when": "Stealth Tax or Divorce Settlement",
  "lines": [
   "Stealth Tax, {name}. You won't notice it. Much like your savings.",
   "Divorce Settlement. Turns out love does have a price, {name}. It's 10%.",
   "{name}'s ex just bought a jet ski. With {name}'s money.",
   "Taxes are the price of civilisation, {name}. I wouldn't know. I don't pay them.",
   "Stealth Tax, {name}. It was in the fine print. Right next to 'sucker'.",
   "{name}, your marriage was a merger. This is the hostile breakup.",
   "Divorce Settlement, {name}. They got the house, the dog and 10% of your dignity.",
   "Tax time, {name}. Pay up like the little people do.",
   "{name}, the taxman cometh. And he's brought a calculator.",
   "Only the poor pay full tax, {name}. So, you.",
   "{name}, you've been divorced. Should've signed a prenup. Love is for amateurs.",
   "That's {amount} gone, {name}. Spent on roads you'll never afford to drive on.",
   "Tax, {name}. The one bill the rich don't pay.",
   "{name}, the government thanks you. And spends it on a bridge to nowhere.",
   "Pay your taxes, {name}. Somebody has to. It's never me.",
   "Divorce, {name}? At least you kept the board game.",
   "{name}, Stealth Tax: you'll feel it next lap."
  ]
 },
 "buy": {
  "when": "Buys a street",
  "lines": [
   "{name} bought {street}. Somewhere a family of four just got a rent increase.",
   "Congratulations on your new slum, {name}.",
   "{name} is a landlord now. Please update your personality accordingly.",
   "{street} belongs to {name}. The residents have been informed. By eviction notice.",
   "Buy land, {name}. They're not making any more of it. I made sure of that.",
   "{name} owns {street}. Quick, raise the rent before anyone notices.",
   "Property, {name}! The only investment that lets you ruin lives passively.",
   "{street} has a new owner. The old residents have a new address: the gutter.",
   "{name} bought {street}. Mostly for the tax write-off.",
   "A savvy purchase, {name}. Or a desperate one. Hard to tell with you.",
   "{name} has joined the landed gentry. Please practise your sneer.",
   "Welcome to the property ladder, {name}. Now pull it up behind you.",
   "{street}, sold to {name}. The paint's peeling but the profits won't be.",
   "{name}, you now own {street}. Please choose your villain monologue.",
   "Lovely bit of real estate, {name}. Shame about the neighbours. Evict them.",
   "{name} bought {street}. A new kingdom. Mostly potholes.",
   "Property acquired, {name}. Now go and feel superior.",
   "{name} owns {street}. Rent hikes in three, two, one.",
   "Bought, {name}. Owning things is the only personality you need.",
   "{street} has been privatised by {name}. As is tradition."
  ]
 },
 "pass_buy": {
  "when": "Passes on buying (goes to Bidding War)",
  "lines": [
   "Too poor for {street}, {name}? Let's see who isn't.",
   "{name} said no. To the auction, you vultures.",
   "Hesitation is for the working class, {name}.",
   "{name} can't afford {street}? I'm shocked. I'm not.",
   "Window shopping, {name}? This isn't a mall. It's a bloodbath.",
   "{name} passed. Up for grabs, you greedy animals.",
   "Cold feet, {name}? Or just cold, because you can't afford heating?",
   "Let the bidding begin. May the richest bastard win.",
   "{name} passes. Commitment issues, financial and otherwise.",
   "No? Fine. Let the rich fight over it.",
   "{name} walks away. Into poverty, mostly.",
   "Not today, {name}? The vultures thank you.",
   "{street} goes to auction. Bring your chequebooks and your worst instincts."
  ]
 },
 "auction_win": {
  "when": "Wins a Bidding War",
  "lines": [
   "Sold, to {name}, for far more than it's worth. Just like a real property market.",
   "{name} overpaid. Beautifully. That's how bubbles are born.",
   "Going, going, gone. Like {name}'s common sense.",
   "{name} wins {street}. Was it worth it? Doesn't matter. Winning is the point.",
   "{name} wins the bidding war. And loses all sense of value.",
   "Sold! {name} paid {amount}. That's what we in the business call 'a mug'.",
   "{name} won. The real winner is inflation.",
   "Congratulations, {name}. You've overpaid for a street with a pawnshop on it.",
   "Bidding wars bring out the worst in people. Well done, {name}. You were the worst.",
   "{name} takes {street}. Somewhere, an estate agent just climaxed.",
   "{name} wins {street}. Paid in full. Paid in pride.",
   "Hammer down! {name} owns it. And overpaid by roughly a kidney.",
   "{name}, nothing says confidence like wildly overbidding.",
   "Sold to the greediest bidder. Well played, {name}.",
   "{name} bought it. The losing bidders are already plotting."
  ]
 },
 "pledge": {
  "when": "Pledges a street",
  "lines": [
   "Pawning your street, {name}? How very working class of you.",
   "{name} has mortgaged {street}. To me. I'll take very good care of it.",
   "Selling the family silver, {name}? Next it's the family.",
   "Cash-strapped, are we, {name}? Have you tried being born rich?",
   "{name}, pledging property is the first step. The second is selling a kidney.",
   "Liquidity problems, {name}? Have you tried being liquid?",
   "{street} is now technically mine, {name}. I'll be popping by to measure for curtains.",
   "{name}, you're one bad roll from living in your own pawnshop.",
   "Pledged. The bank thanks you, {name}. The bank always thanks you.",
   "{name}, that's not a loan. That's a leash.",
   "Mortgaged to the eyeballs, {name}. Very on-trend.",
   "Oh, {name}. Borrowing money from me? That's how they all start.",
   "{name}, you've hocked {street}. Classy move. Very pawnshop.",
   "Pledged to the bank, {name}. We'll take good care of it. Ha.",
   "{name} needs cash. I need {street}. Everybody wins. Mostly me.",
   "Leveraged, {name}. Just like the experts before every crash.",
   "{name}, debt is just wealth with a hangover."
  ]
 },
 "gentrify": {
  "when": "Gentrifies a street (adds a floor)",
  "lines": [
   "{name} gentrified {street}. Rent's up, sourdough's in, locals are out.",
   "A new floor on {street}. The penthouse has a view of everyone {name} displaced.",
   "{street} now has a kombucha bar. The old residents now have a tent.",
   "Up goes the rent. Down goes the neighbourhood. Well done, {name}.",
   "{name} built a Tower. Compensating for something?",
   "{name} added a floor to {street}. And a rooftop bar nobody local can afford.",
   "Luxury apartments on {street}, {name}. 'Luxury' meaning 'tiny but beige'.",
   "{street} now has a doorman. To keep the old residents out.",
   "Another floor, {name}. The skyline improves. The neighbourhood doesn't.",
   "{name}, gentrification is just urban renewal with better marketing.",
   "{street} used to have character. Now it has a yoga studio.",
   "{name} built up. Rents went up. Everyone else moved out. Perfect.",
   "Bulldoze the history, {name}. Build a coworking space.",
   "A Tower on {street}, {name}. Visible from space. Hated from the ground.",
   "Rising up, {name}. Just like the rent. Just like the eviction notices.",
   "Another floor on {street}, {name}. And another family priced out.",
   "{name} gentrified. The corner shop is now a candle boutique.",
   "Up goes {street}. Down goes affordability.",
   "{name}, those luxury floors come with a free view of inequality.",
   "{street} now has exposed brick and hidden fees."
  ]
 },
 "district": {
  "when": "Owns a whole district",
  "lines": [
   "{name} owns all of {district}. The rest of you work there now. Unpaid.",
   "A monopoly, {name}? Illegal in real life. Encouraged in mine.",
   "{name} has cornered {district}. Competition is for losers.",
   "All of {district} belongs to {name}. Somebody call the regulator. Oh, I own him too.",
   "{name} owns all of {district}. Please kneel when they pass.",
   "Total control of {district}, {name}. Just how the founding fathers intended.",
   "{name} has {district}. The rest of you have my sympathy. Not really.",
   "A full set, {name}. Rents double. Hearts break. Lovely.",
   "{district} belongs to {name}. It's a company town now. Company: {name}.",
   "{name} has a monopoly. Don't call it that, the lawyers get twitchy.",
   "Congratulations, {name}. You're now a district. A greedy, greedy district.",
   "{name} owns {district}. All roads lead to their wallet.",
   "{district}, all {name}'s. The rest of you need a visa.",
   "{name}, total domination. Very tasteful.",
   "{district} has fallen to {name}. Raise the flag. Raise the rent.",
   "Full set, {name}. Antitrust laws are for poor countries."
  ]
 },
 "trade_yes": {
  "when": "A trade is accepted",
  "lines": [
   "Deal done. One of you just got screwed. Probably {name}.",
   "A handshake deal. Nothing says trust like two people trying to rob each other.",
   "{name} and {other} have traded. Hostile takeover pending.",
   "Pleasure doing business. Said nobody, ever, about {name}.",
   "{name} and {other} shook hands. Count your fingers.",
   "A fair trade? In Greedwich? Somebody check the paperwork.",
   "Deal. One of you will regret this. My money's on {other}.",
   "{name} traded. The art of the deal is mostly the art of the lie.",
   "Signed, sealed, swindled. Lovely work.",
   "Done deal. {name} and {other}, now kiss. No? Fine.",
   "A trade! Someone is crying on the inside.",
   "{name} and {other} agree. Collusion looks good on you.",
   "Traded. The ink is dry, the betrayal is fresh.",
   "Deal struck, {name}. Read the small print later. Or never."
  ]
 },
 "trade_no": {
  "when": "A trade is declined",
  "lines": [
   "{name} said no. {other}, have you tried a bribe? Works on the council.",
   "Rejected. Cold, {name}. You'd make a great banker.",
   "No deal. {other} will now be plotting revenge. As they should.",
   "{name} said no. Respect. Greed recognises greed.",
   "Declined. {other}, you've been left on read by capitalism.",
   "{name} isn't interested, {other}. Try sweetening it with someone else's money.",
   "No dice, {other}. {name} can smell a bad deal. Or just hates you.",
   "Rejected, {other}. Have you tried threatening them?",
   "{name} turned it down. Negotiations have broken down. Lawyers are circling.",
   "{name} said no. The art of the deal includes the art of the 'get lost'.",
   "Declined, {other}. Ouch. Lawyers at dawn.",
   "{name} rejects the offer. Greed has standards.",
   "No sale, {other}. Try again with more money and fewer feelings.",
   "{name} won't budge. Respect. Contempt, but respect."
  ]
 },
 "poorest": {
  "when": "Every few laps, to the poorest player",
  "lines": [
   "{name}, your net worth is a rounding error. I've tipped valets more than that.",
   "{name}, have you considered being less poor? It's a choice, apparently.",
   "Some advice, {name}: stop buying avocados.",
   "{name} is in last place. The rest of you, please step over them.",
   "{name}'s financial plan appears to be 'hope'. Bold.",
   "I've seen more money down the back of my Bentley's seats, {name}.",
   "Pull yourself up by your bootstraps, {name}. Oh. You sold the boots.",
   "{name}, you're not broke. You're 'pre-wealthy'. Ha. No, you're broke.",
   "{name}, your bank balance just asked me for a loan.",
   "{name}, I'd call you middle class, but I don't want to be cruel to the middle class.",
   "Poor {name}. No, literally. Poor.",
   "{name}, I've seen pigeons with better portfolios.",
   "If {name} were a stock, I'd short it.",
   "{name}, have you tried a side hustle? Like being rich?",
   "Don't worry, {name}. They say money doesn't buy happiness. You'll be fine. Probably.",
   "{name} is in last place. Do we have a charity box? No? Good.",
   "Last place, {name}. The trickle-down is still on its way. Any century now.",
   "{name}, your net worth is a typo.",
   "Somebody give {name} a hug. It's the only free thing in Greedwich.",
   "{name}, you're not losing. You're 'building character'. Lots of it.",
   "Look at {name}, living paycheque to paycheque. How quaint.",
   "{name}'s wallet is so empty it echoes.",
   "{name}, you're one Stealth Tax away from selling your chip on eBay.",
   "Thoughts are free, {name}. Which is lucky, because that's all you can afford.",
   "{name}, I'd lend you money, but I like you poor.",
   "{name}'s credit score just filed for asylum.",
   "{name}, you're living proof that hard work isn't enough.",
   "Last place again, {name}. Consistent, at least.",
   "{name}, your portfolio is mostly lint."
  ]
 },
 "richest": {
  "when": "Every few laps, to the richest player",
  "lines": [
   "{name} is top of the pile. Enjoy it. Billionaires don't make friends, they make staff.",
   "{name} is winning. Morally bankrupt, financially magnificent.",
   "Everyone, give a round of applause to {name}. Or else.",
   "{name} is so rich they've started calling poverty a 'lifestyle choice'.",
   "{name} is the richest player. It's lonely at the top. Lucky you can afford friends.",
   "{name}, you're winning. Remember, it's not about the money. Ha. Of course it is.",
   "Hats off to {name}. Not to the peasants, though. Keep your hats on, peasants.",
   "{name} has more money than sense. My favourite kind of customer.",
   "{name} is so rich they've hired someone to count it. Then fired them.",
   "Bow down to {name}, the one percent of this table.",
   "{name}'s net worth just bought a smaller country.",
   "{name}, you're top of the table. Shall I start laundering it now or later?",
   "{name} is leading. The others are just funding the lifestyle.",
   "Everyone, meet {name}'s new yacht. It's called 'Your Rent'.",
   "{name} is the richest player. Fear them. Flatter them. Tax them never.",
   "{name} is winning so hard they've started a foundation. For themselves.",
   "{name}, you're rich enough to stop caring. You never cared anyway.",
   "Bow, peasants. {name} is passing.",
   "{name}'s wealth just bought a senator. And a backup senator."
  ]
 },
 "slow": {
  "when": "Takes too long to act",
  "lines": [
   "Tick tock, {name}. Every second you dither, I'm charging interest.",
   "Today, {name}. Time is money. Yours is running out on both.",
   "{name} is thinking. A rare and expensive event.",
   "Hurry up, {name}. The market waits for no one. Neither do I.",
   "{name}, I've seen glaciers make faster financial decisions.",
   "Any day now, {name}. Interest compounds, you know.",
   "{name} is thinking. Somebody alert the media.",
   "Come on, {name}. Greed waits for no one.",
   "{name}, hesitate any longer and I'll start charging you rent for the chair.",
   "Decide, {name}. The stock market crashed twice while you were thinking.",
   "{name}, your indecision is costing all of us money. Mainly me.",
   "Tick tock, {name}. My hourly rate is more than your net worth.",
   "{name}, we're losing money waiting for you. Well, you are.",
   "Clock's ticking, {name}. So is the interest.",
   "{name} is stalling. Classic delaying tactic. I respect it.",
   "Make a move, {name}. Indecision is for the middle class.",
   "{name}, the market moved twice while you blinked."
  ]
 },
 "doubles": {
  "when": "Rolls three doubles in a row",
  "lines": [
   "Three doubles? Nobody's that lucky, {name}. Who did you pay off?",
   "Suspiciously lucky, {name}. Straight to Under Audit with you.",
   "Three doubles, {name}? The dice have been bribed. I'd know.",
   "{name} keeps rolling doubles. The house doesn't like it when you win. To Under Audit.",
   "Luck like that is only legal for the rich, {name}. Off you go.",
   "Doubles again? {name}, I'm calling the regulator. Well, my regulator.",
   "{name}, that's not luck. That's fraud. Under Audit.",
   "{name}, three doubles is statistically suspicious. Audit.",
   "Lucky streak over, {name}. The house always notices.",
   "{name}, the dice are loaded. So am I. Under Audit.",
   "Three in a row, {name}? Someone bought those dice.",
   "{name}'s luck has run out. Into a jail cell."
  ]
 },
 "scandal": {
  "when": "Draws a Scandal card",
  "lines": [
   "Scandal! Don't worry, {name}. In this town, it's basically a CV.",
   "{name} is in the Gazette. Any publicity is good publicity. Except this.",
   "The press got you, {name}. Should've bought the newspaper first.",
   "Scandal, {name}! Quick, release a statement blaming the media.",
   "{name}'s on the front page. Should've paid the editor.",
   "Don't worry, {name}. The public forgets everything in a week. Or a lap.",
   "A scandal, {name}? Darling, it's only a scandal if you get caught.",
   "{name}, the Gazette knows. Time to 'step back to spend more time with family'.",
   "Headlines, {name}! Deny it. Then deny denying it.",
   "{name}'s been exposed. Not like that. Well. Possibly like that.",
   "Scandal, {name}! The cover-up always costs more than the crime.",
   "{name} is trending. For all the wrong reasons.",
   "Front page, {name}. Should've paid for the injunction.",
   "The Gazette has photos, {name}. Plural.",
   "Scandal, {name}. Apologise tearfully. Change nothing."
  ]
 },
 "tip": {
  "when": "Gets an Insider Tip",
  "lines": [
   "Insider trading, {name}? We call it 'networking'.",
   "A little bird told {name} something. The bird was paid handsomely.",
   "Psst, {name}. Keep this between us. And the regulator. Who works for me.",
   "Insider Tip, {name}. It's only illegal if someone notices.",
   "{name} knows something we don't. Classic rich behaviour.",
   "A tip, {name}? Leave it on the table. Oh, you mean the illegal kind. Even better.",
   "{name}, information is power. Insider information is money.",
   "Insider Tip, {name}. Shhh. The regulator's on holiday. My yacht.",
   "{name} has a secret. Secrets are the real currency.",
   "Tip received, {name}. Use it wisely. Or illegally. Same thing.",
   "{name} knows something. Watch them. Then rob them.",
   "A whisper in the right ear, {name}. Worth millions."
  ]
 },
 "win": {
  "when": "Game over, to the winner",
  "lines": [
   "{name} wins. Everyone else, please return to your minimum-wage jobs.",
   "Congratulations, {name}. You've ruined your friendships and the economy. I've never been prouder.",
   "{name} is the last one standing. On top of the rest of you.",
   "{name} wins! Please collect your trophy, your yacht and your crippling loneliness.",
   "Game over. {name} owns everything. The rest of you own regret.",
   "{name} is victorious. History is written by the winners. And bought by them too.",
   "{name} wins. As the founder of this bank, I'd like to say: I want a cut.",
   "Congratulations, {name}. You've won Capitalism. Now nobody likes you. Worth it.",
   "{name} takes it all. Everyone else, your eviction notices are in the post.",
   "The winner is {name}. The loser is everyone else. Mostly morally.",
   "{name} wins! Please don't thank the little people.",
   "Victory, {name}. Lonely, glittering victory.",
   "{name} owns Greedwich. The rest of you can rent.",
   "Champion of greed: {name}. Your trophy is solid gold. Obviously.",
   "{name} wins. The rest of you were just the economy."
  ]
 },
 "land_own": {
  "when": "Lands on their own street",
  "lines": [
   "Visiting your own property, {name}? Checking for tenants to evict?",
   "Home sweet home, {name}. Well, one of many.",
   "{name} landed on {street}. Their own. Nothing happens. Like most landlords.",
   "Ah, {name}, inspecting the slum personally. How hands-on.",
   "Safe on your own turf, {name}. Enjoy it. It won't last.",
   "{name}, you could raise your own rent. Just to feel something.",
   "{name} pops by {street}. The tenants hide.",
   "Back at {street}, {name}? Counting the bricks?",
   "{name} lands on their own street. Free stay. The perks of ownership.",
   "{street} welcomes its owner. Reluctantly.",
   "{name}, you can't charge yourself rent. I checked."
  ]
 },
 "cpu": {
  "when": "A computer player does something ruthless",
  "lines": [
   "Even the robots are greedy. I've taught them well.",
   "The computer just out-capitalised you. Automation was always coming for your job.",
   "{name} is an algorithm. It feels nothing. Perfect for a landlord.",
   "Look at {name} go. No conscience, no feelings, no problem.",
   "{name} doesn't sleep, doesn't eat, doesn't care. The ideal CEO.",
   "The machine has spoken. And it said 'pay up'.",
   "The robot just bled you dry. Automation's a bitch.",
   "{name} runs on pure greed and electricity.",
   "Machines don't feel guilt. {name} is proof.",
   "{name} calculated your ruin to six decimal places.",
   "The algorithm has no mercy. Neither do I."
  ]
 },
 "start_lap": {
  "when": "Random, at the start of a turn (filler)",
  "lines": [
   "Remember, everyone: greed isn't a sin. It's a strategy.",
   "Money talks. Mostly it says 'goodbye'.",
   "In Greedwich, we don't have problems. We have opportunities to exploit.",
   "Somewhere, a trickle is trying to trickle down. Bless it.",
   "The rich get richer. The poor get board games.",
   "Behind every great fortune is a great crime. Or a great inheritance. Ideally both.",
   "I'm not saying the game is rigged. I'm saying I wrote the rules.",
   "Fun fact: everything in this town is for sale. Including me. Make an offer.",
   "A reminder that the Bank is always watching. And always charging.",
   "Morals are a luxury item. Luckily, none of you can afford them.",
   "Your friendships are a sunk cost. Keep playing.",
   "Wealth is just theft with good PR.",
   "Don't hate the player. Hate the bank. No, wait, love the bank.",
   "If you're feeling guilty, that's just your poverty talking.",
   "Greed is good. Greed is great. Greed is what's for dinner.",
   "Fun fact: nobody in this town has ever paid full tax. Except you lot.",
   "Keep rolling. The bank never sleeps. It just counts.",
   "Another lap of Greedwich. Mind the beggars.",
   "Remember: if you can't beat them, buy them."
  ]
 }
};

// First landing on each property
export const PROP = {
 "Pawnshop Parade": [
  "Pawnshop Parade. Where grandma's wedding ring goes to die.",
  "Pawnshop Parade, {name}. We buy gold, no questions. Mainly because we don't want the answers.",
  "Pawnshop Parade. Your ex's engagement ring is in the window.",
  "Pawnshop Parade. Everything must go. Including you.",
  "Pawnshop Parade, {name}. Where heirlooms become rent.",
  "Pawnshop Parade. Gold in, desperation out.",
  "Pawnshop Parade. Ask about our family silver discount."
 ],
 "Payday Loan Lane": [
  "Payday Loan Lane. 1,294% APR. That's not a typo, that's a business model.",
  "Cash in minutes, {name}. Debt for decades.",
  "Payday Loan Lane. Borrow $100, owe your firstborn.",
  "Payday Loan Lane, {name}. The friendly face of financial ruin.",
  "Payday Loan Lane. Fast cash, slow death.",
  "Payday Loan Lane. We're open 24 hours. Debt never sleeps.",
  "Payday Loan Lane. No credit check. No conscience either."
 ],
 "Bin Fire Alley": [
  "Bin Fire Alley. The only heating on the block, and it's free. For now.",
  "Ah, Bin Fire Alley. Charming. Smells like burning tyres and broken dreams.",
  "Bin Fire Alley. Five-star dumpster dining.",
  "Bin Fire Alley, {name}. Toasty in winter, smoky all year.",
  "Bin Fire Alley. Property values: on fire. Literally.",
  "Bin Fire Alley. Great views of the other alley.",
  "Bin Fire Alley. The rats have formed a residents' committee."
 ],
 "Vape Street": [
  "Vape Street. Now in bubblegum. Lung capacity sold separately.",
  "Vape Street, {name}. Where every teenager's pocket money comes to die.",
  "Vape Street. Fruit-flavoured clouds and lung-flavoured regret.",
  "Vape Street, {name}. Mango Ice is a lifestyle.",
  "Vape Street. Where every shop is the same shop.",
  "Vape Street. Cool kids, warm coils, cold cash.",
  "Vape Street. Ask about our cotton-candy cough."
 ],
 "Artisan Toast Yard": [
  "Artisan Toast Yard. Sourdough from $24 a slice. The butter's extra. So is your dignity.",
  "Artisan Toast Yard. This is why millennials can't afford houses. Apparently.",
  "Artisan Toast Yard. It's bread. It's hot. It's $24.",
  "Artisan Toast Yard, {name}. The avocado is ethically smug.",
  "Artisan Toast Yard. Gluten-free, budget-free.",
  "Artisan Toast Yard. The queue is part of the experience.",
  "Artisan Toast Yard. Hand-crafted by a man called Hunter."
 ],
 "Gentrified Mews": [
  "Gentrified Mews. Previously affordable. Previously.",
  "Gentrified Mews, {name}. The oat milk is local. The locals are not.",
  "Gentrified Mews. The graffiti is now 'curated'.",
  "Gentrified Mews, {name}. Where the corner shop became a gallery.",
  "Gentrified Mews. Once a community, now a brand.",
  "Gentrified Mews. Rents rose. Locals left. Lattes arrived.",
  "Gentrified Mews. Dogs welcome. Poor people, not so much."
 ],
 "Hangover Square": [
  "Hangover Square. Brunch starts at 3pm. Regret starts at 3:15.",
  "Hangover Square, {name}. Bottomless mimosas, bottomless overdraft.",
  "Hangover Square. Bottomless brunch, bottomless regret.",
  "Hangover Square, {name}. Sunglasses indoors are mandatory.",
  "Hangover Square. Where Bloody Marys count as breakfast.",
  "Hangover Square. The street sweeper retired from trauma.",
  "Hangover Square. Last night was a mistake. Tonight will be too."
 ],
 "Walk of Shame": [
  "Walk of Shame. Same outfit as last night. Same mistakes as last week.",
  "Walk of Shame, {name}. Prime real estate. Everyone ends up here eventually.",
  "Walk of Shame. Heels in hand, dignity in tatters.",
  "Walk of Shame, {name}. We've all been here. Some of us live here.",
  "Walk of Shame. Morning commute, evening clothes.",
  "Walk of Shame. The neighbours are judging. Loudly.",
  "Walk of Shame. Coffee, sunglasses, and silence."
 ],
 "Velvet Rope Row": [
  "Velvet Rope Row. Strictly no poor people. So, {name}, how did you get in?",
  "Velvet Rope Row. The bouncer's name is Capitalism. He doesn't like you.",
  "Velvet Rope Row. You're not on the list. You're never on the list.",
  "Velvet Rope Row, {name}. Dress code: rich.",
  "Velvet Rope Row. The bouncer can smell a mortgage.",
  "Velvet Rope Row. Champagne showers, credit card tears.",
  "Velvet Rope Row. VIP means Very Inherited Pounds."
 ],
 "Insider Lane": [
  "Insider Lane. You didn't hear it from me. You didn't hear anything. Understood?",
  "Insider Lane, {name}. The walls have ears. Expensive ones.",
  "Insider Lane. The gossip here is worth more than the houses.",
  "Insider Lane, {name}. Loose lips sink competitors.",
  "Insider Lane. Everyone knows everything. Nobody says anything.",
  "Insider Lane. Trading on information since forever.",
  "Insider Lane. The walls are thin. The profits are fat."
 ],
 "Bonus Plaza": [
  "Bonus Plaza. Paid even when we lose. Especially when we lose.",
  "Bonus Plaza, {name}. Where the bankers crashed the economy and gave themselves a raise.",
  "Bonus Plaza. Bonuses for success. Bonuses for failure. Bonuses for breathing.",
  "Bonus Plaza, {name}. The fountain runs on champagne.",
  "Bonus Plaza. Where the crash was celebrated with a party.",
  "Bonus Plaza. Performance-related pay, unrelated to performance.",
  "Bonus Plaza. Even the pigeons get a Christmas bonus."
 ],
 "Golden Parachute Place": [
  "Golden Parachute Place. Fail upwards in comfort. Ask me how.",
  "Golden Parachute Place, {name}. Ruin a company, retire to a vineyard.",
  "Golden Parachute Place. Crash the company, land on a cushion.",
  "Golden Parachute Place, {name}. Failure has never looked so comfortable.",
  "Golden Parachute Place. Exit packages bigger than GDPs.",
  "Golden Parachute Place. Fired? Congratulations, here's $40 million.",
  "Golden Parachute Place. Accountability not included."
 ],
 "Trust Fund Terrace": [
  "Trust Fund Terrace. Earned it the hard way: at birth.",
  "Trust Fund Terrace, {name}. Nobody here has ever had a job. It shows.",
  "Trust Fund Terrace. Self-made, with Daddy's money.",
  "Trust Fund Terrace, {name}. The only struggle here is choosing a yacht.",
  "Trust Fund Terrace. Gap year: permanent.",
  "Trust Fund Terrace. Bootstraps? We have butlers.",
  "Trust Fund Terrace. Inherited wealth, earned arrogance."
 ],
 "Polo Club Drive": [
  "Polo Club Drive. Members and their horses only. The horses have better pensions than you.",
  "Polo Club Drive, {name}. Try not to say 'football'. They'll have you shot.",
  "Polo Club Drive. Divots to stomp and peasants to ignore.",
  "Polo Club Drive, {name}. Even the horses look down on you.",
  "Polo Club Drive. Chukkas and champagne. Mostly champagne.",
  "Polo Club Drive. Membership by inheritance only.",
  "Polo Club Drive. Mind the horse manure. It costs more than your car."
 ],
 "Nepotism Close": [
  "Nepotism Close. Hired by Dad. Promoted by Dad. Fired by nobody.",
  "Nepotism Close, {name}. It's not what you know, it's who you're the son of.",
  "Nepotism Close. Every job here was a birthday present.",
  "Nepotism Close, {name}. The family business is everyone's business.",
  "Nepotism Close. Qualifications optional. Surname essential.",
  "Nepotism Close. The intern is the CEO's nephew. So is the CEO.",
  "Nepotism Close. Merit? Never heard of her."
 ],
 "Loophole Quay": [
  "Loophole Quay. Tax rate: 0%. My favourite number.",
  "Loophole Quay, {name}. Perfectly legal. Technically. Don't ask.",
  "Loophole Quay. Where the law goes to take a nap.",
  "Loophole Quay, {name}. Technically legal. Morally optional.",
  "Loophole Quay. Accountants moored here. Lots of them.",
  "Loophole Quay. The tax code has holes. We live in them.",
  "Loophole Quay. Read the fine print? We wrote it."
 ],
 "Ivory Tower": [
  "Ivory Tower. Out of touch since 1902. Proudly.",
  "Ivory Tower, {name}. The residents think a bus is a type of yacht.",
  "Ivory Tower. The residents think 'rent' is a type of fabric.",
  "Ivory Tower, {name}. Lovely view of the problems below.",
  "Ivory Tower. Out of touch, out of reach, out of their minds.",
  "Ivory Tower. Opinions served daily, from a great height.",
  "Ivory Tower. Ask them the price of milk. Go on."
 ],
 "Ego Spire": [
  "Ego Spire. The view is private. So is the moral compass.",
  "Ego Spire, {name}. Compensating for something since the day it was built.",
  "Ego Spire. Built to be seen from space. And from therapy.",
  "Ego Spire, {name}. Every floor named after the owner.",
  "Ego Spire. Taller than the last one. That was the point.",
  "Ego Spire. The penthouse has a mirror for a ceiling.",
  "Ego Spire. Humble beginnings, tremendous ending."
 ],
 "Big Tobacco": [
  "Big Tobacco. Trusted by doctors in 1952. Sued by them ever since.",
  "Big Tobacco, {name}. Killing customers is fine, as long as they're loyal.",
  "Big Tobacco. Lighting up profits since forever.",
  "Big Tobacco, {name}. Coughs are just applause.",
  "Big Tobacco. The warnings are big. The profits are bigger.",
  "Big Tobacco. Lobbyists, lawsuits and lovely margins.",
  "Big Tobacco. Smoke 'em if you've got shares."
 ],
 "Big Pharma": [
  "Big Pharma. Side effects may include profit.",
  "Big Pharma, {name}. Why cure a disease when you can subscribe to it?",
  "Big Pharma. The cure was found in 1987. It's in a drawer.",
  "Big Pharma, {name}. Price hikes are our best medicine.",
  "Big Pharma. Take two, call your bank in the morning.",
  "Big Pharma. Side effects include bankruptcy.",
  "Big Pharma. Patents pending, patients paying."
 ],
 "Big Oil": [
  "Big Oil. Record profits, again. The planet sends its regards.",
  "Big Oil, {name}. Pumping money out of the ground and smoke into your lungs.",
  "Big Oil. Drill, baby, drill. Pay, baby, pay.",
  "Big Oil, {name}. Polar bears are not shareholders.",
  "Big Oil. Greenwashing available in all colours.",
  "Big Oil. The planet's on fire. Profits are too.",
  "Big Oil. Fossils fuelling fossils."
 ],
 "Big Tech": [
  "Big Tech. We're always listening. Say hello, {name}.",
  "Big Tech, {name}. If it's free, you're the product. And you're not worth much.",
  "Big Tech. Move fast and break democracy.",
  "Big Tech, {name}. Accept all cookies. You have no choice.",
  "Big Tech. Your data looks lovely on our servers.",
  "Big Tech. The algorithm knows you better than your mum.",
  "Big Tech. Disrupting industries, and also your sleep."
 ]
};
