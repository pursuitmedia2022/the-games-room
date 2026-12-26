# On ice (Kevin's pick, 2026-12-26): the winner rides the gold panther from the logo, everybody else cools off in a champagne bucket
# blackjack_panther.png = the panther cut out of the logo's painting
VIEW = None; G = mat("#f3bd4a", .24, 1); BK = M("#17121a", .45, coat=.15)
def lit(): light("AREA", (-7, -16, 22), (0, 3, 7), 4300, "#ffe8c8", 14, 8); light("AREA", (18, -12, 12), (4, 3, 6), 1300, "#ffd8c0", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 850, "#fff0dc", 26, 3); sky([(0, "#6a4a2c"), (.5, "#fff0cc"), (1, "#5a4a44")], .8)
def shelf(z1=3.4, y1=3.0, m=None):
    """black marble with gold edges: the names go on its front"""
    box(-E, E, -.3, y1, 1.3, z1-.1, m or BK, .06); box(-E-.1, E+.1, -.45, y1+.1, z1-.14, z1+.04, G, .05); box(-E-.1, E+.1, -.45, y1+.1, 1.15, 1.34, G, .05)
lit(); F = 3.44; N and shelf()
if TOP:
    Z = 8.75; box(-4.9, 4.9, 3.6, 7.5, 1.3 if N else Z-5.3, Z-.1, BK, .08); [box(-5.02, 5.02, 3.45, 7.6, z, z+.2, G, .05) for z in (Z-.2, Z-5.25 if not N else Z-1.9)]
    sprite("../tools/cashier/blackjack_panther.png", (.1, 3.2, Z+2.6-3.83), 10.2, emit=.3); P["w"] = (1.25, 3.0, Z+3.25); P["cw"] = (.75, 3.0, Z-.55); light("AREA", (0, -6, Z+5), (0, 4, Z+1), 700, "#ffe2b0", 6, 4)
IC = mat("#d4efff", .08, coat=1, alpha=.62, emit=.12); IW = mat("#f4fcff", .2, coat=1, alpha=.85, emit=.15)
prof = [(0, 0), (.74, 0), (.78, .08), (.8, .3), (.84, .34), (.86, .46), (1.02, 1.5), (1.05, 1.76), (1.16, 1.8), (1.18, 1.87), (1.13, 1.93), (1.02, 1.9), (.98, 1.5), (0, 1.4)]
def bucket(x, y, z, i):
    lathe(prof, G, 72, (x, y, z)); [ball((x+q*1.08, y-.1, z+1.35), .14, G) for q in (-1, 1)]
def cubes(x, y, z, i, back):
    r = random.Random(i*7+back)
    for k in range(5 if back else 7):
        a = (k+.5)/(5 if back else 7)*pi+(0 if back else pi); s = r.uniform(.26, .36); o = box(-s, s, -s, s, -s, s, IC if k % 3 else IW, .07); o.location = (x+.86*cos(a), y+.75*sin(a), z+1.86+r.uniform(-.05, .16)+(.2 if back else 0)); o.rotation_euler = (r.uniform(-.6, .6), r.uniform(-.6, .6), r.uniform(0, 3))
for i, x in enumerate(SEATS):
    cubes(x, 1.2, F, i, 1); front(bucket, x, 1.2, F, i); front(cubes, x, 1.2, F, i, 0); P[f"s{i}"] = (x, 1.0, F+2.72); P[f"c{i}"] = (x, -.6, 2.9)
