import subprocess
A='/home/user/the-games-room/site/audio/';S=A+'s/';T=6.6;B=1.15
I=[('recoil','buck',[('ripple',0,.4),('cannon',B,1),('boom',B,.7),('splash',B+.1,.8)]),('rodeo','olga',[('cannon',B,1),('gallop',B+.2,.5)]),('galley','gouda',[('m-kaboom',B,.8),('glass',B+.5,.4)]),('organ','baguette',[('cannon',B,.8),('cannon',B+.2,.7),('cannon',B+.45,.8),('choir',B+.3,.6)]),
('plug','dregs',[('m-flush',.1,.8)]),('leaks','churro',[('splash',0,.5),('rain',.1,.4)]),('parking','fondue',[('bubbly',.1,.6),('bell',.9,.4)]),('piano','wigglesworth',[('sunk',0,.5),('m-piano',.8,.5)])]
cmd=['ffmpeg','-y','-loglevel','error'];[cmd.extend(['-i',f'/tmp/c5/v/{n}.mp4']) for n,_,_ in I];cmd+=['-stream_loop','-1','-i',A+'n-bsduel.m4a'];n=len(I)+1;L=T*len(I)
f=[''.join(f'[{i}:v]' for i in range(len(I)))+f'concat=n={len(I)}:v=1:a=0[v]',f'[{len(I)}:a]aresample=48000,atrim=0:{L},volume=0.18[m]'];lab='[m]'
for i,(_,w,fx) in enumerate(I):
  for p,at,g,x in [(f'mum-{w}',2.45,1,True)]+[(a,b,c,False) for a,b,c in fx]:
    d=2.4 if x else T-at;cmd+=['-t',str(d),'-i',S+p+'.m4a'];f.append(f'[{n}:a]aresample=48000,volume={g},afade=t=out:st={d-.4:.2f}:d=0.4,adelay={int((i*T+at)*1000)}:all=1[a{n}]');lab+=f'[a{n}]';n+=1
f.append(lab+f'amix=inputs={n-len(I)}:normalize=0,alimiter=limit=0.85:level=0,apad,atrim=0:{L}[a]')
import sys;subprocess.run(cmd+['-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',sys.argv[1]],check=True)
