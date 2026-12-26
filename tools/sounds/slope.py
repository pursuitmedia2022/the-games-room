# Uphill Battle's song: the yodelling tune Kevin picked 2026-12-26 ("Yep. Better. Love it"), re-sung with the new name 2026-12-27, chorus only ("Just the chorus as a song though remember").
# usage: python3 slope.py   -> site/audio/n-uphillbattle (15.6 s, start and end pages), n-uphillintro (10 s) and n-uphillwin (14.17 s) for the films (site/js/lib/slopefilm.js)
# The take is project files sounds/mountain/raw/uphill-g.mp3 (ElevenLabs flow Kzoo66b7mfIbVXStKQRK, made from the first song so the tune is the same). The crowd comes in with the name at 14 s.
import numpy as np, finalreel as f
SR = f.SR; f.RAW = "/mnt/project-files/sounds/mountain/raw/"; C = 13.97
song = f.rd("uphill-g.mp3")[int(C * SR):int((C + 15.6) * SR)]; song *= .165 / np.sqrt((song ** 2).mean())
part = lambda name, sec, out: f.save(name, f.ends(song[:int(sec * SR)].copy(), .01, out))
part("uphillbattle", 15.6, .1); part("uphillintro", 10, .6); part("uphillwin", 14.17, .5)
