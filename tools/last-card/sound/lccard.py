"""LAST CARD! card-down sounds: 6 realistic options, synthesised (paper transient + slide friction + table body)."""
import numpy as np
src = open('/tmp/capmusic/lcsfx.py').read(); exec(src[:src.index('# ---- POW')])
import os; OUT = '/tmp/capmusic/lccard'; os.makedirs(OUT, exist_ok=True)
def out(name, x, pan=0.0):
    x = np.concatenate([x, np.zeros(int(.05 * SR))]); st = pan_st(x, pan); y = st / (np.abs(st).max() + 1e-9) * .89
    w = wave.open(f'{OUT}/{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close(); print(name)
def pad(x, d): y = np.zeros(int(d * SR)); y[:min(len(x), len(y))] = x[:len(y)]; return y
def snap(d=.03, lo=1800, hi=9000, dec=.004):  # the card face hitting: very short broadband click
    return bp(noise(d), lo, hi) * env(d, .0003, dec)
def slide(d=.12, lo=2500, hi=9000, a=.03):  # card edge sliding over felt/cards: friction noise with grain
    g = (0.6 + 0.4 * rng.uniform(0, 1, int(d * SR)) ** 3)
    return bp(noise(d), lo, hi) * g * env(d, a, d / 3)
def body(f=190, d=.12, dec=.025):  # the table under it
    return lp(noise(d), 500) * env(d, .001, dec) * 1.5 + np.sin(2 * np.pi * f * T(d)) * env(d, .001, dec) * .5
def flutter(d=.18, rate=38):  # air on a flying card
    t = T(d); return bp(noise(d), 700, 3500) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 2 * np.sin(np.pi * t / d) * .4
def room(x, w=.06): return verb(x, .25, w)
# 1 Felt table: soft, muffled place
out('card-1-felt', room(lp(mix((0, snap(.03, 800, 4000, .006) * .7), (0, body(160, .15, .03))), 3500), .04))
# 2 Crisp slap: card slapped down hard on a wooden table
out('card-2-slap', room(mix((0, snap(.04, 1500, 12000, .005) * 1.3), (0, body(230, .12, .02) * .9), (.004, snap(.02, 3000, 12000, .003) * .5)), .08))
# 3 Slide and drop: slid across the felt then tapped onto the pile
out('card-3-slide-tap', room(mix((0, slide(.16, 1800, 7000, .05) * .5), (.15, snap(.03, 1500, 9000, .005)), (.15, body(200, .1, .02) * .7)), .05))
# 4 Flick: a plastic-coated card flicked with a snap
out('card-4-flick', room(mix((0, snap(.012, 3000, 14000, .0015) * .9), (.012, flutter(.06, 70) * .8), (.07, snap(.03, 2000, 11000, .004)), (.07, body(260, .08, .015) * .5)), .06))
# 5 Toss: card spins through the air and lands on the pile
out('card-5-toss', room(mix((0, flutter(.2, 34)), (.19, snap(.035, 1500, 10000, .006)), (.19, body(210, .1, .02) * .6), (.2, slide(.06, 3000, 9000, .005) * .25)), .06))
# 6 Onto the pile: lands on other cards, papery rustle as it settles
out('card-6-pile', room(mix((0, snap(.03, 1200, 10000, .005)), (0, body(180, .1, .02) * .5), (.01, slide(.12, 2000, 8000, .01) * .35), (.05, snap(.015, 2500, 9000, .003) * .25)), .05))
