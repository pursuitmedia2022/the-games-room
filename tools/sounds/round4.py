# Round 4: moving spaces in Capitalism (each option heard as a six space move at the game's pace) and its background music.
# usage: python3 round4.py   -> /tmp/el/pick/d/*.mp3, project files sounds/listen5/ and sounds/takes4.json
import json,os,subprocess,base64,sys,numpy as np
R="/tmp/el/full/";A="/tmp/el/pick/d/";N="/tmp/el/page/a/";S="/mnt/project-files/sounds/";O=S+"listen5/";SR=44100
for d in (A,O): os.makedirs(d,exist_ok=True)
M=json.load(open(R+"manifest.json"))
CLIMB=[0,2,4,7,9,12] # the two musical ones climb a scale as the piece moves (semitones)
STEP=[("Capstep one clay","Poker chip tapped on felt",0),("Capcoin","Gold coin clink",0),("Capstep single short pizz","Plucked cello, climbing",1),("Capstep single warm mar","Soft marimba, climbing",1),("Capstep one foot","Rich man's shoe on marble",0),("Capstep one crisp","Banknote flicked",0)]
MUS=[("Capmusic sneaky","Sneaky caper jazz"),("Capmusic roaring","1920s champagne swing"),("Capmusic 1970s","70s heist funk"),("Capmusic smoky","Penthouse soul organ"),("Capmusic wicked","Scheming old money waltz"),("Capmusic 1960s","Tax haven cha cha")]
rd=lambda f:np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","2","-ar","44100","-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2).astype("f8")
wr=lambda x,f:subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-","-b:a","128k",f],input=x.astype("f4").tobytes(),check=True)
def loud(x,w=8820):
    e=(x**2).mean(1);w=min(w,len(e));c=np.concatenate([[0],np.cumsum(e)]);return np.sqrt((c[w:]-c[:-w]).max()/w)
def trim(x):
    m=abs(x).max(1);w=np.flatnonzero(m>m.max()*.05);x=x[max(0,w[0]-120):min(len(x),w[-1]+1500)].copy();n=min(1300,len(x));x[-n:]*=np.linspace(1,0,n)[:,None];return x
def hits(x): # separate knocks inside one take: a step must be a single one
    e=np.array([np.sqrt((x[i:i+441]**2).mean()) for i in range(0,len(x)-441,220)]);e/=e.max();n=0;low=1
    for v in e:
        if low and v>.3: n+=1;low=0
        elif v<.12: low=1
    return n
def pitched(x,s): r=2**(s/12);i=np.arange(0,len(x)-1,r);return np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
def walk(x,climb):
    y=np.zeros((int(SR*.5*6)+SR//2,2))
    for k in range(6):
        z=pitched(x,CLIMB[k] if climb else 0);a=int(k*.5*SR);z=z[:len(y)-a];y[a:a+len(z)]+=z
    return y
ids={};out={}
rows=[];snd=[];today=trim(rd(N+"classic-capStep.mp3"));today*=.16/loud(today);wr(walk(today,0),A+"step-old.mp3");snd.append(["old",A+"step-old.mp3"])
PICK=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
ids["step"]=[]
for n,(pre,d,cl) in enumerate(STEP):
    t=[]
    for g in sorted(g for g,p in M.items() if p.startswith(pre)):
        raw=rd(R+g+".mp3")
        if abs(raw).max()<.02: print(d,g,"silent");continue
        x=trim(raw);F=abs(np.fft.rfft(x.mean(1)));f=np.fft.rfftfreq(len(x),1/SR);t.append((g,hits(x),len(x)/SR,float((F*f).sum()/F.sum()),x))
        print(d,g,"hits",t[-1][1],"len %.2f bright %.0f peak %.2f main %.0f Hz"%(t[-1][2],t[-1][3],abs(raw).max(),f[F.argmax()]))
    b=min(t,key=lambda q:(abs(q[1]-1),q[2]));g=PICK.get(str(n),b[0]);x=next(q[4] for q in t if q[0]==g)
    x=x*min(.16/loud(x),.9/abs(x).max());ids["step"].append(g);f=A+f"step-{n}.mp3";wr(walk(x,cl),f);snd.append(["ABCDEF"[n],f]);rows.append([d,3])
out["cap-step"]=snd;G=[["Moving spaces","Each one plays a six space move at the game's real speed. C and D climb a note with every space.",[["cap-step","Moving spaces","Today",3,rows]]]]
snd=[["old",N+"m-capitalism-smug-lounge.mp3"]];rows=[];ids["music"]=[]
for n,(pre,d) in enumerate(MUS):
    g=next(g for g,p in M.items() if p.startswith(pre));x=rd(R+g+".mp3");e=np.sqrt((x**2).mean(1)[:len(x)//SR*SR].reshape(-1,SR).mean(1))
    print(d,"%.0fs peak %.2f quietest/loudest second %.3f/%.3f"%(len(x)/SR,abs(x).max(),e[2:-4].min(),e.max()))
    x*=min(.09/np.sqrt((x**2).mean()),.95/abs(x).max());f=A+f"mus-{n}.mp3";wr(x,f);ids["music"].append(g);snd.append(["ABCDEF"[n],f]);rows.append([d,round(len(x)/SR)])
out["cap-music"]=snd;G.append(["Background music","Played much louder here than in the game, so you can hear it properly. It will sit quietly under the play like today's.",[["cap-music","Capitalism music","Today",60,rows]]])
for k,v in out.items(): open(O+f"r-{k}.json","w").write(json.dumps([[a,base64.b64encode(open(f,"rb").read()).decode()] for a,f in v]))
json.dump(ids,open(S+"takes4.json","w"),indent=1)
for g in sum(ids.values(),[]): subprocess.run(["cp",R+g+".mp3",S+"full/"])
h=open("round2.html").read().replace("/*DATA*/","const G="+json.dumps(G)+";").replace("picks3","picks5").replace('"Round 2: "','"Capitalism sounds: "')
h=h.replace("<title>Sound check: old and new</title>","<title>Capitalism: moving and music</title>").replace("<h1>Pick from the new ones</h1>","<h1>Capitalism: moving and music</h1>")
a=h.index("<p>Last Card! is now");h=h[:a]+"<p>Play them, pick one of each, then copy your picks into the thread.</p>"+h[h.index("</p>",a)+4:]
a=h.index('content="Round two');h=h[:a]+'content="Sound options for The Games Room Capitalism board game: six sounds for moving spaces and six background tunes, each with play and pick buttons."'+h[h.index('">',a)+1:]
open(O+"index.html","w").write(h)
