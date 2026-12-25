# Dinner for the winning side, the washing-up for the rest. 
G = GOLD(); S_ = bpy.context.scene; SIL = M("#e3e8ee", .12, metal=1)
sky([(0, "#e8c8a0"), (1, "#5a4030")], .8); T = 7.1; cl = M("#f4ead6", .85, noise=.05)
if which == "w": E = 3.1
if not ONLY: box(-E, E, 0, 3.2, T-.2, T, cl, .08); r = random.Random(1); [cyl((-E+.2+i*.42, -.05-(i % 2)*.09, 4.0), (-E+.2+i*.42, -.02, T-.05), .27, cl, .2, 12) for i in range(int((2*E-.4)/.42)+1)]; box(-E-.02, E+.02, 1.4, 3.3, T-.02, T+.02, M("#a3122c", .85), 0); box(-E-.05, E+.05, -.2, -.1, 3.95, 4.05, G, 0)
def dome(x, y, s, a): L = [lathe([(1.0*cos(t*pi/24), 1.0*sin(t*pi/24)*.8) for t in range(13)], SIL, 56), lathe([(1.0, 0), (1.06, 0), (1.06, .07), (1.0, .07)], SIL, 56), ball((0, 0, .92), .13, G)]; group(L, (x, y, T+.05), (0, a, 0)).scale = (s,)*3
def plate(x, y, s=1): lathe([(0, .03), (.8, .04), (1.15, .12), (1.18, .1), (.8, 0), (0, 0)], SIL, 56, (x, y, T), (s,)*3)
RED = M("#a3182c", .75, noise=.1, nscale=5)
def chair(x, w, h): curve([arch(x, T-1.5, w, h+1.5)], .3, G, (0, 4.6, 0), .1); curve([arch(x, T-1.4, w-.55, h+1.1)], .2, RED, (0, 4.4, 0), .06)
if not ONLY: chair(0, 4.4, 5.6)
if TOP and which != "w": [chair(x, 3.2, 4.0) for x in (-4.3, 4.3, -8.3, 8.3)]
if TOP: [cashpile(x, 1.0, T+.03, ((2, 2), (2, 1), (1, 1)), .7, 4, .1) for x in (-2.15, 2.15)]; which != "w" and [plate(-6.3, 1.0, 1.0), plate(6.3, 1.0, 1.0), dome(-6.3, 1.0, .85, 0), dome(6.3, 1.0, .85, 0)]
# the scullery: sinks full of suds and a tower of dirty plates
B = 3.95 if not ONLY else 4.4; XS = [(i-(N-1)/2)*(4.3 if N > 3 else 6.3)-(.6 if not ONLY and N < 5 else 0) for i in range(N)] if which != "w" else []; E = 2.6 if ONLY else E
if XS: box(-E, E, -.3, 3.2, 1.3, B, M("#3a1a12", .6, noise=.2, nscale=1), 0); box(-E-.05, E+.05, -1.5, .1, 2.05, 2.3, M("#7a4a2c", .4, coat=.5, noise=.25, nscale=2), .05); box(-E, E, -1.35, 0, 1.15, 2.06, M("#4a2416", .6, noise=.2, nscale=1.5), 0)
def sink(x, i):
    q = random.Random(i); w = M("#f4f1ea", .25, coat=1); box(x-1.35, x+1.35, -1.45, -1.25, 2.28, 3.1, w, .08); [box(x+u*1.3-.09, x+u*1.3+.09, -1.45, -.1, 2.28, 3.1, w, .05) for u in (-1, 1)]; f = M("#ffffff", .35, coat=1, emit=.08)
    [ball((x+q.uniform(-1.15, 1.15), -1.05+q.uniform(-.1, .25), 3.08+q.uniform(-.05, .2)), q.uniform(.12, .3), f, n=16) for _ in range(34)]; [ball((x+u, -1.42, 2.85-abs(u)*.1), .14, f, n=14) for u in (-.9, -.7, .8)]
def plates(x, n, sd):
    q = random.Random(sd)
    for k in range(n): u = x+q.uniform(-.09, .09); lathe([(0, .02), (.5, .03), (.78, .12), (.8, .1), (.5, 0), (0, 0)], M(("#fbf7ee", "#dfe9f2", "#f6e2d6")[k % 3], .3, coat=1), 40, (u, -.75, 2.3+k*.115), (1, 1, 1), (q.uniform(-.05, .05), q.uniform(-.06, .06), 0)); 0 and ball((u+.4, -1.2, 2.36+k*.115), .12, M("#c8341c", .3, coat=.6), (1.6, .7, .4), 12)
for i, x in enumerate(XS): front(sink, x, i); N < 5 and not ONLY and plates(x+2.2, (7, 5, 9, 6)[i], i); P[f"s{i}"] = (x, -.5, 3.55); P[f"c{i}"] = (x, -1.4, 1.95)
for i, x in enumerate((0, -4.0, 4.0, -7.7, 7.7)): P[f"t{i}"] = (x, 3.3, 9.2 if i == 0 else 8.8); P[f"tc{i}"] = (x*.93, -.2, 6.3)
light("AREA", (0, -16, 20), (0, 0, 6), 2600, "#ffe0b4", 18, 6); light("AREA", (0, -14, 6), (0, 0, 3), 620, "#ffd8a8", 26, 3)
