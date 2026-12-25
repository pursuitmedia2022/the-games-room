import sys, os; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, H+"/../one-take-story"]
from kit import *; from cast import person
reset(); sky([(0, "#8a6a70"), (1, "#40303c")], .5); box(-20, 20, 3, 3.2, -10, 20, mat("#5a1a24", .8), 0)
ids = "flambe ida donna fiasco quackett weeds bags dottie hunch".split()
for i, k in enumerate(ids): person(k, ((i % 5-2)*3.7+(1.8 if i > 4 else 0), 0, 0 if i > 4 else 6.0), 1, 0, i % 2 == 0)
light("AREA", (-6, -14, 16), (0, 0, 4), 2600, "#ffe6c8", 7); light("AREA", (12, -8, 8), (0, 0, 4), 700, "#a8c0ff", 5); light("AREA", (0, 2.5, 14), (0, 0, 4), 600, "#ffd0a0", 8, 2)
camera((0, -30, 6.2), (0, 0, 5.3), 50); render(sys.argv[1], 1900, 1160, 100, 40)
