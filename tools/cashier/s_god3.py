# Dinner time: the winner has tamed the Hydra; everyone else is in the feeding bowls
G = GOLD(); MB = M("#f1ece2", .35, coat=.4, noise=.1, nscale=.8); LP = M("#1c3f9a", .35, coat=.6, noise=.15); RD = M("#c8401e", .35, coat=.6)
sky([(0, "#ffe2c0"), (.1, "#cfe6f4"), (.5, "#6fb4e0"), (1, "#3a84c8")], .9)
box(-E, E, -2, 2.6, .8, 2.5, LP, .06); box(-E-.08, E+.08, -2.1, 2.7, .7, .95, G, .03); box(-E-.12, E+.12, -2.1, 2.7, 2.45, 2.8, MB, .06)
if TOP:
    s = sprite("../work/hydra.png", (0, 3.4, 7.55), 14.0, emit=.75); P["w"] = (0, 2, 14.0); P["cw"] = (0, 1, 5.6)
def bowl(x):
    lathe([(0, 0), (1.02, 0), (1.12, .1), (.98, .95), (.9, 1.0), (.84, .9)], RD, 64, (x, -.4, 2.8)); torus((x, -.4, 3.78), .93, .07, G); torus((x, -.4, 2.95), 1.1, .05, G)
    text("DIN DIN", (x, -1.5, 3.32), .36, M("#fff2d6", .5), .01, HD+"/josefin.ttf")
for i, x in enumerate(SEATS): front(bowl, x); P[f"s{i}"] = (x, -.2, 4.4); P[f"c{i}"] = (x, -2, 2.3)
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1100, "#bfe4ff", 6, 6)
