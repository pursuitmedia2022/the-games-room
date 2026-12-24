import json,os
L=json.load(open("/tmp/el/now/list.json"))
g=lambda name:[[x["label"].replace(" (loops in the game)",""),x["file"]] for x in L if x["game"]==name]
S=lambda *a:[list(x) for x in a]
G=[
["Right answers","One of these ten plays at random in every quiz game",S(("Marquee lights, bells and applause","right-marquee"),("Slot machine jackpot","right-jackpot"),("Cash register","right-register"),("Fireworks","right-fireworks"),("Bulb board dings","right-bulbboard"),("Balloons and party horn","right-balloons"),("Streamers and harp","right-streamers"),("Neon sign buzzes on","right-neon"),("Superstar choir","right-superstar"),("Applause sign and cameras","right-applause"))],
["Wrong answers","One of these twelve plays at random",S(("Buzzer and crowd groan","wrong-buzzer"),("Sad trombone","wrong-trombone"),("Foghorn","wrong-foghorn"),("Glass cracks","wrong-glass"),("Trapdoor","wrong-trapdoor"),("Lights out","wrong-lightsout"),("Klaxon","wrong-klaxon"),("Tomato splat","wrong-splat"),("Boing","wrong-boing"),("Wax seal stamp","wrong-waxseal"),("House lights go down","wrong-houselights"),("Film burns","wrong-filmburn"),("Time's up beeps",""))],
["Menus and the end of a game","Heard in every session",S(("Moving between menu cards","card-hover"),("Choosing a menu card","card-click"),("Menu cards dealt","card-snap"),("Curtain between screens","curtain"),("Drum roll and winner's fanfare","finale"),("Coins pouring on the Cashier page",""))],
["Phones","Every tap and result on a player's phone",S(("Tick as you scroll or turn","phone-tick"),("Button tap","phone-tap"),("Locked in","phone-thunk"),("Swipe","phone-whoosh"),("Your turn buzz","phone-buzz"),("Right","phone-good"),("Wrong","phone-bad"))],
["Broadside","",g("Broadside")],["Motive","",g("Motive")],["Wordsmith","",g("Wordsmith")],
["Capitalism","",g("Capitalism")+S(("Tax Haven: waves","bed-haven"),("City Hall: building site","bed-hall"),("Under Audit: office","bed-jail"),("Scandal: shocked crowd","bed-scandal"),("Taxes: typewriters","bed-tax"),("Insider Tip: rainy night","bed-tip"))],
["Outrank","",g("Outrank")],["The Inside Job","",g("The Inside Job")],["Phony","",g("Phony")],
["Last Card!","You picked these on 13 December, so they stay unless you want them redone",S(("Card played","lc-card"),("Card drawn","lc-draw"),("Deal","lc-whoosh-b"),("Hit","lc-pow-a"),("Pick up two","lc-biff-c"),("Pick up four","lc-kaboom-c"),("Block","lc-block-a"),("Boomerang","lc-boomerang-b"),("Wild","lc-zing-c"),("Swap hands","lc-swap-b"),("Last card!","lc-lastcard-b"),("Busted","lc-busted-b"),("Win","lc-win-b"))],
["Full House","",S(("Balls tumbling in the cage","fh-cage"),("Ball lands","fh-drop"),("Dabber","fh-dab"),("Cards dealt","fh-deal"),("Right","fh-right"),("Wrong","fh-wrong"),("Line","fh-line"),("Full house","fh-house"))],
["Final Reel","",S(("Last five seconds tick","fr-tick"),("Winner's fanfare","fr-fanfare"))],
["Music","Smug Lounge plays in the menus and in Capitalism. New tunes would come in at the same low volume",S(("Smug Lounge: menus and Capitalism","m-capitalism-smug-lounge"),("Funky Felony: Last Card!","m-lc-funky-felony"),("The Banker's jingle","m-banker"),("Tax Haven","m-cap-tax-haven-calypso"),("Bribe City Hall","m-cap-bribe-city-hall-march"),("Under Audit","m-cap-under-audit-noir"),("Payday","m-cap-payday-game-show"),("Stealth Tax","m-cap-stealth-tax-tiptoe"),("Divorce Settlement","m-cap-divorce-settlement-soap"),("Scandal Gazette","m-cap-scandal-gazette-newsreel"),("Insider Tip","m-cap-insider-tip-spy"),("Big Oil","m-cap-big-oil-hoedown"),("Big Tobacco","m-cap-big-tobacco-cool-jazz"),("Big Pharma","m-cap-big-pharma-ask-your-doctor"),("Big Tech","m-cap-big-tech-keynote"),("Gone bust","m-cap-bust-funeral-trombone"),("Bidding war","m-cap-bidding-war-tango"),("Trade offer","m-cap-trade-offer-minuet"))],
]
GAPS=["Last five seconds of every quiz timer","A player joins the lobby","A game starts","The leaderboard changes places","Roulette wheel and ball","Slot reels spin, stop and win","Dice in Five Dice and Craps","Checkers and chess pieces move and capture","Chips bet and won in Blackjack and Hold'em","Climbing and falling in The Ladder","Music for the other quiz, card and drinking games"]
T=[
["Right answer","right","right-marquee",["Warm vibraphone","Bright game show ding","Big band stab"]],
["Wrong answer","wrong","wrong-buzzer",["Soft bass and piano","Rounded buzzer","Real sad trombone"]],
["Button press","press","phone-tap",["Soft wooden click","Poker chip tap","Chunky arcade button"]],
["Dice roll","dice","classic-capDice",["Rolled on felt","Leather cup onto wood","Quick clatter on a board"]],
["Chips","chips","phony-vote",["Small stack on felt"]],
["Explosion","boom","classic-hit",["Cannonball hits a wooden ship"]],
]
n=sum(len(x[2]) for x in G);m=len(G[-1][2]);print(n,n-m,m)
miss=[f for x in G for _,f in x[2] if f and not os.path.exists(f"/tmp/el/page/a/{f}.mp3")]+[f for t in T for f in [t[2]]+[f"new-{t[1]}-{c}" for c in "abc"[:len(t[3])]] if not os.path.exists(f"/tmp/el/page/a/{f}.mp3")];print("missing",miss)
html=open("/tmp/page.html").read().replace("/*DATA*/","const G="+json.dumps(G)+",GAPS="+json.dumps(GAPS)+",T="+json.dumps(T)+";").replace("{{SFX}}",str(n-m)).replace("{{MUS}}",str(m))
open("/tmp/el/page/index.html","w").write(html)
used={f for x in G for _,f in x[2]}|{t[2] for t in T}
for f in os.listdir("/tmp/el/page/a"):
    if f[:-4] not in used and not f.startswith("new-"): os.remove("/tmp/el/page/a/"+f); print("drop",f)
