import subprocess
R="/home/user/the-games-room/site/audio/";ev=[("incoming",2.3,.55),("splat",3.33,.8),("boing",3.8,.6),("slide",5.3,.6),("boing",7.95,.7),("power",8.9,.5),("slide",9.5,.6),("envelope",11.2,.8),("right",11.5,.55),("envelope",13.1,.8),("wrong",13.3,.6),("slide",15.1,.6),("sly",17.4,.8),("heart",17.2,.8),("power",18.95,.9),("gasp",19.85,1),("dun",20.2,.9),("trapdoor",23.3,.55),("splat",24.3,.8),("slide",26,.6),("m-strike",27.25,.7),("sly",28.7,.8)]
inp=["-i",R+"n-tiptoe.m4a","-f","lavfi","-i","anoisesrc=color=brown:d=4.2:a=0.9","-f","lavfi","-i","sine=f=82:d=4.2"]
fc=["[0:a]atrim=0:30.5,volume='if(between(t,18.95,20.4),0,if(lt(t,18.95),.75,.6))':eval=frame,afade=t=out:st=29.3:d=1.2[m]","[1:a][2:a]amix=2,lowpass=f=420,tremolo=f=17:d=0.7,afade=t=in:d=0.8,afade=t=out:st=2.4:d=1.6,volume=1.5[p]"];L="[m][p]"
for i,(n,t,v) in enumerate(ev):
    inp+=["-i",f"{R}s/{n}.m4a"];fc.append(f"[{i+3}:a]aresample=48000,volume={v},adelay={int(t*1000)}:all=1[e{i}]");L+=f"[e{i}]"
fc.append(L+f"amix={len(ev)+2}:normalize=0:duration=first,alimiter=limit=0.92[a]")
subprocess.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",";".join(fc),"-map","[a]","-ar","48000","-t","30.5","a.wav"],check=True)
