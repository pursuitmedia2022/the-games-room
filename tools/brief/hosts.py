"""The hosts of the "how to play" page (site/js/data/briefs.js): cuts each one tight out of the game's own art and saves site/brand/brief/<game>.webp.
Run from the repository: python3 tools/brief/hosts.py [game ...]   (only the games named, or all of them)"""
import sys
from pathlib import Path
from PIL import Image

SITE = Path(__file__).resolve().parents[2] / "site"
B, C = SITE / "brand", SITE / "img/chips"
ART = Path("/mnt/project-files")  # the project files, for a picture that is bigger there
TALL = 600  # as big as a host gets on a 1080p TV, with a little to spare

def frame(path, n, of):
    im = Image.open(path).convert("RGBA"); w = im.width // of
    return im.crop((w * n, 0, w * n + w, im.height))

def masked(chip, mask, x, y, w, turn=0):
    """A player character behind one of Phony's masks. x, y, w are parts of the chip's width."""
    im = Image.open(chip).convert("RGBA"); m = Image.open(mask).convert("RGBA")
    pad = im.width // 2; big = Image.new("RGBA", (im.width + 2 * pad, im.height + pad)); big.paste(im, (pad, pad))
    m = m.resize((round(im.width * w), round(im.width * w * m.height / m.width)), Image.LANCZOS).rotate(turn, Image.BICUBIC, expand=True)
    big.alpha_composite(m, (round(pad + im.width * x - m.width / 2), round(pad + im.height * y - m.height / 2)))
    return big

HOSTS = {
    "final-reel": B / "final-reel/film/n-steve.webp", "one-take": C / "nana-7.webp", "sound-check": B / "sound-check/phantom.webp",
    "timeline": B / "timeline/film/pharaoh.webp", "odd-one-out": B / "overboard/film/barry.webp", "last-million": B / "last-million/film/goldie.webp", "sum-of-the-gods": B / "gods/film/z16.webp",
    "doodle-duel": B / "doodle-duel/film/mammoth.webp", "spectrum": C / "flo-7.webp",
    "last-card": B / "last-card/baron.webp", "inside-job": B / "inside-job/don-talk.webp", "phony": lambda: masked(C / "chum-2.webp", B / "phony/mask-3.webp", .47, .5, 1.02, -4), "double-bill": C / "ted-4.webp",
    "chess": B / "chess/film/w-king.webp", "five-dice": B / "five-dice/film/sheriff2.webp", "broadside": B / "broadside/card-buck.webp", "motive": B / "motive/hunch-t.webp",
    "wordsmith": C / "wizzo-5.webp", "outrank": lambda: frame(B / "outrank/king.webp", 3, 5), "take-me-to-your-letter": ART / "concepts/wheel-word/abduction/src/h-ufo.png", "blackjack": ART / "concepts/blackjack/src/bj-dj.png",
    "roulette": B / "roulette/gaston.webp", "holdem": B / "doghouse/film/f-baron.webp", "chickens": B / "chickens/fox-host.webp", "greedy-guts": B / "greedy/smug.webp", "bums-on-seats": B / "bums/dickie.webp", "mines-bigger": B / "pyramid/pharaoh.webp", "kings-cup": B / "kings-cup/bath-king.webp",
    "ride-the-bus": B / "ride-the-bus/film/driver.webp", "never-have-i-ever": B / "liftdown/film/nick.webp", "most-likely-to": B / "disgrace/film/scoop1.webp", "truth-or-sip": B / "confession/film/f-pint.webp",
    "last-orders": B / "last-orders/len.webp", "balls-deep": B / "balls-deep/film/mum.webp",
}
out = B / "brief"; out.mkdir(exist_ok=True)
for game, src in HOSTS.items():
    if sys.argv[1:] and game not in sys.argv[1:]: continue
    im = src() if callable(src) else Image.open(src).convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox())
    im.thumbnail((TALL * 1.25, TALL), Image.LANCZOS)
    im.save(out / f"{game}.webp", quality=86, method=6)
    print(game, *im.size)
