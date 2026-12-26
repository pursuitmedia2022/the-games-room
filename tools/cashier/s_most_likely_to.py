# The Daily Disgrace (Kevin 2026-12-26: "Hot off the press"): the winner's front page comes off the big press; the others ride the belt on bundles of papers
G = GOLD(); INK = M("#17130f", .8); PAGE, CREAM = M("#f7f0dd", .9), M("#e9dcbd", .9); DARK = M("#33190d", .5, noise=.3, nscale=2); IRON = M("#1f4a40", .4, metal=.45); IR2 = M("#143029", .45, metal=.5); STEEL = M("#aab2b4", .28, metal=.95)
sky([(0, "#6a5a4a"), (1, "#3a3038")], .8); F = 5.4
def bundle(x, y, z, w, dd, h, seed): # newspapers tied with string
    q = random.Random(seed); n = 6; s = M("#a5753a", .9)
    for i in range(n): a, b = q.uniform(-.05, .05), q.uniform(-.05, .05); box(x-w/2+a, x+w/2+a, y-dd/2+b, y+dd/2+b, z+i*h/n, z+(i+.86)*h/n, PAGE if i % 2 else CREAM, .03)
    box(x-.06, x+.06, y-dd/2-.1, y+dd/2, z, z+h+.03, s, .02); box(x-w/2-.1, x+w/2+.1, y-.06, y+.06, z, z+h+.03, s, .02)
def wheel(x, z, r): # a cog on the side of the press
    o = lathe([(0, .3), (r*.3, .3), (r*.32, .14), (r*.72, .14), (r*.76, .26), (r, .26), (r, 0)], G, 64, (x, 4.35, z)); o.rotation_euler = (pi/2, 0, 0); cyl((x, 4.2, z), (x, 3.9, z), r*.2, STEEL, n=24)
    [cyl((x+r*cos(a), 4.3, z+r*sin(a)), (x+r*cos(a), 4.12, z+r*sin(a)), .13, G, n=12) for a in [k*pi/8 for k in range(16)]]
if TOP:
    box(-6.6, 6.6, 4.2, 10, 1.3 if not N else 3.0, F+.4, IRON, .1); box(-6.7, 6.7, 4.1, 10, F+.2, F+.44, G, .03)
    for k in (-1, 1): box(k*5.4-.7, k*5.4+.7, 4.4, 9, F+.4, 13.0, IRON, .2); wheel(k*5.4, 7.5, .92); wheel(k*5.4, 11.1, .66); cyl((k*5.4, 6.4, 14.3), (k*5.4, 6.4, 14.5), .42, IR2, n=32); ball((k*5.4, 6.4, 14.55), .4, M("#d8140c", .15, coat=1, emit=.5))
    box(-5, 5, 8.6, 8.9, F, 13.2, M("#1c1512", .9), 0); cyl((-4.7, 7.2, 13.0), (4.7, 7.2, 13.0), 1.05, STEEL, n=64); cyl((-4.7, 6.4, F+1.2), (4.7, 6.4, F+1.2), .9, STEEL, n=64); box(-6.2, 6.2, 5.6, 8.8, 13.8, 14.3, IRON, .1); box(-6.25, 6.25, 5.5, 5.7, 13.76, 13.9, G, .02)
    box(-3.7, 3.7, 5.35, 5.42, F+1.0, 13.2, PAGE, .01); text("The Daily Disgrace", (0, 5.3, 12.55), 1.0, INK, .01, HD+"/pirata.ttf"); box(-3.4, 3.4, 5.3, 5.34, 12.0, 12.06, INK, 0); box(-3.1, 3.1, 5.3, 5.34, 7.9, 11.7, M("#b9ae96", .85), 0)
    P["w"] = (0, 5.2, 9.75); P["cw"] = (0, 4, 7.35)
if N: # the belt
    box(-E, E, -.9, 3.6, 1.3, 3.1, DARK, .06); box(-E, E, -.95, 3.4, 3.05, 3.4, M("#26221f", .75), .12); [cyl((k*(E+.02), -.95, 3.22), (k*(E+.02), 3.4, 3.22), .36, STEEL, n=32) for k in (-1, 1)]
for i, x in enumerate(SEATS): bundle(x, 1.0, 3.42, 2.1, 1.7, .95, i+3); P[f"s{i}"] = (x, .9, 5.3); P[f"c{i}"] = (x, -1.0, 2.6)
light("SPOT", (0, -8, 26), (0, 5, 9.5), 6500, "#ffe9b8", .5, spot=34, blend=.6); light("AREA", (-6, -16, 22), (0, 3, 7), 4300, "#ffe9cc", 14, 8); light("AREA", (20, -12, 14), (4, 4, 6), 1200, "#b8c8ff", 5, 9); light("AREA", (0, -16, 5), (0, 0, 3), 900, "#ffe6c8", 26, 3)
