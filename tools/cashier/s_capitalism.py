# Champagne tower: the winner is the golden glass at the top; everybody else is holding it up from underneath
GAP, RISE = 3.3, 3.35; G = GOLD(); PG = M("#f0b040", .18, metal=1); BL = M("#0b0b0f", .12, coat=1); CH = mat("#ffc040", .08, coat=1, alpha=.5, emit=.35); GL = mat("#f4f8ff", .04, coat=1, alpha=.14); GR = M("#ffffff", .1, coat=1, emit=.25)
sky([(0, "#8a6a40"), (.5, "#e8c890"), (1, "#5a4a50")], .85)
ROWS = {0: [], 1: [1], 2: [2], 3: [3], 4: [4], 5: [3, 2], 6: [4, 2], 7: [4, 3], 8: [5, 3]}[N]  # glasses a row, from the bottom
Wd = 1.95 if ONLY else max(5.6, max(ROWS, default=1)*GAP/2+.5)
box(-Wd, Wd, -2, 3.2, .8, 1.5, BL, .08); box(-Wd-.08, Wd+.08, -2.1, 3.25, .7, .9, G, .03); box(-Wd-.08, Wd+.08, -2.1, 3.25, 1.42, 1.56, G, .03)
def coupe(x, y, z, s, bowl, stem, wine, H):
    lathe([(0, 0), (.95, .0), (.95, .06), (.14, .2), (.09, .35), (.09, H), (.3, H+.12), (.95, H+.4), (1.42, H+.95), (1.5, H+1.3), (1.44, H+1.3), (1.36, H+.97), (.9, H+.5), (0, H+.25)], bowl, 72, (x, y, z), (s,)*3); torus((x, y, z+s*(H+1.3)), 1.47*s, .035*s, stem); torus((x, y, z+.04*s), .95*s, .03*s, stem)
    lathe([(0, H+.28), (.9, H+.52), (1.12, H+.7), (0, H+.7)], wine, 64, (x, y, z), (s,)*3)
z = 1.55; k = N
for j, n in enumerate(ROWS):
    k -= n  # the higher up, the richer
    for i in range(n):
        x, y = (i-(n-1)/2)*GAP, -.3+j*1.5; front(coupe, x, y, z, .98, GL, GR, CH, 1.35); P[f"s{k+i}"] = (x, y+.2, z+3.4); P[f"c{k+i}"] = (x, y-1.3, z+1.42)
    z += RISE
if TOP:
    y = 3.0; s = 1.2
    coupe(0, y, z, s, PG, G, M("#ffcf60", .1, coat=1, emit=.2), 1.1); P["w"] = (0, y-.4, z+s*2.4+1.3); P["cw"] = (0, y-2, z+s*1.95); light("AREA", (0, y-9, z+5), (0, y, z+2), 600, "#ffe9c0", 5, 4)
SEATS = []
light("AREA", (-7, -16, 20), (0, 3, 7), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 12), (4, 3, 7), 1500, "#ffd9a0", 6, 8); light("AREA", (0, 10, 8), (0, 0, 7), 1500, "#ffd890", 10, 8)
