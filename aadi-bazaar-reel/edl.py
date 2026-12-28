"""Edit list. Each segment: id, clip, source start (s), length (frames @30), speed, zoom from/to, focus x/y, transition in, extras."""
FPS=30; W,H=1080,1920
def S(id,clip,a,n,speed=1,z=(1,1.05),f=(.5,.5),tr='cut',**k): return dict(id=id,clip=clip,a=a,n=n,speed=speed,z=z,f=f,tr=tr,**k)
SEG=[
 S('hook','c753',.30,38,lift=.92,z=(1.12,1.16),f=(.5,.75),aud=1),
 S('h1','c741',.6,21,1.5,z=(1.0,1.08),f=(.5,.45),tr='whip'),
 S('h2','c747',.6,22,1.5,z=(1.0,1.06),tr='whip'),
 S('h3','c745',6.35,22,1,z=(1.05,1.12),f=(.6,.6),tr='whip'),
 S('h4','c749',.8,14,1.5,z=(1.05,1.15),tr='whip'),
 S('intro','c753',1.567,172,lift=.92,z=(1.02,1.10),f=(.5,.7),tr='whip',aud=1,punch=(74,1.17)),
 S('m1','c740',.2,29,1.6,z=(1.0,1.10),f=(.5,.35),tr='zoom'),
 S('m2','c746',.2,29,1.6,z=(1.02,1.1),tr='whip'),
 S('date','c752',2.2,123,lift=.80,z=(1.10,1.16),f=(.52,.75),tr='cutout',aud=1),
 S('v1','c744',1.3,69,1.5,z=(1.0,1.06),f=(.6,.6),tr='whip',vo=0.0),
 S('st1','c712',.6,18,1.5,z=(1.12,1.2),f=(.6,.45),tr='whip'),
 S('st2','c732',.3,18,1.5,z=(1.12,1.2),f=(.5,.45),tr='whip'),
 S('st3','c751',1.5,19,1.5,z=(1.12,1.2),f=(.35,.45),tr='whip'),
 S('craft','c724',1.75,46,1,lift=.85,z=(1.02,1.08),f=(.6,.6),tr='cutout'),
 S('loom','c737',4.3,37,1.1,z=(1.02,1.08),f=(.7,.5),tr='zoom'),
 S('wear','c714',3.15,37,1,lift=.85,z=(1.0,1.06),f=(.5,.5),tr='cutout'),
 S('organic','c716',1.2,30,1.1,z=(1.12,1.18),f=(.5,.7),tr='whip'),
 S('art1','c729',.2,33,1.5,z=(1.02,1.12),f=(.5,.7),tr='zoom'),
 S('art2','c722',5.6,34,1.1,z=(1.05,1.12),f=(.35,.65),tr='whip'),
 S('fun1','c735',1.1,44,1.05,z=(1.0,1.05),f=(.55,.7),tr='box'),
 S('fun2','c718',9.7,43,1,lift=.92,z=(1.02,1.08),f=(.55,.6),tr='whip'),
 S('culture','c757',.4,169,z=(1.13,1.19),f=(.12,.75),tr='cutout',aud=1),
 S('cta','c756',.6,165,z=(1.18,1.23),f=(.56,.75),tr='zoom',aud=1,punch=(75,1.33)),
 S('out','c742',.05,76,1,z=(1.0,1.06),f=(.5,.6),tr='whip'),
]
t=0
for s in SEG: s['t0']=t; t+=s['n']
N=t
VO_LEN=11.35
by={s['id']:s for s in SEG}
def g(seg,src):
    "source time in a talking segment -> timeline seconds"
    s=by[seg]; return s['t0']/FPS+src-s['a']
def vo(src): return by['v1']['t0']/FPS+src
if __name__=='__main__':
    for s in SEG: print(f"{s['id']:8} {s['clip']} {s['t0']/FPS:6.2f} +{s['n']/FPS:.2f}")
    print('total',N/FPS)
