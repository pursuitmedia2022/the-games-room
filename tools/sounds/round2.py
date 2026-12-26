# Round 2: new ideas for the sounds marked "none", and everything in Last Card! again, over the top.
# (id, label, today's file, round 1 pick to compare with, [(prompt start, short description)...])
import json,os,subprocess,base64,numpy as np
from concurrent.futures import ThreadPoolExecutor
L=[("Last Card!","Big, dramatic, over the top superhero sounds. Two takes of each idea.",[
("lc-deal","Deal","lc-whoosh-b",None,[("Superhero lands","Hero lands, ground shakes"),("Volley of giant","Cards thrown like blades"),("Superhero title card","Thunder and huge brass")]),
("lc-card","Card played","",("click","a"),[("Card slammed onto","Whoosh and bass thump"),("Quick powerful movie","Movie punch"),("Steel throwing blade","Blade stuck in wood")]),
("lc-draw","Card drawn","",("dealt","a"),[("Superhero cape","Cape swoosh"),("Sword drawn","Sword drawn"),("Grappling hook","Grappling hook")]),
("lc-pow","Hit (POW!)","lc-pow-a",None,[("Enormous superhero punch","Bone shaking punch"),("Giant fist","Fist through a brick wall"),("Lightning bolt","Lightning strike")]),
("lc-biff","Pick up two (BIFF!)","lc-biff-c",None,[("Superhero one two","Punch, then a bigger punch"),("Two gigantic orchestra","Orchestra dun DUN"),("Two cars","Two cars thrown and crashed")]),
("lc-kaboom","Pick up four (KABOOM!)","lc-kaboom-c",None,[("Colossal movie","Building blows up"),("Meteor","Meteor hits the city"),("Four massive","Four punches, last one explodes")]),
("lc-block","Block (THWACK!)","lc-block-a",None,[("Superhero shield","Hero's shield takes a hit"),("Gigantic steel vault","Giant vault slams"),("Speeding superhero","Screech, then slam")]),
("lc-boomerang","Boomerang (WHOOSH!)","",("boomerang","a"),[("Giant razor","Giant boomerang out and back"),("Time runs","Time runs backwards"),("Superhero flies past","Supersonic fly past")]),
("lc-wild","Wild (ZING!)","lc-zing-c",None,[("Superhero powers up","Hero powers up"),("Epic orchestra swells","Orchestra and choir burst"),("Magic storm","Storm and thunderclap")]),
("lc-swap","Swap hands (SWAP!)","",("swap","a"),[("Two superheroes teleport","Two heroes teleport"),("Tornado","Tornado"),("Fast swirling orchestra","Swirling orchestra")]),
("lc-last","Last card!","",("lastcard","a"),[("Hero transformation","Thunder and hero horns"),("City wide","City alarm and drums"),("Movie trailer hit","Movie trailer BOOM")]),
("lc-busted","Busted","",("busted","a"),[("Villain defeated","Villain falls and crashes"),("Giant steel cage","Steel cage slams down"),("Evil supervillain","Supervillain laugh")]),
("lc-win","Win","",("lcwin","a"),[("Triumphant superhero","Orchestra, choir, cheering city"),("Enormous explosion","Explosion, then hero theme"),("Stadium crowd","Stadium, fireworks, horns")]),
]),
("The other five","Four different ideas for each.",[
("bulbs","Right answer: Bulb board","right-bulbboard",None,[("Real glockenspiel","Bells running up"),("Vintage 1960s pinball","Pinball chimes"),("Live big band","Two brass hits"),("Grand piano","Piano sweep and chord")]),
("splat","Wrong answer: Tomato splat","wrong-splat",None,[("One big juicy","One splat, audience laughs"),("Cream pie","Cream pie in the face"),("Theatre crowd","Crowd boos"),("Real tuba","Clumsy tuba")]),
("tower","Capitalism: Tower built","classic-capTower",None,[("Heavy stone","Stone block thud"),("Old brass hotel","Elevator bell and gate"),("Proud 1920s","1920s brass fanfare"),("Champagne bottle","Bottle smashed, crowd cheers")]),
("scandal","Capitalism: Scandal","classic-capScandal",None,[("Folded newspaper","Newspaper slapped on a desk"),("Old newspaper","Printing press and bell"),("Shocked orchestra","Shock orchestra chord"),("Posh dinner","Posh gasps and whispers")]),
("m-tobacco","Music: Big Tobacco","m-cap-big-tobacco-cool-jazz",None,[("Sultry slow","Slow saxophone ballad"),("Lazy smoky","Slide guitar blues")]),
])]
R="/tmp/el/full/";A="/tmp/el/pick/b/";T="/tmp/el/page/a/";P="/tmp/el/pick/a/";O="/mnt/project-files/sounds/listen3/"
for d in (A,O): os.makedirs(d,exist_ok=True)
M=json.load(open(R+"manifest.json"))
def run(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","2","-ar","44100","-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2).copy()
def go(j):
    k,g,big=j;x=run(R+g+".mp3");m=abs(x).max(1);p=float(m.max())
    if p<.05: return k,g,0,p
    mus=k[:2]=="m-"
    if not mus:
        w=np.flatnonzero(m>p*.03);x=x[max(0,w[0]-220):min(len(x),w[-1]+2205)].copy();n=min(17000 if len(x)>44100 else 1300,len(x));x[-n:]*=np.linspace(1,0,n)[:,None]
    e=(x**2).mean(1);w=min(8820,len(e));c=np.concatenate([[0],np.cumsum(e,dtype="f8")]);r=np.sqrt(e.mean()) if mus else np.sqrt((c[w:]-c[:-w]).max()/w)
    x*=(.09 if mus else .24 if big else .16)/r;x=np.tanh(x/.95)*.95 if big else x*min(1,.95/abs(x).max()) # Last Card! louder, soft limited
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-","-b:a","112k",A+k+".mp3"],input=x.astype("f4").tobytes(),check=True)
    return k,g,len(x)/44100,p
b64=lambda f:base64.b64encode(open(f,"rb").read()).decode()
dur=lambda f:round(float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout),1)
G=[];ids={}
for t,s,rows in L:
    big=t=="Last Card!";gr=[]
    for i,lab,now,old,ideas in rows:
        jobs=[];desc=[]
        for pre,d in ideas:
            gs=sorted(g for g,p in M.items() if p.startswith(pre))
            if not gs: print("MISSING",i,pre)
            for g in gs[:2 if big or len(gs)<2 else 2]: jobs.append((f"{i}-{len(jobs)}",g,big));desc.append(d)
        with ThreadPoolExecutor(4) as ex: r=list(ex.map(go,jobs))
        keep=[(k,g,n,p,d) for (k,g,n,p),d in zip(r,desc) if n]
        if not big: # one take of each idea: the one with the fuller level
            best={}
            for q in keep:
                if q[4] not in best or q[3]>best[q[4]][3]: best[q[4]]=q
            keep=list(best.values())
        for k,g,n,p in r:
            if not n or p<.15: print("ODD",k,M[g][:40],round(n,2),round(p,3))
        f=T+now+".mp3" if now else P+f"{old[0]}-{old[1]}.mp3"
        snd=[["old",b64(f)]]+[["ABCDEF"[n],b64(A+q[0]+".mp3")] for n,q in enumerate(keep)]
        open(O+f"r-{i}.json","w").write(json.dumps(snd));ids[i]=[q[1] for q in keep]
        gr.append([i,lab,"Today" if now else "Last pick",dur(f),[[q[4],round(q[2],1)] for q in keep]])
    G.append([t,s,gr])
json.dump(ids,open("/mnt/project-files/sounds/takes2.json","w"),indent=1)
open(O+"index.html","w").write(open("round2.html").read().replace("/*DATA*/","const G="+json.dumps(G)+";"))
print({i:len(v) for i,v in ids.items()})
