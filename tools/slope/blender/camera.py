"""Where the camera, the flag and the winner are in every frame of the summit film. Shared by summit.py and filmcomp.py. The sun rises at +y."""
import numpy as np, math
FPS, LEN = 30, 14.17; N = round(FPS * LEN); BAR = 1.8461; LAND = BAR; SUN_AZ = math.pi / 2
clamp = lambda v, a=0., b=1.: max(a, min(b, v)); ease = lambda t: (lambda t: t * t * (3 - 2 * t))(clamp(t)); smoother = lambda t: (lambda t: t ** 3 * (t * (6 * t - 15) + 10))(clamp(t))
def cam_at(f):
    t = f / FPS
    # round once: starts on the sunrise side looking back at the dark peaks, ends behind the winner looking at the sun
    u = clamp((t - 1.2) / 9.6); u = .5 * u + .5 * smoother(u); az = math.radians(-90 - 360 * (1 - u) + 14 * (1 - ease((t - 9) / 4)) * 0) # the camera's place round the summit; -90 = the sun ahead
    dist = 7.4 - 1.3 * ease(t / 2.0) + 3.1 * ease((t - 8.6) / 4.6) + 1.1 * math.sin(math.pi * u) ; h = 1.9 - .55 * ease(t / 2) + 1.5 * math.sin(math.pi * u) ** 2 + .75 * ease((t - 9) / 4.5)
    pos = np.array([dist * math.cos(az), dist * math.sin(az), h]); aim = np.array([0, 0, 1.25 + .2 * ease((t - 9) / 4)]); fwd = aim - pos; fwd /= np.linalg.norm(fwd)
    hop = clamp((t - .75) / (LAND - .75)); beat = .4615; bounce = abs(math.sin((t - LAND) * math.pi / beat)) * .13 * clamp((t - LAND - .4) * 3) * (1 - .7 * ease((t - 11) / 2))
    r_ = np.cross(fwd, [0, 0, 1]); r_ /= np.linalg.norm(r_)
    # the winner comes up over the edge, jumps, and the flag goes in as they land. They stay beside the pole
    up = 1.35 * math.sin(math.pi * hop) if 0 < hop < 1 else 0; start = np.array([-.75, 0, 0]) + 0
    hero = np.array([0, 0, .56 + bounce + up]) + r_ * (-.86 - 1.9 * (1 - hop) ** 1.2) + np.array([0, 0, -2.3 * clamp((.75 - t) / .75) ** 1.2])
    pz = .0 if t >= LAND else 0 + .95 * math.sin(math.pi * hop) ** .8 + -2.3 * clamp((.75 - t) / .75); pole = np.array([0, 0, pz + .42]) + r_ * (.32 - 1.9 * (1 - hop) ** 1.2) * (1 if t < LAND else 1)
    if t >= LAND: c0 = cam_at(math.ceil(LAND * FPS) - 1) if f != math.ceil(LAND * FPS) - 1 else None; pole = np.array([c0["pole"][0], c0["pole"][1], .42 - .42]) if c0 else pole
    lens = 30 - 3 * ease((t - 9) / 4)
    return dict(pos=pos, fwd=fwd, lens=lens, light=ease((t - 4.5) / 6.5), hero=hero, pole=pole, t=t, hop=hop)
