"""Packs Broadside's firing and sinking scenes (site/js/lib/bsaction.js) into site/brand/broadside/acts/: the painting without its fire, the fire on its own, and for the recoil the sea on its own.
Usage: python3 actions_pack.py <folder with c-*.png> (project files concepts/broadside/upgrade/round-5/src). Prints where the loose parts go, for data/bsactions.js."""
import os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S, O = sys.argv[1] + '/c-', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../site/brand/broadside/acts/'); os.makedirs(O, exist_ok=True)
FL = dict(recoil=[(1445,190),(1478,410),(1500,600),(2100,640),(2100,-60),(1420,-60),(1425,150)],
 rodeo=[(1400,130),(1458,285),(1500,420),(2100,460),(2100,-60),(1390,-60)],
 galley=[(1312,385),(1400,345),(1445,190),(1560,60),(1600,-60),(2100,-60),(2100,760),(1420,680),(1395,560),(1318,520)],
 organ=[(200,-60),(200,380),(478,425),(520,395),(590,388),(640,318),(715,290),(772,292),(800,215),(880,205),(905,280),(965,272),(975,150),(1062,150),(1078,275),(1130,275),(1155,212),(1238,212),(1255,300),(1330,300),(1410,310),(1420,390),(1470,395),(1490,410),(1545,430),(1800,420),(1800,-60)])
for n in "recoil rodeo galley organ plug leaks parking piano".split():
    a = np.array(Image.open(S + n + '.png').convert('RGBA')).astype(float); A = a[..., 3]; A[A < 4] = 0
    h = dict(organ=110, parking=60).get(n, 0)
    if h: A[:h] *= (np.arange(h) / h)[:, None] ** .8
    def save(x, al, whole=False):
        b = a.copy(); b[..., 3] = al; i = Image.fromarray(b.astype('uint8'))
        if not whole: box = i.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox(); i = i.crop(box); print(x, [box[0], box[1], box[2] - box[0], box[3] - box[1]])
        i.save(O + x + '.webp', quality=84, method=5, alpha_quality=90)
    if n in FL:
        m = Image.new('L', (2248, 1560)); ImageDraw.Draw(m).polygon([(x + 100, y + 100) for x, y in FL[n]], fill=255)
        cut = lambda i: np.array(i.filter(ImageFilter.GaussianBlur(3)).crop((100, 100, 2148, 1460))) / 255.
        save(n + '-fire', A * cut(m)); A = A * (1 - cut(m.filter(ImageFilter.MinFilter(13))))
    if n == 'recoil':
        y = np.clip((np.arange(1360) - 790) / 110, 0, 1)[:, None]; save('recoil-sea', A * y); A = A * (1 - y)
    save(n, A, True)
