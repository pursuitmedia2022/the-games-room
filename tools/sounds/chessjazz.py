# The little jazz band behind the six chess defeat scenes: one score per attacker, each hit placed on the picture's own key moments
# (times are the ones in site/js/lib/barclash.js, in seconds). Kevin, 29 Dec 2026: "just come up with some nicer jazzy sounds" and "slice sound is ok".
# The twelve after them (lib/barattacks.js, 30 Dec) follow at the end.
# usage: python3 chessjazz.py [recordings folder] [only these, like jz-p2,jz-k3]      writes site/audio/s/jz-<piece>.ogg + .m4a
import subprocess,sys,os,numpy as np
R=(sys.argv[1] if len(sys.argv)>1 else "/mnt/project-files/sounds/chess/raw/jazz")+"/";OUT=os.path.dirname(os.path.abspath(__file__))+"/../../site/audio/s/";SR=44100
def rd(f):
    x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",R+f+".mp3","-f","f32le","-ac","2","-ar","44100","-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2).astype("f8")
    e=np.concatenate([[0],np.cumsum((x**2).mean(1))]);w=8820;return x/np.sqrt((e[w:]-e[:-w]).max()/w)*.2 # every recording at the same loudness
B={f:rd(f) for f in "stab wah fill bone clar vibes noir shaker piano sax gliss brush pluck ride ice snap crash".split()}
# name, where its hit falls in the recording
HIT=dict(wah=.62,fill=.55,piano=.47,sax=.5,shaker=.29,ice=.72,gliss=1.0,brush=.05,crash=.0)
class Score:
    def __init__(s,ms,tail=.5): s.n=int((ms/1000+tail)*SR);s.x=np.zeros((s.n,2));s.tail=int((tail+.25)*SR)
    def __call__(s,f,t,vol=1,semi=0,pan=0,a=None,b=None,fade=.06): # a, b: which part of the recording (seconds)
        x=B[f];h=HIT.get(f,0);a=max(0,h-.02) if a is None else a;x=x[int(a*SR):int(b*SR) if b else None].copy()
        k=min(len(x),int(fade*SR));x[len(x)-k:]*=np.linspace(1,0,k)[:,None];x[:88]*=np.linspace(0,1,88)[:,None]
        if semi: r=2**(semi/12);i=np.arange(0,len(x)-1,r);x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
        else: r=1
        at=int((t-(h-a if h>a else 0)/r)*SR)
        if at<0: x=x[-at:];at=0
        x=x[:max(0,s.n-at)];g=np.array([min(1,1-pan),min(1,1+pan)])*vol;s.x[at:at+len(x)]+=x*g
    def bass(s,*ns,vol=.9): # (time, semitones above low C)
        for i,(t,n) in enumerate(ns): s("pluck",t,vol,n,b=(ns[i+1][0]-t+.03)*2**(n/12) if i+1<len(ns) else None)
    def save(s,name):
        if len(sys.argv)>2 and name not in sys.argv[2].split(','): return
        x=s.x;d=np.zeros_like(x) # a small smoky room: a few soft echoes
        for ms,g in ((23,.16),(37,.13),(61,.1),(89,.07),(131,.05)): k=int(ms*SR/1000);d[k:]+=x[:-k,::-1]*g
        x=x+d;x[-s.tail:]*=np.linspace(1,0,s.tail)[:,None]**1.5
        e=np.concatenate([[0],np.cumsum((x**2).mean(1))]);w=8820;x=x/np.sqrt((e[w:]-e[:-w]).max()/w)*.22;x=np.where(abs(x)>.7,np.sign(x)*(.7+.25*np.tanh((abs(x)-.7)/.25)),x)
        for ext,q in (("ogg",["-c:a","libvorbis","-q:a","4"]),("m4a",["-c:a","aac","-b:a","112k"])):
            subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-",*q,"-map_metadata","-1",OUT+name+"."+ext],input=x.astype("f4").tobytes(),check=True)
        print(name,round(len(x)/SR,2),"peak %.2f"%abs(x).max())
# Pawn: tiptoe bass and finger snaps, the shadow swells, the trombone tips over, two cheeky hops
s=Score(3200);s.bass((.17,0),(.34,3),(.51,7),(.68,9),(.8,10));s("snap",.34,.45,pan=.3);s("snap",.68,.45,pan=.3);s("noir",.76,.75,-1,b=1.0);s("bone",1.66,.8,-3,pan=-.2,b=.6);s("crash",1.99,.55);s("pluck",1.99,.9,0,b=.3)
s("snap",2.15,.4,pan=.3);s("pluck",2.3,.8,7,b=.25);s("snap",2.45,.4,pan=.3);s("pluck",2.6,.8,11,b=.2);s("vibes",2.75,.7,pan=.25);s("pluck",2.75,.9,12);s.save("jz-p")
# Rook: a heavy walk in, the band hits the shove, clarinet up the arc, plop, a warm piano chord
s=Score(3100);s.bass((.12,0),(.31,4),(.5,7),(.68,9),(.86,-5));[s("brush",t,.45,b=.2) for t in (.12,.5)];s("ride",.31,.35);s("ride",.68,.35);s("crash",.86,.7);s("stab",.86,.9,-4)
s("clar",1.02,.75,pan=.2);s("ice",1.76,.9);s("pluck",1.8,.85,-5,b=.35);s("vibes",2.1,.55,pan=.25);s("pluck",2.1,.8,0,b=.35);s("snap",2.4,.35);s("stab",2.62,.45,3);s("pluck",2.62,.8,0);s.save("jz-r")
# Knight: galloping brushes, one enormous band hit, the glass goes over, vibraphone for the flying pieces
s=Score(3000)
for i,t in enumerate((.06,.19,.28,.42,.55,.64,.76)): s("brush",t,.5+.06*i,b=.13);
s.bass((.06,0),(.28,0),(.42,3),(.64,5),(.76,6),(.88,7));s("crash",.88,1);s("stab",.88,1,3);s("ice",1.19,.85);s("vibes",1.3,.65,pan=.25);s("bone",1.5,.4,-5,pan=-.3,b=.6);s.bass((2.0,7),(2.18,3),(2.36,0));s("ride",2.0,.3);s("snap",2.36,.45);s.save("jz-n")
# Bishop: cool bass and ride, everybody stops for the slice (the app's own swipe and snap, played by the scene), sly saxophone as the halves slide apart
s=Score(3200);s.bass((.06,0),(.26,3),(.46,5),(.66,6));[s("ride",t,.35,pan=.2) for t in (.06,.46)];[s("snap",t,.4,pan=-.2) for t in (.26,.66)]
s("sax",1.37,.75,b=1.95,fade=.12);s("pluck",1.99,1,0);s("brush",1.99,.6,b=.3);s("piano",2.08,.6,-1);s.save("jz-b")
# Queen: a little fanfare, up into the cup, shaken like a maraca over a fast bass, the lid pops
s=Score(3600);s("noir",.12,.4,-1,b=.5);s.bass((.12,7),(.3,9),(.48,11),(.66,12));s("snap",.3,.4);s("stab",.66,.85,3);s("clar",.72,.6,b=.75);s("ride",1.29,.6);s("ice",1.14,.5)
for i,t in enumerate((1.42,1.535,1.65,1.77,1.885,2.0,2.1)): s("shaker",t,.85 if i%2==0 else .6,pan=.25 if i%2 else -.25,a=.26,b=.4)
s.bass((1.42,0),(1.65,4),(1.885,7),(2.1,9),(2.18,11));s("crash",2.33,.85);s("stab",2.33,.8,3);s("pluck",2.33,1,0);s("vibes",2.62,.6,pan=.25);s("snap",3.05,.4);s("pluck",3.05,.8,0);s.save("jz-q")
# King: a grand piano run falls with him, the biggest, lowest hit, then a wah-wah trumpet has the last laugh
s=Score(3000,.7);s("gliss",.42,.8,a=.35,b=1.0);s("bone",.6,.35,-5,pan=-.3,b=.45);s("crash",1.05,1);s("pluck",1.05,1.1,-5);s("piano",1.05,.8,-1);s("pluck",1.65,.7,7,b=.3);s("wah",1.72,.65,-3,pan=.2,b=2.0,fade=.3);s("brush",2.16,.6,b=.3);s("pluck",2.16,.95,0);s.save("jz-k")

# ---------- the twelve abstract attacks (lib/barattacks.js)
# The Cork: tiptoe bass, the bottle trembles, pop, the whole band
s=Score(3500);s.bass((.1,0),(.3,3),(.5,5));[s("shaker",.5+i*.09,.3+.09*i,a=.26,b=.36) for i in range(5)];s("pluck",.95,1.1,12,b=.12);s("snap",.95,.9);s("crash",1.17,1);s("stab",1.17,1,3);s("clar",1.3,.65,pan=.2);s("vibes",1.7,.55,pan=.25);s.bass((1.75,7),(2.0,3),(2.25,0));s("snap",2.5,.4);s("wah",2.6,.4,-3,b=1.5,fade=.3);s.save("jz-p2")
# Pulling the Rug: hop, hop, a tug, up goes the clarinet, a long wait, bonk
s=Score(3500);s("pluck",.19,.8,7,b=.2);s("pluck",.38,.8,12,b=.2);s("snap",.6,.35);s("brush",.86,.9,b=.4);s.bass((.86,0),(1.0,4),(1.14,7));s("stab",1.3,.8,5);s("clar",1.38,.8,pan=.2);s("ride",1.3,.45);s("vibes",1.95,.5,5,pan=.25);s("snap",2.3,.3);s("bone",2.4,.5,-3,pan=-.2,b=.42);s("crash",2.78,.6);s("pluck",2.78,1.1,-5);s("pluck",3.08,.7,7,b=.3);s.save("jz-p3")
# Going Up: the bass climbs every floor, a bell at the top, a wobble, and a long way down
s=Score(3600);s.bass(*[(.42+i*.1,i+1) for i in range(9)],(1.33,12));s("gliss",.75,.6,a=.42,b=1.02);s("vibes",1.33,.9,4,pan=.25);s("stab",1.33,.65,0);s("ride",1.33,.5);[s("snap",t,.35,pan=p) for t,p in ((1.79,.3),(1.93,-.3),(2.07,.3))];s("noir",1.85,.35,-1,b=.6);s("bone",2.25,.8,-3,pan=.25,b=.8);s("crash",3.1,.4);s("pluck",3.1,1,-5);s.save("jz-r2")
# On the Rocks: a slow swirl, splash, the ice shuts, clink
s=Score(3600);s("noir",.05,.5,-1,b=1.1);s("ride",.3,.3);s.bass((.3,0),(.55,3),(.8,6));s("brush",1.02,.9,b=.4);s("piano",1.02,.4,-1,b=.8);s("ice",1.02,.5);s("crash",1.42,.8);s("stab",1.42,.9,-4);s("ice",1.44,1);s("vibes",1.75,.55,pan=.25);s.bass((1.75,7),(2.0,3),(2.24,0));s("ice",2.24,.85);s("snap",2.6,.4);s("vibes",2.75,.4,-3,pan=-.2);s("pluck",2.95,.8,0);s.save("jz-r3")
# Kicked to the Moon: galloping brushes, the kick, a slide up to the moon, and he sticks
s=Score(3500)
for i,t in enumerate((.06,.17,.26,.38,.5,.59,.72,.84)): s("brush",t,.45+.06*i,b=.12)
s.bass((.06,0),(.26,3),(.5,5),(.72,6),(.96,7));s("crash",.96,1);s("stab",.96,1,3);s("clar",1.02,.85,2,pan=.2);s("vibes",1.8,.8,5,pan=.3);s("pluck",1.8,.9,12,b=.3);s("snap",2.05,.35,pan=.3);s("snap",2.3,.3,pan=.3);s.bass((2.35,7),(2.55,3),(2.75,0));s("sax",2.6,.35,-3,b=1.6,fade=.3);s.save("jz-n2")
# Painted Out: one long brush, and the saxophone signs it
s=Score(3400);s.bass((.1,0),(.3,3),(.5,5));s("gliss",.9,.75,a=.35,b=1.2);[s("brush",.64+i*.1,.6+.1*i,b=.3) for i in range(5)];s("crash",.93,.8);s("stab",.95,.85,0);s("sax",1.5,.7,b=1.9,fade=.25);s("ride",1.5,.3);s.bass((1.75,7),(1.95,5),(2.1,3));s("noir",2.05,.4,-1,b=.8);s("pluck",2.5,.9,0);s.save("jz-n3")
# The Candle: hops, a match, then the slowest blues in the house while he melts
s=Score(3900);[s("pluck",t,.8,n,b=.2) for t,n in ((.3,0),(.6,7))];s("snap",.86,.8);s("brush",.9,1,b=.5);s("vibes",.92,.7,pan=-.25);s("ride",.92,.35);s("noir",1.3,.6,-1,b=1.6,fade=.4);s("bone",1.75,.7,-5,pan=.25,b=1.0,fade=.2);s.bass((1.4,12),(1.75,10),(2.1,7),(2.45,5),(2.8,3),(3.15,0));[s("snap",t,.3) for t in (1.92,2.62)];s("wah",3.2,.4,-5,b=1.4,fade=.3);s.save("jz-b2")
# On a Stick: cool bass, a breath, straight through
s=Score(3500);s.bass((.06,0),(.24,3),(.42,5),(.6,6));[s("ride",t,.35,pan=.2) for t in (.06,.42)];s("snap",.24,.4);s("snap",.6,.4);s("crash",.95,.9);s("stab",.95,1,0);s("ice",1.05,.8);s("pluck",.95,1,-5);s("vibes",1.4,.6,pan=.25);s("sax",1.75,.6,b=1.7,fade=.2);s.bass((1.75,7),(2.05,3),(2.35,0));s("snap",2.6,.4);s.save("jz-b3")
# Perfume: brushes hiss twice, and the harp of the house, the vibraphone, takes him apart
s=Score(3600);s("noir",.1,.45,-1,b=.7);s.bass((.12,0),(.35,4),(.6,7));s("shaker",.9,1.1,a=.24,b=.5);s("brush",.9,1.1,b=.4);s("stab",.92,.5,5);s("clar",1.05,.5,pan=.2);s("shaker",1.42,1.1,a=.24,b=.5);s("brush",1.42,1.1,b=.4);[s("vibes",1.6+i*.22,.6-.05*i,(7,4,2,0,-3)[i],pan=-.2+.12*i,b=.7,fade=.3) for i in range(5)];s("gliss",2.3,.3,a=.4,b=1.0);s.bass((2.0,7),(2.35,3),(2.75,0));s("snap",2.95,.4);s.save("jz-q2")
# Spun Off: a walk that runs faster and faster, then off he goes
s=Score(3900);T=[.3+1.72*((i/16)**(1/1.7)) for i in range(16)];s.bass(*zip(T,(0,3,5,7,9,7,5,3,0,3,5,7,9,10,11,12)));[s("ride",t,.25+.02*i,pan=.2) for i,t in enumerate(T[::2])];s("gliss",1.5,.6,a=.45,b=1.05);s("crash",2.02,.9);s("stab",2.02,.9,3);s("clar",2.1,.8,pan=.25);s("vibes",2.6,.5,pan=.3);s.bass((2.65,7),(2.9,4),(3.15,0));s("snap",3.15,.45);s.save("jz-q3")
# Bottoms Up: clink, clink, and the king comes down
s=Score(3500);s.bass((.12,0),(.34,4),(.56,7));s("ride",.34,.3);s("ice",.9,.9,3);s("vibes",.9,.85,9,pan=-.2,b=.6);s("ice",1.24,.6,3);s("vibes",1.24,.6,12,pan=.2,b=.5);s("gliss",1.36,.4,a=.75,b=1.05);s("crash",1.56,.9);s("stab",1.56,1,-4);s("pluck",1.56,1.1,-5);[s("shaker",1.75+i*.11,.55-.07*i,a=.26,b=.36) for i in range(6)];s("bone",1.8,.55,-5,pan=-.2,b=.7);s("wah",2.45,.5,-3,pan=.2,b=1.7,fade=.3);s("pluck",3.0,.8,0);s.save("jz-k2")
# Final Curtain: a slow swell, the band stamps, the trombone tips over, a last low note as the cloth meets
s=Score(4000);s("noir",.1,.55,-1,b=1.2);s.bass((.35,0),(.7,3),(1.05,5));s("brush",1.42,.7,b=.4);s("ride",1.42,.4);s("piano",1.42,.4,-1,b=.95);s("crash",2.0,1);s("stab",2.0,1,-4);s("bone",2.1,.8,-3,pan=-.2,b=.6);s("pluck",2.47,1,0,b=.3);s("snap",2.75,.4);s.bass((3.02,7),(3.18,4),(3.34,0));s("brush",3.3,.7,b=.4);s("vibes",3.36,.5);s.save("jz-k3")
