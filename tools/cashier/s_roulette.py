# The last bus (Kevin's pick, 2026-12-26): the winner leaves with the car and the house from the intro, everybody else waits at the bus stop.
# roulette_car.png = the film's car without what is behind the driver, so a chip can sit in it
G = GOLD(); WD = M("#7c3514", .3, noise=.35, nscale=2, coat=.8); DW = M("#3f1a0b", .3, noise=.3, nscale=2, coat=.6); BF = M("#1b4688", .9, noise=.12, nscale=14); CR = M("#fff4dc", .5); RD = M("#b3141f", .75, noise=.1, nscale=6); FONT = HD+"/marcellus.ttf"
def lit(): light("AREA", (-7, -16, 22), (0, 3, 7), 4300, "#fff0d4", 14, 8); light("AREA", (18, -12, 12), (4, 3, 6), 1300, "#bcd0ff", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 850, "#fff4e4", 26, 3); sky([(0, "#8a5a34"), (1, "#7088b8")], .8)
lit(); F = 3.3; ST = M("#8d93a4", .85, noise=.2, nscale=3); RO = M("#2c3140", .9, noise=.2, nscale=3)
if N: box(-E, E, -.4, 2.6, 1.3, F-.25, M("#39476a", .8, noise=.12), .06); box(-E-.12, E+.12, -.55, 2.7, F-.35, F, ST, .08); box(-E-.12, E+.12, -.5, 2.7, 1.1, 1.4, ST, .06)
if TOP:
    y = 5.2; Z = 7.1; box(-6.9, 6.9, 3.2, 8, 1.3 if N else Z-1.9, Z-.3, M("#24375f", .8), .06); box(-7.05, 7.05, 3.0, 8, Z-.35, Z, ST, .06); box(-6.6, 6.6, 3.05, 7.8, Z-.02, Z+.05, RD, .02)
    sprite("brand/roulette/film/house.webp", (4.35, 6.4, Z+2.95), 5.0, emit=.25); front(lambda: sprite("../tools/cashier/roulette_car.png", (-1.9, 5.0, Z+1.98), 7.6, emit=.25)); sprite("brand/roulette/film/car.webp", (-1.9, 5.05, Z+1.98), 7.6, emit=.25)
    P["w"] = (-2.3, 4.6, Z+4.35); P["cw"] = (-1.9, 2.6, Z+.45)
def bench():
    for q in range(3): box(-E+.5, E-.5, 1.5, 1.62, F+1.1+q*.62, F+1.55+q*.62, WD, .04)
    for q in range(3): box(-E+.5, E-.5, .2+q*.45, .55+q*.45, F+.85, F+.97, WD, .04)
    for x in [s+SP/2 for s in SEATS[:-1]]+[-E+.6, E-.6]: box(x-.08, x+.08, .2, 1.6, F, F+.86, DW, .03); box(x-.08, x+.08, 1.45, 1.6, F, F+2.9, DW, .03)
if N: bench()
if N: x = E-.15; cyl((x, .9, F), (x, .9, F+5.4), .1, M("#c9ced8", .3, metal=.8), n=20); box(x-.75, x+.75, .75, .87, F+4.2, F+5.5, M("#d42a2e", .4, coat=.4), .08); text("BUS", (x, .7, F+5.0), .62, CR, .02, FONT); text("STOP", (x, .7, F+4.5), .5, CR, .02, FONT)
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, .3, F+2.0); P[f"c{i}"] = (x, -.6, 2.85)
