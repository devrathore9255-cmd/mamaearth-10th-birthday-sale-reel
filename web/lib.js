import * as T from 'three';
export {T};
export const PI=Math.PI, TAU=PI*2;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const lin=(a,b,x)=>clamp((x-a)/(b-a));
export const outBack=(x,s=1.7)=>{x=clamp(x);return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2)};
export const outCubic=x=>1-Math.pow(1-clamp(x),3), inCubic=x=>Math.pow(clamp(x),3);
export const spring=(x,f=3,d=5)=>x<=0?0:1-Math.exp(-d*x)*Math.cos(TAU*f*x);      // 0 -> 1 with overshoot
export const wob=(x,f=4,d=6)=>x<=0?0:Math.exp(-d*x)*Math.sin(TAU*f*x);            // decaying wobble
export const keys=(t,ks)=>{ if(t<=ks[0][0])return ks[0][1]; for(let i=1;i<ks.length;i++) if(t<=ks[i][0]){const a=ks[i-1],b=ks[i],u=ss(a[0],b[0],t);return Array.isArray(a[1])?a[1].map((v,j)=>lerp(v,b[1][j],u)):lerp(a[1],b[1],u)} return ks[ks.length-1][1]};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const col=c=>new T.Color(c);
export const M=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.35,clearcoat:.5,clearcoatRoughness:.2,...o});
export const mesh=(g,m,p,parent,o={})=>{const x=new T.Mesh(g,m);if(p)x.position.set(...p);x.castShadow=o.cast??true;x.receiveShadow=o.recv??true;if(o.s)x.scale.set(...o.s);if(o.r)x.rotation.set(...o.r);parent&&parent.add(x);return x};
export const sph=(r=1,a=40,b=28)=>new T.SphereGeometry(r,a,b);
export function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function tex(c,srgb=true){const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=16;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
// dynamic tube through points
export class Tube{ constructor(mat,seg=26,rad=14){this.seg=seg;this.rad=rad;const g=this.g=new T.BufferGeometry(),n=(seg+1)*(rad+1);
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));
   const uv=new Float32Array(n*2),ix=[];for(let i=0;i<=seg;i++)for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;uv[k*2]=i/seg;uv[k*2+1]=j/rad;if(i<seg&&j<rad)ix.push(k,k+1,k+rad+1,k+1,k+rad+2,k+rad+1)}
   g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);this.mesh=new T.Mesh(g,mat);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false}
  set(pts,rf){const c=pts.isCurve?pts:new T.CatmullRomCurve3(pts,false,'centripetal'),P=this.g.attributes.position.array,Nn=this.g.attributes.normal.array;
   let nrm=null,prev=null;for(let i=0;i<=this.seg;i++){const u=i/this.seg,p=c.getPoint(u),t=c.getTangent(u).normalize();
     if(!nrm){nrm=Math.abs(t.z)<.9?V(0,0,1):V(1,0,0);nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize()}else{nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize()}
     const b=t.clone().cross(nrm),r=typeof rf==='function'?rf(u):rf;
     for(let j=0;j<=this.rad;j++){const a=j/this.rad*TAU,cx=Math.cos(a),sx=Math.sin(a),k=(i*(this.rad+1)+j)*3;const x=nrm.x*cx+b.x*sx,y=nrm.y*cx+b.y*sx,z=nrm.z*cx+b.z*sx;P[k]=p.x+x*r;P[k+1]=p.y+y*r;P[k+2]=p.z+z*r;Nn[k]=x;Nn[k+1]=y;Nn[k+2]=z}}
   this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}}
// studio environment
export function studioEnv(r,o={}){const s=new T.Scene();const g=cv(16,256),x=g.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);(o.sky||[[0,'#fff'],[.45,'#cfc6f2'],[.6,'#a79bd8'],[1,'#8b80b8']]).forEach(a=>gr.addColorStop(...a));x.fillStyle=gr;x.fillRect(0,0,16,256);
  const d=new T.Mesh(sph(20,32,32),new T.MeshBasicMaterial({map:tex(g),side:T.BackSide}));d.material.color.setScalar(o.amb??.62);s.add(d);
  const box=(p,w,h,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:col(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};
  box([-8,5,7],5,9,5);box([9,6,4],3.5,9,4,0xfff1e0);box([0,11,0],9,9,2.5);box([7,2,-9],3,10,5,o.rim||0xd9c8ff);box([-8,2,-9],3,10,4,o.rim||0xd9c8ff);
  const p=new T.PMREMGenerator(r),t=p.fromScene(s,.02).texture;return t}
// fresnel shaded bubble / water
export function bubbleMat(a='#b78bff',b='#ffffff',o={}){return new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:col(a)},b:{value:col(b)},op:{value:o.op??1},core:{value:o.core??.08}},
 vertexShader:`varying vec3 n,v;varying float s;void main(){mat4 im=mat4(1.);
 #ifdef USE_INSTANCING
 im=instanceMatrix;
 #endif
 vec4 p=modelViewMatrix*im*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(im)*normal/ (length(im[0].xyz)*length(im[0].xyz)));v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform vec3 a,b;uniform float op,core;varying vec3 n,v;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(v)));float r=pow(f,2.6);vec3 ir=.5+.5*cos(6.283*(f*1.1+N.y*.35+vec3(0.,.33,.62)));vec3 c=mix(a,b,r);c=mix(c,c*(.6+.8*ir),.35);
 float h=smoothstep(.93,.97,dot(N,normalize(vec3(-.5,.62,.6))))+.6*smoothstep(.975,.99,dot(N,normalize(vec3(.45,-.5,.74))));gl_FragColor=vec4(c+h*1.6,clamp(core+r*.85+h,0.,1.)*op);}`})}
export function glowTex(stops=[[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,0)']]){const c=cv(256,256),x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);stops.forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(0,0,256,256);return tex(c)}
export const ADD={blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
let _gt;export const glow=(c,s,parent,p=[0,0,0],op=1)=>{_gt??=glowTex();const m=new T.Sprite(new T.SpriteMaterial({map:_gt,color:c,...ADD,depthWrite:false,transparent:true,opacity:op}));m.scale.set(s,s,1);m.position.set(...p);parent&&parent.add(m);return m};
export function starTex(){const c=cv(128,128),x=c.getContext('2d');x.translate(64,64);const g=x.createRadialGradient(0,0,0,0,0,60);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,.55)');x.fillStyle=g;x.beginPath();for(let i=0;i<8;i++){const r=i%2?9:60,a=i*PI/4;x.quadraticCurveTo(0,0,Math.cos(a)*r*(i%2?1:1),Math.sin(a)*r)}x.beginPath();for(let i=0;i<4;i++){const a=i*PI/2;if(!i)x.moveTo(60,0);const b=a+PI/2;x.quadraticCurveTo(Math.cos(a+PI/4)*7,Math.sin(a+PI/4)*7,Math.cos(b)*60,Math.sin(b)*60)}x.fill();return tex(c)}
// instanced helper
export class Inst{constructor(g,m,n,parent,cast=true){this.m=new T.InstancedMesh(g,m,n);this.m.castShadow=cast;this.m.receiveShadow=cast;this.m.frustumCulled=false;this.o=new T.Object3D();this.n=n;parent.add(this.m)}
 set(i,p,r,s){const o=this.o;o.position.set(...p);o.rotation.set(...r);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(Math.max(1e-4,s));o.updateMatrix();this.m.setMatrixAt(i,o.matrix)} done(){this.m.instanceMatrix.needsUpdate=true}
 color(i,c){this.m.setColorAt(i,col(c))}}
export function rr(x,X,Y,W,H,R){x.beginPath();x.roundRect(X,Y,W,H,R)}
