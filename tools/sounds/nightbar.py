# Chess, Night Bar: Kevin's theme song (B, "Shake Up the Queen", picked 2026-12-30), cut to start on its last finger snaps, just before the band.
# usage: python3 nightbar.py      reads project files sounds/chess/nightbar/, writes site/audio/n-shakeupthequeen.ogg + .m4a and prints the length
import subprocess,os,numpy as np
R="/mnt/project-files/sounds/chess/nightbar/";OUT=os.path.dirname(os.path.abspath(__file__))+"/../../site/audio/";SR=44100
def rd(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2).astype("f8")
def loud(x):
    e=np.concatenate([[0],np.cumsum((x**2).mean(1))]);w=SR*3;return np.sqrt((e[w::SR//4]-e[:-w:SR//4]).max()/w)
x=rd(R+"theme-B-shake-up-the-queen.mp3");m=abs(x).max(1);step=441;env=np.array([m[i:i+step].max() for i in range(0,len(m),step)])
snaps=[i for i in range(1,790) if env[i]>.02 and env[i]==env[max(0,i-30):i+30].max()];print("snaps at",[round(i*.01,2) for i in snaps])
a=int((snaps[-3]*.01-.04)*SR);end=np.flatnonzero(m>.006)[-1]+SR//5;y=x[a:end].copy();y[:200]*=np.linspace(0,1,200)[:,None];f=SR//2;y[-f:]*=np.linspace(1,0,f)[:,None]
y*=loud(rd(OUT+"n-punchbowl.ogg"))/loud(y);p=abs(y).max();y*=min(1,.98/p)
for ext,q in (("ogg",["-c:a","libvorbis","-q:a","4"]),("m4a",["-c:a","aac","-b:a","128k"])):
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-",*q,"-map_metadata","-1",OUT+"n-shakeupthequeen."+ext],input=y.astype("f4").tobytes(),check=True)
print("start",round(a/SR,2),"length",round(len(y)/SR,3),"peak",round(p,2))
# The tune under the game (background 1, "After Midnight", picked the same night), cut into a loop.
import finalreel as f; from quietgames import loop
f.RAW="/mnt/project-files/sounds/"; loop(("aftermidnight","chess/nightbar/background-1-after-midnight.mp3"))
