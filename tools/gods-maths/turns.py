# The gods' heads turning for Sum of the Gods' cut scenes: python3 turns.py <renders> <signatures>  -> site/brand/gods/more/t-<god>-<angle>.webp, sign-<god>.svg
# <renders>: <god>_<angle>.png, 720 x 823, from the characters' 3D models (project files concepts/gods-maths/bigger/src/turn/). An angle below 0 is written l7, l14 ... (looking left).
# <signatures>: project files concepts/gods-maths/bigger/signatures/out. On the sheet Kevin saw, A B C D are the files zeusA, zeusB, zeusD, zeusE.
import os, re, sys, glob
from PIL import Image
OUT = os.path.join(os.path.dirname(__file__), '../../site/brand/gods/more')
ZEUS = 'D'  # Kevin picked C on the sheet (big and bold), 29 Dec 2026
COL = dict(zeus='#ffd84a', hercules='#ff9d5c', ares='#ff6a5e', poseidon='#6cb8ff', dionysus='#c79bff', athena='#f3cf73', hades='#9fd8ff', hermes='#ffb14d', aphrodite='#ff8ec0', hera='#4fdcc4')
for f in glob.glob(sys.argv[1] + '/*_*.png'):
    god, a = os.path.basename(f)[:-4].split('_')
    if god in COL: Image.open(f).convert('RGBA').save(f"{OUT}/t-{god}-{a.replace('-', 'l')}.webp", quality=88, method=6)
for god, c in COL.items():
    s = open(f"{sys.argv[2]}/{god + (ZEUS if god == 'zeus' else '')}.svg").read()
    open(f'{OUT}/sign-{god}.svg', 'w').write(s.replace('currentColor', c))
