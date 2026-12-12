"""LAST CARD! sound effects v2 (Kevin 2026-12-13: "need a small jingle or multiple notes"): each = comic impact + short jingle.
A Brass band, B Cartoon orchestra, C Funky (matches Funky Felony). Key E. python3 lcsfx2.py"""
import numpy as np
src = open('/tmp/capmusic/lcsfx.py').read(); exec(src[:src.index('# ---- POW')])
OUT = '/tmp/capmusic/lcsfx2'; import os; os.makedirs(OUT, exist_ok=True)
def save2(name, x, stereo=None):
    global OUT
    if stereo is None: stereo = pan_st(x, 0)
    y = stereo / (np.abs(stereo).max() + 1e-9) * 0.89
    fade = int(.01 * SR); y[-fade:] *= np.linspace(1, 0, fade)[:, None]
    w = wave.open(f'{OUT}/{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close(); print(name, f'{len(y)/SR:.2f}s')
E = 64
# moment: notes [(t, semi, dur)], chord (t, [semis], dur) or None, major?, impacts [(t, kind, gain)]
M = {
 'pow':   ([(0, 0, .08), (.09, 7, .08)], (.18, [0, 3, 7, 12], .45), [(.18, 'punch', 1)]),
 'biff':  ([(0, 0, .1), (.14, 3, .1)], (.28, [7, 12, 15], .45), [(0, 'punch', .5), (.14, 'punch', .6), (.28, 'punch', 1)]),
 'whoosh':([(i * .035, s, .06) for i, s in enumerate([0, 2, 3, 5, 7, 9, 10, 12, 14, 15])], (.38, [12, 15, 19], .35), [(0, 'whoosh', 1)]),
 'kaboom':([(0, -12, .16), (.22, -12, .16), (.44, -12, .16), (.58, -11, .08)], (.7, [-12, -5, 0, 3, 7], 1.3), [(.7, 'boom', 1)]),
 'block': ([(0, 7, .14)], (.2, [1, 7], .45), [(.2, 'thwack', 1)]),
 'boomerang': ([(i * .07, s, .09) for i, s in enumerate([0, 4, 7, 12, 16, 12, 7, 4])], (.6, [0, 7, 12], .35), [(0, 'spin', 1)]),
 'zing':  ([(i * .045, s, .12) for i, s in enumerate([0, 4, 7, 11, 12, 16, 19, 23, 24])], (.45, [12, 16, 19, 23], .9), [(0, 'shimmer', 1)]),
 'swap':  ([(0, 0, .12), (.14, 12, .12), (.34, 12, .12), (.48, 0, .12)], (.66, [0, 7, 12], .3), [(0, 'swapw', 1)]),
 'lastcard': ([(0, 7, .1), (.13, 7, .1), (.26, 7, .1)], (.39, [0, 4, 7, 12], .7), [(.39, 'punch', .6)]),
 'busted':([(.42, 3, .3), (.78, 2, .3), (1.14, 1, .3)], (1.5, [0, -12], 1.0), [(0, 'whistle', 1), (.42, 'punch', .7)]),
 'win':   ([(0, 0, .1), (.11, 4, .1), (.22, 7, .1), (.33, 12, .22), (.6, 7, .1), (.71, 12, .1)], (.84, [0, 4, 7, 12, 16], 1.4), [(.84, 'boom', .45)]),
}
def imp(kind):
    if kind == 'punch': return punch(1.0)
    if kind == 'boom': return explosion(2.2, 1.0)
    if kind == 'whoosh': return whoosh(.5, 300, 4000, .45, 2.2)
    if kind == 'thwack':
        wood = sum(np.sin(2 * np.pi * f * T(.4)) * env(.4, .001, d) for f, d in ((420, .07), (1130, .04), (2300, .02)))
        return sat(mix((0, wood), (0, crack(.1, 1500, .015) * .8), (0, thump(180, 70, .3, .06) * .7)), 2)
    if kind == 'spin': t = T(.8); return whoosh(.8, 400, 2500, .5, .8) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 6 * t)))
    if kind == 'shimmer': return hp(noise(.9), 5000) * env(.9, .25, .25) * .6
    if kind == 'swapw': return mix((0, whoosh(.3, 400, 3000, .5, 2.5)), (.32, whoosh(.3, 3000, 400, .5, 2.5)))
    if kind == 'whistle': t = T(.4); return np.sin(2 * np.pi * np.cumsum(2900 * (1 + .04 * np.sign(np.sin(2 * np.pi * 28 * t)))) / SR) * env(.4, .01, 1) * .5
def ev(notes, base, vel=115, long=1.0): return [(t, base + s, vel, d * long) for t, s, d in notes]
def chord_ev(ch, base, vel=120, dur=None):
    if not ch: return []
    t, ss, d = ch; return [(t, base + s, vel, dur or d) for s in ss]
STYLES = {
 'a': [  # brass band: trumpet + brass section lead, trombones on the chord, timpani, crash
   lambda n, c, L: gm(ev(n, E + 12) + chord_ev(c, E + 12), L, prog=56),
   lambda n, c, L: gm(ev(n, E) + chord_ev(c, E), L, prog=61),
   lambda n, c, L: gm(chord_ev(c, E - 12, 110), L, prog=57),
   lambda n, c, L: gm(chord_ev((c[0], [c[1][0]], .4), E - 24, 127) if c else [], L, prog=47),
   lambda n, c, L: gm([(c[0], 49, 110, .5)] if c else [], L, drum=True) * .7],
 'b': [  # cartoon orchestra: xylophone + pizzicato, glockenspiel sparkle on the chord, timpani, woodblock ticks
   lambda n, c, L: gm(ev(n, E + 12, 120) + chord_ev(c, E + 12), L, prog=13),
   lambda n, c, L: gm(ev(n, E, 110) + chord_ev(c, E, 110), L, prog=45),
   lambda n, c, L: gm(chord_ev(c, E + 24, 100), L, prog=9) * .7,
   lambda n, c, L: gm(chord_ev((c[0], [c[1][0]], .4), E - 24, 127) if c else [], L, prog=47),
   lambda n, c, L: gm([(t, 76, 100, .05) for t, _, _ in n], L, drum=True) * .6],
 'c': [  # funky: clav lead, short brass stab on the chord, slap bass, snare + kick + hats
   lambda n, c, L: gm(ev(n, E, 120, .8) + chord_ev(c, E, 115, .25), L, prog=7),
   lambda n, c, L: gm(chord_ev(c, E, 127, .28) + ev(n, E + 12, 90, .7), L, prog=61),
   lambda n, c, L: gm(ev(n, E - 24, 115, .9) + (chord_ev((c[0], [c[1][0]], .35), E - 24, 127) if c else []), L, prog=36),
   lambda n, c, L: gm([(t, 42, 90, .05) for t, _, _ in n] + ([(c[0], 38, 120, .1), (c[0], 36, 127, .1)] if c else []), L, drum=True)],
}
for mom, (notes, ch, imps) in M.items():
    L = max([t + d for t, _, d in notes] + ([ch[0] + ch[2]] if ch else [])) + 1.2
    if mom == 'kaboom': L += 1.2
    for st, layers in STYLES.items():
        mus = mix(*[(0, f(notes, ch, L)) for f in layers])
        mus /= np.abs(mus).max() + 1e-9
        hits = [(t, imp(k), g * (.55 if k not in ('whistle', 'shimmer') else .4)) for t, k, g in imps]
        x = verb(mix((0, mus * .9), *hits), .9, .18)
        save2(f'{mom}-{st}', x)
