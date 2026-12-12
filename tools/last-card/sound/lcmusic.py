"""LAST CARD! theme concepts (2026-12-13). All original, written in code. python3 lcmusic.py [all|name]"""
import sys, random
sys.path.insert(0, '/tmp/capmusic')
from lib import *
OUT = '/tmp/capmusic/lc'
R = random.Random(7)
def hv(v, s=5): return v + R.randint(-s, s)
def M(*bars): return [[(float(a), float(b), c) for a, b, c in (x.split() for x in bar.split(','))] if bar.strip() else [] for bar in bars]
def lead(tr, mel, O=0, vel=80, swing=None, octave=0, short=.92, trem=None):
    for b, ns in enumerate(mel):
        for t, d, p in ns:
            st = b * 4 + t; st = sw(st, swing) if swing else st
            if trem and d > trem:
                k = 0
                while k < d - 1e-6: tr.add(st + k + O, trem * .9, n(p) + 12 * octave, hv(vel - (6 if k else 0))); k += trem
            else: tr.add(st + O, d * short, n(p) + 12 * octave, hv(vel))
def drum(dr, O, bar, pat, vel=90, swing=None):
    # pat: {note: [beats]}
    for no, beats in pat.items():
        for t in beats:
            tt = sw(t, swing) if swing else t
            dr.add(O + bar * 4 + tt, .2, no, hv(vel if no != 42 else vel - 25))
K, S, CH, OH, CR, RD, CL, RIM, T1, T2, T3, TB = 36, 38, 42, 46, 49, 51, 39, 37, 50, 47, 43, 54

def hero():  # 1 HERO HOUR: big brass superhero march
    bpm = 138; prog = ['C', 'C', 'Bb', 'F', 'Ab', 'Bb', 'C', 'G7', 'Am', 'F', 'G', 'C', 'Am', 'F', 'D7', 'G7']
    mel = M('0 .75 G4, .75 .25 C5, 1 1 E5, 2 .75 D5, 2.75 .25 C5, 3 1 G5', '0 3 G5, 3 .5 F5, 3.5 .5 E5',
            '0 1 D5, 1 1 F5, 2 1.5 Bb5, 3.5 .5 A5', '0 3 A5, 3 .5 G5, 3.5 .5 F5', '0 1 Eb5, 1 1 C5, 2 1 Ab4, 3 1 C5',
            '0 1 D5, 1 1 F5, 2 1 Bb5, 3 1 D6', '0 3 C6, 3 1 G5', '0 .5 G5, .5 .5 A5, 1 .5 B5, 1.5 .5 D6, 2 2 G5',
            '0 1.5 E5, 1.5 .5 D5, 2 2 C5', '0 1.5 F5, 1.5 .5 E5, 2 2 A4', '0 1 D5, 1 1 B4, 2 1 G4, 3 1 B4', '0 4 C5',
            '0 1 A4, 1 1 C5, 2 1 E5, 3 1 A5', '0 2 A5, 2 1 F5, 3 1 C5', '0 1 F#5, 1 1 A5, 2 1 D6, 3 1 C6',
            '0 1 B5, 1 .5 A5, 1.5 .5 G5, 2 .5 F5, 2.5 .5 D5, 3 1 B4')
    tp = Tr(0, 56, vol=110, pan=60, rev=40); hn = Tr(1, 60, vol=92, pan=74, rev=50); tb = Tr(2, 57, vol=100, pan=44, rev=40)
    stg = Tr(3, 48, vol=70, pan=64, rev=70); tu = Tr(4, 58, vol=100, pan=64, rev=25); ti = Tr(5, 47, vol=100, pan=64, rev=50)
    gl = Tr(6, 9, vol=62, pan=90, rev=60); dr = Tr(9, 0, vol=100, rev=30)
    lead(tp, mel); lead(hn, mel, octave=-1, vel=70); lead(gl, mel, octave=1, vel=50)
    for b, s in enumerate(prog):
        t = b * 4; v = voice(s, 55); r = bassnote(s, 36)
        for h, d in ((0, .4), (1.5, .3), (2, .4), (3.5, .3)):
            for p in v: tb.add(t + h, d, p, hv(72))
        for p in voice(s, 60): stg.add(t, 3.9, p, hv(55))
        tu.add(t, .8, r, hv(96)); tu.add(t + 2, .8, r + 7, hv(90))
        ti.add(t, .5, r + 7, hv(100)); ti.add(t + 2, .5, r, hv(92))
        drum(dr, 0, b, {S: [0, .5, 1, 1.25, 1.5, 2, 2.5, 3, 3.25, 3.5, 3.75], K: [0, 2], CR: [0] if b % 8 == 0 else [], CH: []}, 84)
    return [tp, hn, tb, stg, tu, ti, gl, dr], bpm, 64

def surf():  # 2 SPY SURF: tremolo surf guitar chase
    bpm = 168; prog = ['Em', 'Em', 'C', 'B7'] * 2 + ['Am', 'Em', 'C', 'B7'] * 2
    A = ['0 .5 E4, .5 .5 G4, 1 .5 B4, 1.5 .5 E5, 2 1 D5, 3 .5 B4, 3.5 .5 G4', '0 .5 B4, .5 .5 A4, 1 .5 G4, 1.5 .5 F#4, 2 2 E4',
         '0 .5 E4, .5 .5 G4, 1 .5 C5, 1.5 .5 E5, 2 1 G5, 3 1 E5']
    B = ['0 2 C5, 2 1 E5, 3 1 A5', '0 2 G5, 2 2 B4', '0 1 C5, 1 1 E5, 2 1 G5, 3 1 E5', '0 1 D#5, 1 1 B4, 2 1 F#4, 3 1 A4']
    mel = M(*A, '0 1 D#5, 1 1 F#5, 2 2 B5', *A, '0 1 F#5, 1 1 D#5, 2 2 B4', *B, *B[:3], '0 .5 B4, .5 .5 C5, 1 .5 D#5, 1.5 .5 F#5, 2 2 B5')
    gt = Tr(0, 27, vol=110, pan=70, rev=90); bs = Tr(1, 33, vol=110, pan=60, rev=20); og = Tr(2, 17, vol=70, pan=40, rev=60)
    gt2 = Tr(3, 29, vol=70, pan=30, rev=60); dr = Tr(9, 0, vol=100, rev=40)
    lead(gt, mel, trem=.25, vel=92)
    for b, s in enumerate(prog):
        t = b * 4; r = bassnote(s, 40)
        for k in range(8): bs.add(t + k * .5, .4, r + (12 if k in (3, 7) else 0), hv(96))
        for p in voice(s, 55): og.add(t, 3.9, p, hv(50))
        for h in (1, 3):
            for p in voice(s, 52): gt2.add(t + h, .25, p, hv(70))
        fill = b % 4 == 3
        drum(dr, 0, b, {K: [0, 1.5, 2, 3.5], S: [1, 3] if not fill else [1], RD: [k * .5 for k in range(8)], CR: [0] if b % 4 == 0 else [],
                        T1: [2, 2.25] if fill else [], T2: [2.5, 2.75] if fill else [], T3: [3, 3.25, 3.5, 3.75] if fill else []}, 92)
    return [gt, bs, og, gt2, dr], bpm, 64

def funk():  # 3 FUNKY FELONY: 70s cop-show funk
    bpm = 104; prog = ['Em7', 'Em7', 'A9', 'A9'] * 2 + ['Cmaj7', 'B7', 'Em7', 'A9', 'Cmaj7', 'B7', 'Em7', 'B7']
    hook = '0 .25 E5, .5 .25 E5, .75 .5 G5, 1.5 .5 E5, 2 .25 D5, 2.25 .25 E5, 3 .5 B4'
    mel = M(hook, '', '0 .25 C#5, .5 .25 C#5, .75 .5 E5, 1.5 .5 G5, 2 .5 F#5, 2.75 .25 E5, 3 .5 C#5', '',
            hook, '0 .5 D5, .5 .5 E5, 1 1 G5, 2.5 .5 A5', '0 .25 G5, .5 .25 G5, .75 .5 E5, 1.5 .5 C#5', '0 .5 E5, .5 .5 G5, 1 1 A5',
            '0 2 B5, 2 .5 A5, 2.5 .5 G5, 3 1 E5', '0 1 D#5, 1 1 F#5, 2 2 A5', '0 .25 E5, .5 .25 E5, .75 .5 G5, 1.5 .5 B5, 2 2 E6', '0 .5 C#6, .5 .5 B5, 1 1 G5, 2 2 E5',
            '0 2 G5, 2 .5 F#5, 2.5 .5 E5, 3 1 C5', '0 1 B4, 1 1 D#5, 2 2 F#5', '0 .25 E5, .5 .25 E5, .75 .5 G5, 1.5 .5 E5', '0 .5 D#5, .5 .5 F#5, 1 .5 A5, 1.5 2.5 B5')
    br = Tr(0, 61, vol=112, pan=64, rev=35); cl = Tr(1, 7, vol=92, pan=40, rev=20); bs = Tr(2, 36, vol=110, pan=64, rev=10)
    st = Tr(3, 48, vol=66, pan=80, rev=70); dr = Tr(9, 0, vol=100, rev=20)
    lead(br, mel, short=.8, vel=96)
    for b, s in enumerate(prog):
        t = b * 4; v = voice(s, 57); r = bassnote(s, 28)
        for k in range(16):
            if k in (0, 3, 6, 7, 10, 12, 14): 
                for p in v: cl.add(t + k * .25, .12, p, hv(78 if k in (0, 6, 10) else 60))
        for h, dn in ((0, 0), (.75, 0), (1.5, 12), (2.25, 10), (2.5, 0), (3.25, 7), (3.5, 12)):
            bs.add(t + h, .2, r + dn, hv(100))
        if b >= 8:
            for p in voice(s, 64): st.add(t, 3.9, p, hv(52))
        drum(dr, 0, b, {K: [0, .75, 2.5], S: [1, 3], CH: [k * .25 for k in range(16) if k != 14], OH: [3.5], RIM: [2.75]}, 96)
    return [br, cl, bs, st, dr], bpm, 64

def ska():  # 4 KA-SKA: bouncy cartoon ska
    bpm = 176; prog = ['F', 'Dm', 'Bb', 'C'] * 2 + ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'C']
    A = ['0 .5 C5, .5 .5 F5, 1 .5 A5, 1.5 .5 F5, 2 1 C6, 3 1 A5', '0 .5 A5, .5 .5 F5, 1 1 D5, 2 .5 A4, 2.5 .5 D5, 3 1 F5',
         '0 .5 D5, .5 .5 F5, 1 .5 Bb5, 1.5 .5 D6, 2 1 C6, 3 1 Bb5']
    mel = M(*A, '0 1.5 G5, 1.5 .5 E5, 2 2 C5', *A, '0 .5 G5, .5 .5 Bb5, 1 .5 C6, 1.5 .5 E5, 2 2 C5',
            '0 2 D5, 2 2 F5', '0 2 E5, 2 2 G5', '0 1 A5, 1 1 G5, 2 1 E5, 3 1 C5', '0 3 D5', '0 1 F5, 1 1 D5, 2 1 Bb4, 3 1 D5',
            '0 1 E5, 1 1 G5, 2 1 C6, 3 1 Bb5', '0 2 A5, 2 2 C6', '0 1 G5, 1 1 E5, 2 1 C5, 3 1 E5')
    tp = Tr(0, 56, vol=106, pan=56, rev=35); sx = Tr(1, 65, vol=96, pan=76, rev=35); gt = Tr(2, 27, vol=96, pan=36, rev=30)
    og = Tr(3, 16, vol=80, pan=90, rev=30); bs = Tr(4, 33, vol=110, pan=64, rev=10); dr = Tr(9, 0, vol=100, rev=25)
    lead(tp, mel, vel=96, short=.85); lead(sx, mel, octave=-1, vel=82, short=.85)
    for b, s in enumerate(prog):
        t = b * 4; v = voice(s, 60); r = bassnote(s, 36)
        for h in (.5, 1.5, 2.5, 3.5):
            for p in v: gt.add(t + h, .18, p, hv(80)); 
            for p in voice(s, 64): og.add(t + h + .02, .2, p, hv(60))
        walk = [r, r + 4 if 'm' not in s else r + 3, r + 7, r + 9]
        for k, p in enumerate(walk): bs.add(t + k, .8, p, hv(100))
        drum(dr, 0, b, {K: [0, 2], S: [1, 3], CH: [k * .5 for k in range(8)], RIM: [3.5] if b % 2 else [], CR: [0] if b % 8 == 0 else []}, 92)
    return [tp, sx, gt, og, bs, dr], bpm, 64

def pixel():  # 5 PIXEL POW: chiptune arcade
    bpm = 150; prog = ['Am', 'F', 'C', 'G'] * 2 + ['F', 'G', 'Em', 'Am', 'F', 'G', 'Am', 'E']
    A = ['0 .5 A4, .5 .5 C5, 1 .5 E5, 1.5 .5 A5, 2 .5 G5, 2.5 .5 E5, 3 1 C5', '0 .5 F5, .5 .5 E5, 1 .5 C5, 1.5 .5 A4, 2 1 C5, 3 1 F5',
         '0 .5 G5, .5 .5 E5, 1 .5 C5, 1.5 .5 E5, 2 .5 G5, 2.5 .5 C6, 3 1 B5']
    mel = M(*A, '0 1.5 B5, 1.5 .5 A5, 2 2 G5', *A, '0 .5 D5, .5 .5 G5, 1 .5 B5, 1.5 .5 D6, 2 2 B5',
            '0 1 A5, 1 1 C6, 2 2 A5', '0 1 B5, 1 1 D6, 2 2 B5', '0 1 G5, 1 1 B5, 2 1 E6, 3 1 B5', '0 4 A5',
            '0 1 A5, 1 1 C6, 2 2 A5', '0 1 B5, 1 1 D6, 2 2 G5', '0 .5 A5, .5 .5 E5, 1 .5 C5, 1.5 .5 E5, 2 2 A5', '0 .5 E5, .5 .5 G#5, 1 .5 B5, 1.5 .5 E6, 2 2 E5')
    ld = Tr(0, 80, vol=92, pan=64, rev=30); bs = Tr(1, 81, vol=92, pan=64, rev=10); ar = Tr(2, 80, vol=58, pan=40, rev=40)
    dr = Tr(9, 0, vol=100, rev=20, bank=128)
    lead(ld, mel, vel=96, short=.8)
    for b, s in enumerate(prog):
        t = b * 4; r = bassnote(s, 33); v = voice(s, 64)
        for k in range(8): bs.add(t + k * .5, .35, r + (12 if k % 2 else 0), hv(100))
        for k in range(16): ar.add(t + k * .25, .2, v[k % len(v)] + 12, hv(70))
        drum(dr, 0, b, {K: [0, 1.5, 2, 2.75], S: [1, 3], CH: [k * .5 for k in range(8)], CR: [0] if b % 8 == 0 else []}, 96)
    return [ld, bs, ar, dr], bpm, 64

def swing():  # 6 BIG TOP SWING: cartoon big band chase
    bpm = 184; SW = 1 / 6; prog = ['Bb', 'G7', 'Cm7', 'F7'] * 2 + ['Eb6', 'Edim', 'Bb', 'G7', 'Cm7', 'F7', 'Bb', 'F7']
    A = ['0 .5 F5, .5 .5 D5, 1 .5 Bb4, 1.5 .5 D5, 2 2 F5', '0 .5 F5, .5 .5 G5, 1 .5 B5, 1.5 .5 G5, 2 2 F5',
         '0 .5 Eb5, .5 .5 G5, 1 .5 Bb5, 1.5 .5 G5, 2 1 Eb5, 3 1 C5']
    mel = M(*A, '0 1.5 A4, 1.5 .5 C5, 2 1 Eb5, 3 1 F5', *A, '0 1 A5, 1 1 F5, 2 1 C5, 3 1 A4',
            '0 2 G5, 2 1 Bb5, 3 1 C6', '0 2 Bb5, 2 1 G5, 3 1 E5', '0 1.5 F5, 1.5 .5 D5, 2 2 Bb4', '0 1 B4, 1 1 D5, 2 1 F5, 3 1 G5',
            '0 .5 Eb5, .5 .5 D5, 1 .5 C5, 1.5 .5 Bb4, 2 2 G5', '0 .5 A5, .5 .5 G5, 1 .5 F5, 1.5 .5 Eb5, 2 2 C5', '0 3 Bb4, 3 1 D5', '0 1 Eb5, 1 1 C5, 2 1 A4, 3 1 F4')
    sx = Tr(0, 65, vol=104, pan=60, rev=40); ts = Tr(1, 66, vol=88, pan=40, rev=40); tp = Tr(2, 56, vol=104, pan=80, rev=40)
    tb = Tr(3, 57, vol=92, pan=50, rev=40); pn = Tr(4, 0, vol=80, pan=70, rev=30); bs = Tr(5, 32, vol=110, pan=64, rev=15)
    dr = Tr(9, 0, vol=100, rev=30)
    lead(sx, mel, vel=94, swing=SW, short=.88); lead(ts, mel, octave=-1, vel=78, swing=SW, short=.88)
    for b, s in enumerate(prog):
        t = b * 4; r = bassnote(s, 34); v = voice(s, 58)
        for p in voice(s, 65): tp.add(t + sw(3.5, SW), .3, p, hv(92 if b % 2 else 0) if b % 2 else 1)
        for p in voice(s, 50): tb.add(t, 1.8, p, hv(60))
        for h in (sw(1.5, SW), 3):
            for p in v: pn.add(t + h, .3, p, hv(66))
        q = voice(s, 36); walk = [r, q[1] if len(q) > 1 else r + 4, q[2] if len(q) > 2 else r + 7, r + 11 if b % 2 else r + 2]
        for k, p in enumerate(walk): bs.add(t + k, .9, p, hv(98))
        drum(dr, 0, b, {RD: [0, 1, 1.5, 2, 3, 3.5], 44: [1, 3], K: [0, 2], S: [sw(3.5, SW)] if b % 2 else [], CR: [0] if b % 8 == 0 else []}, 88, swing=SW)
    return [sx, ts, tp, tb, pn, bs, dr], bpm, 64

SONGS = {'1-hero-hour': hero, '2-spy-surf': surf, '3-funky-felony': funk, '4-ka-ska': ska, '5-pixel-pow': pixel, '6-big-top-swing': swing}
if __name__ == '__main__':
    pick = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for name, f in SONGS.items():
        if pick in ('all', name):
            tr, bpm, beats = f(); render(name, tr, bpm, beats, OUT, gain=0.45, target_db=-18)
