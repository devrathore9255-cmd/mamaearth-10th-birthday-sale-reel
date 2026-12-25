import numpy as np, soundfile as sf, json
from scipy.signal import resample, butter, sosfilt, fftconvolve
from concurrent.futures import ThreadPoolExecutor
exec(open('voice.py').read().split("import sys")[0])
SR=48000; DUR=45.0; N=int(SR*DUR); rng=np.random.default_rng(7)
# ---------- voices (voice, pitch ratio, final tempo, start, max end)
P={'s1':(a,1.04,1.02,0.45,'girlvo'),
 's2a':(b*.7+a*.3,1.17,.98,8.15,'shampoo'),'s2b':(b*.7+a*.3,1.17,1.0,12.35,'shampoo'),
 's3a':(a,1.27,.98,17.1,'rice'),'s3b':(a,1.27,1.02,20.05,'rice'),
 's4a':(a,1.05,1.04,24.6,'vo'),'s4b':(a,1.05,.98,30.6,'vo'),
 's5a':(a,1.05,1.04,35.35,'vo'),'s5b':(a,1.05,1.04,39.75,'vo')}
def bp(x,lo,hi):
    return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def mk(n):
    v,p,tempo,st,who=P[n]
    x,sr=k.create(L[n],voice=v,speed=tempo/p,lang='hi')
    y=resample(x,int(len(x)*SR/sr/p))
    e=np.abs(y)>.012; i=np.argmax(e); j=len(y)-np.argmax(e[::-1]); y=y[max(0,i-900):j+2400]
    y=sosfilt(butter(2,90,'high',fs=SR,output='sos'),y); y=y+.25*bp(y,2500,7000)
    y=np.tanh(y/np.abs(y).max()*1.5); y/=np.sqrt((y[np.abs(y)>.05]**2).mean()); y*=.17
    return n,y,st,who
with ThreadPoolExecutor(2) as ex: R=list(ex.map(mk,P))
vo=np.zeros(N); lips={}; seg={}
for n,y,st,who in R:
    i=int(st*SR); vo[i:i+len(y)]+=y[:N-i]; seg[n]=[st,round(st+len(y)/SR,2),who]
    fr=[]; 
    for f in range(int(len(y)/SR*30)+1):
        c=int(f/30*SR); w=y[max(0,c-900):c+900]
        if len(w)<1800: fr.append([0,0]);continue
        r=np.sqrt((w**2).mean()); o=np.clip((r-.025)/.2,0,1)**.7
        S=np.abs(np.fft.rfft(w*np.hanning(len(w)),4096))**2; F=np.fft.rfftfreq(4096,1/SR)
        lo=S[(F>250)&(F<1100)].sum(); hi=S[(F>1700)&(F<3800)].sum()
        wd=np.clip((np.log10((hi+1e-9)/(lo+1e-9))+1.1)/.9,-1,1) if o>.05 else 0
        fr.append([o,wd])
    fr=np.array(fr); ker=np.array([.2,.6,.2]); fr=np.stack([np.convolve(fr[:,q],ker,'same') for q in(0,1)],1)
    lips[n]=dict(start=st,who=who,f=np.round(fr,3).tolist())
print(json.dumps(seg)); json.dump(dict(lips=lips,seg=seg),open('web/lips.json','w'))
# ---------- music, 120bpm
B=.5; mus=np.zeros((N,2)); sfx=np.zeros((N,2))
def add(buf,x,t,g=1,pan=0):
    i=int(t*SR); 
    if i>=N: return
    x=x[:N-i]; buf[i:i+len(x),0]+=x*g*min(1,1-pan); buf[i:i+len(x),1]+=x*g*min(1,1+pan)
T=lambda d:np.arange(int(d*SR))/SR
mf=lambda m:440*2**((m-69)/12)
from functools import lru_cache
@lru_cache(None)
def pluck(m,d=.7,br=.5):
    p=int(SR/mf(m)); buf=rng.uniform(-1,1,p); buf=np.convolve(np.r_[buf,buf,buf],np.ones(4)/4,'same')[p:2*p]
    n=int(d*SR); reps=n//p+1; out=[]
    for _ in range(reps): out.append(buf); buf=(br*buf+(1-br)*np.roll(buf,1))*.985
    y=np.concatenate(out)[:n]; return y*np.exp(-T(d)*4)[:n]
@lru_cache(None)
def marimba(m,d=.6): f=mf(m);t=T(d);return np.sin(2*np.pi*f*t)*np.exp(-t*8)+.35*np.sin(2*np.pi*f*4*t)*np.exp(-t*22)+.08*np.sin(2*np.pi*f*10*t)*np.exp(-t*50)
@lru_cache(None)
def bell(m,d=1.6): f=mf(m);t=T(d);return sum(g*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,g,q in[(1,.6,3),(2.01,.35,4.5),(3.02,.18,7),(5.4,.08,12)])
@lru_cache(None)
def bass(m,d=.42): f=mf(m);t=T(d);return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*np.minimum(1,t*200)*np.exp(-t*4.5)
def pad(ms,d):
    t=T(d); y=sum(np.sin(2*np.pi*mf(m)*dt*t+ph)*.5+.2*np.sin(4*np.pi*mf(m)*dt*t) for m in ms for dt,ph in((1,0),(1.004,1),(.996,2)))
    return y/len(ms)/3*np.minimum(1,np.minimum(t/.25,(d-t)/.25))
kick=np.sin(2*np.pi*(48*T(.3)+ 90*(1-np.exp(-T(.3)*28))/28))*np.exp(-T(.3)*11)
nz=lambda d:rng.normal(0,1,int(d*SR))
clap=sum(np.r_[np.zeros(int(q*SR)),bp(nz(.2),900,4200)*np.exp(-T(.2)*z)][:int(.2*SR)] for q,z in((0,90),(.011,90),(.022,26)))*.6
hat=sosfilt(butter(2,7000,'high',fs=SR,output='sos'),nz(.06))*np.exp(-T(.06)*70)
CH=[(60,64,67),(55,59,62,67),(57,60,64),(53,57,60,65)]; BA=[36,43,45,41]
MEL=[[76,None,79,76,72,None,74,76],[74,None,71,74,79,None,74,None],[72,None,76,72,69,None,72,76],[77,76,74,72,74,None,79,None]]
secs=[(0,14,.6,'soft'),(14,32,.8,'magic'),(32,48,.85,'fresh'),(48,70,1.15,'party'),(70,86,1.15,'party')]
for s0,s1,g,kind in secs:
    for bt in range(s0,s1):
        q=bt-s0; bar=q//4; beat=q%4; c=CH[bar%4]; t=bt*B; fill=(s1-bt)<=2 and kind!='party'
        up=12
        for h in(0,.5):
            if h or beat%2==0 or kind=='party':
                for i,m in enumerate(c): add(mus,pluck(m+(12 if m<58 else 0)),t+h*B+i*.009,.085*g*(1 if h else .7),.35)
        if beat in(0,2) or kind=='party': add(mus,bass(BA[bar%4]+(12 if kind=='party' and beat%2 else 0)),t,.17*g)
        for h in(0,1):
            m=MEL[bar%4][(beat*2+h)%8]
            if m: 
                add(mus,marimba(m),t+h*B/2*1,.10*g,-.3)
                if kind=='party': add(mus,marimba(m+12),t+h*B/2,.05*g,.3)
                if kind in('magic','fresh') and h==0: add(mus,bell(m+12),t,.03,-.5)
        if beat==0 and kind!='soft': add(mus,pad([m+12 for m in c],min(4,s1-bt)*B),t,.13*g*(.8 if kind=='party' else 1.1))
        if kind=='party': add(mus,kick,t,.42)
        elif kind!='soft' and beat%2==0: add(mus,kick,t,.28)
        if beat%2==1 and kind!='soft': add(mus,clap,t,.13*g,.1)
        if kind=='soft' and beat%2==1: add(mus,marimba(48,.2),t,.06)
        for h in(0,.25,.5,.75):
            if kind=='party' or h in(0,.5): add(mus,hat,t+h*B,.05*g*(1.4 if h==.5 else .7),.4)
        if fill:
            for h in range(2): add(mus,clap,t+h*B/2,.08+.03*h)
# ending: ritard chord + bells
for i,m in enumerate((48,60,64,67,72,76)): add(mus,pluck(m,2.0,.5),43+i*.03,.2); 
for i,m in enumerate((72,76,79,84,88)): add(mus,bell(m,2.0),43+i*.09,.07,(-1)**i*.4)
add(mus,kick,43,.4); add(mus,bass(36,1.4),43,.2)
# ---------- sfx
def sweep(f0,f1,d,pw=1): t=T(d);f=f0*(f1/f0)**((t/d)**pw);return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(d=.5,lo=300,hi=5000):
    x=nz(d);t=T(d)/d; e=np.sin(np.pi*t)**2; k2=8;out=np.zeros_like(x)
    for i in range(k2):
        c=lo*(hi/lo)**(i/(k2-1)); w=np.exp(-((t-(i/(k2-1))*.8-.1)/.18)**2); out+=bp(x,c*.7,c*1.4)*w
    return out*e
def boing(d=.55): t=T(d);return np.sin(2*np.pi*np.cumsum(190+140*t/d+60*np.sin(2*np.pi*15*t)*np.exp(-t*5))/SR)*np.exp(-t*6)
def pop(f=600): return sweep(f,f*2.4,.07)*np.exp(-T(.07)*40)
def spark(t0,n=10,g=.05,up=True):
    sc=[84,86,88,91,93,96,98,100,103,105,108]
    for i in range(n): add(sfx,bell(sc[(i if up else n-1-i)%11],.9),t0+i*.045,g,np.sin(i*2)*.6)
def splash(d=1.1):
    t=T(d); x=bp(nz(d),500,7500)*np.exp(-t*5)*np.minimum(1,t*60); y=np.zeros_like(x)
    for _ in range(26): 
        i=int(rng.uniform(.05,.8)*SR); p=sweep(rng.uniform(500,1100),rng.uniform(1300,2600),.05)*np.exp(-T(.05)*50); y[i:i+len(p)]+=p[:len(y)-i]*rng.uniform(.1,.35)
    return x+y
thud=sweep(130,42,.35,.5)*np.exp(-T(.35)*11)
slam=lambda:np.r_[thud,np.zeros(100)]+.25*np.r_[bp(nz(.35),700,5000)*np.exp(-T(.35)*25),np.zeros(100)]
horn=lambda d=.45:(np.sign(np.sin(2*np.pi*np.cumsum(np.interp(T(d),[0,.08,d],[330,520,495]))/SR))*.5)*np.minimum(1,np.minimum(T(d)*50,(d-T(d))*12))
json_ev=json.load(open('events.json'))
for e in json_ev:
    ty,t=e[0],e[1]; g=e[2] if len(e)>2 else 1; pan=e[3] if len(e)>3 else 0
    if ty=='whoosh': add(sfx,whoosh(),t-.2,.35*g,pan)
    elif ty=='bigwhoosh': add(sfx,whoosh(.8,150,6000),t-.45,.55*g,pan)
    elif ty=='fall': add(sfx,sweep(1500,420,.65)*np.minimum(1,T(.65)*6),t-.65,.07*g)
    elif ty=='slam': add(sfx,slam(),t,.5*g)
    elif ty=='boing': add(sfx,boing(),t,.2*g,pan)
    elif ty=='pop': add(sfx,pop(e[4] if len(e)>4 else 600),t,.22*g,pan)
    elif ty=='spark': spark(t,10,.05*g)
    elif ty=='splash': add(sfx,splash(),t,.42*g,pan)
    elif ty=='horn': add(sfx,sosfilt(butter(2,3500,fs=SR,output='sos'),horn()),t,.09*g,pan)
    elif ty=='cheer': pass
ir=nz(.9)*np.exp(-T(.9)*6); ir/=np.sqrt((ir**2).sum())
wet=lambda b,g:b+g*np.stack([fftconvolve(b[:,c],ir)[:N] for c in(0,1)],1)
mus=wet(mus,.12); sfx=wet(sfx,.18)
v2=np.stack([vo,vo],1); v2=wet(v2,.045)
env=np.sqrt(np.maximum(0,sosfilt(butter(1,5,fs=SR,output='sos'),vo**2))); duck=1-.62*np.clip(env/.09,0,1)
duck=np.minimum(duck,np.r_[duck[int(.06*SR):],np.ones(int(.06*SR))])[:,None]
M=mus*1.05*duck; S=sfx*.75*(.55+.45*duck)
act=np.abs(vo)>.03
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('VO %.1f dB | music under VO %.1f dB | music alone %.1f dB'%(db(v2[act]),db(M[act]),db(M[~act])))
mix=np.tanh((v2*1.0+M+S)*1.15)
fo=np.ones(N); fo[-int(.35*SR):]=np.linspace(1,0,int(.35*SR))**1; mix*=fo[:,None]
sf.write('work/mix_raw.wav',mix,SR); sf.write('work/vo_only.wav',vo,SR)
