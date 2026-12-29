import subprocess
A='/home/user/the-games-room/site/audio/';S=A+'s/'
def mix(kind,items,T,out):
  cmd=['ffmpeg','-y','-loglevel','error','-stream_loop','-1','-i',A+'n-bsduel.m4a'];f=[];n=1;L=T*len(items);lab=''
  def add(p,at,g,ss=0,d=None):
    nonlocal n,lab
    cmd.extend(['-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',p]);x=f',afade=t=out:st={d-.3}:d=0.3' if d else ''
    f.append(f'[{n}]aresample=48000,volume={g}{x},adelay={int(at*1000)}:all=1[a{n}]');lab+=f'[a{n}]';n+=1
  for i,(who,fx) in enumerate(items):
    o=i*T;add(S+f'mum-{who}.m4a',o+1.5,1.0,.4+i%3*2,2.5)
    for name,at,g in fx:add(S+name+'.m4a',o+at,g)
  f.append(f'[0]aresample=48000,atrim=0:{L},volume=0.2,afade=t=out:st={L-1}:d=1[m]')
  f.append('[m]'+lab+f'amix=inputs={n}:normalize=0,alimiter=limit=0.85:level=0,apad,atrim=0:{L}[a]')
  subprocess.run(cmd+['-filter_complex',';'.join(f),'-map','[a]',f'{kind}.wav'],check=True)
  open(kind+'.txt','w').write(''.join(f"file 'seg/{out}-{k}.mp4'\n" for k in K[kind]))
  subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',kind+'.txt','-i',kind+'.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',f'{kind}.mp4'],check=True)
K={'scenes':['bowl','rum','decanter','dome','champ','globe'],'rides':['dregs','churro','buck','olga','fondue','baguette','gouda','wigglesworth']}
mix('scenes',[('buck',[('splash',.1,.7)]),('wigglesworth',[('splash',0,.6),('sunk',.2,.4)]),('olga',[('boom',0,.6),('rain',.2,.4)]),('gouda',[('splash',.1,.5)]),('baguette',[('bubbly',.1,.8)]),('fondue',[('ripple',0,.5)])],7,'scene')
R={'dregs':'m-rocket','churro':'swipe','buck':'m-rocket','olga':'splash','fondue':'bell','baguette':'swipe','gouda':'rain','wigglesworth':'cup'}
mix('rides',[(k,[(R[k],.2,.5)]) for k in K['rides']],6,'fly')
