# The two pieces of Double Bill's end page (tools/cashier/trivia.py): the golden sun god on its altar, and a pool of quicksand.
# Needs cu.py and the board scripts in /tmp/br (project files concepts/double-bill/board/wild-jungle/src and close-ups/src). K=1 N=48 python3 endpage.py altar|puddle
import sys
src=open('/tmp/br/cu.py').read().split("exec(open('/tmp/br/cu_scenes.py')")[0]
exec(src)
S.view_settings.exposure=0
def s_altar():
    cam((0,-11,3.6),(0,0,2.05),39); world([(0,'#8a8070'),(1,'#fff3dc')],.75); area((-5,-7,7),(0,0,1.5),900,3,'#fff0d0'); area((5,-6,4),(0,0,2),300,3,'#ffd9a0'); GEO['exp']=.3
    with part('altar'):
        for k,(w,h_) in enumerate(((3.1,.36),(2.4,.36),(1.7,.34))): lathe([(w/1.5,0),(w/1.5,h_*.94),(w/1.5-.05,h_)],(SAND2,STONE,SAND)[k],(0,0,sum((.36,.36,.34)[:k])),64)
        lathe([(.7,0),(.7,.12),(.5,.2),(.46,.34),(.66,.46),(.68,.58),(.0,.6)],SAND,(0,.1,1.06),44)
        for k in range(10): ball(math.cos(k*.628)*.68,.1+math.sin(k*.628)*.68,1.58,.065,GEM[k%4])
        idol(0,.15,1.62,1.4,rays=True)
        for q in(-1,1): brazier(q*1.55,-.15,.36,.62,16)
        for k in range(130): # gold spilt down the steps
            a=R.uniform(3.5,5.95); r=R.uniform(1.15,2.1); z=1.06 if r<1.13 else .72 if r<1.6 else .36 if r<2.06 else 0; lathe([(.085,0),(.09,.012),(.085,.026),(0,.026)],GOLD,(math.cos(a)*r,math.sin(a)*r,z+.012*(k%4)),14,rot=(R.uniform(-.25,.25),R.uniform(-.25,.25),0))
        for x,y,z,s,k in((-1.75,-1.05,.0,.55,'fern'),(1.8,-1.0,.0,.55,'fern'),(-1.95,-.4,.0,.6,'bloom'),(1.98,-.4,.0,.6,'bloom'),(-1.3,-1.6,0,.5,'tuft'),(1.35,-1.6,0,.5,'tuft')): put(k,x,y,z,s)
        for _ in range(9): a=R.uniform(3.2,6.2); moss((math.cos(a)*1.95,math.sin(a)*1.95,.36),.16,70)
def s_puddle():
    cam((0,-8,8.2),(0,0,.1),78); world([(0,'#8a8070'),(1,'#fff3dc')],.8); area((-4,-6,7),(0,0,0),700,3,'#fff0d0')
    with part('puddle'):
        lathe([(1.0*q/40,.05*math.cos(q*1.1)*(q/40)+.02) for q in range(40,0,-1)],QS,(0,0,.1),96,sc=(1,.74,1))
        for i in range(14): a=6.2832*i/14; rock(math.cos(a)*1.08,math.sin(a)*.82,.08,R.uniform(.11,.17),(STONE,DSTONE,SAND2)[i%3],i,det=24)
        for a,k in((.5,'fern'),(2.7,'tuft'),(3.7,'bloom'),(5.7,'tuft'),(1.9,'bloom')): put(k,math.cos(a)*1.24,math.sin(a)*.95,0,.45)
globals()['s_'+SC](); os.environ['ONLY']=SC; shoot()
