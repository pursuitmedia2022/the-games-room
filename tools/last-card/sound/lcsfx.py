"""LAST CARD! comic sound effect concepts, all synthesised (numpy) + GM one-shots via FluidSynth. python3 lcsfx.py"""
import numpy as np, wave, subprocess, os, mido
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; OUT = '/tmp/capmusic/lcsfx'; os.makedirs(OUT, exist_ok=True)
SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
rng = np.random.default_rng(3)
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def env(d, a=.003, dec=.2, shape=1.0):
    t = T(d); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / dec); return e ** shape
def lp(x, f, o=4): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=4): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band', output='sos'), x)
def sweepbp(x, f0, f1, q=3, steps=60):
    # time-varying band-pass by chunks with crossfade
    n = len(x); out = np.zeros(n); seg = n // steps + 1
    fs = np.geomspace(f0, f1, steps) if f0 > 0 and f1 > 0 else np.linspace(f0, f1, steps)
    for i, f in enumerate(fs):
        a, b = i * seg, min(n, (i + 1) * seg + 512)
        if a >= n: break
        y = bp(x[max(0, a - 2048):b], max(40, f / (1 + 1 / q)), f * (1 + 1 / q))[min(a, 2048):]
        w = np.ones(b - a); k = min(512, b - a)
        out[a:b] += y[:b - a] * w
    return out
def chirp(f0, f1, d, kind='exp'):
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d) if kind == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def sat(x, k=3): return np.tanh(k * x) / np.tanh(k)
def mix(*parts, d=None):
    L = max(len(p[1]) + int(p[0] * SR) for p in parts)
    out = np.zeros(L)
    for off, x, *g in parts:
        a = int(off * SR); out[a:a + len(x)] += x * (g[0] if g else 1)
    return out
def verb(x, size=1.2, wet=.25):
    ir = noise(size) * np.exp(-T(size) / (size / 5)); ir = lp(ir, 6000)
    y = fftconvolve(x, ir)[:len(x) + int(size * SR)]; y /= np.abs(y).max() + 1e-9
    xx = np.concatenate([x, np.zeros(len(y) - len(x))]); return xx + wet * y * np.abs(x).max()
def pan_st(x, p):  # p: array or scalar -1..1
    p = np.asarray(p, float)
    if p.ndim and len(p) != len(x): p = np.interp(np.linspace(0, 1, len(x)), np.linspace(0, 1, len(p)), p)
    p = np.broadcast_to(p, x.shape); l = np.cos((p + 1) * np.pi / 4); r = np.sin((p + 1) * np.pi / 4)
    return np.stack([x * l, x * r], 1)
GMC = {}
def gm(events, d, prog=0, drum=False, vol=110):
    """events: [(t, note, vel, dur)] -> mono array"""
    key = (tuple(events), d, prog, drum)
    if key in GMC: return GMC[key]
    mf = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mf.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=500000)); ch = 9 if drum else 0
    tr.append(mido.Message('program_change', channel=ch, program=prog)); tr.append(mido.Message('control_change', channel=ch, control=7, value=vol))
    tr.append(mido.Message('control_change', channel=ch, control=91, value=30))
    ms = []
    for t, no, v, du in events:
        ms.append((int(t * 960), mido.Message('note_on', channel=ch, note=no, velocity=v)))
        ms.append((int((t + du) * 960), mido.Message('note_off', channel=ch, note=no, velocity=0)))
    ms.sort(key=lambda m: m[0]); last = 0
    for at, m in ms: tr.append(m.copy(time=at - last)); last = at
    tr.append(mido.MetaMessage('end_of_track', time=int(d * 960)))
    mf.save('/tmp/capmusic/_sfx.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.8', '-r', str(SR), '-F', '/tmp/capmusic/_sfx.wav', SF, '/tmp/capmusic/_sfx.mid'], check=True, capture_output=True)
    w = wave.open('/tmp/capmusic/_sfx.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(float).mean(1) / 32768
    x = x[:int(d * SR)]; GMC[key] = x; return x
def save(name, x, stereo=None):
    if stereo is None: stereo = pan_st(x, 0)
    y = stereo / (np.abs(stereo).max() + 1e-9) * 0.89
    fade = int(.01 * SR); y[-fade:] *= np.linspace(1, 0, fade)[:, None]
    w = wave.open(f'{OUT}/{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close(); print(name, f'{len(y)/SR:.2f}s')

# ---- building blocks
def thump(f0=140, f1=42, d=.45, dec=.12): return chirp(f0, f1, d) * env(d, .002, dec)
def crack(d=.12, lo=1500, dec=.025): return hp(noise(d), lo) * env(d, .001, dec)
def punch(big=1.0):
    return sat(mix((0, thump(160, 40, .5, .14 * big)), (0, crack(.15, 1200, .03), .9), (0, lp(noise(.25), 900) * env(.25, .002, .05), .8)), 2.5)
def whoosh(d=.6, f0=300, f1=3000, peak=.5, sharp=2.0):
    t = T(d); e = np.exp(-((t / d - peak) ** 2) / (2 * (0.18 / sharp) ** 2))
    return sweepbp(noise(d), f0, f1, q=2.5) * e
def explosion(d=2.4, bright=1.0):
    n = noise(d); body = lp(n, 900 * bright) * env(d, .004, .55); rum = lp(noise(d), 120) * env(d, .03, .9) * 3
    crackle = hp(noise(d), 2500) * env(d, .001, .08) * .6 * bright
    sub = chirp(70, 28, d) * env(d, .005, .5) * .9
    return sat(mix((0, body), (0, rum), (0, crackle), (0, sub)), 2.2)

# ---- POW (punch)
save('pow-a-heavy-punch', verb(punch(1.2), .8, .2))
save('pow-b-punch-orch-hit', verb(mix((0, punch(1.0)), (0, gm([(0, 72, 127, .4)], 1.2, prog=55), 1.4)), 1.0, .25))
save('pow-c-punch-ring', verb(mix((0, punch(1.1)), (.0, np.sin(2 * np.pi * 1800 * T(.9)) * env(.9, .002, .25) * .18), (0, chirp(900, 300, .5) * env(.5, .01, .2) * .2)), 1.0, .2))
# ---- BIFF
save('biff-a-double-punch', verb(mix((0, punch(.7)), (.13, punch(1.0))), .7, .2))
save('biff-b-slap', verb(sat(mix((0, crack(.2, 900, .045) * 1.4), (0, thump(220, 90, .2, .05) * .6)), 3), .6, .2))
save('biff-c-whip-punch', verb(mix((0, whoosh(.22, 800, 6000, .7, 3) * 1.3), (.2, punch(1.0))), .8, .2))
# ---- WHOOSH (stereo pans)
w = whoosh(.55, 250, 4000, .55, 2.2); save('whoosh-a-fast-swish', None, pan_st(w, np.linspace(-.9, .9, len(w))))
d = 1.3; t = T(d); w = whoosh(d, 150, 2500, .5, 1.2) + np.sin(2 * np.pi * np.cumsum(220 * (1 + .3 * np.exp(-((t - .65) ** 2) / .02))) / SR) * np.exp(-((t - .65) ** 2) / .03) * .15
save('whoosh-b-big-flyby', None, pan_st(verb(w, .6, .15)[:len(w) + int(.6 * SR)], np.concatenate([np.linspace(-1, 1, len(w)), np.ones(int(.6 * SR))])))
d = .9; t = T(d); w = whoosh(d, 200, 2200, .5, 1.5) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t)))
save('whoosh-c-cape-flutter', None, pan_st(lp(w, 5000), np.linspace(.8, -.8, len(w))))
# ---- KABOOM (+4)
save('kaboom-a-explosion', verb(explosion(2.6, 1.0), 1.5, .2))
save('kaboom-b-explosion-orch', verb(mix((0, explosion(2.4, .9)), (0, gm([(0, 60, 127, .6), (0, 48, 127, .6)], 1.5, prog=55), 1.3), (0, gm([(0, 41, 127, .5), (.08, 41, 120, .5)], 2.0, prog=47), 1.2)), 1.4, .2))
fuse = hp(noise(.9), 3000) * (0.5 + 0.5 * rng.uniform(0, 1, int(.9 * SR)) ** 4) * .35
save('kaboom-c-fuse-bomb', verb(mix((0, fuse), (.05, chirp(1200, 500, .7) * .12 * env(.7, .3, 1)), (.9, explosion(2.4, 1.1))), 1.5, .2))
# ---- THWACK (block)
wood = sum(np.sin(2 * np.pi * f * T(.4)) * env(.4, .001, dec) for f, dec in ((420, .07), (1130, .04), (2300, .02)))
save('block-a-wood-thwack', verb(sat(mix((0, wood), (0, crack(.1, 1500, .015) * .8), (0, thump(180, 70, .3, .06) * .7)), 2), .5, .15))
metal = sum(np.sin(2 * np.pi * f * T(1.6)) * env(1.6, .001, dec) * a for f, dec, a in ((523, .6, 1), (1371, .4, .6), (2207, .3, .5), (3170, .2, .3), (4410, .12, .25)))
save('block-b-metal-clang', verb(mix((0, metal * .7), (0, crack(.08, 2000, .01))), 1.0, .2))
save('block-c-shield-dong', verb(mix((0, gm([(0, 36, 127, 1.0)], 1.8, prog=14)), (0, thump(110, 55, .5, .15) * .8), (0, crack(.08, 1800, .01) * .6)), 1.2, .2))
# ---- BOOMERANG (reverse)
d = 1.4; t = T(d); spin = whoosh(d, 400, 2500, .5, .7) * (0.35 + 0.65 * np.abs(np.sin(2 * np.pi * 5 * t)))
save('boomerang-a-spin-away-back', None, pan_st(spin, np.sin(2 * np.pi * .7 * t)))
f = np.concatenate([np.geomspace(1800, 500, int(.45 * SR)), np.geomspace(500, 2000, int(.45 * SR))]); vib = 1 + .012 * np.sin(2 * np.pi * 7 * T(.9))
sl = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) * env(.9, .02, 2) + .3 * np.sin(4 * np.pi * np.cumsum(f * vib) / SR)
save('boomerang-b-slide-whistle', verb(sl * .6 + hp(noise(.9), 4000) * .02, .5, .15))
d = 1.0; t = T(d); rf = 1 - .8 * np.sin(np.pi * t / d) ** 2
tape = np.sin(2 * np.pi * np.cumsum(330 * rf * (1 + .5 * np.sin(2 * np.pi * 11 * t))) / SR) * .4 + lp(noise(d), 2500) * .3 * rf
save('boomerang-c-rewind', verb(sat(tape * env(d, .02, 3), 2) , .4, .1))
# ---- ZING (wildcard)
def bell(fr, d=1.2): return sum(np.sin(2 * np.pi * fr * k * T(d)) * env(d, .002, .5 / k) / k for k in (1, 2.76, 5.4))
sh = mix(*[(i * .045, bell(880 * 2 ** (i / 12 * 2), .9) * .5) for i in range(14)])
save('zing-a-magic-shimmer', None, pan_st(verb(sh + chirp(400, 3200, len(sh) / SR) * env(len(sh) / SR, .3, .5) * .15, 1.2, .3), 0))
lz = chirp(3200, 300, .45) * env(.45, .002, .2) + chirp(6400, 600, .45) * env(.45, .002, .15) * .3
save('zing-b-laser-zap', verb(sat(lz, 2) * .8, .6, .2))
save('zing-c-sparkle-chime', verb(mix(*[(i * .07, gm([(0, p, 110, .5)], .9, prog=9)) for i, p in enumerate([72, 76, 79, 84, 88, 91])], (0, hp(noise(.8), 6000) * env(.8, .1, .2) * .2)), 1.0, .3))
# ---- SWAP (switcheroo)
w1 = whoosh(.35, 400, 3000, .5, 2.5); w2 = whoosh(.35, 3000, 400, .5, 2.5)
st = np.zeros((int(.8 * SR), 2)); st[:len(w1)] += pan_st(w1, np.linspace(-1, 1, len(w1))); a = int(.3 * SR); st[a:a + len(w2)] += pan_st(w2, np.linspace(1, -1, len(w2)))
save('swap-a-cross-whoosh', None, st)
zp = mix((0, chirp(500, 2500, .12) * env(.12, .002, .1)), (.2, chirp(2500, 500, .12) * env(.12, .002, .1)))
save('swap-b-zip-zip', verb(zp * .8, .4, .15))
pop = lambda f: chirp(f, f * 2.5, .07) * env(.07, .001, .02)
save('swap-c-pop-pop', verb(mix((0, pop(500)), (.18, pop(700)), (.06, crack(.05, 3000, .008) * .3)), .4, .15))
# ---- LAST CARD! call
save('lastcard-a-brass-stinger', verb(mix((0, gm([(0, 60, 127, .15), (.18, 60, 127, .15), (.36, 67, 127, .7)], 1.6, prog=61)), (.36, gm([(0, 72, 127, .4)], 1.0, prog=55), .8)), 1.0, .2))
kl = np.sign(np.sin(2 * np.pi * np.cumsum(np.where((T(1.2) * 4).astype(int) % 2 == 0, 660, 520)) / SR)) * .3
save('lastcard-b-alarm', verb(lp(kl, 3500) * env(1.2, .01, 3), .5, .2))
save('lastcard-c-dun-dun-dun', verb(mix((0, gm([(0, 55, 120, .25), (.35, 54, 120, .25), (.75, 53, 127, 1.0), (0, 43, 120, .25), (.35, 42, 120, .25), (.75, 41, 127, 1.0)], 2.2, prog=61)),
        (0, gm([(0, 41, 120, .2), (.35, 41, 120, .2), (.75, 41, 127, .2), (.8, 41, 110, .2), (.85, 41, 120, .2)], 2.2, prog=47), 1.0)), 1.2, .2))
# ---- BUSTED! (caught)
d = 1.0; t = T(d); trill = np.sin(2 * np.pi * np.cumsum(2900 * (1 + .04 * np.sign(np.sin(2 * np.pi * 28 * t)))) / SR)
save('busted-a-police-whistle', verb(trill * env(d, .01, 3) * (t < .85) * .6 + hp(noise(d), 3000) * .05, .4, .15))
save('busted-b-sad-trombone', verb(gm([(0, 58, 110, .35), (.4, 57, 110, .35), (.8, 56, 110, .35), (1.2, 55, 120, 1.2)], 2.8, prog=57), .8, .15))
sr2 = np.sin(2 * np.pi * np.cumsum(700 + 350 * np.sin(2 * np.pi * 1.2 * T(1.5))) / SR) * .35
save('busted-c-siren-slam', verb(mix((0, sat(sr2, 2) * env(1.5, .05, 3)), (1.1, punch(1.2) * 1.2), (1.1, gm([(0, 60, 127, .3)], .9, prog=55), 1.0)), 1.0, .2))
# ---- WIN (KAPOW!)
save('win-a-hero-fanfare', verb(mix((0, gm([(0, 60, 120, .15), (.15, 64, 120, .15), (.3, 67, 120, .15), (.45, 72, 127, 1.4), (.45, 76, 120, 1.4), (.45, 79, 120, 1.4)], 2.6, prog=56)),
        (.45, gm([(0, 49, 120, .5)], 2.0, drum=True), .8), (.45, gm([(0, 48, 127, .4)], 1.5, prog=47))), 1.2, .2))
claps = np.zeros(int(2.4 * SR))
for _ in range(1400):
    a = int(rng.uniform(.1, 2.3) * SR); c = bp(noise(.02), 800, 4000) * env(.02, .001, .004); claps[a:a + len(c)] += c * rng.uniform(.2, 1)
claps *= np.minimum(1, T(2.4) / .3) * np.exp(-np.maximum(0, T(2.4) - 1.4) / .5)
save('win-b-kapow-crowd', verb(mix((0, explosion(1.6, 1.2) * .9), (.2, claps * .6), (0, gm([(0, 72, 127, .5)], 1.2, prog=55), 1.0)), 1.2, .2))
save('win-c-victory-jingle', verb(mix((0, gm([(0, 72, 110, .12), (.13, 76, 110, .12), (.26, 79, 110, .12), (.39, 84, 120, .12), (.52, 79, 110, .12), (.65, 84, 127, .9)], 1.8, prog=80)),
        (0, gm([(.65, 49, 110, .5)], 1.8, drum=True), .6)), .8, .2))
