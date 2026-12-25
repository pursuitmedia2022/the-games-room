"""Hub artwork (backdrops) for Party Games, Classic Games and Drinking Games: 1600x900 animated SVG scenes.
  python3 tools/hubs/art.py site/brand/hubs
"""
import os, sys, math, random
W, H = 1600, 900
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")

def wrap(title, defs, css, body, bg):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="{title}">
<title>{title}</title><defs>{defs}</defs><style>[class] {{ transform-box: fill-box; transform-origin: center; }}{css}</style>
<rect width="{W}" height="{H}" fill="{bg}"/>{body}</svg>
'''

def party():
    r = random.Random(11)
    defs = '''<radialGradient id="pv" cx="50%" cy="20%" r="80%"><stop offset="0" stop-color="#3a1450"/><stop offset=".55" stop-color="#160a22"/><stop offset="1" stop-color="#070708"/></radialGradient>
<linearGradient id="beamP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4fa3" stop-opacity=".55"/><stop offset="1" stop-color="#ff4fa3" stop-opacity="0"/></linearGradient>
<linearGradient id="beamB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fd8ff" stop-opacity=".5"/><stop offset="1" stop-color="#4fd8ff" stop-opacity="0"/></linearGradient>
<linearGradient id="beamY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23d" stop-opacity=".45"/><stop offset="1" stop-color="#ffd23d" stop-opacity="0"/></linearGradient>
<radialGradient id="ball" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#9aa3b2"/><stop offset="1" stop-color="#2a2f3a"/></radialGradient>
<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter><filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>'''
    beams = ""
    for i, (x, g, a, d) in enumerate([(120, "beamP", 28, 7), (1480, "beamB", -28, 8), (520, "beamY", 12, 6), (1080, "beamP", -12, 9), (800, "beamB", 0, 6.5)]):
        beams += f'<g class="sweep" style="transform-origin:{x}px -20px;transform-box:view-box;animation-duration:{d}s;--a:{a}deg"><path d="M{x-14},-20 L{x+14},-20 L{x+260},{H} L{x-260},{H}Z" fill="url(#{g})" filter="url(#blur8)"/></g>'
    # disco ball
    bx, by, br = 800, 120, 74
    facets = ""
    for row in range(-4, 5):
        for col in range(-5, 6):
            fx, fy = bx + col * 15, by + row * 15
            if (fx - bx) ** 2 + (fy - by) ** 2 < (br - 6) ** 2:
                op = r.uniform(.1, .7)
                facets += f'<rect class="glint" style="animation-delay:{-r.uniform(0,3):.2f}s" x="{fx-6}" y="{fy-6}" width="12" height="12" fill="#fff" opacity="{op:.2f}"/>'
    ball = f'<line x1="{bx}" y1="0" x2="{bx}" y2="{by-br}" stroke="#555" stroke-width="3"/><circle cx="{bx}" cy="{by}" r="{br}" fill="url(#ball)"/>{facets}<circle cx="{bx}" cy="{by}" r="{br+40}" fill="#fff" opacity=".08" filter="url(#blur8)"/>'
    # sparkles from ball
    sp = "".join(f'<circle class="glint" style="animation-delay:{-r.uniform(0,3):.2f}s" cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,H*.7):.0f}" r="{r.uniform(2,5):.1f}" fill="{r.choice(["#fff","#ff4fa3","#4fd8ff","#ffd23d"])}" opacity=".8"/>' for _ in range(70))
    # confetti
    cols = ["#ff4fa3", "#4fd8ff", "#ffd23d", "#8dff7a", "#b98cff", "#ff7a3d"]
    conf = "".join(f'<g class="fall" style="animation-duration:{r.uniform(5,9):.1f}s;animation-delay:{-r.uniform(0,9):.1f}s"><rect class="spin" style="animation-duration:{r.uniform(.8,2):.1f}s" x="{r.uniform(0,W):.0f}" y="-30" width="{r.uniform(10,18):.0f}" height="{r.uniform(5,9):.0f}" fill="{r.choice(cols)}"/></g>' for _ in range(90))
    # balloons
    bal = ""
    for x, y, c, s in [(170, 330, "#ff4fa3", 1), (260, 260, "#ffd23d", .85), (1390, 300, "#4fd8ff", 1), (1480, 380, "#b98cff", .8), (1300, 220, "#ff7a3d", .7)]:
        bal += f'<g class="float" style="animation-delay:{-r.uniform(0,4):.1f}s"><path d="M{x},{y+70*s} q-10,60 6,120 t-4,120" stroke="#ddd" stroke-width="2" fill="none" opacity=".5"/><ellipse cx="{x}" cy="{y}" rx="{52*s:.0f}" ry="{66*s:.0f}" fill="{c}"/><ellipse cx="{x-16*s:.0f}" cy="{y-22*s:.0f}" rx="{12*s:.0f}" ry="{20*s:.0f}" fill="#fff" opacity=".35"/><path d="M{x-8},{y+66*s:.0f} h16 l-8,12z" fill="{c}"/></g>'
    # crowd silhouettes
    crowd = ""
    x = -20
    while x < W + 40:
        hgt = r.uniform(150, 230); hr = r.uniform(30, 40); y = H - hgt
        crowd += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{hr:.0f}"/><path d="M{x-hr*1.9:.0f},{H} Q{x-hr*1.9:.0f},{y+hr*1.5:.0f} {x:.0f},{y+hr*1.3:.0f} Q{x+hr*1.9:.0f},{y+hr*1.5:.0f} {x+hr*1.9:.0f},{H}Z"/>'
        if r.random() < .35:
            side = r.choice([-1, 1]); ax = x + side * hr * 1.4
            crowd += f'<path class="wave" style="animation-delay:{-r.uniform(0,1.2):.1f}s;transform-origin:{ax:.0f}px {y+hr*1.6:.0f}px;transform-box:view-box" d="M{ax-10:.0f},{y+hr*1.6:.0f} L{ax+side*40:.0f},{y-hr*2.2:.0f} L{ax+side*40+18:.0f},{y-hr*2.2:.0f} L{ax+12:.0f},{y+hr*1.6:.0f}Z"/>'
        x += r.uniform(70, 110)
    css = """
.sweep { animation: sweep ease-in-out infinite alternate; }
@keyframes sweep { from { transform: rotate(calc(var(--a) * -1)); } to { transform: rotate(var(--a)); } }
.glint { animation: glint 2.2s ease-in-out infinite; }
@keyframes glint { 0%,100% { opacity: .1; } 50% { opacity: 1; } }
.fall { animation-name: fall; animation-timing-function: linear; animation-iteration-count: infinite; }
@keyframes fall { to { transform: translateY(960px); } }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg) scaleX(.4); } }
.float { animation: float 4s ease-in-out infinite; }
@keyframes float { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-22px) rotate(3deg); } }
.wave { animation: wave 1.2s ease-in-out infinite alternate; }
@keyframes wave { from { transform: rotate(-10deg); } to { transform: rotate(10deg); } }
"""
    body = f'<rect width="{W}" height="{H}" fill="url(#pv)"/>{beams}{sp}{bal}{ball}{conf}<g fill="#050407">{crowd}</g>'
    return wrap("Party Games", defs, css, body, "#070708")

def classic():
    r = random.Random(5)
    defs = '''<radialGradient id="cv" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#3b2a10"/><stop offset=".5" stop-color="#140f08"/><stop offset="1" stop-color="#070708"/></radialGradient>
<linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070708" stop-opacity="1"/><stop offset=".35" stop-color="#070708" stop-opacity=".2"/><stop offset="1" stop-color="#070708" stop-opacity="0"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset=".3" stop-color="#f2c65e"/><stop offset=".6" stop-color="#b98322"/><stop offset="1" stop-color="#5a3d10"/></linearGradient>
<linearGradient id="ivory" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8070"/><stop offset=".4" stop-color="#f7f3ea"/><stop offset="1" stop-color="#7a7060"/></linearGradient>
<linearGradient id="ebony" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050505"/><stop offset=".4" stop-color="#3a3a40"/><stop offset="1" stop-color="#050505"/></linearGradient>
<filter id="b10"><feGaussianBlur stdDeviation="10"/></filter><filter id="ds"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#000" flood-opacity=".7"/></filter>'''
    hz, vx = 470, 800  # horizon & vanishing point
    rays = "".join(f'<path d="M{vx},{hz} L{vx+1800*math.cos(math.radians(a-1.6)):.0f},{hz+1800*math.sin(math.radians(a-1.6)):.0f} L{vx+1800*math.cos(math.radians(a+1.6)):.0f},{hz+1800*math.sin(math.radians(a+1.6)):.0f}Z"/>' for a in range(180, 361, 10))
    # perspective checkerboard
    sq = ""; n = 12; z0, z1 = 1.0, 9.0
    def proj(u, z): return vx + (u * 260) / z, hz + 900 / z
    for row in range(14):
        za, zb = 1 + row * .6, 1 + (row + 1) * .6
        for col in range(-n, n):
            if (row + col) % 2: continue
            a, b, c, d = proj(col, za), proj(col + 1, za), proj(col + 1, zb), proj(col, zb)
            sq += f'<path d="M{a[0]:.0f},{a[1]:.0f} L{b[0]:.0f},{b[1]:.0f} L{c[0]:.0f},{c[1]:.0f} L{d[0]:.0f},{d[1]:.0f}Z"/>'
    board = f'<rect x="0" y="{hz}" width="{W}" height="{H-hz}" fill="#1a130a"/><g fill="#d4b07a" opacity=".22">{sq}</g><rect x="0" y="{hz}" width="{W}" height="{H-hz}" fill="url(#floorFade)"/><line x1="0" y1="{hz}" x2="{W}" y2="{hz}" stroke="#d4b07a" stroke-width="2" opacity=".6"/>'
    # chess pieces (simple stacked silhouettes)
    def piece(x, base, s, fill, kind):
        p = f'<ellipse cx="{x}" cy="{base}" rx="{70*s:.0f}" ry="{14*s:.0f}" fill="#000" opacity=".5" filter="url(#b10)"/>'
        p += f'<path d="M{x-62*s:.0f},{base} h{124*s:.0f} v{-18*s:.0f} q{-10*s:.0f},{-8*s:.0f} {-20*s:.0f},{-14*s:.0f} h{-84*s:.0f} q{-10*s:.0f},{6*s:.0f} {-20*s:.0f},{14*s:.0f}z" fill="{fill}"/>'
        p += f'<path d="M{x-34*s:.0f},{base-32*s:.0f} Q{x-22*s:.0f},{base-140*s:.0f} {x-26*s:.0f},{base-190*s:.0f} h{52*s:.0f} Q{x+22*s:.0f},{base-140*s:.0f} {x+34*s:.0f},{base-32*s:.0f}z" fill="{fill}"/>'
        p += f'<rect x="{x-40*s:.0f}" y="{base-202*s:.0f}" width="{80*s:.0f}" height="{14*s:.0f}" rx="{6*s:.0f}" fill="{fill}"/>'
        if kind == "pawn":
            p += f'<circle cx="{x}" cy="{base-232*s:.0f}" r="{34*s:.0f}" fill="{fill}"/>'
        elif kind == "king":
            p += f'<path d="M{x-30*s:.0f},{base-202*s:.0f} L{x-42*s:.0f},{base-262*s:.0f} h{84*s:.0f} L{x+30*s:.0f},{base-202*s:.0f}z" fill="{fill}"/>'
            p += f'<path d="M{x-7*s:.0f},{base-262*s:.0f} v{-22*s:.0f} h{-16*s:.0f} v{-14*s:.0f} h{16*s:.0f} v{-16*s:.0f} h{14*s:.0f} v{16*s:.0f} h{16*s:.0f} v{14*s:.0f} h{-16*s:.0f} v{22*s:.0f}z" fill="{fill}"/>'
        elif kind == "queen":
            p += f'<path d="M{x-30*s:.0f},{base-202*s:.0f} L{x-48*s:.0f},{base-270*s:.0f} L{x-24*s:.0f},{base-246*s:.0f} L{x},{base-282*s:.0f} L{x+24*s:.0f},{base-246*s:.0f} L{x+48*s:.0f},{base-270*s:.0f} L{x+30*s:.0f},{base-202*s:.0f}z" fill="{fill}"/><circle cx="{x}" cy="{base-290*s:.0f}" r="{10*s:.0f}" fill="{fill}"/>'
        elif kind == "rook":
            p += f'<path d="M{x-40*s:.0f},{base-202*s:.0f} v{-60*s:.0f} h{20*s:.0f} v{18*s:.0f} h{12*s:.0f} v{-18*s:.0f} h{16*s:.0f} v{18*s:.0f} h{12*s:.0f} v{-18*s:.0f} h{20*s:.0f} v{60*s:.0f}z" fill="{fill}"/>'
        return f'<g filter="url(#ds)">{p}</g>'
    pieces = piece(250, 860, 1.5, "url(#ebony)", "king") + piece(470, 760, 1.0, "url(#ivory)", "pawn") + \
             piece(1360, 870, 1.45, "url(#ivory)", "queen") + piece(1140, 740, .9, "url(#ebony)", "rook")
    # floating cards and dice
    def card(x, y, rot, rank, suit, red, delay):
        col = "#c8102e" if red else "#111"
        return (f'<g class="hover" style="animation-delay:{delay}s"><g transform="rotate({rot} {x} {y})" filter="url(#ds)">'
                f'<rect x="{x-62}" y="{y-88}" width="124" height="176" rx="12" fill="#f7f3ea" stroke="#d4b07a" stroke-width="3"/>'
                f'<text x="{x-48}" y="{y-56}" font-family="Georgia,serif" font-weight="700" font-size="30" fill="{col}">{rank}</text>'
                f'<text x="{x}" y="{y+26}" text-anchor="middle" font-size="76" fill="{col}">{suit}</text></g></g>')
    cards = card(620, 250, -14, "A", "♠", False, 0) + card(735, 228, 2, "K", "♥", True, -1.2) + card(850, 246, 16, "Q", "♦", True, -2.1)
    def die(x, y, rot, pips, delay):
        pts = {1: [(0, 0)], 3: [(-1, -1), (0, 0), (1, 1)], 5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}[pips]
        pp = "".join(f'<circle cx="{x+dx*18}" cy="{y+dy*18}" r="6" fill="#111"/>' for dx, dy in pts)
        return f'<g class="hover" style="animation-delay:{delay}s"><g transform="rotate({rot} {x} {y})" filter="url(#ds)"><rect x="{x-34}" y="{y-34}" width="68" height="68" rx="12" fill="#f7f3ea"/>{pp}</g></g>'
    dice = die(1010, 330, 18, 5, -0.6) + die(1090, 290, -12, 6, -1.8)
    chips = "".join(f'<g class="hover" style="animation-delay:{-i*.7}s"><ellipse cx="{x}" cy="{y}" rx="34" ry="12" fill="{c}" stroke="#fff" stroke-width="4" stroke-dasharray="8 8"/></g>' for i, (x, y, c) in enumerate([(540, 380, "#c8102e"), (940, 400, "#1d5fbf"), (1180, 170, "#d4b07a")]))
    sparkle = "".join(f'<circle class="tw" style="animation-delay:{-r.uniform(0,3):.1f}s" cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,hz):.0f}" r="{r.uniform(1.5,3.5):.1f}" fill="#ffe7a8"/>' for _ in range(50))
    css = """
.rays { animation: rot 90s linear infinite; transform-origin: 800px 470px; transform-box: view-box; }
@keyframes rot { from { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } to { transform: rotate(-4deg); } }
.hover { animation: hover 5s ease-in-out infinite; }
@keyframes hover { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-16px); } }
.tw { animation: tw 2.6s ease-in-out infinite; }
@keyframes tw { 0%,100% { opacity: .1; } 50% { opacity: 1; } }
"""
    body = f'<rect width="{W}" height="{H}" fill="url(#cv)"/><g class="rays" fill="#f2c65e" opacity=".07">{rays}</g><ellipse cx="{vx}" cy="{hz}" rx="520" ry="90" fill="#f2c65e" opacity=".22" filter="url(#b10)"/>{sparkle}{board}{chips}{cards}{dice}{pieces}'
    return wrap("Classic Games", defs, css, body, "#070708")

def drinking():
    r = random.Random(3)
    defs = '''<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b0e06"/><stop offset=".7" stop-color="#3a1d08"/><stop offset="1" stop-color="#120804"/></linearGradient>
<linearGradient id="shelfGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb03d" stop-opacity="0"/><stop offset="1" stop-color="#ffb03d" stop-opacity=".55"/></linearGradient>
<linearGradient id="counter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3414"/><stop offset=".08" stop-color="#2a170a"/><stop offset="1" stop-color="#0a0503"/></linearGradient>
<linearGradient id="beer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd36b"/><stop offset="1" stop-color="#e08a12"/></linearGradient>
<filter id="b6"><feGaussianBlur stdDeviation="6"/></filter><filter id="b20"><feGaussianBlur stdDeviation="20"/></filter>'''
    bottles = ""
    cols = ["#7a3a12", "#2d5a2a", "#8a6a1a", "#5a1a2a", "#1d3a5a", "#a05a1a", "#3a3a3a"]
    for shelf_y in (300, 520):
        x = 30
        bottles += f'<rect x="0" y="{shelf_y-120}" width="{W}" height="120" fill="url(#shelfGlow)"/>'
        while x < W - 30:
            w = r.uniform(34, 54); h = r.uniform(110, 170); c = r.choice(cols); neck = w * .32
            y = shelf_y
            bottles += (f'<path d="M{x:.0f},{y} v{-h*.62:.0f} q0,{-h*.12:.0f} {w/2-neck/2:.0f},{-h*.18:.0f} v{-h*.2:.0f} h{neck:.0f} v{h*.2:.0f} q{w/2-neck/2:.0f},{h*.06:.0f} {w/2-neck/2:.0f},{h*.18:.0f} v{h*.62:.0f}z" fill="{c}" opacity=".9"/>'
                        f'<rect x="{x+w*.15:.0f}" y="{y-h*.45:.0f}" width="{w*.7:.0f}" height="{h*.2:.0f}" fill="#f7e3b8" opacity=".55"/>'
                        f'<rect x="{x+w*.12:.0f}" y="{y-h*.6:.0f}" width="4" height="{h*.5:.0f}" fill="#fff" opacity=".25"/>')
            x += w + r.uniform(6, 22)
        bottles += f'<rect x="0" y="{shelf_y}" width="{W}" height="14" fill="#2a170a"/><rect x="0" y="{shelf_y}" width="{W}" height="3" fill="#ffcf7a" opacity=".6"/>'
    bokeh = "".join(f'<circle class="bk" style="animation-delay:{-r.uniform(0,6):.1f}s" cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,560):.0f}" r="{r.uniform(14,46):.0f}" fill="{r.choice(["#ffb03d","#ff4fa3","#3de3d0","#ffd36b"])}" opacity=".18" filter="url(#b6)"/>' for _ in range(40))
    neon = '<g class="buzz"><path d="M1240,90 h250 v110 h-250z" fill="none" stroke="#ff4fa3" stroke-width="6" filter="url(#b6)"/><path d="M1240,90 h250 v110 h-250z" fill="none" stroke="#ffd0e6" stroke-width="2"/><text x="1365" y="166" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="58" fill="none" stroke="#ffd0e6" stroke-width="2">OPEN</text><text x="1365" y="166" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="58" fill="none" stroke="#ff4fa3" stroke-width="6" filter="url(#b6)">OPEN</text></g>'
    counter = f'<rect x="0" y="690" width="{W}" height="210" fill="url(#counter)"/><rect x="0" y="686" width="{W}" height="8" fill="#ffcf7a" opacity=".5"/>'
    # glasses on counter: pint, coupe, shot glasses
    def pint(x):
        return (f'<g><path d="M{x-46},{560} L{x+46},{560} L{x+38},{694} L{x-38},{694}z" fill="url(#beer)" opacity=".92"/>'
                f'<path d="M{x-48},{548} q12,-18 30,-8 q16,-16 34,-4 q20,-8 32,12 v12 h-96z" fill="#fff8ea"/>'
                + "".join(f'<circle class="fizz" style="animation-delay:{-i*.5:.1f}s" cx="{x-20+i*10}" cy="680" r="3" fill="#fff" opacity=".7"/>' for i in range(5)) +
                f'<path d="M{x-46},{548} L{x-38},{694} L{x+38},{694} L{x+46},{548}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/></g>')
    def coupe(x):
        return (f'<path d="M{x-60},{590} Q{x},{660} {x+60},{590}z" fill="#ff4fa3" opacity=".8"/><path d="M{x-60},{590} Q{x},{660} {x+60},{590} M{x},{632} V{690} M{x-30},{692} H{x+30}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>'
                f'<circle cx="{x+24}" cy="{598}" r="10" fill="#8dff7a"/><line x1="{x+10}" y1="{570}" x2="{x+34}" y2="{604}" stroke="#d4b07a" stroke-width="3"/>')
    def shot(x, c):
        return f'<path d="M{x-24},{634} h48 l-6,58 h-36z" fill="{c}" opacity=".85"/><path d="M{x-24},{622} h48 l-6,70 h-36z" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>'
    glasses = pint(320) + coupe(560) + shot(760, "#ffb03d") + shot(830, "#3de3d0") + shot(900, "#ff4fa3") + pint(1150) + coupe(1380)
    # playing cards and a dropped king on the counter (Kings Cup nod)
    cards = "".join(f'<g transform="rotate({a} {x} 800)"><rect x="{x-50}" y="740" width="100" height="140" rx="10" fill="#f7f3ea"/><text x="{x}" y="835" text-anchor="middle" font-size="60" fill="{c}">{s}</text></g>' for x, a, s, c in [(470, -18, "♥", "#c8102e"), (540, 6, "♠", "#111"), (1250, 14, "♦", "#c8102e")])
    css = """
.bk { animation: bk 6s ease-in-out infinite; }
@keyframes bk { 0%,100% { opacity: .08; } 50% { opacity: .3; } }
.buzz { animation: buzz 5s linear infinite; }
@keyframes buzz { 0%,40%,43%,46%,100% { opacity: 1; } 41%,44% { opacity: .25; } }
.fizz { animation: fizz 2.5s ease-in infinite; }
@keyframes fizz { from { transform: translateY(0); opacity: .8; } to { transform: translateY(-120px); opacity: 0; } }
"""
    body = f'<rect width="{W}" height="{H}" fill="url(#wall)"/>{bokeh}{bottles}<rect x="0" y="560" width="{W}" height="140" fill="#000" opacity=".35"/>{neon}<ellipse cx="800" cy="700" rx="700" ry="60" fill="#ffb03d" opacity=".25" filter="url(#b20)"/>{counter}{glasses}{cards}'
    return wrap("Drinking Games", defs, css, body, "#0a0503")

def casino():
    r = random.Random(21)
    defs = '''<radialGradient id="kv" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#4a0c14"/><stop offset=".55" stop-color="#1c060a"/><stop offset="1" stop-color="#070708"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset=".35" stop-color="#f2c65e"/><stop offset=".6" stop-color="#b98322"/><stop offset="1" stop-color="#f2c65e"/></linearGradient>
<radialGradient id="felt" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#1d8350"/><stop offset="1" stop-color="#06301c"/></radialGradient>
<filter id="b8"><feGaussianBlur stdDeviation="8"/></filter><filter id="ds"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#000" flood-opacity=".7"/></filter>'''
    bokeh = "".join(f'<circle class="bk" style="animation-delay:{-r.uniform(0,5):.1f}s" cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,420):.0f}" r="{r.uniform(10,40):.0f}" fill="{r.choice(["#ffd27a","#ff4f5e","#fff3c0"])}" opacity=".2" filter="url(#b8)"/>' for _ in range(45))
    # slot machines along the back
    slots = ""
    for i, x in enumerate(range(40, W, 190)):
        slots += (f'<g opacity=".85"><rect x="{x}" y="170" width="150" height="260" rx="18" fill="#2a0a10" stroke="url(#gold)" stroke-width="4"/>'
                  f'<rect x="{x+12}" y="150" width="126" height="40" rx="12" fill="#c8102e"/><text x="{x+75}" y="178" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="22" fill="#ffe7a8">777</text>'
                  f'<rect x="{x+18}" y="220" width="114" height="70" rx="8" fill="#f7f3ea"/>'
                  + "".join(f'<text x="{x+37+j*38}" y="268" text-anchor="middle" font-size="36" fill="{["#c8102e","#1a1412","#d9a640"][(i+j)%3]}">{["7","★","♦"][(i*2+j)%3]}</text>' for j in range(3)) +
                  f'<circle class="lamp" style="animation-delay:{i*.3:.1f}s" cx="{x+75}" cy="140" r="10" fill="#ffd27a"/></g>')
    # big roulette wheel (perspective ellipse), table edge
    cx, cy, rx, ry = 800, 700, 430, 170
    R = rx * .82
    segs = "".join(f'<path d="M0,0 L{R*math.cos(math.radians(a)):.0f},{R*math.sin(math.radians(a)):.0f} A{R:.0f},{R:.0f} 0 0,1 {R*math.cos(math.radians(a+10)):.0f},{R*math.sin(math.radians(a+10)):.0f}Z" fill="{"#c8102e" if i%2 else "#111"}"/>' for i, a in enumerate(range(0, 360, 10)))
    segs = f'<g transform="translate({cx} {cy}) scale(1 {ry/rx:.3f})"><g class="spinw">{segs}</g></g>'
    wheel = (f'<rect x="0" y="560" width="{W}" height="340" fill="url(#felt)"/><rect x="0" y="556" width="{W}" height="12" fill="#3a1d08"/>'
             f'<g filter="url(#ds)"><ellipse cx="{cx}" cy="{cy+18}" rx="{rx+20}" ry="{ry+20}" fill="#3a1d08"/><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#gold)"/></g>'
             f'{segs}<ellipse cx="{cx}" cy="{cy}" rx="{rx*.42:.0f}" ry="{ry*.42:.0f}" fill="#5a2a0c" stroke="url(#gold)" stroke-width="6"/><ellipse cx="{cx}" cy="{cy-30}" rx="20" ry="40" fill="url(#gold)"/><circle class="rb" cx="{cx+rx*.7:.0f}" cy="{cy}" r="10" fill="#fff"/>')
    def stack(x, y, n, c):
        out = ""
        for k in range(n):
            out += f'<ellipse cx="{x}" cy="{y-k*10}" rx="46" ry="16" fill="{c}" stroke="#fff" stroke-width="4" stroke-dasharray="10 10"/>'
        return f'<g filter="url(#ds)">{out}</g>'
    chips = stack(180, 840, 7, "#c8102e") + stack(290, 860, 4, "#1d5fbf") + stack(1380, 850, 9, "#111") + stack(1490, 830, 5, "#d4b07a") + stack(1290, 870, 3, "#2a8a4a")
    css = """
.bk { animation: bk 5s ease-in-out infinite; }
@keyframes bk { 0%,100% { opacity: .1; } 50% { opacity: .35; } }
.lamp { animation: lamp 1.2s steps(1) infinite; }
@keyframes lamp { 50% { fill: #c8102e; } }
.spinw { animation: sw 8s linear infinite; }
@keyframes sw { to { transform: rotate(360deg); } }
"""
    # rotation on an ellipse looks wrong; squash a circle instead
    body = f'<rect width="{W}" height="{H}" fill="url(#kv)"/>{bokeh}{slots}{wheel}{chips}'
    return wrap("Casino Games", defs, css, body, "#070708")

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, fn in [("party", party), ("classic", classic), ("drinking", drinking), ("casino", casino)]:
        open(os.path.join(out, f"art-{n}.svg"), "w").write(fn())
    print("ok")
