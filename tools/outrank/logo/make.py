# Draws the Outrank logo: this writes the page, shoot.cjs photographs it (logo-1.png), then save it 900 wide as site/brand/hubs/games/outrank.webp and run tools/logofx/build.py.
# Works in /tmp/lg: r/ = the crown (scene "logo" in s-game.js, cut in two; copies in project files concepts/outrank/logo/src/r), package/ = npm @fontsource/grenze.
import json,subprocess
R='file:///tmp/lg/r/'
def img(n,x,y,w,rot=0,extra=''): return f'<img src="{R}{n}.png" style="left:{x}px;top:{y}px;width:{w}px;rotate:{rot}deg;{extra}">'
# a word: letters laid by hand, fill gradient over a thick edge and a drop below
def word(t,x,y,size,fill,edge='#4a0d22',stroke=.15,sp=0,deep=.06,skip='',dy=None):
    g=f'g{abs(hash((t,x,y,str(fill))))%99999}'
    stops=''.join(f'<stop offset="{i/(len(fill)-1)}" stop-color="{c}"/>' for i,c in enumerate(fill))
    base=f'x="{x}" y="{y}" text-anchor="middle" font-size="{size}" letter-spacing="{sp}"'
    return f'<svg class="w" width="604" height="620"><defs><linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{y-size*.66}" y2="{y}">{stops}</linearGradient></defs><text {base} transform="translate(0 {size*deep})" fill="#22040f" stroke="#22040f" stroke-width="{size*stroke}">{t}</text><text {base} fill="{edge}" stroke="{edge}" stroke-width="{size*stroke}">{t}</text><text {base} fill="url(#{g})">{t}</text></svg>'
G=['#fff3c4','#ffd257','#d9962a'];C=['#fffaf0','#ffe9c0'];sat='filter:saturate(1.25) contrast(1.06);'
L={}
L['1']=(272,img('crown',220,8,164,0,sat)+word('OUTRANK',302,238,131,G))
html='''<style>@font-face{font-family:G;src:url(file:///tmp/lg/package/files/grenze-latin-800-normal.woff2)}*{box-sizing:border-box}body{margin:0}.l{position:absolute;left:0;top:0;width:604px;display:none}.l.on{display:block}.l>*{position:absolute;left:0;top:0}text{font-family:G;font-weight:800;stroke-linejoin:round}</style>'''+''.join(f'<div class="l" id="l{k}" style="height:{h}px">{b}</div>' for k,(h,b) in L.items())
open('/tmp/lg/logos.html','w').write(html);json.dump({k:h for k,(h,b) in L.items()},open('/tmp/lg/h.json','w'))
