"""Logo concepts for the renamed sections: Trivia Games and Board/Card Games (Kevin, 2026-12-23).

  FONT_DIR=/path/to/fonts/x python3 tools/hubs/section_logos.py <out dir>
Extra fonts (SIL Open Font Licence, Fontsource): lilita-one, bungee, righteous.
"""
import os, sys, random, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
_spec = importlib.util.spec_from_file_location("hubgen", os.path.join(os.path.dirname(os.path.abspath(__file__)), "generate.py"))
H = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(H)
L = H.L; text, lin, glow, shadow, svg, fmt, GOLD, measure = H.text, H.lin, H.glow, H.shadow, H.svg, H.fmt, H.GOLD, H.measure
L.FONTS["lilita"] = L.F("lilita-one", "lilita-one-latin-400-normal.woff")
L.FONTS["bungee"] = L.F("bungee", "bungee-latin-400-normal.woff")
L.FONTS["right"] = L.F("righteous", "righteous-latin-400-normal.woff")
LOGOS = {}
def logo(fn): LOGOS[fn.__name__.replace("_", "-")] = fn; return fn

INK, IVORY, RED, SUITRED = "#0d0c0d", "#f7f3ea", "#c8102e", "#d3142f"

def mid(font, txt, size, x, cy, **k):
    """Text centred on x with its ink centred on cy."""
    lo, hi = H._bounds(font, txt, size, 0, 0, 0)
    return text(font, txt, size, x, cy - (lo + hi) / 2, anchor="middle", **k)
def games(y, size=52, track=.42, fill=None, maxw=None):
    d, w, _ = text("out8", "GAMES", size, 320, y, track=track, anchor="middle", maxw=maxw)
    return d, w
SHINE = """
.shine { animation: shine 5s ease-in-out infinite; }
@keyframes shine { 0% { transform: translateX(-200px) skewX(-20deg); } 40%,100% { transform: translateX(800px) skewX(-20deg); } }
"""
def shine(g, d, y=40, h=300):
    return (f'<linearGradient id="{g}-shine"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="{g}-clip"><path d="{d}"/></clipPath>',
            f'<g clip-path="url(#{g}-clip)"><rect class="shine" x="0" y="{y}" width="70" height="{h}" fill="url(#{g}-shine)" opacity=".75"/></g>')

# ---------------------------------------------------------------- Trivia
@logo
def trivia_1_marker():
    """The Party look carried over: marker lettering in ultraviolet, question marks instead of confetti."""
    g = "t1"; size = 150; tr = .02; word = "TRIVIA"
    size *= min(1, 500 / measure("pmarker", word, size, tr))
    x = 320 - measure("pmarker", word, size, tr) / 2
    lo, hi = H._bounds("pmarker", word, size, 0, 0, tr); base = 150 - (lo + hi) / 2
    ls = ""
    for i, ch in enumerate(word):
        d, _, _ = text("pmarker", ch, size, x, base); ls += f'<path class="bob" style="animation-delay:{i*.12:.2f}s" d="{d}"/>'
        x += L.adv("pmarker", ch, size) + tr * size
    rnd = random.Random(4); q = ""
    cols = ["#ff4fd8", "#4fd8ff", "#ffd23d", "#b98cff", "#8dff7a"]
    for i, (px, py, s) in enumerate([(52, 96, 54), (590, 84, 60), (96, 262, 44), (548, 268, 50), (196, 52, 34), (440, 44, 38), (30, 190, 32), (612, 186, 34)]):
        d, _, _ = mid("pmarker", "?", s, px, py)
        q += f'<g class="fl" style="animation-delay:{-i*.7:.1f}s"><path d="{d}" fill="{cols[i%5]}" transform="rotate({rnd.randint(-22,22)} {px} {py})"/></g>'
    d2, _ = games(286, 62)
    defs = lin("t1-c", [(0, "#8b5cff", None), (.5, "#ff4fd8", None), (1, "#4fd8ff", None)], 60, 0, 580, 0, True) + lin("t1-g", GOLD, 0, 238, 0, 288, True) + shadow("t1-sh", 7, 6, .75) + glow("t1-gl", 10, "#b05cff", 1)
    css = """
.bob { animation: bob 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes bob { 0%,100% { transform: none; } 30% { transform: translateY(-9px) rotate(-3deg); } 60% { transform: translateY(2px) rotate(2deg); } }
.fl { animation: fl 4.5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes fl { 0%,100% { transform: none; opacity: 1; } 50% { transform: translateY(-14px) rotate(12deg); opacity: .65; } }
"""
    return svg("Trivia Games", defs, css, f'{q}<g filter="url(#t1-sh)"><g transform="rotate(-4 320 160)" fill="url(#t1-c)" stroke="#fff" stroke-width="3" paint-order="stroke" filter="url(#t1-gl)">{ls}</g><path d="{d2}" fill="url(#t1-g)"/></g>')

@logo
def trivia_2_bright_idea():
    """Chunky gold lettering; the second I is a light bulb that switches on."""
    g = "t2"; f = "lilita"; size = 176; y = 212; tr = .015
    ws = [L.adv(f, c, size) for c in "TRIVIA"]
    ws[4] = 96  # room for the bulb
    tot = sum(ws) + tr * size * 5; k = min(1, 560 / tot)
    size *= k; ws = [w * k for w in ws]; x = 320 - tot * k / 2; d = ""; bx = 0
    for i, ch in enumerate("TRIVIA"):
        if i == 4: bx = x + ws[4] / 2
        else: d += " " + text(f, ch, size, x, y)[0]
        x += ws[i] + tr * size
    lo, hi = H._bounds(f, "I", size, 0, y, 0); r = 43; cy = lo + 26
    glass = f"M{fmt(bx-16)},{fmt(hi-33)} C{fmt(bx-16)},{fmt(hi-52)} {fmt(bx-r)},{fmt(cy+38)} {fmt(bx-r)},{fmt(cy)} A{r},{r} 0 1,1 {fmt(bx+r)},{fmt(cy)} C{fmt(bx+r)},{fmt(cy+38)} {fmt(bx+16)},{fmt(hi-52)} {fmt(bx+16)},{fmt(hi-33)}Z"
    qd, _, _ = mid(f, "?", 62, bx, cy + 2)
    base = "".join(f'<rect x="{fmt(bx-17+j*1.5)}" y="{fmt(hi-30+j*10.5)}" width="{fmt(34-j*3)}" height="8" rx="3.5" fill="url(#t2-g)"/>' for j in range(3))
    rays = ""
    for a in range(-150, -20, 24):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        rays += f'<path d="M{fmt(bx+c*58)},{fmt(cy+s*58)} L{fmt(bx+c*78)},{fmt(cy+s*78)}"/>'
    d2, _ = games(292, 54)
    sd, sb = shine(g, d)
    defs = lin("t2-g", GOLD, 0, lo, 0, hi, True) + lin("t2-g2", GOLD, 0, 250, 0, 294, True) + shadow("t2-sh", 6, 5, .7) + glow("t2-gl", 13, "#ffc93d", 2) + \
        '<radialGradient id="t2-b" cy=".42"><stop offset="0" stop-color="#fffdf0"/><stop offset=".55" stop-color="#ffe680"/><stop offset="1" stop-color="#ffb92e"/></radialGradient>' + sd
    css = SHINE + """
.on { animation: on 6s linear infinite; }
@keyframes on { 0%,4%,8%,100% { opacity: 1; } 2%,6%,92%,98% { opacity: .12; } 90% { opacity: 1; } }
"""
    body = f'''<g filter="url(#t2-sh)"><path d="{d}" fill="url(#t2-g)"/><path d="{d2}" fill="{IVORY}"/></g>{sb}
<path d="{glass}" fill="#2a2212" stroke="#e2c07f" stroke-width="3"/>{base}
<g class="on"><g filter="url(#t2-gl)"><path d="{glass}" fill="url(#t2-b)"/></g><g stroke="#ffd23d" stroke-width="6" stroke-linecap="round">{rays}</g></g><path d="{qd}" fill="#3a2608"/>'''
    return svg("Trivia Games", defs, css, body)

@logo
def trivia_3_six_chips():
    """Six letters, six subject chips from the table, overlapping in a gentle arc."""
    cols = ["#c8102e", "#1c5fc4", "#1f8a4a", "#6d35b5", "#d9731a", "#0f8c97"]
    chips = ""; r = 56
    for i, ch in enumerate("TRIVIA"):
        cx = 320 + (i - 2.5) * 101; cy = 138 + (i - 2.5) ** 2 * 6.2; rot = (i - 2.5) * 6; circ = 2 * math.pi * (r - 7)
        d, _, _ = mid("mont9", ch, 70, 0, 0)
        chips += (f'<g transform="translate({fmt(cx)} {fmt(cy)}) rotate({fmt(rot)})"><g class="hop" style="animation-delay:{i*.13:.2f}s"><circle r="{r}" fill="{cols[i]}"/>'
                  f'<circle r="{r-7}" fill="none" stroke="{IVORY}" stroke-width="14" stroke-dasharray="{fmt(circ/16)} {fmt(circ/16)}" transform="rotate(-11.25)"/>'
                  f'<circle r="{r-15}" fill="{cols[i]}"/><circle r="{r-19}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="4 4"/><circle r="{r}" fill="url(#t3-hi)"/><path d="{d}" fill="#fff"/></g></g>')
    d2, _ = games(296, 60)
    defs = '<radialGradient id="t3-hi" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>' + lin("t3-g", GOLD, 0, 250, 0, 298, True) + shadow("t3-sh", 6, 5, .75)
    css = """
.hop { animation: hop 4.2s ease-in-out infinite; }
@keyframes hop { 0%,24%,100% { transform: none; } 6% { transform: translateY(-20px) rotate(-90deg); } 12% { transform: translateY(0) rotate(-360deg); } 12.01% { transform: none; } }
"""
    return svg("Trivia Games", defs, css, f'<g filter="url(#t3-sh)">{chips}<path d="{d2}" fill="url(#t3-g)"/></g>')

@logo
def trivia_4_buzzer():
    """A game-show buzzer: TRIVIA arched over a big red button with GAMES on its base."""
    f = "bungee"; word = "TRIVIA"; size = 100; tot = measure(f, word, size, .02); size *= 500 / tot; tot = 500
    R = 760; lo, hi = H._bounds(f, word, size, 0, 0, 0); x = -250; ls = ""
    for ch in word:
        w = L.adv(f, ch, size); a = math.degrees((x + w / 2) / R)
        d, _, _ = text(f, ch, size, 0, 0, anchor="middle")
        ls += f'<path d="{d}" transform="translate(320 {150+R}) rotate({fmt(a)}) translate(0 {-R})"/>'; x += w + .02 * size
    d2, w2, _ = text("out8", "GAMES", 40, 320, 307, track=.36, anchor="middle")
    dome = "M226,250 C226,186 268,164 320,164 C372,164 414,186 414,250Z"
    rays = ""
    for a in (-172, -160, -20, -8):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); rays += f'<path d="M{fmt(320+c*122)},{fmt(240+s*122)} L{fmt(320+c*168)},{fmt(240+s*168)}"/>'
    defs = lin("t4-g", GOLD, 0, 60, 0, 330, True) + lin("t4-w", [(0, "#fff", None), (1, "#cfe4ff", None)], 0, 0, 0, 1) + shadow("t4-sh", 6, 5, .75) + glow("t4-gl", 12, "#ff2b3a", 1) + glow("t4-bl", 7, "#2f8bff", 2) + \
        '<radialGradient id="t4-r" cx=".4" cy=".2" r=".95"><stop offset="0" stop-color="#ff8a86"/><stop offset=".35" stop-color="#ee1c30"/><stop offset="1" stop-color="#86071a"/></radialGradient>'
    css = """
.press { animation: press 3.6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes press { 0%,8%,20%,100% { transform: none; } 12% { transform: scaleY(.76); } }
.rays { animation: rays 3.6s ease-out infinite; }
@keyframes rays { 0%,11%,60%,100% { opacity: .55; } 14%,30% { opacity: 1; } }
"""
    body = f'''<g class="rays" stroke="#ffd23d" stroke-width="7" stroke-linecap="round">{rays}</g>
<g class="press" filter="url(#t4-gl)"><path d="{dome}" fill="url(#t4-r)"/><path d="M250,214 C258,190 280,180 304,178" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/></g>
<g filter="url(#t4-sh)"><rect x="168" y="248" width="304" height="78" rx="20" fill="url(#t4-g)"/><rect x="175" y="255" width="290" height="64" rx="14" fill="none" stroke="#7a5518" stroke-width="2"/><path d="{d2}" fill="#2a1a05"/></g>
<g filter="url(#t4-bl)" fill="#fff" stroke="#2f8bff" stroke-width="4" paint-order="stroke">{ls}</g>'''
    return svg("Trivia Games", defs, css, body)

@logo
def trivia_5_answer_board():
    """Letters turning over on a lit quiz-show board."""
    n = 6; w = 88; h = 122; gap = 8; x0 = 320 - (n * w + (n - 1) * gap) / 2; t = ""
    for i, ch in enumerate("TRIVIA"):
        x = x0 + i * (w + gap); d, _, _ = mid("mont9", ch, 88, x + w / 2, 142)
        t += (f'<g class="turn" style="animation-delay:{i*.22:.2f}s"><rect x="{fmt(x)}" y="81" width="{w}" height="{h}" rx="9" fill="url(#t5-b)" stroke="url(#t5-g)" stroke-width="4"/>'
              f'<path d="{d}" fill="#fff"/></g>')
    d2, w2 = games(290, 54)
    bulbs = ""
    for i in range(27):
        xx = x0 + 4 + i * (n * w + 5 * gap - 8) / 26
        for yy in (60, 224): bulbs += f'<circle class="b{(i)%3}" cx="{fmt(xx)}" cy="{yy}" r="5" fill="#ffd970"/>'
    defs = lin("t5-b", [(0, "#3f8dff", None), (.5, "#1550d0", None), (1, "#0a2a86", None)]) + lin("t5-g", GOLD) + lin("t5-g2", GOLD, 0, 248, 0, 292, True) + shadow("t5-sh", 5, 5, .7) + glow("t5-y", 4, "#ffb92e", 2)
    css = """
.b0,.b1,.b2 { animation: chase .9s steps(1) infinite; } .b1 { animation-delay: .3s; } .b2 { animation-delay: .6s; }
@keyframes chase { 0% { opacity: 1; } 33% { opacity: .3; } }
.turn { animation: turn 6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes turn { 0%,10%,100% { transform: scaleX(1); } 5% { transform: scaleX(.04); } }
"""
    return svg("Trivia Games", defs, css, f'<g filter="url(#t5-y)">{bulbs}</g><g filter="url(#t5-sh)">{t}<path d="{d2}" fill="url(#t5-g2)"/></g>')

# ---------------------------------------------------------------- Board / Card
def suitp(fn, x, y, r, fill, cls="", st=""):
    return f'<g class="{cls}" style="{st}" fill="{fill}">' + "".join(f'<path d="M{p}"/>' for p in fn(x, y, r).split("M") if p.strip()) + '</g>'
POP = """
.suit { animation: pop 2.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes pop { 0%,60%,100% { transform: scale(1); } 70% { transform: scale(1.3) rotate(-8deg); } 80% { transform: scale(1); } }
"""

@logo
def board_1_gold():
    """The Classic look carried over: gold Marcellus capitals and the four suits."""
    f = "marcellus"; s = 122
    da, wa, _ = text(f, "BOARD", s, 320, 132, track=.05, anchor="middle"); 
    dc, wc, _ = text(f, "CARD", s, 366, 240, track=.05, anchor="middle")
    am, wm, _ = text(f, "&", 88, 366 - wc / 2 - 52, 236, anchor="middle")
    d = da + " " + dc
    d2, w2, _ = text("out8", "GAMES", 38, 320, 308, track=.5, anchor="middle")
    xs = [320 - w2/2 - 82, 320 - w2/2 - 42, 320 + w2/2 + 42, 320 + w2/2 + 82]
    suits = "".join(suitp(fn, x, 294, 13, c, "suit", f"animation-delay:{i*.35:.2f}s") for i, (fn, c, x) in enumerate(zip([H.spade, H.heart, H.club, H.diamond], [IVORY, SUITRED, IVORY, SUITRED], xs)))
    sd, sb = shine("b1", d)
    defs = lin("b1-g", GOLD, 0, 42, 0, 134, True) + lin("b1-g2", GOLD, 0, 150, 0, 242, True) + shadow("b1-sh", 5, 4, .6) + sd
    return svg("Board and Card Games", defs, SHINE + POP, f'<g filter="url(#b1-sh)"><path d="{da}" fill="url(#b1-g)"/><path d="{dc}" fill="url(#b1-g2)"/><path d="{am}" fill="{SUITRED}"/><path d="{d2}" fill="{IVORY}"/>{suits}</g>{sb}')

@logo
def board_2_squares_and_cards():
    """BOARD on checkerboard squares, CARD on four dealt playing cards."""
    q = 84; x0 = 320 - q * 2.5; b = ""
    for i, ch in enumerate("BOARD"):
        x = x0 + i * q; dark = i % 2 == 0
        d, _, _ = mid("mont9", ch, 66, x + q / 2, 74)
        b += f'<rect x="{fmt(x)}" y="32" width="{q}" height="{q}" fill="{"#b3122a" if dark else IVORY}"/><path d="{d}" fill="{IVORY if dark else "#17130f"}"/>'
    c = ""; cw, chh = 84, 116
    for i, ch in enumerate("CARD"):
        cx = 320 + (i - 1.5) * 86; cy = 196 + (i - 1.5) ** 2 * 4; red = i % 2 == 1; col = SUITRED if red else "#17130f"
        d, _, _ = mid("mont9", ch, 66, 0, 9)
        fn = [H.spade, H.heart, H.club, H.diamond][i]
        c += (f'<g transform="translate({fmt(cx)} {fmt(cy)}) rotate({fmt((i-1.5)*5)})"><g class="deal" style="animation-delay:{i*.16:.2f}s"><rect x="{-cw/2}" y="{-chh/2}" width="{cw}" height="{chh}" rx="10" fill="{IVORY}" stroke="url(#b2-g)" stroke-width="3.5"/>'
              f'{suitp(fn, -25, -40, 10, col)}{suitp(fn, 25, -40, 10, col)}<path d="{d}" fill="{col}"/></g></g>')
    d2, _ = games(316, 44)
    defs = lin("b2-g", GOLD) + lin("b2-g2", GOLD, 0, 282, 0, 318, True) + shadow("b2-sh", 5, 4, .7)
    css = """
.deal { animation: deal 5s ease-in-out infinite; }
@keyframes deal { 0%,22%,100% { transform: none; } 8% { transform: translateY(-16px) rotate(-5deg); } }
"""
    return svg("Board and Card Games", defs, css, f'<g filter="url(#b2-sh)">{b}<rect x="{x0-3}" y="29" width="{q*5+6}" height="{q+6}" rx="4" fill="none" stroke="url(#b2-g)" stroke-width="6"/></g><g filter="url(#b2-sh)">{c}</g><path d="{d2}" fill="url(#b2-g2)"/>')

@logo
def board_3_slash():
    """Kevin's own BOARD/CARD: split by a gold slash, a pawn on one side and a spade on the other."""
    f = "mont9"
    da, wa, _ = text(f, "BOARD", 108, 40, 142, maxw=410)
    dc, wc, sz = text(f, "CARD", 108, 600, 250, anchor="end", maxw=410)
    pawn = "M0,-46 a17,17 0 0,1 10,31 h6 q3,0 3,4 t-3,4 h-5 q2,20 14,28 q4,4 4,12 h-58 q0,-8 4,-12 q12,-8 14,-28 h-5 q-3,0 -3,-4 t3,-4 h6 a17,17 0 0,1 10,-31Z"
    d2, w2, _ = text("out8", "GAMES", 40, 320, 318, track=.5, anchor="middle")
    defs = lin("b3-g", GOLD, 0, 30, 0, 300, True) + lin("b3-r", [(0, "#ff4a5c", None), (1, "#b30d26", None)]) + shadow("b3-sh", 5, 4, .7)
    css = """
.pw { animation: hop 4s ease-in-out infinite; } .sp { animation: hop 4s ease-in-out infinite -2s; }
@keyframes hop { 0%,20%,100% { transform: none; } 10% { transform: translateY(-12px); } }
.sl { animation: gl 4s ease-in-out infinite; } @keyframes gl { 0%,100% { opacity: 1; } 50% { opacity: .8; } }
"""
    body = f'''<g filter="url(#b3-sh)"><path d="{da}" fill="{IVORY}"/><path d="{dc}" fill="url(#b3-r)"/>
<path class="sl" d="M506,36 h22 L478,168 h-22Z" fill="url(#b3-g)"/>
<g transform="translate(566 98) scale(1.08)"><path class="pw" d="{pawn}" fill="{IVORY}"/></g>
<g class="sp">{suitp(H.spade, 196, 212, 40, "url(#b3-r)")}</g><path d="{d2}" fill="url(#b3-g)"/></g>'''
    return svg("Board/Card Games", defs, css, body)

@logo
def board_4_pieces():
    """The O is a crowned checker, the A in CARD is a spade."""
    f = "lilita"; s = 138; tr = .02
    def line(word, swap, sw, y):
        ws = [sw if i == swap else L.adv(f, c, s) for i, c in enumerate(word)]; tot = sum(ws) + tr * s * (len(word) - 1)
        x = 320 - tot / 2; d = ""; sx = 0
        for i, c in enumerate(word):
            if i == swap: sx = x + ws[i] / 2
            else: d += " " + text(f, c, s, x, y)[0]
            x += ws[i] + tr * s
        return d, sx
    lo, hi = H._bounds(f, "D", s, 0, 0, 0); cap = hi - lo
    y1, y2 = 134, 246
    da, ox = line("BOARD", 1, 104, y1); dc, ax = line("CARD", 1, 104, y2); cy = y1 - cap / 2; ay = y2 - cap / 2
    d = da + dc
    crown = f"M{fmt(ox-25)},{fmt(cy+17)} L{fmt(ox-29)},{fmt(cy-13)} L{fmt(ox-13)},{fmt(cy)} L{fmt(ox)},{fmt(cy-21)} L{fmt(ox+13)},{fmt(cy)} L{fmt(ox+29)},{fmt(cy-13)} L{fmt(ox+25)},{fmt(cy+17)}Z"
    al, _, _ = mid("mont9", "A", 50, ax, ay + 3)
    d2, _ = games(314, 46)
    sd, sb = shine("b4", d)
    defs = lin("b4-g", GOLD, 0, y1 - cap, 0, y1, True) + lin("b4-g1", GOLD, 0, y2 - cap, 0, y2, True) + lin("b4-r", [(0, "#ec2a42", None), (1, "#9c0a20", None)]) + shadow("b4-sh", 5, 4, .7) + sd
    css = SHINE + """
.ck { animation: flip 5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes flip { 0%,16%,100% { transform: none; } 8% { transform: translateY(-14px) scaleX(.1); } }
.sp { animation: nod 5s ease-in-out infinite 1.2s; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes nod { 0%,20%,100% { transform: none; } 7% { transform: rotate(-9deg); } 14% { transform: rotate(7deg); } }
"""
    body = f'''<g filter="url(#b4-sh)"><path d="{da}" fill="url(#b4-g)"/><path d="{dc}" fill="url(#b4-g1)"/>
<g class="ck"><circle cx="{fmt(ox)}" cy="{fmt(cy)}" r="51" fill="url(#b4-r)" stroke="{IVORY}" stroke-width="4"/><circle cx="{fmt(ox)}" cy="{fmt(cy)}" r="40" fill="none" stroke="{IVORY}" stroke-width="2.5" opacity=".7"/><path d="{crown}" fill="{IVORY}" stroke="{IVORY}" stroke-width="3" stroke-linejoin="round"/></g>
<g class="sp">{suitp(H.spade, ax, ay, 54, IVORY)}<path d="{al}" fill="#17130f"/></g><path d="{d2}" fill="{IVORY}"/></g>{sb}'''
    return svg("Board and Card Games", defs, css, body)

@logo
def board_5_king_and_cards():
    """Gold line-drawn king in front of two cards, the name stacked beside it."""
    f = "jos7"; x = 262
    rows = [("BOARD", 112, 128), ("& CARD", 112, 220)]
    out = ""; d = ""
    for w, s, y in rows:
        p, ww, _ = text(f, w, s, x, y, track=.02, maxw=350); d += " " + p
    d2, w2, _ = text("out8", "GAMES", 44, x + 4, 282, track=.5, maxw=346)
    king = "M68,146 H132 V139 Q132,132 124,131 H76 Q68,132 68,139 Z M78,131 H122 Q120,125 112,123 H88 Q80,125 78,131 Z M86,123 Q91,98 93,74 H107 Q109,98 114,123 Z M86,74 H114 Q114,68 108,66 H92 Q86,68 86,74 Z M92,66 Q85,54 89,44 H111 Q115,54 108,66 Z"
    def card(rot, fn, col, cls):
        return f'<g transform="rotate({rot} 136 330)"><g class="{cls}"><rect x="80" y="66" width="112" height="160" rx="12" fill="{INK}" stroke="url(#b5-g)" stroke-width="4"/>{suitp(fn, 102, 92, 14, col)}</g></g>'
    sd, sb = shine("b5", d)
    defs = lin("b5-g", GOLD, 0, 40, 0, 290, True) + lin("b5-gt", GOLD, 0, 40, 0, 226, True) + shadow("b5-sh", 5, 4, .7) + sd
    css = SHINE + """
.c1 { animation: fan 5s ease-in-out infinite; transform-origin: 136px 330px; } .c2 { animation: fan 5s ease-in-out infinite reverse; transform-origin: 136px 330px; }
@keyframes fan { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-3deg); } }
"""
    body = f'''<g filter="url(#b5-sh)">{card(-13, H.heart, SUITRED, "c1")}{card(11, H.spade, IVORY, "c2")}
<g transform="translate(146 292) scale(1.32) translate(-100 -146)"><path d="{king}" fill="{INK}" stroke="#e2c07f" stroke-width="3" stroke-linejoin="round"/><path d="M100,44 V22 M92,30 H108" fill="none" stroke="#e2c07f" stroke-width="3.6" stroke-linecap="round"/><path d="M80,139 H120" stroke="#e2c07f" stroke-width="1.4" opacity=".55"/></g>
<path d="{d}" fill="url(#b5-gt)"/><path d="{d2}" fill="{IVORY}"/></g>{sb}'''
    return svg("Board and Card Games", defs, css, body)

# ---------------------------------------------------------------- Round 2 (Kevin 2026-12-23): Board and Card as two sections
KING = "M68,146 H132 V139 Q132,132 124,131 H76 Q68,132 68,139 Z M78,131 H122 Q120,125 112,123 H88 Q80,125 78,131 Z M86,123 Q91,98 93,74 H107 Q109,98 114,123 Z M86,74 H114 Q114,68 108,66 H92 Q86,68 86,74 Z M92,66 Q85,54 89,44 H111 Q115,54 108,66 Z"
PAWN = "M0,-46 a17,17 0 0,1 10,31 h6 q3,0 3,4 t-3,4 h-5 q2,20 14,28 q4,4 4,12 h-58 q0,-8 4,-12 q12,-8 14,-28 h-5 q-3,0 -3,-4 t3,-4 h6 a17,17 0 0,1 10,-31Z"
HOP = """
.hop { animation: hop 4.4s ease-in-out infinite; }
@keyframes hop { 0%,18%,100% { transform: none; } 9% { transform: translateY(-14px); } }
"""

def gold_word(g, word, title, marks):
    d, w, _ = text("marcellus", word, 158, 320, 196, track=.05, anchor="middle", maxw=540)
    d2, w2, _ = text("out8", "GAMES", 46, 320, 280, track=.5, anchor="middle")
    xs = [320 - w2/2 - 92, 320 - w2/2 - 46, 320 + w2/2 + 46, 320 + w2/2 + 92]
    m = "".join(fn(x, i) for i, (fn, x) in enumerate(zip(marks, xs)))
    sd, sb = shine(g, d)
    defs = lin(f"{g}-g", GOLD, 0, 82, 0, 198, True) + shadow(f"{g}-sh", 5, 4, .6) + sd
    return svg(title, defs, SHINE + POP, f'<g filter="url(#{g}-sh)"><path d="{d}" fill="url(#{g}-g)"/><path d="{d2}" fill="{IVORY}"/>{m}</g>{sb}')

@logo
def bd_1_gold():
    """Classic look: gold Marcellus, pawns and checkers either side of GAMES."""
    pawn = lambda c: lambda x, i: f'<g transform="translate({fmt(x)} 264) scale(.4)"><path class="suit" style="animation-delay:{i*.35:.2f}s" d="{PAWN}" fill="{c}"/></g>'
    disc = lambda c: lambda x, i: f'<g class="suit" style="animation-delay:{i*.35:.2f}s"><circle cx="{fmt(x)}" cy="264" r="16" fill="{c}"/><circle cx="{fmt(x)}" cy="264" r="10.5" fill="none" stroke="#0d0c0d" stroke-opacity=".45" stroke-width="2"/></g>'
    return gold_word("bd1", "BOARD", "Board Games", [pawn(IVORY), disc(SUITRED), disc(IVORY), pawn(SUITRED)])

@logo
def bd_2_squares():
    """BOARD across a two-row checkerboard with a gold frame."""
    q = 106; x0 = 320 - q * 2.5; y0 = 60; b = ""
    for r in range(2):
        for i in range(5):
            dark = (i + r) % 2 == 0; h = q if r == 0 else 34
            b += f'<rect x="{fmt(x0+i*q)}" y="{y0 + r*q}" width="{q}" height="{h}" fill="{"#b3122a" if dark else IVORY}"/>'
    for i, ch in enumerate("BOARD"):
        d, _, _ = mid("mont9", ch, 86, x0 + (i + .5) * q, y0 + q / 2)
        b += f'<path class="hop" style="animation-delay:{i*.16:.2f}s" d="{d}" fill="{IVORY if i % 2 == 0 else "#17130f"}"/>'
    for i, c in [(0, "#17130f"), (1, IVORY), (2, "#17130f"), (3, IVORY), (4, "#17130f")]:
        b += f'<circle cx="{fmt(x0+(i+.5)*q)}" cy="{y0+q+17}" r="11" fill="{c}"/>'
    d2, _ = games(292, 56)
    defs = lin("bd2-g", GOLD) + lin("bd2-g2", GOLD, 0, 248, 0, 294, True) + shadow("bd2-sh", 5, 4, .7)
    return svg("Board Games", defs, HOP, f'<g filter="url(#bd2-sh)">{b}<rect x="{x0-4}" y="{y0-4}" width="{q*5+8}" height="{q+42}" rx="6" fill="none" stroke="url(#bd2-g)" stroke-width="8"/><path d="{d2}" fill="url(#bd2-g2)"/></g>')

def piece_word(g, word, swap, sw, title, draw, css):
    """Chunky gold word (matches Trivia 'Bright idea') with one letter swapped for a game piece."""
    f = "lilita"; s = 184; tr = .02
    def widths(s): return [sw * s / 184 if i == swap else L.adv(f, c, s) for i, c in enumerate(word)]
    tot = sum(widths(s)) + tr * s * (len(word) - 1); s *= min(1, 540 / tot)
    ws = widths(s); tot = sum(ws) + tr * s * (len(word) - 1); x = 320 - tot / 2; y = 208; d = ""; px = 0
    for i, c in enumerate(word):
        if i == swap: px = x + ws[i] / 2
        else: d += " " + text(f, c, s, x, y)[0]
        x += ws[i] + tr * s
    lo, hi = H._bounds(f, "D", s, 0, y, 0); cy = (lo + hi) / 2; k = (hi - lo) / 100
    d2, _ = games(292, 54); sd, sb = shine(g, d)
    defs = lin(f"{g}-g", GOLD, 0, lo, 0, hi, True) + lin(f"{g}-r", [(0, "#ec2a42", None), (1, "#9c0a20", None)]) + shadow(f"{g}-sh", 6, 5, .7) + sd
    return svg(title, defs, SHINE + css, f'<g filter="url(#{g}-sh)"><path d="{d}" fill="url(#{g}-g)"/><g transform="translate({fmt(px)} {fmt(cy)}) scale({k:.3f})">{draw(g)}</g><path d="{d2}" fill="{IVORY}"/></g>{sb}')

@logo
def bd_3_checker():
    """The O is a crowned checker that flips."""
    def draw(g):
        return (f'<g class="ck"><circle r="52" fill="url(#{g}-r)" stroke="{IVORY}" stroke-width="4"/><circle r="41" fill="none" stroke="{IVORY}" stroke-width="2.5" opacity=".7"/>'
                f'<path d="M-25,17 L-29,-13 L-13,0 L0,-21 L13,0 L29,-13 L25,17Z" fill="{IVORY}" stroke="{IVORY}" stroke-width="3" stroke-linejoin="round"/></g>')
    return piece_word("bd3", "BOARD", 1, 138, "Board Games", draw, """
.ck { animation: flip 5s ease-in-out infinite; }
@keyframes flip { 0%,16%,100% { transform: none; } 8% { transform: translateY(-14px) scaleX(.1); } }
""")

@logo
def cd_3_ace():
    """The A is the ace of spades."""
    def draw(g):
        al, _, _ = mid("mont9", "A", 50, 0, 3)
        return f'<g class="sp">{suitp(H.spade, 0, 0, 56, IVORY)}<path d="{al}" fill="#17130f"/></g>'
    return piece_word("cd3", "CARD", 1, 142, "Card Games", draw, """
.sp { animation: nod 5s ease-in-out infinite 1.2s; transform-origin: 50% 100%; }
@keyframes nod { 0%,20%,100% { transform: none; } 7% { transform: rotate(-9deg); } 14% { transform: rotate(7deg); } }
""")

def line_art(g, word, title, art, css):
    d, w, _ = text("jos7", word, 150, 236, 206, track=.02, maxw=376)
    d2, _, _ = text("out8", "GAMES", 50, 240, 276, track=.5, maxw=368)
    sd, sb = shine(g, d)
    defs = lin(f"{g}-g", GOLD, 0, 90, 0, 290, True) + lin(f"{g}-gt", GOLD, 0, 108, 0, 208, True) + shadow(f"{g}-sh", 5, 4, .7) + sd
    return svg(title, defs, SHINE + css, f'<g filter="url(#{g}-sh)">{art}<path d="{d}" fill="url(#{g}-gt)"/><path d="{d2}" fill="{IVORY}"/></g>{sb}')

@logo
def bd_4_king():
    """Gold line-drawn king and pawn beside the name."""
    st = 'fill="#0d0c0d" stroke="#e2c07f" stroke-linejoin="round" stroke-linecap="round"'
    art = (f'<g transform="translate(166 276) scale(1.02)"><path class="hop" transform="translate(0 -29)" d="{PAWN}" {st} stroke-width="4"/></g>'
           f'<g transform="translate(88 280) scale(1.72) translate(-100 -146)"><path d="{KING}" {st} stroke-width="2.6"/><path d="M100,44 V22 M92,30 H108" {st} stroke-width="3.2"/><path d="M80,139 H120" {st} stroke-width="1.4" opacity=".55"/></g>')
    return line_art("bd4", "BOARD", "Board Games", art, HOP)

@logo
def cd_4_pair():
    """Gold line-drawn pair of cards beside the name."""
    def card(rot, fn, col, cls):
        return f'<g transform="rotate({rot} 118 340)"><g class="{cls}"><rect x="60" y="84" width="116" height="168" rx="13" fill="{INK}" stroke="url(#cd4-g)" stroke-width="4.5"/>{suitp(fn, 82, 112, 14, col)}{suitp(fn, 118, 172, 34, col)}</g></g>'
    art = card(-12, H.heart, SUITRED, "c1") + card(10, H.spade, IVORY, "c2")
    return line_art("cd4", "CARD", "Card Games", art, """
.c1 { animation: fan 5s ease-in-out infinite; } .c2 { animation: fan 5s ease-in-out infinite -2.5s; }
@keyframes fan { 0%,100% { transform: none; } 50% { transform: rotate(-3deg); } }
""")

@logo
def bd_5_path():
    """Letters on the coloured spaces of a winding board, a pawn hopping along them."""
    cols = ["#c8102e", "#1c5fc4", "#1f8a4a", "#d9731a", "#6d35b5"]; ys = [168, 138, 168, 198, 168]; b = ""; pts = []
    for i, ch in enumerate("BOARD"):
        cx = 320 + (i - 2) * 112; pts.append((cx, ys[i])); d, _, _ = mid("mont9", ch, 82, cx, ys[i])
        b += f'<rect x="{cx-52}" y="{ys[i]-52}" width="104" height="104" rx="16" fill="{cols[i]}" stroke="url(#bd5-g)" stroke-width="5"/><path d="{d}" fill="#fff"/>'
    link = "M" + " L".join(f"{x},{y}" for x, y in pts)
    kf = ""
    for i, (x, y) in enumerate(pts):
        a = i * 18; kf += f"{a}%,{a+9}% {{ transform: translate({x-pts[0][0]}px,{y-pts[0][1]}px); }} "
        if i < 4: kf += f"{a+13.5}% {{ transform: translate({(x+pts[i+1][0])/2-pts[0][0]}px,{min(y,pts[i+1][1])-pts[0][1]-26}px); }} "
    css = f".walk {{ animation: walk 7s ease-in-out infinite; }}\n@keyframes walk {{ {kf} 84% {{ opacity: 1; }} 88% {{ transform: translate({pts[4][0]-pts[0][0]}px,0); opacity: 0; }} 90% {{ transform: none; opacity: 0; }} 96%,100% {{ transform: none; opacity: 1; }} }}"
    d2, _ = games(312, 50)
    defs = lin("bd5-g", GOLD) + lin("bd5-g2", GOLD, 0, 272, 0, 314, True) + shadow("bd5-sh", 5, 4, .7)
    pawn = f'<g transform="translate({pts[0][0]} {pts[0][1]-78}) scale(.86)"><path class="walk" d="{PAWN}" fill="{IVORY}" stroke="{INK}" stroke-width="4" paint-order="stroke"/></g>'
    return svg("Board Games", defs, css, f'<g filter="url(#bd5-sh)"><path d="{link}" fill="none" stroke="url(#bd5-g)" stroke-width="20"/>{b}<path d="{d2}" fill="url(#bd5-g2)"/></g>{pawn}')

@logo
def cd_1_gold():
    """Classic look: gold Marcellus with the four suits."""
    s = lambda fn, c: lambda x, i: suitp(fn, x, 264, 16, c, "suit", f"animation-delay:{i*.35:.2f}s")
    return gold_word("cd1", "CARD", "Card Games", [s(H.spade, IVORY), s(H.heart, SUITRED), s(H.club, IVORY), s(H.diamond, SUITRED)])

@logo
def cd_2_dealt():
    """CARD on four dealt playing cards."""
    c = ""; cw, chh = 122, 170
    for i, ch in enumerate("CARD"):
        cx = 320 + (i - 1.5) * 124; cy = 134 + (i - 1.5) ** 2 * 7; col = SUITRED if i % 2 else "#17130f"
        d, _, _ = mid("mont9", ch, 98, 0, 8); fn = [H.spade, H.heart, H.club, H.diamond][i]
        c += (f'<g transform="translate({fmt(cx)} {fmt(cy)}) rotate({fmt((i-1.5)*6)})"><g class="deal" style="animation-delay:{i*.16:.2f}s"><rect x="{-cw/2}" y="{-chh/2}" width="{cw}" height="{chh}" rx="14" fill="{IVORY}" stroke="url(#cd2-g)" stroke-width="5"/>'
              f'{suitp(fn, -39, -61, 13, col)}{suitp(fn, 39, 61, 13, col)}<path d="{d}" fill="{col}"/></g></g>')
    d2, _ = games(312, 54)
    defs = lin("cd2-g", GOLD) + lin("cd2-g2", GOLD, 0, 268, 0, 314, True) + shadow("cd2-sh", 5, 4, .7)
    css = """
.deal { animation: deal 5s ease-in-out infinite; }
@keyframes deal { 0%,22%,100% { transform: none; } 8% { transform: translateY(-16px) rotate(-5deg); } }
"""
    return svg("Card Games", defs, css, f'<g filter="url(#cd2-sh)">{c}<path d="{d2}" fill="url(#cd2-g2)"/></g>')

@logo
def cd_5_bulbs():
    """The Casino logo's gold bulbs and red neon suits, now spelling CARD."""
    return H.casino_games(word="CARD", title="Card Games", size=126)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n, fn in LOGOS.items(): open(os.path.join(out, n + ".svg"), "w").write(fn())
    print("wrote", len(LOGOS))
