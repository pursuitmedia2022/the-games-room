# The streets' own tiles for stage.py card-<street>: colour tab (by district), and what piles up round the base.
import piles
from piles import *
D = {"skid": "#d8641c", "cool": "#4f86a6", "strip": "#c4122c", "fin": "#12895c", "old": "#1f55c0", "bill": "#d79a1a"}
OF = {"skid": "pawn loan bin", "cool": "vape toast mews", "strip": "hang rope shame", "fin": "insider bonus chute", "old": "trust polo nep", "bill": "loop ivory ego"}
COL = {k: D[d] for d, ks in OF.items() for k in ks.split()}; COL["payday"] = "#1f9a4c"; COL.update({"tower_"+d: c for d, c in D.items()})
def vape():
    lathe([(0, -.42), (.075, -.42), (.085, -.4), (.085, .1)], M("#7a2fd8", .15, metal=.6, coat=1), n=40); lathe([(.08, .1), (.08, .3), (.05, .34)], M("#28d8c8", .05, coat=1, emit=.25), n=40); lathe([(.05, .34), (.045, .48), (.02, .5), (0, .5)], M("#15161a", .3, coat=.6), n=30); [torus((0, 0, z), .086, .009, g) for z in (-.32, .1)]; ball((0, -.086, -.1), .028, M("#ffffff", .3, emit=1.5), (1, .4, 1), 16)
def toast():
    v = [(-.24, -.26), (.24, -.26), (.24, .06), (.31, .12), (.31, .22), (.2, .3), (-.2, .3), (-.31, .22), (-.31, .12), (-.24, .06)]
    o = extr(v, -.05, .05, M("#a8622a", .8, noise=.3, nscale=16), .03); o.rotation_euler = (0, 0, 0); q = extr([(a*.86, b*.86+.002) for a, b in v], .045, .058, M("#ecc98c", .85, noise=.25, nscale=20), .01); q.rotation_euler = (0, 0, 0)
    for i, x in enumerate((-.13, -.045, .04, .125)): ball((x, -.02+.015*(i % 2), .068), .13, M("#8fbe3a", .4, coat=.4), (.3, 1, .22), 26)
def avocado(): ball((0, 0, 0), .24, M("#24401a", .5, noise=.3, nscale=20), (.82, 1.15, .62), 40); cyl((0, 0, .0), (0, 0, .152), .19, M("#cfdc7a", .5), n=48, b=.02); ball((0, -.03, .15), .1, M("#5a2f16", .2, coat=.8), (1, 1, .8), 30)
def cup():
    w = M("#f4efe4", .2, coat=1); lathe([(0, -.2), (.13, -.2), (.15, -.18), (.22, .1), (.235, .2), (.215, .2), (.2, .12)], w, n=50); cyl((0, 0, .12), (0, 0, .145), .205, M("#4a2612", .3, coat=.6), n=44); torus((.27, 0, .02), .09, .024, w, (math.pi/2, 0, 0)); lathe([(0, -.24), (.2, -.235), (.34, -.19), (.34, -.175), (.18, -.21), (0, -.21)], w, n=50); torus((0, 0, .195), .226, .008, g)
def pball(): ball((0, 0, 0), .19, M("#f3efe6", .35, coat=.5), n=40); torus((0, 0, 0), .19, .006, M("#b0a895", .6), (.3, 0, 0))
def crown():
    lathe([(.3, -.14), (.31, -.12), (.31, -.03), (.29, -.03), (.28, -.14)], g, n=60)
    for i in range(8):
        a = i*TAU/8; o = extr([(-.11, 0), (.11, 0), (0, .22)], -.014, .014, g, .008); o.rotation_euler = (0, 0, a+math.pi/2); o.location = (.298*math.cos(a), .298*math.sin(a), -.04); ball((.298*math.cos(a), .298*math.sin(a), .2), .034, g, n=18); ball((.315*math.cos(a+.39), .315*math.sin(a+.39), -.08), .036, M(("#e0123a", "#1f66e0", "#12a866")[i % 3], .05, coat=1), n=18)
SETS = {"loan": [(cash, 3), (receipt, 2), (calc, 1), (ring, 1), (phone, 1), (coin, 6)], "bin": [(jerry, 1), (bottle, 2), (smokes, 1), (lighter, 1), (receipt, 1), (coin, 5)],
        "vape": [(vape, 4), (lighter, 1), (phone, 1), (cash, 1), (coin, 5)], "toast": [(toast, 2), (avocado, 3), (cup, 1), (cash, 1), (coin, 5)], "mews": [(cup, 2), (plan, 2), (hat, 1), (key, 2), (coin, 4)],
        "hang": [(bottle, 3), (meds, 1), (tablet, 4), (phone, 1), (coin, 3)], "rope": [(bottle, 2), (camera, 1), (pearls, 1), (star, 1), (cash, 2), (coin, 5)], "shame": [(phone, 1), (pearls, 1), (key, 1), (bottle, 1), (watch, 1), (lighter, 1), (coin, 4)],
        "insider": [(secret, 1), (binos, 1), (phone, 1), (envelope, 1), (cash, 2), (coin, 4)], "bonus": [(bottle, 2), (cash, 4), (ingot, 2), (watch, 1), (coin, 5)], "chute": piles.SETS["rent"],
        "trust": [(ring, 1), (ruby, 1), (pearls, 1), (candle, 1), (ingot, 2), (watch, 1), (coin, 6)], "polo": [(pball, 3), (binos, 1), (watch, 1), (bottle, 1), (coin, 4)], "nep": [(crown, 1), (key, 2), (case, 1), (cash, 2), (coin, 5)],
        "loop": [(passport, 2), (case, 1), (cash, 3), (ingot, 1), (coin, 5)], "ivory": [(ingot, 2), (pearls, 1), (candle, 1), (crown, 1), (ruby, 1), (coin, 5)], "ego": [(ingot, 3), (cash, 3), (watch, 1), (crown, 1), (coin, 5)],
        "payday": [(cash, 5), (ingot, 1), (coin, 9)]}
LEAN = {"insider": [(secret, .95, 1.3)], "vape": [], "toast": [(toast, 1.2, 1.3)]}
