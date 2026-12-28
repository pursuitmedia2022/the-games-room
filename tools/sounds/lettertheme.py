# Take Me to Your Letter's theme song "Barn Dance" (Kevin's pick of two, 2026-12-28): project files sounds/letter/theme/A-barn-dance.mp3   -> site/audio/n-barndance
import numpy as np
import finalreel as f, letter as l
if __name__ == "__main__":
    x = l.rd("../theme/A-barn-dance.mp3"); v = np.flatnonzero(abs(x).max(1) > .01); f.save("barndance", f.ends(x[max(0, v[0] - 400):v[-1] + 800], .005, .3))
