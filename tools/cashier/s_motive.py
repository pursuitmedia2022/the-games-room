# Sir Monty left the hotel to whoever solved it: the winner has the roof terrace, everybody else gets a room
src = open(HD+"/../motive/scenes.py").read(); a = src.index("def dolls("); b = src.index('if name == "doll1"'); exec(src[a:b])
night(); dolls(2.6, False); light("AREA", (9, -26, 14), (9, 0, 6), 3000, "#ffe9cc", 16, 8); P.clear()
[cloud(*q) for q in ((-12, 40, 17, 4.2, 1), (0, 44, 23, 4.8, 2), (22, 46, 23, 4.5, 3), (36, 40, 17, 5, 4), (50, 42, 20, 4, 5))]
Z = 7.9; heap(7.5, 1.2, Z, 1.0, .7, .8, 170, 2, .62, 5); heap(11.2, 1.2, Z, 1.0, .7, .8, 170, 3, .62, 5); bag(8.2, .7, Z, .62, .2, -.05); bag(10.5, .7, Z, .62, -.2, .05); [cashpile(x, .55, Z, ((2, 2), (1, 2), (1, 1)), .5, 1, .1) for x in (6.95, 11.85)]
sprite("brand/motive/monty.webp", (12.7+3.1, -.05, 3.95+1.35), 1.6)
X = 9.53; rooms_ = {"s0": (0, 2), "s1": (2, 2), "s2": (0, 1), "s3": (1, 1), "s4": (0, 0), "s5": (1, 0), "s6": (2, 0)}
for k, (i, j) in rooms_.items(): P[k] = (6.35*i+3.0, .4, 3.95*j+2.0); P["c"+k[1]] = (6.35*i+3.0, -.3, 3.95*j+.72)
P["w"] = (X, .3, Z+2.55); P["cw"] = (X, -.3, Z+.72); P["cm"] = (12.7+3.1, -.3, 3.95+.55)
o = cam(48, 7.6, 6.75, k=40.5); o.location.x = X; cam = lambda *a, **k: None
light("SPOT", (X, -14, 22), (X, 1, Z+2), 2600, "#ffe2a8", .4, spot=20, blend=.6)
