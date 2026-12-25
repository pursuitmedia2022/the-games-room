"""Menu lounge music concepts for The Games Room (2026-12-09). All original, written in code.
Run: python3 menus.py [all|bossa|martini|rooftop|chacha]  -> /tmp/capmusic/menus/<name>.wav (one seamless loop)."""
import sys, random
sys.path.insert(0, '/tmp/capmusic')
from lib import *
OUT = '/tmp/capmusic/menus'
R = random.Random(21)
def hv(v, s=5): return v + R.randint(-s, s)
def M(*bars): return [[(float(a), float(b), c) for a, b, c in (x.split() for x in bar.split(','))] if bar.strip() else [] for bar in bars]
def chords_of(prog, bpb=4):
    ch = []
    for b, p in enumerate(prog):
        ps = p.split(); d = bpb / len(ps)
        for k, s in enumerate(ps): ch.append((b * bpb + k * d, d, s))
    return ch
def lead(tr, mel, O=0, vel=72, swing=None, octave=0, short=.96):
    for b, ns in enumerate(mel):
        for t, d, p in ns:
            st = b * 4 + t; st = sw(st, swing) if swing else st
            tr.add(st + O, d * short, n(p) + 12 * octave, hv(vel))

# 2 VELVET HOUR: bossa nova, nylon guitar, flute then vibes, shaker + rim click -----------------------------
def bossa():
    bpm = 128; prog = ['Dmaj9', 'Dmaj9', 'Bm7', 'Bm7', 'Em9', 'A7', 'Dmaj7', 'F#7', 'Gmaj7', 'Gm6', 'F#m7', 'B7', 'Em7', 'A7', 'Dmaj7', 'A7sus']
    mel = M('0 1.5 F#5, 1.5 .5 E5, 2 2 C#5', '0 1 E5, 1 1 F#5, 2 2 A5', '0 1.5 D5, 1.5 .5 C#5, 2 2 B4', '0 3 F#4, 3 .5 A4, 3.5 .5 B4',
            '0 1.5 D5, 1.5 .5 E5, 2 1 F#5, 3 1 G5', '0 2 E5, 2 1 C#5, 3 1 A4', '0 1.5 C#5, 1.5 .5 D5, 2 2 F#5', '0 1 E5, 1 1 C#5, 2 1.5 A#4',
            '0 1.5 B4, 1.5 .5 D5, 2 2 F#5', '0 1 E5, 1 1 D5, 2 2 Bb4', '0 1.5 A4, 1.5 .5 C#5, 2 2 E5', '0 1 D#5, 1 1 F#5, 2 2 A5',
            '0 1.5 G5, 1.5 .5 F#5, 2 1 E5, 3 1 B4', '0 1 C#5, 1 1 E5, 2 2 G5', '0 3 F#5, 3 .5 E5, 3.5 .5 C#5', '0 2 D5, 2 2 E5')
    L = 64; ch = chords_of(prog)
    gt = Tr(1, 24, vol=96, pan=50, rev=45); bs = Tr(2, 32, vol=100, pan=60, rev=25)
    fl = Tr(3, 73, vol=84, pan=78, rev=65); vb = Tr(4, 11, vol=90, pan=82, rev=70)
    st = Tr(5, 49, vol=58, pan=64, rev=80); dr = Tr(9, 0, vol=80, rev=35, bank=128)
    for ps in range(2):
        O = ps * L
        for i, (t, d, s) in enumerate(ch):
            v = voice(s, 52, drop_root=True); r = bassnote(s, 38)
            hits = [0, 1.5, 3] if (t // 4) % 2 == 0 else [1, 2.5]
            for h in hits:
                for k, p in enumerate(v): gt.add(t + O + h + k * .012, .9, p, hv(52, 4))
            gt.add(t + O, 1.4, r + 12 if r < 45 else r, hv(56, 3))
            bs.add(t + O, 1.45, r, hv(80, 3)); bs.add(t + O + 1.5, .45, r + 7, hv(66, 3))
            bs.add(t + O + 2, 1.45, r + 7, hv(74, 3)); bs.add(t + O + 3.5, .45, r, hv(62, 3))
            if ps == 1:
                for p in voice(s, 62, drop_root=True)[:3]: st.add(t + O, 3.9, p, 46)
        if ps == 0: lead(fl, mel, O, 74)
        else: lead(vb, mel, O, 76); lead(fl, mel, O, 46, octave=-1)
        for b in range(16):
            o = O + b * 4
            for k in range(8): dr.add(o + k * .5, .2, 70, hv(40 if k % 2 else 52, 4)); dr.add(o + k * .5, .2, 42, hv(28, 3))
            for h in ([0, 1.5, 3] if b % 2 == 0 else [1, 2.5]): dr.add(o + h, .2, 37, hv(50, 4))
            for h in (0, 1.5, 2, 3.5): dr.add(o + h, .3, 36, hv(44 if h in (0, 2) else 30, 3))
    return render('2-velvet-hour-bossa', [gt, bs, fl, vb, st, dr], bpm, L * 2, OUT)

# 3 MIDNIGHT MARTINI: slow jazz trio, piano melody then tenor sax, brushes ----------------------------------
def martini():
    bpm = 78; S = 1 / 6
    prog = ['Bbmaj7', 'Gm7', 'Cm7 F7', 'Bbmaj7', 'Ebmaj7', 'Ab7', 'Dm7 G7', 'Cm7 F7', 'Bbmaj7', 'Bb7', 'Ebmaj7', 'Ebm6', 'Dm7 G7', 'Cm7 F7', 'Bbmaj7 G7', 'Cm7 F7']
    mel = M('0 1 D5, 1 1 F5, 2 2 A5', '0 1.5 G5, 1.5 .5 F5, 2 2 D5', '0 1 Eb5, 1 1 C5, 2 1 A4, 3 1 C5', '0 3 D5, 3 .5 C5, 3.5 .5 D5',
            '0 1 G5, 1 .5 F5, 1.5 .5 Eb5, 2 2 D5', '0 1.5 C5, 1.5 .5 Eb5, 2 2 Gb5', '0 1 F5, 1 1 D5, 2 1 F5, 3 1 B4', '0 2 C5, 2 1 Eb5, 3 1 A4',
            '0 1 F4, 1 1 Bb4, 2 1 D5, 3 1 F5', '0 3 Ab5, 3 1 G5', '0 1.5 G5, 1.5 .5 Bb4, 2 2 D5', '0 1 Gb5, 1 1 Eb5, 2 2 C5',
            '0 1.5 F5, 1.5 .5 E5, 2 2 D5', '0 1 Eb5, 1 1 C5, 2 1.5 A4, 3.5 .5 C5', '0 2 Bb4, 2 2 B4', '0 2 C5, 2 1 D5, 3 1 Eb5')
    L = 64; ch = chords_of(prog)
    pn = Tr(1, 0, vol=92, pan=56, rev=55); bs = Tr(2, 32, vol=104, pan=62, rev=30)
    sx = Tr(3, 66, vol=82, pan=76, rev=70); dr = Tr(9, 40, vol=84, rev=40, bank=128)
    for ps in range(2):
        O = ps * L
        for i, (t, d, s) in enumerate(ch):
            v = voice(s, 51, drop_root=True); r = bassnote(s, 34)
            hits = [(0, 1.9), (2.5 - 1 / 6 + S, 1.2)] if d == 4 else [(0, 1.9)]
            for h, du in hits:
                for k, p in enumerate(v): pn.add(t + O + h + k * .02, du, p, hv(44 if ps == 0 else 48, 3))
            bs.add(t + O, min(d, 2) * .95, r, hv(80, 3))
            if d == 4: bs.add(t + O + 2, 1.9, r + 7 if r + 7 <= 47 else r - 5, hv(70, 3))
        if ps == 0: lead(pn, mel, O, 70, swing=S, octave=0)
        else: lead(sx, mel, O, 76, swing=S, octave=-1, short=.92)
        for b in range(16):
            o = O + b * 4
            for t in range(4): dr.add(o + t, .95, 38, hv(30, 3)); dr.add(o + t, .3, 51, hv(42, 3))
            for t in (1, 3): dr.add(o + t, .3, 44, hv(44, 3)); dr.add(o + t + 2 / 3, .2, 51, hv(30, 3))
    return render('3-midnight-martini', [pn, bs, sx, dr], bpm, L * 2, OUT)

# 4 ROOFTOP GROOVE: modern downtempo lounge, Rhodes, warm pad, muted trumpet then vibes, soft beat ----------
def rooftop():
    bpm = 90
    prog = ['Am9', 'D9', 'Am9', 'D9', 'Fmaj7', 'Em7', 'Dm9', 'E7sus'] * 2
    mel = M('.5 .5 E5, 1 1.5 G5, 2.5 .5 A5, 3 1 G5', '0 2 F#5, 2.5 .5 E5, 3 1 D5', '0 1 C5, 1 .5 D5, 1.5 2 E5', '0 3 A4',
            '.5 .5 A4, 1 .5 C5, 1.5 1 E5, 2.5 1.5 G5', '0 1.5 G5, 1.5 .5 F#5, 2 2 E5', '0 1 F5, 1 1 E5, 2 2 C5', '0 2 B4, 2 1 D5, 3 1 E5',
            '.5 .5 E5, 1 1.5 G5, 2.5 .5 A5, 3 1 B5', '0 2 A5, 2.5 .5 F#5, 3 1 E5', '0 1 C5, 1 .5 B4, 1.5 2 A4', '0 2 F#4, 2 2 A4',
            '0 1.5 C5, 1.5 .5 E5, 2 2 G5', '0 1 B5, 1 1 G5, 2 2 E5', '0 1.5 F5, 1.5 .5 E5, 2 2 D5', '0 4 E5')
    L = 64; ch = chords_of(prog)
    rh = Tr(1, 4, vol=86, pan=44, rev=55, cho=50); bs = Tr(2, 33, vol=100, pan=62, rev=20)
    tp = Tr(3, 59, vol=80, pan=76, rev=75); vb = Tr(4, 11, vol=88, pan=80, rev=70)
    pd = Tr(5, 89, vol=52, pan=64, rev=90); dr = Tr(9, 0, vol=76, rev=30, bank=128)
    for ps in range(2):
        O = ps * L
        for t, d, s in ch:
            v = voice(s, 55, drop_root=True); r = bassnote(s, 33)
            for h, du in ((0, 1.4), (1.75, .5), (2.5, 1.3)):
                for k, p in enumerate(v): rh.add(t + O + h + k * .01, du, p, hv(46 if h != 1.75 else 34, 3))
            for p in voice(s, 60, drop_root=True)[:3]: pd.add(t + O, 3.95, p, 40)
            for h, du, iv, vl in ((0, .9, 0, 82), (1.5, .4, 12, 62), (2.5, .4, 0, 70), (3, .45, 7, 66), (3.5, .4, 10, 60)):
                bs.add(t + O + h, du, r + iv, hv(vl, 3))
        if ps == 0: lead(tp, mel, O, 70, short=.9)
        else: lead(vb, mel, O, 76)
        for b in range(16):
            o = O + b * 4
            for h in (0, 1.75, 2.5): dr.add(o + h, .3, 36, hv(60 if h == 0 else 46, 3))
            for h in (1, 3): dr.add(o + h, .2, 37, hv(52, 3))
            for k in range(16): dr.add(o + k * .25, .1, 42, hv(30 if k % 2 else 40, 3))
            for k in range(8): dr.add(o + k * .5, .2, 70, hv(30, 3))
    return render('4-rooftop-groove', [rh, bs, tp, vb, pd, dr], bpm, L * 2, OUT)

# 5 COCKTAIL CHA-CHA: easy-listening cha-cha, vibes, piano, strings, bongos + guiro ----------------------------
def chacha():
    bpm = 112
    prog = ['Fmaj7', 'Gm7 C7', 'Fmaj7', 'Am7 D7', 'Gm7', 'C7', 'Am7 D7', 'Gm7 C7', 'Bbmaj7', 'Bbm6', 'Am7', 'D7', 'Gm7', 'C7', 'F6', 'Gm7 C7']
    mel = M('0 1 A4, 1 .5 G4, 1.5 .5 A4, 2 1 C5, 3 .5 E5, 3.5 .5 C5', '0 1.5 D5, 1.5 .5 Bb4, 2 2 G4', '0 1 A4, 1 .5 G4, 1.5 .5 A4, 2 1 C5, 3 .5 F5, 3.5 .5 E5',
            '0 1.5 E5, 1.5 .5 C5, 2 2 F#4', '0 1 Bb4, 1 .5 A4, 1.5 .5 Bb4, 2 1 D5, 3 1 F5', '0 2 E5, 2 .5 D5, 2.5 .5 C5, 3 1 Bb4',
            '0 1 C5, 1 1 E5, 2 1 F#5, 3 1 A5', '0 3 G5, 3 1 E5', '0 1.5 F5, 1.5 .5 D5, 2 2 A4', '0 1.5 Db5, 1.5 .5 F5, 2 2 G5',
            '0 1 E5, 1 .5 D5, 1.5 .5 C5, 2 2 A4', '0 1 F#4, 1 1 A4, 2 1 C5, 3 1 D5', '0 1.5 Bb4, 1.5 .5 D5, 2 2 F5', '0 1 E5, 1 1 G5, 2 2 Bb5',
            '0 3 A5, 3 .5 G5, 3.5 .5 F5', '0 2 D5, 2 2 E5')
    L = 64; ch = chords_of(prog)
    pn = Tr(1, 0, vol=82, pan=48, rev=45); bs = Tr(2, 32, vol=100, pan=62, rev=25)
    vb = Tr(3, 11, vol=92, pan=78, rev=65); fl = Tr(4, 73, vol=70, pan=84, rev=70)
    st = Tr(5, 48, vol=56, pan=64, rev=85); dr = Tr(9, 0, vol=78, rev=35, bank=128)
    for ps in range(2):
        O = ps * L
        for t, d, s in ch:
            v = voice(s, 55, drop_root=True); r = bassnote(s, 36)
            for h in ((0, 1, 2, 2.5) if d == 4 else (0, 1)):
                for p in v: pn.add(t + O + h, .35, p, hv(42 if h else 48, 3))
            bs.add(t + O, .9 if d == 2 else 1.4, r, hv(80, 3))
            if d == 4: bs.add(t + O + 2.5, .45, r + 7, hv(68, 3)); bs.add(t + O + 3, .9, r + 7, hv(70, 3))
            else: bs.add(t + O + 1.5, .45, r + 7, hv(64, 3))
            if ps == 1:
                for p in voice(s, 64, drop_root=True)[:3]: st.add(t + O, d * .97, p, 44)
        lead(vb, mel, O, 74)
        if ps == 1: lead(fl, mel, O, 60, octave=1)
        for b in range(16):
            o = O + b * 4
            dr.add(o, .9, 74, hv(36, 3))
            for h in (1, 2, 2.5, 3): dr.add(o + h, .2, 73, hv(40, 3))
            for k in range(8): dr.add(o + k * .5, .2, 60 if k % 2 else 61, hv(40 if k % 2 else 48, 4))
            for h in (2, 3, 3.5): dr.add(o + h, .3, 63 if h != 2 else 62, hv(46, 3))
            for h in ((0, 1.5, 3) if b % 2 == 0 else (1, 2)): dr.add(o + h, .2, 75, hv(36, 3))
            dr.add(o, .3, 36, hv(40, 3))
    return render('5-cocktail-cha-cha', [pn, bs, vb, fl, st, dr], bpm, L * 2, OUT)

if __name__ == '__main__':
    import os; os.makedirs(OUT, exist_ok=True)
    w = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for f in (bossa, martini, rooftop, chacha):
        if w in ('all', f.__name__): f()
