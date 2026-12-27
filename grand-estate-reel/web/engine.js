const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const eo=k=>1-Math.pow(1-cl(k),4),eio=k=>{k=cl(k);return k<.5?8*k**4:1-Math.pow(-2*k+2,4)/2},bk=k=>{k=cl(k);const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
const EL=[],SFX=[],SEG=[];let TRK={};
const cx=document.createElement('canvas').getContext('2d');
const adv=(s,font,ls=0)=>{cx.font=font;cx.letterSpacing=ls+'px';return cx.measureText(s).width};
function mk(layer,cls){const d=document.createElement('div');d.className=cls||'';$(layer).appendChild(d);return d}
const snd=(n,t,g=1,p=0)=>n&&SFX.push([n,+t.toFixed(3),g,p]);
function reg(d,a,b,f){d.style.display='none';EL.push({d,a,b,f})}
const fade=(t,b,o=.12)=>cl((b-t)/o);
// fitted gold headline: box centre x,y, size w*h. Letters grow in one after another.
function gold(s,o){const F=200,W=o.wrap=mk(o.layer||'back','gwrap'),fnt=F+'px Anton',tot=adv(s,fnt),sx=o.w/tot,sy=o.h/(F*.875);let ch=[],x=0;
 [...s].forEach((c,i)=>{const e=document.createElement('span');e.className='ch gold';e.textContent=c;e.style.font=F+'px/1.2 Anton';e.style.left=adv(s.slice(0,i),fnt)+'px';e.style.padding='0 6px';e.style.marginLeft='-6px';W.appendChild(e);ch.push(e)});
 W.style.width=tot+'px';W.style.height=F*1.2+'px';W.style.transformOrigin='0 0';
 const st=o.st??.035,mode=o.mode||'grow';snd(o.sfx??'slam',o.t,o.g??1);
 reg(W,o.t,o.end,t=>{const q=1+(o.drift??.02)*(t-o.t);const tr=o.track?o.track(t):[0,0];
  W.style.transform=`translate(${o.x-o.w/2*q+tr[0]}px,${o.y-F*.6*sy*q+tr[1]}px) scale(${sx*q},${sy*q}) rotate(${o.rot||0}deg)`;W.style.opacity=fade(t,o.end);
  ch.forEach((e,i)=>{const k=(t-o.t-i*st)/.3,b=bk(k);if(mode=='grow')e.style.transform=`scale(${cl(k)?b:0},${cl(k)?b:0})`;else e.style.transform=`translateY(${(1-eo(k))*(i%2?-420:420)}px) rotate(${(1-eo(k))*(i%2?30:-30)}deg)`;e.style.opacity=cl(k*5);e.style.filter=k<.7&&k>0?`blur(${6*(1-k/.7)}px)`:''})})}
// white word. in: pop | L | R (blurred slide) | up | type
function word(s,o){const W=mk(o.layer||'front',(o.gold?'gwrap':'ww')),d=document.createElement('div');d.className='t '+(o.cls||'w');d.textContent=s;d.style.fontSize=o.size+'px';d.style.lineHeight=1;if(o.color)d.style.color=o.color;W.appendChild(d);
 const wd=adv(s,`${(o.cls||'w')=='w'?700:500} ${o.size}px IT`,-(o.cls=='s'?.04:.055)*o.size);const m=o.in||'pop';snd(o.sfx??(m=='pop'?'tick':'whoosh'),o.t,o.g??1,m=='L'?-.4:m=='R'?.4:0);
 const x0=o.al=='l'?o.x:o.x-wd/2;
 reg(W,o.t,o.end,t=>{const k=(t-o.t)/(m=='pop'?.16:.34),e=eo(k);let dx=0,dy=0,sc=1;if(m=='L')dx=-(1-e)*900;if(m=='R')dx=(1-e)*900;if(m=='up')dy=(1-e)*120;if(m=='pop')sc=lerp(.55,1,bk(k));
  const tr=o.track?o.track(t):[0,0];W.style.transform=`translate(${x0+dx+tr[0]}px,${o.y-o.size/2+dy+tr[1]}px)`;d.style.transform=`scale(${sc}) rotate(${o.rot||0}deg)`;W.style.opacity=cl(k*4)*fade(t,o.end);
  const b=(1-e)*(m=='L'||m=='R'?26:m=='pop'?5:12);d.style.filter=b>.4?`blur(${b.toFixed(1)}px)`:''})}
// words along an SVG path; letters travel along it into place. parts=[[text,time,gold?]]
function arc(path,parts,o){const NS='http://www.w3.org/2000/svg',p=document.createElementNS(NS,'path');p.setAttribute('d',path);const L=p.getTotalLength(),W=mk(o.layer||'front','ww');
 const wt=o.wt||700,f=`${wt} ${o.size}px IT`,ls=-(o.ls??.03)*o.size,all=parts.map(q=>q[0]).join('');const tot=adv(all,f,ls),s0=(o.start??(L-tot)/2);let n=0,ch=[];
 parts.forEach(([s,t,g])=>{[...s].forEach((c,i)=>{const e=document.createElement('span');e.className='ch';e.style.cssText=`font:${f};line-height:1;color:${g?'#ffb31a':'#fff'};transform-origin:50% 50%`;e.textContent=c;W.appendChild(e);const a=adv(all.slice(0,n),f,ls),w=adv(c,f,0);ch.push({e,t:t+i*.012,m:s0+a+w/2,w});n++});if(s.trim())snd(o.sfx??'swish',t,.8,.2)});
 reg(W,parts[0][1],o.end,t=>{const tr=o.track?o.track(t):[0,0];W.style.transform=`translate(${tr[0]}px,${tr[1]}px)`;W.style.opacity=fade(t,o.end);for(const c of ch){const k=eo((t-c.t)/.42),l=cl(c.m+(1-k)*(o.from??-360),0,L),a=p.getPointAtLength(cl(l-2,0,L)),b=p.getPointAtLength(cl(l+2,0,L)),q=p.getPointAtLength(l);
  c.e.style.transform=`translate(${q.x-c.w/2}px,${q.y-o.size*.5}px) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3}deg)`;c.e.style.opacity=t>=c.t?cl((t-c.t)/.1):0;c.e.style.filter=k<.96?`blur(${(1-k)*14}px)`:''}})}
// tapered orange ribbon that races along a path
function ribbon(path,o){const NS='http://www.w3.org/2000/svg',p=document.createElementNS(NS,'path');p.setAttribute('d',path);const L=p.getTotalLength(),c=document.createElement('canvas');c.width=1080;c.height=1920;$(o.layer||'front').appendChild(c);const g=c.getContext('2d');snd(o.sfx??'swish',o.t,.7);
 reg(c,o.t,o.end,t=>{g.clearRect(0,0,1080,1920);const h=eio((t-o.t)/(o.d||.6)),q=eio((t-o.t-(o.hold??.35))/(o.d||.6))*(o.stay?0:1);const N=70,tr=o.track?o.track(t):[0,0];g.fillStyle=o.color||'#ff9d0a';g.shadowColor='rgba(255,140,0,.8)';g.shadowBlur=16;const A=[],B=[];
  for(let i=0;i<=N;i++){const u=i/N,l=lerp(q,h,u)*L,a=p.getPointAtLength(l),b=p.getPointAtLength(cl(l+2,0,L)),z=p.getPointAtLength(cl(l-2,0,L)),n=Math.atan2(b.y-z.y,b.x-z.x)+Math.PI/2,w=(o.w||13)*Math.sin(Math.PI*Math.pow(u,.8))*.5;A.push([a.x+Math.cos(n)*w+tr[0],a.y+Math.sin(n)*w+tr[1]]);B.push([a.x-Math.cos(n)*w+tr[0],a.y-Math.sin(n)*w+tr[1]])}
  if(h-q>.004){g.beginPath();A.concat(B.reverse()).forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.fill()}})}
function dash(o){const c=mk(o.layer||'back');c.innerHTML=`<svg width=1080 height=1920 style="overflow:visible"><rect fill=none stroke="#fff" stroke-width=3 stroke-dasharray="11 8" /><g fill="#fff">${'<rect width=14 height=14 />'.repeat(4)}</g></svg>`;const r=c.querySelectorAll('rect');snd('click',o.t,.8);
 reg(c,o.t,o.end,t=>{const k=eo((t-o.t)/.3),w=o.w*lerp(.6,1,k),h=o.h*lerp(.6,1,k),x=o.x-w/2,y=o.y-h/2;r[0].setAttribute('x',x);r[0].setAttribute('y',y);r[0].setAttribute('width',w);r[0].setAttribute('height',h);r[0].setAttribute('stroke-dashoffset',-t*40);[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach((p,i)=>{r[i+1].setAttribute('x',p[0]-7);r[i+1].setAttribute('y',p[1]-7)});c.style.opacity=k*fade(t,o.end);if(o.rot)c.style.transform=`rotate(${o.rot}deg)`,c.style.transformOrigin=`${o.x}px ${o.y}px`})}
function confetti(o){const c=document.createElement('canvas');c.width=1080;c.height=1920;$(o.layer||'front').appendChild(c);const g=c.getContext('2d'),R=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)};
 reg(c,o.t,o.end,t=>{g.clearRect(0,0,1080,1920);const u=t-o.t;for(let i=0;i<o.n;i++){const s=i%2?1:-1,a=(-90+s*(8+R(i,1)*38))*Math.PI/180,v=(1500+R(i,2)*1500),dr=2.2;const x=(s>0?-20:1100)+Math.cos(a)*0+s*v*.55*(1-Math.exp(-dr*u))/dr*(.5+R(i,6)),y=o.y-v*(1-Math.exp(-dr*u))/dr*1.35+520*u*u*.5+Math.sin(u*5+i)*12;g.save();g.translate(x,y);g.rotate(R(i,3)*6+u*(R(i,4)-.5)*14);g.scale(1,Math.cos(u*9*(.5+R(i,5))+i));g.fillStyle=['#ffc42e','#ff9d0a','#fff3c4','#ffffff','#ffd86b'][i%5];const z=14+R(i,7)*18;g.globalAlpha=fade(t,o.end,.3);g.fillRect(-z/2,-z/3,z,z*.62);g.restore()}})}
// camera keys: [t,zoom,cx,cy,rot]; the world point cx,cy goes to screen centre, clamped to the frame
let CAM=[],TRN=[];
function cam(t,s){const K=CAM.filter(k=>k[0]>=s.t-1e-6&&k[0]<s.t+s.dur-.02);if(!K.length)return[1+.05*(t-s.t)/s.dur,540,960,0];let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];if(!b)return[a[1]*(1+.012*(t-a[0])),a[2],a[3],a[4]||0];const d=b[5]&&b[5]>.05?b[5]:b[0]-a[0],k=eio((t-(b[0]-d))/d);return[lerp(a[1]*(1+.012*Math.min(t-a[0],b[0]-d-a[0]>0?b[0]-d-a[0]:0)),b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k),lerp(a[4]||0,b[4]||0,k)]}
let cur=-1;const load=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>i.decode().then(()=>r(i));i.onerror=j;i.src=s});
async function frame(f){const t=f/30;const s=SEG.findLast(s=>f>=Math.round(s.t*30))||SEG[0],n=Math.min(Math.round(s.dur*30)-1,f-Math.round(s.t*30));const E=s.id=='END';
 $('fx').style.display=E?'none':'';$('end').style.display=E?'':'none';
 if(!E){const p=String(n).padStart(4,'0'),[b,g]=await Promise.all([load(`../work/${s.id}/b${p}.jpg`),s.matte?load(`../work/${s.id}/f${p}.webp`):null]);b.style.filter=s.matte?`brightness(${s.br||1.3}) saturate(1.2)`:`brightness(${s.br||1.1}) saturate(1.1)`;$('base').replaceChildren(b);if(g&&s.pb)g.style.filter=`brightness(${s.pb})`;$('fg').replaceChildren(...(g?[g]:[]))}
 for(const e of EL){const on=t>=e.a-1e-6&&t<e.b;e.d.style.display=on?'block':'none';if(on)e.f(t)}
 let[z,x,y,r]=cam(t,s);let bl=0,bx=0,br=1,dx=0,fl=0;
 for(const[T,ty]of TRN){const u=t-T,d=ty=='flash'?.2:.17;if(Math.abs(u)<d){const k=1-Math.abs(u)/d,q=k*k*(3-2*k);if(ty=='flash'){bl=22*q;br=1+1.5*q;fl=.5*q*q}else if(ty=='zoom'){z*=1+(u<0?.55:.0)*q+(u>=0?.35*q:0);bl=13*q;br=1+.25*q}else{bx=70*q;dx=(ty=='whipL'?-1:1)*(u<0?1:-1)*620*q*q;br=1+.2*q;z*=1+.12*q}}}
 const hw=540/z,hh=960/z;x=cl(x,hw,1080-hw);y=cl(y,hh,1920-hh);const W=$('world').style;
 W.transform=`translate(540px,960px) rotate(${r}deg) scale(${z*(1+Math.abs(r)*.014)}) translate(${-x}px,${-y}px)`;$('fx').style.transform=`translateX(${dx}px)`+(Math.abs(dx)>1?` scale(${1+Math.abs(dx)/540})`:'');
 $('mbb').setAttribute('stdDeviation',`${bx} 0`);$('fx').style.filter=bx>.5?`url(#mb) brightness(${br})`:bl>.3?`blur(${bl}px) brightness(${br})`:br>1.01?`brightness(${br})`:'';$('flash').style.opacity=fl;
 return new Promise(r=>requestAnimationFrame(()=>r()))}
async function boot(){const e=await(await fetch('../edl.json')).json();let f=0;for(const s of e.segs){s.t=f/30;f+=Math.round(s.dur*30);SEG.push(s);if(s.matte)TRK[s.id]=await(await fetch(`../work/${s.id}/track.json`)).json().catch(()=>[[540,600]])}SEG.push({id:'END',t:f/30,dur:e.endcard});window.TOTAL=f+Math.round(e.endcard*30);
 await Promise.all(['40px Anton','700 40px IT','500 40px IT','600 40px Cas'].map(x=>document.fonts.load(x)));build(Object.fromEntries(SEG.map(s=>[s.id,s])));window.READY=1}
// offset of the presenter's head from its position at time t0
const head=(id,t0,s,m=1)=>t=>{const T=TRK[id],g=u=>T[cl(Math.round((u-s.t)*30),0,T.length-1)],a=g(t),b=g(t0);return[(a[0]-b[0])*m,(a[1]-b[1])*m]};
