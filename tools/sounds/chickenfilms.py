# Don't Count Your Chickens: the soundtracks of its two videos (lib/henfilm.js), cut from the theme song. No talking.   usage: python3 chickenfilms.py
#   -> site/audio/n-milliondollaregg (the intro) and n-hendance (the winner's film)
import sys
import numpy as np
sys.argv[1:] = ["none"] # shortintros makes its own films when it is loaded, unless told not to
from shortintros import Film, squeak, blup, wide, line, SR

def rumble(long, r=np.random.default_rng(4)): # a drum roll that grows
    out = np.zeros(int(long * SR) + SR); t = line(.09); at = 0
    while at < long: x = (r.standard_normal(len(t)) * .5 + np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 55); a = int(at * SR); out[a:a + len(x)] += x * (.2 + .8 * at / long); at += .058
    return wide(out)
def egg():
    m = Film("chickensong", 12.9, 4.9); m.put(rumble(2.75), .2, .11)
    for t, up in ((.5, 1), (.72, -1), (1.2, 1), (1.42, -1), (1.95, 1), (2.2, 1), (2.45, 1), (2.7, 1)): m.put(squeak(up), t, .07)
    m.fx("g-kapop", 2.98, .6, .8); m.fx("harp", 3.05, .22, 1.2); m.fx("gasp", 3.35, .35, .6); m.fx("slide", 3.85, .22, .4); m.fx("swipe", 4.32, .4); m.fx("m-wreck", 4.4, .14, .6)
    m.sing(4.9, (21.87, 25.111), (38.89, 44.4)); m.fx("crowd", 5.1, .12, 2.8); m.fx("m-smash", 8.24, .2, .8); m.fx("slide", 8.5, .16)
    m.fx("g-crunch", 9.79, .5); m.put(blup(420), 10.15, .16); m.put(squeak(1), 10.3, .09); m.done("milliondollaregg", .5)
def dance():
    m = Film("chickensong", 27.9, 0); m.sing(.01, (5.55, 28.354), (38.89, 44.4)); m.fx("fall", .15, .14, .5); m.fx("stamp", .62, .35); m.fx("crowd", .7, .14, 2.8); m.fx("boing", 1.05, .12)
    m.fx("stamp", 7.35, .25); m.fx("slide", 8.85, .16); m.fx("gasp", 13.75, .28, .6); m.fx("crowd", 16.35, .16, 4); m.fx("register", 16.6, .12); m.fx("g-crunch", 24.45, .5); m.fx("crowd", 24.6, .2, 3.2); m.fx("applause", 24.8, .16, 3); m.done("hendance", .5)
egg(); dance()
