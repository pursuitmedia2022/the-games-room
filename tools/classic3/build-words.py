# Builds site/data/words.txt for Wordsmith from the public-domain ENABLE word list (github.com/dolph/dictionary,
# enable1.txt). Keeps 2-15 letter words and drops slurs, crude words and Nazi words so the computer never plays them on a family TV.
# python3 -I tools/classic3/build-words.py /path/to/enable1.txt
import sys, re
BLOCK_STEMS = ["nigg", "fag", "dyke", "kike", "spic", "chink", "gook", "wetback", "tranny", "retard", "cunt", "fuck", "shit",
  "whore", "slut", "twat", "wank", "jizz", "cock", "dick", "puss", "tits", "boob", "dildo", "porn", "rape", "pedo", "bitch", "bastard", "piss", "arse", "asshole", "turd", "crap", "spaz", "coon", "honky", "gyp", "jap", "paki", "wog", "dago", "wop", "homo", "lesbo", "queer", "pimp", "nazi", "denazi", "gestapo", "fuhrer", "fuehrer", "swasti", "reichsmark", "heil"]
SUBSTR = ["nigg", "cunt", "fuck", "faggot", "wank", "jizz", "dildo", "pedophil", "shithead", "bullshit", "horseshit", "dickhead", "motherf"]
SAFE = {"cockatoo", "cockatoos", "cockpit", "cockpits", "cockerel", "cockerels", "cockle", "cockles", "cockroach", "cockroaches", "cocktail", "cocktails", "peacock", "peacocks", "hancock", "dickens", "shiitake", "scrap", "scrape", "scraped", "scrapes", "scraps", "scrappy", "crape", "crapes", "drape", "drapes", "grape", "grapes", "trapeze", "rapeseed", "spice", "spices", "spicy", "spick", "japan", "japanned", "parse", "parsed", "sparse", "pimpernel", "homogeneous", "homonym", "homonyms", "homophone", "homophones", "pussycat", "pussycats", "gypsum", "cocoon", "cocoons", "raccoon", "raccoons", "tycoon", "tycoons", "lagoon", "fagot", "dickey", "spiccato", "scunthorpe"}
words = []
for w in open(sys.argv[1]):
    w = w.strip().lower()
    if not re.fullmatch(r"[a-z]{2,15}", w): continue
    if w not in SAFE and (any(w.startswith(s) for s in BLOCK_STEMS) or any(s in w for s in SUBSTR)): continue
    words.append(w)
open("site/data/words.txt", "w").write("\n".join(words) + "\n")
print(len(words), "words")
