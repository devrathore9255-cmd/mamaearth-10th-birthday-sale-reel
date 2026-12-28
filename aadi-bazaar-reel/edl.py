"""Edit list. Each segment: id, clip, source start (s), length (frames @30), speed, zoom from/to, focus x/y, transition in, extras."""
FPS=30; W,H=1080,1920
def S(id,clip,a,n,speed=1,z=(1,1.05),f=(.5,.5),tr='cut',**k): return dict(id=id,clip=clip,a=a,n=n,speed=speed,z=z,f=f,tr=tr,**k)
# Sections alternate speech and song. Each ends on a beat of the song, so cuts and audio switch in time.
# In song sections the length field counts beats; in speech sections it is frames and the last shot is fitted to the section end.
BEAT=.46813; fb=lambda k: round(k*BEAT*FPS)
SECT=[ # end beat, shots
 (15,[
  S('hook','c753',.30,38,lift=.92,z=(1.12,1.16),f=(.5,.75)),
  S('h1','c741',.6,17,1.5,z=(1.0,1.08),f=(.5,.45),tr='whip'),
  S('h2','c747',.6,17,1.5,z=(1.0,1.06),tr='whip'),
  S('intro','c753',2.70,137,lift=.92,z=(1.03,1.08),f=(.5,.7),tr='whip',punch=(40,1.17)),
 ]),
 (31,[
  S('b1','c736',12.2,2,1.2,lift=.9,z=(1.05,1.1),f=(.5,.5),tr='cutout',beat=1),
  S('b2','c730',1.5,2,1.3,z=(1.0,1.05),tr='whip',beat=1),
  S('b3','c746',.4,1,1.5,tr='snap',beat=1),
  S('b4','c754',1.5,1,1.5,z=(1.05,1.1),tr='snap',beat=1),
  S('b5','c745',5.5,2,1.2,z=(1.05,1.12),f=(.6,.6),tr='box',beat=1),
  S('b6','c728',.8,1,1.5,z=(1.1,1.2),f=(.5,.75),tr='snap',beat=1),
  S('b7','c725',.6,1,1.5,z=(1.05,1.1),tr='snap',beat=1),
  S('b8','c735',.5,2,1.4,z=(1.0,1.05),f=(.55,.7),tr='whip',beat=1),
  S('b9','c748',2.4,1,1.5,tr='snap',beat=1),
  S('b10','c738',.3,1,1.5,z=(1.1,1.18),f=(.5,.55),tr='snap',beat=1),
  S('b11','c718',9.6,2,1.2,lift=.92,z=(1.02,1.08),f=(.55,.6),tr='whip',beat=1),
 ]),
 (55,[
  S('v1','c744',1.3,69,1.5,z=(1.0,1.06),f=(.6,.6),tr='whip',vo=0.0),
  S('st1','c712',.6,18,1.5,z=(1.12,1.2),f=(.6,.45),tr='whip'),
  S('st2','c732',.3,18,1.5,z=(1.12,1.2),f=(.5,.45),tr='whip'),
  S('st3','c751',1.5,19,1.5,z=(1.12,1.2),f=(.35,.45),tr='whip'),
  S('craft','c724',1.75,46,1,lift=.85,z=(1.02,1.08),f=(.6,.6),tr='cutout'),
  S('loom','c737',4.3,37,1.1,z=(1.02,1.08),f=(.7,.5),tr='zoom'),
  S('wear','c714',3.15,37,1,lift=.85,z=(1.0,1.06),f=(.5,.5),tr='cutout'),
  S('organic','c716',1.2,30,1.1,z=(1.12,1.18),f=(.5,.7),tr='whip'),
  S('art1','c729',.2,33,1.5,z=(1.02,1.12),f=(.5,.7),tr='box'),
  S('art2','c722',5.6,34,1.1,z=(1.05,1.12),f=(.35,.65),tr='whip'),
 ]),
 (63,[
  S('c1','c750',9.0,2,1.3,z=(1.05,1.1),f=(.6,.6),tr='zoom',beat=1),
  S('c2','c726',.6,1,1.5,z=(1.1,1.2),f=(.6,.7),tr='snap',beat=1),
  S('c3','c734',.1,1,1.2,z=(1.0,1.06),tr='snap',beat=1),
  S('c4','c736',13.7,2,1.2,lift=.9,z=(1.0,1.05),tr='whip',beat=1),
  S('c5','c711',.6,1,1.5,z=(1.12,1.2),f=(.5,.5),tr='snap',beat=1),
  S('c6','c739',.6,1,1.5,z=(1.12,1.2),f=(.4,.6),tr='snap',beat=1),
 ]),
 (96,[
  S('date','c752',2.2,123,lift=.80,z=(1.10,1.16),f=(.52,.75),tr='cutout',aud=1),
  S('culture','c757',.4,169,z=(1.13,1.19),f=(.12,.75),tr='cutout',aud=1),
  S('cta','c756',.6,165,z=(1.18,1.23),f=(.56,.75),tr='zoom',aud=1,punch=(75,1.33)),
 ]),
 (105,[
  S('out','c742',.05,0,1.6,z=(1.0,1.04),f=(.5,.6),tr='whip',beat=1),
 ]),
]
SEG=[]; t=0; k0=0
for k1,shots in SECT:
    k=k0
    for j,s in enumerate(shots):
        if s.get('beat') and s['id']!='out': k+=s['n']; s['n']=fb(k)-t
        elif s['id']=='date': s['n']=fb(72)-t
        elif j==len(shots)-1: s['n']=fb(k1)-t
        s['t0']=t; t+=s['n']; SEG.append(s)
    assert t==fb(k1); k0=k1
N=t
# song: (start beat, end beat, position in the song); the rest is a quiet instrumental bed
SONG_IN=[(15,31,77.06),(55,63,84.55),(96,105,88.30)]; BED=9.61
VO_LEN=11.35
by={s['id']:s for s in SEG}
# voice blocks: clip, source start, length, timeline start. The hook line runs on under the h1/h2 cutaways.
AUD=[('c753',.30,(by['intro']['t0']+by['intro']['n'])/FPS,0.0),('c755',0,VO_LEN,by['v1']['t0']/FPS)]+[(s['clip'],s['a'],s['n']/FPS,s['t0']/FPS) for s in SEG if s.get('aud')]
POT0=by['culture']['t0']-30
def g(seg,src):
    "source time in a talking segment -> timeline seconds"
    s=by[seg]; return s['t0']/FPS+src-s['a']
def vo(src): return by['v1']['t0']/FPS+src
if __name__=='__main__':
    for s in SEG: print(f"{s['id']:8} {s['clip']} {s['t0']/FPS:6.2f} +{s['n']/FPS:.2f}")
    print('total',N/FPS)
