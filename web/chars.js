import {T,PI,TAU,clamp,lerp,ss,V,col,M,mesh,sph,cv,tex,Tube,rng,keys} from './lib.js';
import * as L from './labels.js';
const BROWN='#2c1420';
/* ---------- face parts ---------- */
function irisTex(c1,c2){const c=cv(16,256),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);[[0,'#05030a'],[.44,'#0b0610'],[.5,c1],[.8,c2],[.9,c1],[1,'#1a0d18']].forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,16,256);return tex(c)}
function hairTex(vert){const c=cv(512,512),x=c.getContext('2d'),r=rng(4);x.fillStyle='#808080';x.fillRect(0,0,512,512);for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()>.5?'255,255,255':'0,0,0'},${.05+r()*.22})`;const p=r()*512,w=1+r()*5;vert?x.fillRect(p,0,w,512):x.fillRect(0,p,512,w)}const t=tex(c,false);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export class Eye{constructor(o){this.o=o;const g=this.g=new T.Group();g.scale.set(...(o.sc||[1,1.22,.55]));const r=o.r;this.r=r;
  const lidM=o.lidM||M(o.lid,{roughness:.4,clearcoat:.3,side:T.DoubleSide});if(o.rim!==0)mesh(sph(r*(o.rim||1.10)),lidM,[0,0,-r*.22],g);
  mesh(sph(r),new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.12,clearcoat:1,emissive:'#fff',emissiveIntensity:.08}),0,g,{cast:false});
  this.ir=new T.Group();g.add(this.ir);const cap=new T.SphereGeometry(r*1.012,40,16,0,TAU,0,o.iris||.66);
  const it=new T.MeshPhysicalMaterial({map:irisTex(o.c1,o.c2),roughness:.25,clearcoat:.6,envMapIntensity:.25});const m=mesh(cap,it,0,this.ir,{cast:false});m.rotation.x=PI/2;
  this.hl=new T.Group();g.add(this.hl);const wm=new T.MeshBasicMaterial({color:'#fff'});mesh(sph(r*.17,16,12),wm,[-r*.24,r*.30,r*.93],this.hl,{cast:false,recv:false,s:[1,1,.35]});mesh(sph(r*.08,16,12),wm,[r*.24,-r*.26,r*.95],this.hl,{cast:false,recv:false,s:[1,1,.35]});
  this.up=new T.Group();g.add(this.up);mesh(new T.SphereGeometry(r*1.075,40,16,0,TAU,0,PI/2),lidM,0,this.up);
  if(o.lash){const lt=new Tube(new T.MeshStandardMaterial({color:BROWN,roughness:.5}),24,8);const p=[];for(let i=0;i<=10;i++){const a=lerp(-PI*.5,PI*.5,i/10);p.push(V(Math.sin(a)*r*1.1,r*.0,Math.cos(a)*r*1.1))}lt.set(p,u=>r*.055*Math.sin(PI*clamp(u*.96+.02))+.001);this.up.add(lt.mesh);
   for(const [a,l] of (o.lash>1?[[.95,.42],[.7,.38],[.45,.3]]:[])){const s=o.side,k=new Tube(lt.mesh.material,8,6);const x=Math.sin(a*s)*r*1.1,z=Math.cos(a)*r*1.1;k.set([V(x,0,z),V(x*(1+l*.45),r*l*.25,z*(1+l*.3)),V(x*(1+l),r*l*.9,z*(1+l*.4))],u=>r*.05*(1-u)+.001);this.up.add(k.mesh)}}
  this.lo=new T.Group();g.add(this.lo);mesh(new T.SphereGeometry(r*(o.rim===0?1.03:1.07),40,16,0,TAU,PI/2,PI/2),lidM,0,this.lo)}
 set(open,gx=0,gy=0,sq=0){const cl=1-ss(0,.45,open);this.up.rotation.x=lerp(.50,-.62,clamp(open,0,1.25));this.lo.rotation.x=lerp(lerp(.75,-.42,clamp(sq*1.0)),.47,cl);this.ir.rotation.set(-gy*.5,gx*.55-(this.o.side||0)*(this.o.toe||0),0);this.hl.rotation.set(-gy*.22,gx*.25,0);this.hl.visible=open>.6}}
export class Mouth{constructor(surf,w,h,cy,o={}){this.o=o;this.c=cv(640,Math.round(640*h/w));this.x=this.c.getContext('2d');this.t=tex(this.c);this.t.generateMipmaps=false;this.t.minFilter=T.LinearFilter;
  const g=new T.PlaneGeometry(w,h,24,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+cy;p.setXYZ(i,x,y,surf(x,y)+.012)}g.computeVertexNormals();
  this.mesh=new T.Mesh(g,new T.MeshPhysicalMaterial({map:this.t,transparent:true,roughness:.4,clearcoat:.25,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));this.mesh.receiveShadow=true;this.mesh.renderOrder=3;this.k=''}
 set(o,w,s){const key=[o,w,s].map(v=>v.toFixed(3)).join();if(key===this.k)return;this.k=key;const x=this.x,W=this.c.width,H=this.c.height;x.clearRect(0,0,W,H);x.save();x.translate(W/2,H*.40);const lip=this.o.lip;
  const hw=W*.27*(1+.30*w)*(1-.10*o)*(1+.12*Math.max(0,s)),cy=-s*H*.10,top=s*H*.04-o*H*.05*(1-s*.4),dep=o*H*.62*(1-.18*Math.max(0,w))+Math.max(0,s)*H*.12;
  const line=()=>{x.lineCap='round';x.lineJoin='round'};line();
  if(o<.07){if(lip){x.strokeStyle=lip;x.lineWidth=W*.075;x.beginPath();x.moveTo(-hw*.8,cy);x.quadraticCurveTo(0,s*H*.22,hw*.8,cy);x.stroke()}x.strokeStyle=BROWN;x.lineWidth=W*(lip?.014:.026);x.beginPath();x.moveTo(-hw,cy);x.quadraticCurveTo(0,s*H*.24,hw,cy);x.stroke();
   if(!lip&&s>.2)for(const q of[-1,1]){x.beginPath();x.moveTo(q*hw-q*W*.018,cy-W*.022);x.lineTo(q*hw+q*W*.014,cy+W*.012);x.stroke()}x.restore();this.t.needsUpdate=true;return}
  const path=()=>{x.beginPath();x.moveTo(-hw,cy);x.bezierCurveTo(-hw*.45,cy+top-H*.03*o,hw*.45,cy+top-H*.03*o,hw,cy);x.bezierCurveTo(hw*.98,cy+dep*.95,hw*.5,cy+dep*1.28,0,cy+dep*1.28);x.bezierCurveTo(-hw*.5,cy+dep*1.28,-hw*.98,cy+dep*.95,-hw,cy);x.closePath()};
  path();if(lip){x.strokeStyle=lip;x.lineWidth=W*.062;x.stroke()}const g=x.createLinearGradient(0,cy,0,cy+dep*1.2);g.addColorStop(0,'#3a0a18');g.addColorStop(1,'#8c1f35');x.fillStyle=g;x.fill();
  x.save();path();x.clip();const tg=x.createRadialGradient(0,cy+dep*1.05,4,0,cy+dep*1.15,hw*.8);tg.addColorStop(0,'#ff8f9c');tg.addColorStop(1,'#e2506a');x.fillStyle=tg;x.beginPath();x.ellipse(0,cy+dep*1.32,hw*.68,dep*.55,0,0,TAU);x.fill();
  x.fillStyle='#fffdfb';x.beginPath();const th=Math.min(dep*.34,H*.15);x.moveTo(-hw,cy-H*.2);x.lineTo(hw,cy-H*.2);x.lineTo(hw*.93,cy+th*.55);x.quadraticCurveTo(0,cy+top*.6+th*1.35,-hw*.93,cy+th*.55);x.fill();x.restore();
  if(!lip){path();x.strokeStyle=BROWN;x.lineWidth=W*.02;x.stroke()}x.restore();this.t.needsUpdate=true}}
/* ---------- hands & shoes ---------- */
export class Hand{constructor(side,mat,cuff,k=1){const g=this.g=new T.Group();this.k=k;const h=new T.Group();h.scale.setScalar(k);g.add(h);this.side=side;
  mesh(sph(.125,28,20),mat,[0,.10,0],h,{s:[1,1.05,.68]});if(cuff)mesh(new T.TorusGeometry(.078,.036,14,28),cuff,[0,-.015,0],h,{r:[PI/2,0,0]});
  const cap=l=>new T.CapsuleGeometry(.043,l,6,14);this.f=[];
  for(let i=0;i<3;i++){const a=new T.Group();a.position.set((i-1)*.082*side,.185-(i==1?0:.012),0);h.add(a);mesh(cap(.06),mat,[0,.045,0],a);const b=new T.Group();b.position.y=.085;a.add(b);mesh(cap(.05),mat,[0,.035,0],b);this.f.push([a,b,(i-1)*side])}
  const a=new T.Group();a.position.set(-.10*side,.07,.02);h.add(a);mesh(new T.CapsuleGeometry(.046,.07,6,14),mat,[0,.05,0],a);this.th=a}
 res(n){if(n&&n.a!==undefined){const A=this.res(n.a),B=this.res(n.b);return A.map((v,i)=>lerp(v,B[i],n.u))}return{open:[.12,.1,.12,1,.95,0],fist:[1.65,1.65,1.65,.15,.5,1],thumb:[1.65,1.65,1.65,.12,.02,0],point:[0,1.65,1.65,.2,.5,0],peace:[0,0,1.65,.9,.4,0],relax:[.55,.6,.65,.5,.7,0]}[n]||[.2,.2,.2,.8,.8,0]}
 pose(n){const P=this.res(n);
  this.f.forEach(([a,b,s],i)=>{a.rotation.set(P[i]*.95,0,-s*.3*P[3]);b.rotation.set(P[i]*1.0,0,0)});this.th.rotation.set(.9*P[5],0,this.side*P[4])}}
function shoe(main,sole,acc){const g=new T.Group();const u=sph(1,32,24);const p=u.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i),z=p.getZ(i);if(y<-.35)y=-.35+(y+.35)*.12;const f=ss(-1,.3,-z);y*=1+.25*f*(y>0);p.setXYZ(i,p.getX(i)*(1+.12*ss(-.2,.8,z)),y,z)}u.computeVertexNormals();
  mesh(u,main,[0,.075,.07],g,{s:[.115,.125,.19]});mesh(u.clone(),sole,[0,.035,.07],g,{s:[.128,.07,.205]});mesh(new T.TorusGeometry(.075,.028,12,24),acc,[0,.155,-.0],g,{r:[PI/2,0,0]});for(let i=0;i<2;i++)mesh(new T.CapsuleGeometry(.011,.09,4,8),sole,[0,.172-i*.03,.10+i*.045],g,{r:[0,0,PI/2],cast:false});return g}
/* ---------- base biped ---------- */
class Biped{constructor(o){this.o=o;this.root=new T.Group();this.body=new T.Group();this.root.add(this.body);this.face=new T.Group();
  this.armM=o.armM;this.arms=[-1,1].map(s=>{const t=new Tube(o.armM,24,16);this.root.add(t.mesh);const h=new Hand(s,o.gloveM,o.cuffM,o.hand||1);this.root.add(h.g);return{t,h,s}});
  this.legs=[-1,1].map(s=>{const t=new Tube(o.legM||o.armM,18,16);this.root.add(t.mesh);const h=shoe(...o.shoe);h.scale.setScalar(o.foot||1.25);this.root.add(h);return{t,h,s}})}
 mkFace(f){const o=this.o;this.eyes=[-1,1].map(s=>{const e=new Eye({...f.eye,side:s});e.g.position.set(s*f.ex,f.ey,this.surf(s*f.ex,f.ey)+(f.ez??-.02));e.g.rotation.set(f.erx||0,s*(f.ery||.0),0);this.face.add(e.g);return e});
  this.brows=[-1,1].map(s=>{const b=new Tube(f.browM,14,12);b.mesh.castShadow=false;this.face.add(b.mesh);return b});this.f=f;this.mouth=new Mouth((x,y)=>this.surf(x,y),f.mw,f.mh,f.my,f.mo);this.face.add(this.mouth.mesh);this.body.add(this.face)}
 bendP(p,rot){const b=this._b||0,H=this.o.H,y=p.y,k=b/H,a=k*clamp(y,0,H*1.4);let sx,sy;if(Math.abs(b)<1e-4||y<0){sx=0;sy=y}else{sx=(1-Math.cos(a))/k;sy=Math.sin(a)/k}
  const q=V(sx+p.x*Math.cos(a),sy-p.x*Math.sin(a),p.z);if(rot)rot.a=-a;return q}
 deform(m){const g=m.geometry;if(!g.userData.r){g.userData.r=g.attributes.position.array.slice();g.userData.n=g.attributes.normal.array.slice();m.frustumCulled=false}if(this._b===g.userData.b)return;g.userData.b=this._b;const r=g.userData.r,n=g.userData.n,P=g.attributes.position,N=g.attributes.normal,p=V(),o={};for(let i=0;i<P.count;i++){p.set(r[i*3],r[i*3+1],r[i*3+2]);const q=this.bendP(p,o),c=Math.cos(o.a),s=Math.sin(o.a);P.setXYZ(i,q.x,q.y,q.z);N.setXYZ(i,n[i*3]*c-n[i*3+1]*s,n[i*3]*s+n[i*3+1]*c,n[i*3+2])}P.needsUpdate=N.needsUpdate=true}
 attach(obj,y){const o={},q=this.bendP(V(0,y,0),o);obj.position.set(q.x,q.y,0);obj.rotation.z=o.a}
 pose(p,t){const o=this.o,R=this.root;R.position.set(...(p.pos||[0,0,0]));R.rotation.y=p.ry||0;R.scale.setScalar(p.sc||1);const sq=p.squash??1,br=1+.008*Math.sin(t*3.1);
  this._b=p.bend||0;this.deformers.forEach(m=>this.deform(m));this.attachAll();
  const B=this.body;B.position.set(p.sway||0,o.leg*Math.min(1,sq*.5+.5)+(p.lift||0),p.fwd||0);B.scale.set(Math.pow(sq,-.55),sq*br,Math.pow(sq,-.55));B.rotation.set(p.pitch||0,p.twist||0,p.tilt||0,'YXZ');B.updateMatrix();
  // eyes
  const e=p.eye||{};let op=e.open??1;const bl=(()=>{const T0=2.7,i=Math.floor((t+o.seed)/T0),f=(t+o.seed)-i*T0,c=1.1+((i*7.3+o.seed*3)%1)*.8;return f>c&&f<c+.2?Math.abs((f-c)/.1-1):1})();if(!e.nob)op=Math.min(op,op*bl);
  this.eyes.forEach((q,i)=>q.set((i==0?(e.l??1):(e.r??1))*op,e.gx||0,e.gy||0,e.sq??.0));
  const f=this.f,b=p.brow||{};this.brows.forEach((q,i)=>{const s=i?1:-1,bx=s*f.ex,by=f.by+(b.up||0)*.09+(i?(b.r||0):(b.l||0))*.09,w=f.bw;const pts=[-1,0,1].map(u=>{const X=bx+u*w*s,Y=by+(u*u?-.035:0.012)+(u*(b.ang||0))*-.075;return V(X,Y,this.surf(X,Y)+.05)});q.set(pts,u=>f.br*(.55+.45*Math.sin(PI*clamp(u*.9+.12))))});
  const m=p.mouth||{};this.mouth.set(m.o||0,m.w||0,m.s??.7);
  // limbs
  const bm=B.matrix;const A=o.arm;this.arms.forEach((a,i)=>{const s=a.s,S=this.bendP(V(s*A.x,A.y,A.z||0)).applyMatrix4(bm);let d=i?p.hr:p.hl;const def=[s*(A.x+.42),A.y-.42+.02*Math.sin(t*3+i),.12];d=d||def;let H=V(...d);if(!p.absHands)H.add(V(B.position.x,B.position.y-o.leg,0));
   const D=H.clone().sub(S),l=D.length(),Lm=A.len;if(l>Lm*.985){D.multiplyScalar(Lm*.985/l);H=S.clone().add(D)}const L2=D.length(),h=Math.sqrt(Math.max(0,Lm*Lm-L2*L2))*.42;const el=(i?p.er:p.el)||[s*.9,-.6,-.15];const bd=V(...el);bd.sub(D.clone().normalize().multiplyScalar(bd.dot(D.clone().normalize()))).normalize();
   const E=S.clone().add(H).multiplyScalar(.5).add(bd.multiplyScalar(h));const inn=S.clone().add(V(-s*.08,0,0));a.t.set([inn,S.clone().lerp(E,.45).add(bd.clone().multiplyScalar(.25*h)),E,H.clone().lerp(E,.45).add(bd.clone().multiplyScalar(.25*h)),H],A.r);
   a.h.g.position.copy(H);const dir=H.clone().sub(E).normalize();const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir);const r=(i?p.hrr:p.hlr);a.h.g.quaternion.copy(q);if(r){const w=(i?p.hrw:p.hlw)??1;a.h.g.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(...r)),w)}a.h.pose((i?p.handR:p.handL)||'relax')});
  this.legs.forEach((g,i)=>{const s=g.s,S=this.bendP(V(s*o.hip,o.hy??.03,0)).applyMatrix4(bm);const d=(i?p.fr:p.fl)||[s*(o.hip+.05),0,.02];const F=V(...d);F.y=Math.max(F.y,((p.lift||0)-.2)*1.05+(i?.06:0)*ss(.2,.5,p.lift||0));const rot=(i?p.frr:p.flr)||[0,s*.25,0];g.h.position.copy(F);g.h.rotation.set(...rot);const an=V(0,.17*(o.foot||1.25),0).applyEuler(g.h.rotation).add(F);const mid=S.clone().add(an).multiplyScalar(.5);const l=S.distanceTo(an),h=Math.sqrt(Math.max(0,o.leg*o.leg*1.05-l*l))*.4;mid.add(V(s*.25*h,0,h));g.t.set([S.clone().add(V(0,.06,0)),S,mid,an],o.lr)});
  this.extra&&this.extra(p,t)}}
const blush=(c,px,py,r,cl)=>{const x=c.getContext('2d'),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,cl);g.addColorStop(1,cl.slice(0,7)+'00');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)};
/* ---------- shampoo ---------- */
const PURP='#7a45dd';
function pump(P,s=1){const g=new T.Group();const c1=new T.CylinderGeometry(.262,.268,.30,96,1);{const p=c1.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>.2){const a=Math.atan2(z,x),k=1+.018*Math.sign(Math.sin(a*24));p.setX(i,x*k);p.setZ(i,z*k)}}c1.computeVertexNormals()}
  mesh(c1,P,[0,.17,0],g);mesh(new T.CylinderGeometry(.235,.262,.05,64),P,[0,.345,0],g);mesh(new T.CylinderGeometry(.13,.14,.10,48),P,[0,.40,0],g);mesh(new T.CylinderGeometry(.115,.12,.36,48),P,[0,.55,0],g);
  // head: swept paddle with spout to the left
  const h=new Tube(P,40,28);h.set([V(.31,.745,0),V(.2,.765,0),V(.08,.778,0),V(-.12,.785,0),V(-.36,.775,.0),V(-.5,.735,0),V(-.575,.665,0)],u=>(u<.1?.103*Math.sqrt(1-(1-u/.1)**2)+.001:.103*(1-ss(.3,1,u)*.5)));h.mesh.scale.set(1,1,1.35);g.add(h.mesh);mesh(new T.CylinderGeometry(.13,.115,.10,40),P,[0,.715,0],g);mesh(new T.CircleGeometry(.036,20),new T.MeshBasicMaterial({color:'#2b1457'}),[-.588,.652,0],g,{r:[0,-PI/2-.0,0]});return g}
const lathe=(pts,seg=96)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg);g.rotateY(PI);return g};
const bodyUV=(g,H)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setY(i,p.getY(i)/H)};
function profile(R,H,sh,nk){const a=[[0,0],[R*.8,0],[R*.9,.012],[R*.965,.045],[R*.993,.09],[R,.15]];for(let i=1;i<=10;i++)a.push([R,lerp(.15,sh-.06,i/10)]);a.push([R*.99,sh-.02],[R*.955,sh+.025]);for(let i=1;i<=6;i++){const u=i/6;a.push([lerp(R*.955,nk*1.06,u),lerp(sh+.025,H-.05,u**1.08)])}a.push([nk,H-.02],[nk,H]);return a}
export class Shampoo extends Biped{constructor(){const P=M(PURP,{roughness:.28,clearcoat:.7});const W=M('#ffffff',{roughness:.55,clearcoat:.1,sheen:.5});
  super({H:1.9,leg:.46,hip:.24,lr:.078,arm:{x:.53,y:.92,len:1.02,r:.066},armM:P,gloveM:W,cuffM:P,shoe:[P,W,M('#5a2bb8')],seed:1.3,hand:1.12});
  const lc=L.shampooLabel(4096,2250,'char');[[-1],[1]].forEach(([s])=>blush(lc,2048+s*455,2250*(1-1.10/1.9),190,'#ff9ec480'));
  const g=lathe(profile(.55,1.9,1.52,.26));bodyUV(g,1.9);const m=mesh(g,new T.MeshPhysicalMaterial({map:tex(lc),roughness:.32,clearcoat:.6,clearcoatRoughness:.15}),0,this.body);this.deformers=[m];
  this.pump=pump(P);this.body.add(this.pump);
  this.mkFace({eye:{r:.205,toe:.12,lid:'#b295f2',c1:'#3a1a6e',c2:'#9b63f0',lash:1,iris:.72},ex:.205,ey:0,erx:-.03,ery:.18,by:.335,bw:.13,br:.036,browM:M('#4b2598',{roughness:.5}),mw:.60,mh:.36,my:-.315});this.face.position.y=1.31;
  // cape
  const nx=22,ny=18;this.cn=[nx,ny];const cg=new T.PlaneGeometry(1,1,nx,ny);this.cape=new T.Mesh(cg,new T.MeshPhysicalMaterial({color:'#6a35d6',roughness:.45,sheen:1,sheenColor:col('#c9a8ff'),sheenRoughness:.4,side:T.DoubleSide}));this.cape.castShadow=this.cape.receiveShadow=true;this.cape.frustumCulled=false;this.root.add(this.cape)}
 surf(x){return Math.sqrt(Math.max(0,.55*.55-x*x))}
 attachAll(){this.attach(this.pump,1.88);this.attach(this.face,1.31)}
 extra(p,t){const [nx,ny]=this.cn,P=this.cape.geometry.attributes.position,B=this.body.matrix,w=p.wind??.35,lag=p.lag||[0,0,0];let k=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,a=lerp(PI*.56,PI*1.44,u),fl=1+v*(.34+.35*w);const r=.585;let q=V(Math.sin(a)*r*fl*(1+v*.12),1.50-v*1.38,Math.cos(a)*r*fl-v*(.18+w*.35));q.y+=.05*Math.cos((u-.5)*TAU)*0;
   const wv=v*(.05+.09*w);q.z+=wv*Math.sin(u*11+t*5.2-v*4);q.x+=wv*.8*Math.sin(v*6-t*4.3+u*3);q.y+=v*v*w*.42;q=this.bendP(q).applyMatrix4(B);q.x+=lag[0]*v*v;q.y+=lag[1]*v*v;q.z+=lag[2]*v*v;q.y=Math.max(q.y,.03);P.setXYZ(k++,q.x,q.y,q.z)}P.needsUpdate=true;this.cape.geometry.computeVertexNormals()}}
/* ---------- rice tube ---------- */
function tubeGeo(H,w,d,n,seg=96,rows=48,y0=0){const pos=[],uv=[],ix=[];for(let j=0;j<=rows;j++){const v=j/rows,y=y0+v*H,W=w(v),D=d(v),ring=[],e=2/n;let len=[0];for(let i=0;i<=seg;i++){const a=-PI+i/seg*TAU,s=Math.sin(a),c=Math.cos(a);ring.push([W*Math.sign(s)*Math.abs(s)**e,D*Math.sign(c)*Math.abs(c)**e]);if(i)len.push(len[i-1]+Math.hypot(ring[i][0]-ring[i-1][0],ring[i][1]-ring[i-1][1]))}
   for(let i=0;i<=seg;i++){pos.push(ring[i][0],y,ring[i][1]);uv.push(len[i]/len[seg],v);if(i<seg&&j<rows){const k=j*(seg+1)+i;ix.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(seg+1),b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z);N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g}
const PEACH='#eab08c';
function riceParts(k){ // k: {H,wb,wt,db,capH,label canvas}
  const g=new T.Group(),w=v=>lerp(k.wb,k.wt,v**.9),d=v=>k.db*(1-v**1.7)**.85+.022;const lm=new T.MeshPhysicalMaterial({map:tex(k.c),roughness:.34,clearcoat:.55,clearcoatRoughness:.2});
  const b=mesh(tubeGeo(k.H,w,d,2.25),lm,0,g);const cr=tubeGeo(k.H*.085,()=>k.wt*1.0,()=>.05,6,400,2,k.H*.985);{const p=cr.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*(1+.30*Math.sign(Math.sin(p.getX(i)*170/k.wt*.6))))}cr.computeVertexNormals();const cm=mesh(cr,M('#f1ebe8',{roughness:.4}),0,g);
  const P=M(PEACH,{roughness:.36,clearcoat:.4});const c=mesh(tubeGeo(k.capH,v=>k.wb*lerp(.93,.985,ss(0,.12,v)),v=>(k.db+.02)*lerp(.9,.99,ss(0,.12,v)),2.25,96,24,-k.capH+.012),P,0,g);const bt=mesh(tubeGeo(.001,()=>k.wb*.93,()=>k.db*.92,2.25,64,1),P,[0,-k.capH-.012,0],g);
  const seam=mesh(tubeGeo(.008,()=>k.wb*.988,()=>k.db+.024,2.25,96,1,-k.capH*.66),M('#b97f5e'),0,g,{cast:false});const nt=cv(256,128),x=nt.getContext('2d');const gr=x.createLinearGradient(0,10,0,120);gr.addColorStop(0,'rgba(120,66,40,.75)');gr.addColorStop(1,'rgba(196,132,98,.35)');x.fillStyle=gr;x.beginPath();x.ellipse(128,120,118,104,0,PI,TAU);x.fill();const n=mesh(new T.PlaneGeometry(k.wb*.8,k.capH*.36),new T.MeshStandardMaterial({map:tex(nt),transparent:true,roughness:.5}),[0,-k.capH*.46,k.db+.024],g,{cast:false});
  return{g,def:[b,cm,c,seam],w,d}}
export class Rice extends Biped{constructor(){const P=M(PEACH,{roughness:.33,clearcoat:.6});const W=M('#ffffff',{roughness:.55,clearcoat:.1,sheen:.5});
  super({H:1.72,leg:.78,hip:.2,lr:.074,arm:{x:.50,y:.74,len:.98,r:.062,z:.05},armM:P,gloveM:W,cuffM:P,shoe:[P,W,M('#d48c62')],seed:2.6,hand:1.08});
  const lc=L.riceLabel(3400,2400,'char');[[-1],[1]].forEach(([s])=>blush(lc,1700+s*520,2400*(1-1.0/1.72),200,'#ff8f8f99'));
  const r=this.rp=riceParts({H:1.72,wb:.45,wt:.66,db:.36,capH:.36,c:lc});this.body.add(r.g);this.deformers=r.def;
  this.mkFace({eye:{r:.2,toe:.07,lid:'#f7d3bb',c1:'#5a2a12',c2:'#c9803c',lash:2,iris:.74,rim:1.05},ex:.215,ey:0,erx:-.2,ery:.1,by:.325,bw:.1,br:.026,browM:M('#8a4a28',{roughness:.5}),mw:.60,mh:.35,my:-.30,ez:-.05});this.face.position.y=1.20;
  // rice sprig tucked at the top
  const s=this.sprig=new T.Group();const gm=M('#f0b95c',{roughness:.4}),st=new Tube(M('#8fae3e'),16,8);const pts=[V(0,0,0),V(.05,.16,.02),V(.16,.30,.04),V(.32,.36,.05)];st.set(pts,.014);s.add(st.mesh);const cu=new T.CatmullRomCurve3(pts);for(let i=0;i<11;i++){const u=.38+i*.06,q=cu.getPoint(Math.min(1,u)),tn=cu.getTangent(Math.min(1,u));const m=mesh(sph(.05,14,10),gm,[q.x,q.y,q.z],s,{s:[.42,1.15,.42]});m.rotation.z=Math.atan2(tn.y,tn.x)-PI/2+(i%2?.5:-.5);m.position.add(V(Math.cos(m.rotation.z+PI/2)*.04,Math.sin(m.rotation.z+PI/2)*.04,0))}s.scale.setScalar(1.15);this.sh=new T.Group();s.position.set(.36,.0,.03);this.sh.add(s);this.body.add(this.sh)}
 surf(x,y){const Y=(y+1.20)/1.72,w=this.rp.w(clamp(Y)),d=this.rp.d(clamp(Y));return d*Math.pow(Math.max(0,1-Math.pow(Math.min(1,Math.abs(x/w)),2.25)),1/2.25)}
 attachAll(){this.attach(this.face,1.20);this.attach(this.sh,1.80)}
 extra(p,t){this.sprig.rotation.z=.12*Math.sin(t*4.3)+(p.lag?p.lag[0]*-.4:0)}}
/* ---------- mascot ---------- */
export class Mascot extends Biped{constructor(){const Y=M('#e6ff1f',{roughness:.3,clearcoat:.7,emissive:'#d8f000',emissiveIntensity:.30});const B=M('#0a84ff',{roughness:.3,clearcoat:.7});const W=M('#ffffff',{roughness:.55,clearcoat:.1,sheen:.5});
  super({H:1.7,leg:.5,hip:.26,hy:.2,lr:.082,arm:{x:.72,y:.72,len:1.0,r:.07},armM:B,gloveM:W,cuffM:Y,shoe:[B,W,Y],seed:.4,hand:1.2,foot:1.35});
  const seg=240,rows=40,pos=[],ix=[];const N=10;const rad=a=>.80+.085*Math.cos(N*a)+.02*Math.cos(2*N*a);const cy=.84;for(const sd of[1,-1]){const o=pos.length/3;for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){const rh=Math.sin(j/rows*PI/2),a=i/seg*TAU,rr=lerp(.80,rad(a),rh**4)*rh;const z=.46*Math.pow(Math.max(0,1-rh**2.6),.5);pos.push(Math.sin(a)*rr,cy+Math.cos(a)*rr,sd*z);if(i<seg&&j<rows){const k=o+j*(seg+1)+i;sd<0?ix.push(k,k+seg+1,k+1,k+1,k+seg+1,k+seg+2):ix.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const m=mesh(g,Y,0,this.body);this.deformers=[m];
  this.mkFace({eye:{r:.225,toe:.08,lid:'#c8e000',c1:'#0a3a8c',c2:'#2aa2ff',lash:1,iris:.62},ex:.215,ey:.08,erx:-.02,ery:.12,by:.44,bw:.13,br:.036,browM:B,mw:.95,mh:.66,my:-.36,ez:-.05});this.face.position.y=.96;
  const h=this.hat=new T.Group();const c=cv(256,256),x=c.getContext('2d');['#0a84ff','#ffffff'].forEach((q,i)=>{x.fillStyle=q;for(let k=i;k<8;k+=2)x.fillRect(0,k*32,256,32)});const cone=mesh(new T.ConeGeometry(.24,.52,48),new T.MeshPhysicalMaterial({map:tex(c),roughness:.4,clearcoat:.4}),[0,.26,0],h);mesh(new T.TorusGeometry(.235,.035,12,40),M('#a6f00a'),[0,.01,0],h,{r:[PI/2,0,0]});const pm=M('#a6f00a',{roughness:.9,clearcoat:0});for(let i=0;i<26;i++){const r=rng(i+9),a=r()*TAU,b=Math.acos(2*r()-1);mesh(sph(.04,10,8),pm,[Math.sin(b)*Math.cos(a)*.05,.53+Math.cos(b)*.05,Math.sin(b)*Math.sin(a)*.05],h)}h.rotation.z=-.2;this.hh=new T.Group();h.position.set(.12,-.04,.02);this.hh.add(h);this.body.add(this.hh)}
 surf(x,y){const yy=(y+.96-.84),r=Math.min(1,Math.hypot(x,yy)/.8);return .46*Math.pow(Math.max(0,1-r**2.6),.5)}
 attachAll(){this.attach(this.face,.96);this.attach(this.hh,1.66)}}
/* ---------- real products (no face) ---------- */
export function realShampoo(){const g=new T.Group(),H=2.9,R=.45;const lg=lathe(profile(R,H,H*.90,.235));bodyUV(lg,H);mesh(lg,new T.MeshPhysicalMaterial({map:tex(L.shampooLabel(4096,4172,'real')),roughness:.32,clearcoat:.6,clearcoatRoughness:.15}),0,g);const p=pump(M(PURP,{roughness:.28,clearcoat:.7}));p.position.y=H-.02;p.scale.setScalar(.92);g.add(p);return g}
export function realRice(){const r=riceParts({H:1.98,wb:.355,wt:.49,db:.28,capH:.46,c:L.riceLabel(3400,3886,'real')});const g=new T.Group();r.g.position.y=.475;g.add(r.g);return g}
/* ---------- girl ---------- */
export class Girl{constructor(){const S=new T.MeshPhysicalMaterial({color:'#e8ab84',roughness:.5,sheen:.8,sheenColor:col('#ff9d80'),sheenRoughness:.5,clearcoat:.12,clearcoatRoughness:.5,emissive:'#7a2e18',emissiveIntensity:.2});this.S=S;const R=this.root=new T.Group(),h=this.head=new T.Group();R.add(h);
  const g=sph(1,72,56),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const q=this.shape(x,y,z);p.setXYZ(i,...q)}g.computeVertexNormals();mesh(g,S,0,h);
  for(const s of[-1,1])mesh(sph(.17,20,16),S,[s*.90,-.08,-.05],h,{s:[.45,1,.7]});
  mesh(sph(.095,24,18),S,[0,-.22,.975],h,{s:[.95,.75,.85]});
  const LM=S.clone();LM.side=T.DoubleSide;this.eyes=[-1,1].map(s=>{const e=new Eye({r:.262,toe:.12,lidM:LM,lid:'#cf8f6a',c1:'#2a1208',c2:'#7a4420',lash:2,iris:.78,side:s,rim:0,sc:[1.06,1.10,.56]});e.g.position.set(s*.375,.02,.735);e.g.rotation.set(-.03,s*.3,0);h.add(e.g);return e});
  const bm=new T.MeshStandardMaterial({color:'#24130f',roughness:.7});this.brows=[-1,1].map(()=>{const b=new Tube(bm,16,10);h.add(b.mesh);return b});
  this.mouth=new Mouth((x,y)=>this.front(x,y),.62,.46,-.50,{lip:'#c9445a'});h.add(this.mouth.mesh);
  for(const s of[-1,1]){const c=cv(128,128);blush(c,64,64,62,'#ff5f5f66');const pg=new T.PlaneGeometry(.5,.42,12,10),q=pg.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i)+s*.52,Y=q.getY(i)-.28;q.setXYZ(i,X,Y,this.front(X,Y)+.008)}pg.computeVertexNormals();const m=mesh(pg,new T.MeshStandardMaterial({map:tex(c),transparent:true,depthWrite:false,roughness:.6}),0,h,{cast:false})}
  // hair
  const H=this.H=new T.MeshPhysicalMaterial({color:'#2a1512',roughness:.36,clearcoat:.35,clearcoatRoughness:.35,sheen:.6,sheenColor:col('#a5583a'),sheenRoughness:.35,bumpMap:hairTex(false),bumpScale:2.2});const H2=H.clone();H2.bumpMap=hairTex(true);H2.bumpMap.repeat.set(3,1);
  const cg=sph(1,64,48),cp=cg.attributes.position;for(let i=0;i<cp.count;i++){let x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i);let k=1.10;const line=.80-.75*Math.abs(x)**1.6; if(z>.0&&y<line+.0){k=1.10-.26*ss(0,.14,line-y)*ss(0,.25,z)}const q=this.shape(x,y,z);cp.setXYZ(i,q[0]*k,q[1]*k+.02,q[2]*k-(z>0?.02:0.04))}cg.computeVertexNormals();mesh(cg,H2,0,h);
  this.locks=[];const r=rng(11);const add=(a,side,o)=>{const t=new Tube(H,40,12);h.add(t.mesh);this.locks.push({t,...o})};
  for(const s of[-1,1])for(let i=0;i<19;i++){const f=i/18;add(0,s,{s,f,ph:r()*6,len:2.0+r()*.5,w:.10+r()*.045,j:(r()-.5)*.1})}
  for(let i=0;i<9;i++)add(0,0,{s:0,f:i/8,ph:r()*6,len:2.2+r()*.4,w:.19,j:0});
  // neck + robe
  const n=this.neck=mesh(new T.CylinderGeometry(.25,.33,.8,40),S,[0,-1.25,-.1],R);const rb=new T.MeshPhysicalMaterial({color:'#f4efff',roughness:.85,sheen:1,sheenColor:col('#cbb6ff'),sheenRoughness:.6});const tg=lathe([[.36,.10],[.52,.10],[.62,.02],[.95,-.16],[1.28,-.42],[1.42,-.8],[1.40,-1.6],[1.36,-2.4]]);mesh(tg,rb,[0,-1.45,-.12],R,{s:[1,1,.68]});
  mesh(sph(.62,32,24),S,[0,-1.86,.0],R,{s:[1,.75,.72]});mesh(new T.CircleGeometry(1.36,40),rb,[0,-3.8,-.12],R,{r:[PI/2,0,0],s:[1,.68,1]});const lp=new Tube(M('#c4adf5',{roughness:.8,clearcoat:0,sheen:1}),40,14);lp.set([V(-.30,-1.25,-.5),V(-.46,-1.36,-.05),V(-.36,-1.62,.44),V(-.05,-2.15,.80),V(.15,-2.6,.86)],.105);R.add(lp.mesh);const l2=new Tube(lp.mesh.material,40,14);l2.set([V(.30,-1.25,-.5),V(.46,-1.36,-.05),V(.36,-1.62,.42),V(.05,-2.1,.76),V(-.15,-2.6,.82)],.105);R.add(l2.mesh);
  this.arm=new Tube(rb,24,18);R.add(this.arm.mesh);this.fore=new Tube(S,12,16);R.add(this.fore.mesh);this.hand=new Hand(1,S,null,1.75);R.add(this.hand.g)}
 shape(x,y,z){const j=ss(-.1,-1,y);let X=x*.93*(1-.20*j),Y=y*1.04,Z=z*.92*(1-.10*j)+j*.06;if(z>0)Z*=1+.05*ss(.2,-.4,Math.abs(y+.3)-.3);return[X,Y,Z]}
 front(x,y){const Y=y/1.04,j=ss(-.1,-1,Y),X=x/(.93*(1-.20*j));const z=Math.sqrt(Math.max(0,1-X*X-Y*Y));return (z*.92*(1-.10*j)+j*.06)*(1+.05*ss(.2,-.4,Math.abs(Y+.3)-.3))}
 pose(p,t){const R=this.root,h=this.head;h.rotation.set(p.pitch||0,p.yaw||0,p.tilt||0,'YXZ');h.position.y=.012*Math.sin(t*2.6);let op=p.open??1;const f=(t+.4)%2.9;if(f>2.2&&f<2.4)op*=Math.abs((f-2.2)/.1-1);
  this.eyes.forEach(e=>e.set(op,p.gx||0,p.gy||0,p.sq||0));this.brows.forEach((b,i)=>{const s=i?1:-1;b.set([-1,0,1].map(u=>{const X=s*(.38+u*.2),Y=.43+(p.bup||0)*.1+(u*u?-.04:.015)+(p.bang||0)*-u*.075;return V(X,Y,this.front(X,Y)+.03)}),u=>.036*(.45+.55*Math.sin(PI*clamp(u*.8+.15))))});
  this.mouth.set(p.o||0,p.w||0,p.s??0);
  for(const l of this.locks){const pts=[];const sw=.05*Math.sin(t*1.9+l.ph);if(l.s){const a=lerp(.05,PI*.80,l.f),x0=l.s*(.06+.12*l.f);for(let i=0;i<=8;i++){const v=i/8;let q;if(v<.42){const e=v/.42*PI*.54;const nx=l.s*Math.sin(e+.10)*1.02,ny=Math.cos(e+.1)*1.12;const z=lerp(.52,-.85,l.f)*Math.sin(Math.max(.25,e+.25))*(1-.12*Math.sin(e));q=V(nx*(1-.05*l.f),ny,z*.9)}else{const u=(v-.42)/.58;const z0=lerp(.46,-.75,l.f);q=V(l.s*(1.02+.10*Math.sin(u*6.5+l.ph*.4)-.10*u+l.j+sw*u),-.14-u*l.len,z0+.13*Math.cos(u*6.5+l.ph)+(l.f<.3?.0:0)-.1*u)}pts.push(q)}l.t.set(pts,u=>l.w*(.35+.75*ss(0,.35,u))*(1-ss(.72,1,u)*.93))}
   else{const x=lerp(-.75,.75,l.f);for(let i=0;i<=6;i++){const v=i/6;pts.push(V(x*(1+.12*v)+.07*Math.sin(v*6+l.ph)+sw*v,.55-v*l.len*1.15,-.92-.42*ss(0,.5,v)+.06*Math.cos(v*7+l.ph)))}l.t.set(pts,u=>l.w*(.6+.5*Math.sin(PI*clamp(u*.8+.1)))*(1-ss(.8,1,u)*.9))}}
  const H=V(...(p.hand||[1.15,-1.9,1.0]));const E=V(1.65,-2.65,.55);this.arm.set([V(1.05,-1.95,-.1),V(1.45,-2.35,.2),E,E.clone().lerp(H,.42)],u=>lerp(.36,.30,u));this.fore.set([E.clone().lerp(H,.3),E.clone().lerp(H,.65),H],.15);this.hand.g.position.copy(H);this.hand.g.rotation.set(...(p.hrot||[0,-.6,.5]));this.hand.pose(p.hp||'relax')}}
