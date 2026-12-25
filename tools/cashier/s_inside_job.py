# Dinner for the winning side, the washing-up for the rest. The mansion itself is the game's own room picture (laid under this in pack step below)
G = GOLD(); S_ = bpy.context.scene; S_.render.film_transparent = True; S_.render.image_settings.color_mode = "RGBA"; SIL = M("#e3e8ee", .12, metal=1)
sky([(0, "#e8c8a0"), (1, "#5a4030")], .8); T = 7.1; cl = M("#f4ead6", .85, noise=.05)
box(-E, E, 0, 3.2, T-.2, T, cl, .08); r = random.Random(1); [cyl((-E+.2+i*.42, -.05-(i % 2)*.09, 4.0), (-E+.2+i*.42, -.02, T-.05), .27, cl, .2, 12) for i in range(54)]; box(-E-.02, E+.02, 1.4, 3.3, T-.02, T+.02, M("#a3122c", .85), 0); box(-E-.05, E+.05, -.2, -.1, 3.95, 4.05, G, 0)
def dome(x, y, s, a): L = [lathe([(1.0*cos(t*pi/24), 1.0*sin(t*pi/24)*.8) for t in range(13)], SIL, 56), lathe([(1.0, 0), (1.06, 0), (1.06, .07), (1.0, .07)], SIL, 56), ball((0, 0, .92), .13, G)]; group(L, (x, y, T+.05), (0, a, 0)).scale = (s,)*3
def plate(x, y, s=1): lathe([(0, .03), (.8, .04), (1.15, .12), (1.18, .1), (.8, 0), (0, 0)], SIL, 56, (x, y, T), (s,)*3)
for x in (-9.0, -6.0, -3.0, 3.0, 6.0, 9.0): plate(x+1.45 if x < 0 else x-1.45, 1.1, .85) if abs(x) > 3 else None; cashpile(x+1.45 if x < 0 else x-1.45, 1.1, T+.05, ((2, 1), (1, 1)), .55, int(x+20), .1) if abs(x) > 3 else None
plate(-1.95, 1.0, 1.1); cashpile(-1.95, 1.0, T+.08, ((2, 2), (2, 1), (1, 1)), .66, 4, .1); plate(1.95, 1.0, 1.1); cashpile(1.95, 1.0, T+.08, ((2, 2), (2, 1), (1, 1)), .66, 5, .1); dome(-10.6, 1.3, .9, 0); dome(10.6, 1.3, .9, 0); WD = M("#4a2012", .4, coat=.6, noise=.2, nscale=2); [box(q*11.0-.45, q*11.0+.45, 3.6, 4.3, 3.9, 15.3, WD, .08) for q in (-1, 1)]; [box(q*11.0-.55, q*11.0+.55, 3.5, 4.3, 15.1, 15.6, G, .06) for q in (-1, 1)]; box(-10.6, 10.6, 3.6, 4.3, 14.85, 15.35, WD, .08); box(-10.6, 10.6, 3.55, 3.7, 14.75, 14.9, G, .03)
def pasta(x, y, s, sd): q = random.Random(sd); lathe([(0, .02), (.6, .04), (1.1, .36), (1.16, .33), (.65, 0), (0, 0)], M("#fbf7ee", .3, coat=1), 48, (x, y, T), (s,)*3); [torus((x+q.uniform(-.4, .4)*s, y+q.uniform(-.3, .3)*s, T+(.3+q.uniform(0, .25))*s), q.uniform(.2, .45)*s, .035*s, M("#f3d58a", .5, coat=.4), (q.uniform(-.5, .5), q.uniform(-.5, .5), 0)) for _ in range(26)]; [ball((x+a*s, y-.1*s, T+c*s), .19*s, M("#6e2a14", .5, noise=.3, nscale=9, coat=.4), n=18) for a, c in ((-.2, .62), (.2, .6), (0, .8))]
pasta(-.0, .75, .75, 3); [candle_ for candle_ in ()]
def cand(x):
    cyl((x, 2.4, T), (x, 2.4, T+1.7), .06, G); cyl((x, 2.4, T), (x, 2.4, T+.12), .36, G, .2); cyl((x, 2.4, T+1.7), (x, 2.4, T+2.4), .09, M("#f7eed8", .6, emit=.4)); ball((x, 2.4, T+2.6), .09, M("#ffb24a", .5, emit=22), (1, 1, 2), 12); light("POINT", (x, 1.8, T+2.8), (0, 0, 0), 120, "#ffa84a", .3)
[cand(x) for x in (-7.55, 7.55)]
def glassw(x, y): lathe([(0, 0), (.32, .01), (.04, .05), (.04, .6), (.3, .8), (.36, 1.15), (.28, 1.45), (.26, 1.45), (.32, 1.12), (0, .72)], M("#f4faff", .03, trans=.9), 28, (x, y, T), (.75,)*3); lathe([(0, .74), (.3, .86), (.33, 1.1), (0, 1.1)], M("#7a0c20", .1, coat=1), 28, (x, y, T), (.75,)*3)
[glassw(x, .6) for x in (-5.9, -3.35, 3.35, 5.9)]
# the scullery: sinks full of suds and a tower of dirty plates
B = 3.95; box(-E, E, -.3, 3.2, 1.3, B, M("#3a1a12", .6, noise=.2, nscale=1), 0); box(-E-.05, E+.05, -1.5, .1, 2.05, 2.3, M("#7a4a2c", .4, coat=.5, noise=.25, nscale=2), .05); box(-E, E, -1.35, 0, 1.15, 2.06, M("#4a2416", .6, noise=.2, nscale=1.5), 0)
XS = (-6.6, 0, 6.6)
def sink(x, i):
    q = random.Random(i); w = M("#f4f1ea", .25, coat=1); box(x-1.35, x+1.35, -1.45, -1.25, 2.28, 3.1, w, .08); [box(x+u*1.3-.09, x+u*1.3+.09, -1.45, -.1, 2.28, 3.1, w, .05) for u in (-1, 1)]; f = M("#ffffff", .35, coat=1, emit=.08)
    [ball((x+q.uniform(-1.15, 1.15), -1.05+q.uniform(-.1, .25), 3.08+q.uniform(-.05, .2)), q.uniform(.12, .3), f, n=16) for _ in range(34)]; [ball((x+u, -1.42, 2.85-abs(u)*.1), .14, f, n=14) for u in (-.9, -.7, .8)]
def plates(x, n, sd):
    q = random.Random(sd)
    for k in range(n): u = x+q.uniform(-.09, .09); lathe([(0, .02), (.5, .03), (.78, .12), (.8, .1), (.5, 0), (0, 0)], M(("#fbf7ee", "#dfe9f2", "#f6e2d6")[k % 3], .3, coat=1), 40, (u, -.75, 2.3+k*.115), (1, 1, 1), (q.uniform(-.05, .05), q.uniform(-.06, .06), 0)); k % 3 == 0 and ball((u+.4, -1.2, 2.36+k*.115), .12, M("#c8341c", .3, coat=.6), (1.6, .7, .4), 12)
for i, x in enumerate(XS): front(sink, x, i); plates(x+2.35, (11, 8, 13)[i], i); plates(x-2.3, (6, 12, 5)[i], i+7); P[f"l{i}"] = (x, -.5, 3.55); P[f"d{i}"] = (x, -1.4, 1.95)
for i, x in enumerate((0, -4.12, 4.12, -7.1, 7.1, -10.1, 10.1)): P[f"t{i}"] = (x, 3.3, 9.25 if i == 0 else 8.85); P[f"u{i}"] = (x, -.2, 6.35 if i else 6.45)
light("AREA", (0, -16, 20), (0, 0, 6), 2600, "#ffe0b4", 18, 6); light("AREA", (0, -14, 6), (0, 0, 3), 620, "#ffd8a8", 26, 3)
