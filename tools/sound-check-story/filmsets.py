# The intro film's scenery: python filmsets.py <front|curtain|lair|candle3|chandelier|crypt> <scale%> <samples> <outdir>
# Everything but the lair and the crypt has a see-through background, so site/js/lib/opfilm.js can stack them like flats on a stage.
import sys, os; sys.argv_ = sys.argv[:]; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, "opera.py")).read(); name, scale, spp, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
exec(src[src.index("from kit import *"):src.index("name, scale")]); exec(src[src.index("reset(); P"):src.index("if name in (")].replace("reset(); P = {}", "reset(); P = {}", 1))
W, H = {"front": (1600, 900), "curtain": (1000, 1000), "lair": (1920, 1080), "crypt": (1920, 1080), "candle3": (500, 1100), "chandelier": (1000, 760)}[name]
red = mat("#a3122c", .8, noise=.15, nscale=2); wax = mat("#fff0d0", .5, emit=.25); flame = mat("#ffc25a", emit=30); stone = mat("#5c6b78", .85, noise=.35, nscale=1.2, bump=.6); clear = True
def glow(p, e=60, c="#ffb868", s=.3): light("POINT", p, (0, 0, 0), e, c, s)
def candle(x, y, z, h, r=.13, e=26): cyl((x, y, z), (x, y, z+h), r, wax, n=24, b=.03); cyl((x, y, z+h), (x, y, z+h+.09), .015, dark, n=6); ball((x, y, z+h+.22), .1, flame, (1, 1, 2), 14)
def candelabra(x, y, z, k=1, e=90):
    lathe([(0, 0), (.5*k, 0), (.45*k, .1*k), (.12*k, .25*k), (.09*k, 1.4*k), (.16*k, 1.5*k), (.07*k, 1.7*k), (.07*k, 2.2*k)], gold, 40, loc=(x, y, z)); candle(x, y, z+2.2*k, .6*k, .1*k)
    for d in (-1, 1):
        for w, u in ((.55, 1.9), (1.05, 2.05)): cable([(x, y, z+1.5*k)]+[(x+d*w*k*sin(t*pi/2/6), y, z+(1.5+(u-1.5)*(1-cos(t*pi/2/6)))*k) for t in range(1, 7)], .05*k, gold); lathe([(.05*k, 0), (.17*k, .06*k), (.17*k, .1*k), (0, .1*k)], gold, 24, loc=(x+d*w*k, y, z+u*k)); candle(x+d*w*k, y, z+(u+.1)*k, .5*k, .08*k)
    glow((x, y-.7, z+3*k), e)
def arch(cx, y, r, base, spring, m, depth=1.2, thick=.9):
    for d in (-1, 1): cyl((cx+d*(r+thick/2), y, base), (cx+d*(r+thick/2), y, spring), thick*.55, m, n=20); box(cx+d*(r+thick/2)-thick*.7, cx+d*(r+thick/2)+thick*.7, y-.65, y+.65, spring-.25, spring+.1, m, .08)
    n = 15
    for i in range(n): a = pi*(i+.5)/n; box(-thick/2, thick/2, -depth/2, depth/2, -(r+thick/2)*pi/n/2*1.08, (r+thick/2)*pi/n/2*1.08, m, .07, rot=(0, -a, 0)).location = (cx+(r+thick/2)*cos(a), y, spring+(r+thick/2)*sin(a))
if name == "front": # the frame of the stage: pillars, a pelmet of swags, the footlights
    sky([(0, "#5a2020"), (1, "#c89060")], .55)
    for d in (-1, 1):
        x = d*7.35; box(min(d*6.9, d*12), max(d*6.9, d*12), 1, 1.6, -5, 12, mat("#5a1420", .75, noise=.2, nscale=1.5), .05); cyl((x, .4, -3.2), (x, .4, 7), .52, mat("#ecd9b4", .4, coat=.4), n=48); box(x-.85, x+.85, -.5, 1.3, -5, -3.2, gold, .12)
        for z in (-3.1, -2.7, 5.4, 6.6): torus((x, .4, z), .58, .11, gold)
        for k in range(12): a = pi+pi*(k+.5)/12; cyl((x+.53*cos(a), .4+.53*sin(a), -2.4), (x+.53*cos(a), .4+.53*sin(a), 5.2), .035, gold, n=8)
        ball((x, -.1, 4.7), .42, gold, (1, .5, 1.1))
        swag(min(d*6.7, d*5.7), max(d*6.7, d*5.7), .9, -3.2, 7, red, 3.2, .16)
    for k in range(6): x0 = -6.9+k*2.3; n = 26; [torus((0, 0, -500), .1, .02, gold) for _ in ()]; swag(x0, x0+2.3, .5, 4.35-.35*(k % 2 == 0), 8, red, 3.4, .2)
    for k in range(6): cable([(-6.9+k*2.3+2.3*t/14, .2, 4.75-.75*sin(pi*t/14)) for t in range(15)], .07, gold); ball((-6.9+k*2.3, .1, 4.6), .16, gold); lathe([(.05, 0), (.13, -.1), (.17, -.6), (0, -.6)], gold, 20, loc=(-6.9+k*2.3, .1, 4.5))
    box(-9, 9, -.8, 1.4, -4.6, -3.5, mat("#6b3a1c", .3, coat=.7, noise=.3, nscale=2), .06); box(-9, 9, -1.0, -.7, -3.75, -3.4, gold, .1)
    for i in range(12): x = -6.05+i*1.1; ball((x, -.75, -3.2), .2, mat("#ffd890", emit=10), (1, .8, 1), 16); lathe([(.26, 0), (.31, .24), (.2, .24), (.2, 0)], gold, 24, loc=(x, -.95, -3.42))
    light("AREA", (0, -9, 8), (0, 0, 1), 1500, "#ffd8b0", 7); light("AREA", (0, -10, -3), (0, 0, 1), 500, "#ffb070", 10, 2); camera((0, -20, .6), (0, 0, .6), 50)
if name == "curtain": # one half, square on: the film slides and squeezes it
    sky([(0, "#4a1820"), (1, "#a06050")], .5); swag(-5, 5, 0, -5, 5.2, red, 1.9, .42); box(-5, 5, -.62, -.5, -4.5, -4.1, gold, .05); [cyl((-5+i*.16, -.6, -4.5), (-5+i*.16, -.6, -4.95), .045, gold, n=8) for i in range(63)]
    light("AREA", (-5, -10, 7), (0, 0, 0), 1700, "#ffd0b0", 4); light("AREA", (4, -8, -6), (0, 0, -2), 500, "#ff9060", 6); camera((0, -20, 0), (0, 0, 0), 69)
if name in ("lair", "crypt"):
    clear = False; sky([(0, "#1c3a4a"), (.5, "#142a44"), (1, "#101c38")], .55)
    ground(lambda x, y: .05*sin(3.1*x+1.3*y)*cos(2.3*y-x), -26, 26, -14, 40, mat("#0f3a44", .06, coat=1), 200, 160) if name == "lair" else box(-26, 26, -14, 40, -.6, 0, stone, 0)
    for y in (6, 13, 20): [arch(cx, y, 3.6, -1, 5.2, stone) for cx in (-9, 0, 9)]; box(-26, 26, y+.7, y+1, 9.6, 16, stone, 0)
    box(-40, 40, 33, 34, -2, 30, mat("#2a5a78", .9), 0)
if name == "lair": # under the stage: the lake, and an organ as big as a house
    box(-6.2, 6.2, 3.2, 8.4, -.5, .75, stone, .2); box(-4.4, 4.4, 5.0, 6.6, .7, 2.5, mat("#5a2a18", .35, coat=.6, noise=.3, nscale=2), .12); box(-4.7, 4.7, 4.8, 6.7, 2.45, 2.75, gold, .1); box(-2.6, 2.6, 4.5, 5.1, 1.7, 1.85, mat("#f8f0dc", .3), .03)
    for i in range(23):
        d = i-11; h = 3.4+3.6*abs(cos(d*pi/11))**1.2 if abs(d) != 11 else 7; r = .17; x = d*.385; cyl((x, 5.9, 2.7), (x, 5.9, 2.7+h), r, brass, n=28); cyl((x, 5.9, 2.7+h), (x, 5.9, 2.72+h), r*.8, dark, n=28); box(x-.1, x+.1, 5.68, 5.76, 3.2, 3.42, dark, .03)
    for d in (-1, 1): candelabra(d*5.4, 3.6, .75, 1.0, 130); candelabra(d*9.2, 8, -.1, 1.35, 150); candelabra(d*2.9, 4.7, 2.75, .5, 30); [candle(d*(6.6+.5*k), 2.2-.5*k, -.05, .5+.25*(k % 2), .14) for k in range(4)]; glow((d*7.4, .6, 1), 60)
    light("SPOT", (0, -7, 13), (0, 5.4, 4), 3400, "#ffe2b8", .8, spot=44, blend=.7); light("AREA", (0, 28, 9), (0, 10, 3), 2600, "#4ab0d8", 12); light("AREA", (0, -14, 7), (0, 3, 2), 700, "#8ab8e8", 12); camera((0, -15, 3.1), (0, 5, 4.0), 32)
if name == "crypt": # where ghosts come from: moonlight and mist
    light("AREA", (0, 28, 10), (0, 8, 2), 5200, "#7ad0ff", 14); light("AREA", (-10, -10, 12), (0, 6, 2), 1500, "#8ab0ff", 8); light("POINT", (0, 9, 1.5), (0, 0, 0), 500, "#80e0ff", 2)
    for d in (-1, 1): candelabra(d*6.4, 3.4, 0, 1.2, 60)
    camera((0, -15, 3.1), (0, 5, 4.0), 32)
if name == "candle3":
    sky([(0, "#4a2a1a"), (1, "#c8a070")], .6); lathe([(0, 0), (.95, 0), (1.05, .14), (.98, .18), (.75, .09), (0, .1)], gold, 80); lathe([(.4, .06), (.3, .5), (.44, .62), (.52, .7), (.52, .86), (0, .86)], gold, 64); lathe([(.4, .8), (.4, 4.2), (.35, 4.3), (.2, 4.2), (0, 4.18)], mat("#fff0d0", .5, emit=.12), 64); cable([(0, 0, 4.15), (.01, 0, 4.36), (.05, 0, 4.5)], .035, dark)
    for a, l in ((-1.9, 1.5), (-1.2, .8), (-2.5, .6), (-.7, 1.1)): cyl((.39*cos(a), .39*sin(a), 4.2), (.4*cos(a), .4*sin(a), 4.2-l), .07, mat("#fff0d0", .5, emit=.12), .1); ball((.4*cos(a), .4*sin(a), 4.2-l), .1, mat("#fff0d0", .5, emit=.12))
    light("AREA", (-4, -7, 6), (0, 0, 2), 620, "#ffe0b0", 3); light("AREA", (4, -4, 3), (0, 0, 2), 220, "#ffb070", 3); P["wick"] = (.05, 0, 4.5); camera((0, -14, 2.8), (0, 0, 2.3), 95)
if name == "chandelier":
    sky([(0, "#5a3020"), (1, "#e0b080")], .7); C = mat("#e6f0ff", .02, coat=1, trans=.7); lathe([(0, 1.9), (.3, 1.7), (.16, 1.0), (.45, .3), (.2, -.4), (.1, -.9), (0, -1)], gold, 48); cyl((0, 0, 1.8), (0, 0, 8), .05, gold)
    for r, z, n in ((2.9, 0, 18), (1.7, .9, 11)):
        torus((0, 0, z), r, .08, gold); torus((0, 0, z-.18), r-.03, .04, gold)
        for i in range(n): a = 2*pi*(i+.5)/n; x, y = r*cos(a), r*sin(a); cyl((x, y, z), (x, y, z+.5), .06, wax, n=12); ball((x, y, z+.66), .1, flame, (1, 1, 1.9), 12); [ball((x, y, z-.3-.22*k), .1-.014*k, C, n=12) for k in range(3)]; cable([(x, y, z), (x*.5, y*.5, z-.4), (0, 0, z+.15)], .04, gold); cable([(x*(1-t/8*.42 if z == 0 else 1-t/8*.8), y*(1-t/8*.42 if z == 0 else 1-t/8*.8), z+(.9*t/8 if z == 0 else .9*t/8)-.35*sin(pi*t/8)) for t in range(9)], .035, C)
    light("AREA", (-4, -8, 5), (0, 0, 0), 700, "#ffe0b0", 4); light("POINT", (0, 0, .4), (0, 0, 0), 160, "#ffcf8a", .5); camera((0, -18, -1.6), (0, 0, .35), 82)
bpy.context.scene.render.film_transparent = clear
render(f"{out}/{name}.png", W, H, scale, spp, 0, pts=P or None)
