# The feast: the winner has the big chair and the whole goose; the loser is under the table with the bone
G = GOLD(); OAK = M("#7a4522", .55, noise=.3, nscale=2); DK = M("#4a2614", .6, noise=.3, nscale=2); RD = M("#a01526", .8, noise=.12, nscale=5); ST = M("#8d857c", .85, noise=.18, nscale=1.3); CR = M("#f3e4c4", .85); GO = M("#b8641c", .3, coat=.7, noise=.3, nscale=2.5); BN = M("#fff0d2", .5); PW = M("#b8bcc4", .3, metal=1)
sky([(0, "#ffd8a8"), (1, "#5a4a60")], .8); E = 2.9 if ONLY else 7.6; TW = 2.6 if ONLY else 6.6 # the loser's phone shows only the middle of the table
box(-E, E, -2, 6.4, .8, 2.5, M("#5e5249", .85, noise=.18, nscale=1.3), .06); box(-E-.1, E+.1, -2.1, 6.5, 2.4, 2.75, DK, .06)
T = 7.6
if TOP:
    y = 4.4; back = [(-2.0, 0), (2.0, 0), (2.0, 5.2), (1.2, 5.6), (0, 6.6), (-1.2, 5.6), (-2.0, 5.2)]; curve([back], .5, OAK, (0, y, T), .1); curve([[(a*.8, b*.86+.3) for a, b in back]], .16, RD, (0, y-.25, T), .08); [ball((q*2.0, y, T+5.6), .36, G) for q in (-1, 1)]; ball((0, y, T+6.8), .42, G)
box(-TW, TW, -.2, 3.6, T-.4, T, OAK, .08); [box(q*(TW-.6)-.3, q*(TW-.6)+.3, .2, .8, 2.7, T-.3, OAK, .06) for q in (-1, 1)]
box(-TW-.1, TW+.1, 3.2, 3.5, 2.75, T-.1, M("#6a0f1c", .85, noise=.1), 0)  # the cloth hanging behind
w = TW+.1; n = 26 if ONLY else 52; pts = [(-w, T+.06), (w, T+.06)]+[(w-2*w*k/n, T-1.0-.32*abs(sin(pi*k/n*(3 if ONLY else 6)))) for k in range(n+1)]; curve([pts], .1, RD, (0, -.4, 0), .03); box(-w, w, -.4, 3.6, T, T+.1, RD, .04); box(-w, w, -.48, -.38, T-.12, T+.0, G, .02)
def goose(x, y, z, s):
    lathe([(0, 0), (1.5, .02), (1.75, .16), (1.7, .2), (0, .12)], PW, 64, (x, y, z), (s*1.1, s*.8, s)); ball((x, y, z+.85*s), 1, GO, (1.15*s, .85*s, .75*s), 48)
    for q in (-1, 1): ball((x+q*.95*s, y-.45*s, z+.75*s), 1, GO, (.55*s, .4*s, .42*s), 32, (0, q*.5, 0)); cyl((x+q*1.25*s, y-.45*s, z+.95*s), (x+q*1.75*s, y-.5*s, z+1.35*s), .1*s, BN); [ball((x+q*1.78*s+d, y-.5*s, z+1.4*s+e), .14*s, BN, n=16) for d, e in ((-.08, .06), (.08, -.04))]
def grapes(x, y, z, c, s=1): r = random.Random(int(x*7)); [ball((x+r.uniform(-.6, .6)*s*(1-k/22), y+r.uniform(-.3, .3), z+.18+k*.045*s), .2*s, M(c, .2, coat=1), n=20) for k in range(18)]
def cup(x, y, z, s=1): lathe([(0, 0), (.4, .02), (.36, .1), (.09, .2), (.08, .75), (.35, .95), (.46, 1.3), (.42, 1.65), (.38, 1.6), (.4, 1.3), (0, 1.05)], G, 48, (x, y, z), (s,)*3)
Q = T+.1
if TOP: goose(-3.9, 1.4, Q, 1.15); grapes(3.4, 1.4, Q, "#6a1f6e"); grapes(4.5, 1.3, Q, "#8aa82a", .9); cup(2.0, .8, Q); cup(-1.85, .9, Q, .9); lathe([(0, 0), (.95, 0), (.95, .8), (0, .8)], M("#f2b838", .5), 48, (5.7, 1.3, Q), (.75, .75, 1))
if TOP: P["w"] = (0, 2, T+2.35); P["cw"] = (0, -1, T-.05)
SEATS = SEATS[:1]
def bone(x): cyl((x+1.0, -1.1, 3.1), (x+2.2, -1.1, 3.45), .13, BN); [ball(p, .2, BN, n=20) for p in ((x+.92, -1.1, 2.98), (x+.88, -1.1, 3.22), (x+2.3, -1.1, 3.36), (x+2.22, -1.1, 3.62))]; ball((x+1.35, -1.12, 3.2), .26, GO, (1.2, .8, .9), 24)
for i, x in enumerate(SEATS): front(bone, x); P[f"s{i}"] = (x, -.7, 4.35); P[f"c{i}"] = (x, -2.1, 2.12)
light("AREA", (-7, -16, 20), (0, 3, 7), 4400, "#ffe6c4", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffb870", 6, 6); light("AREA", (0, -14, 3), (0, 0, 4.5), 700, "#ffe0b8", 10, 3)
