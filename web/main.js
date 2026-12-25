import {T,PI,TAU,V,studioEnv} from './lib.js';import {loadFonts} from './labels.js';import {Hud,loadHud} from './hud.js';import {build,which,loadLips} from './scenes.js';
const Q=new URLSearchParams(location.search),K=+(Q.get('k')||1),W=Math.round(1080*K),H=Math.round(1920*K);
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:false});r.setPixelRatio(1);r.setSize(W,H,false);document.body.append(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.SRGBColorSpace;r.autoClear=false;
await Promise.all([loadFonts(),loadHud(),loadLips()]);
const env=studioEnv(r),R={env,r},get=build(R),hud=new Hud(env);
const rt=(w,h,d=false)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:d,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
const A=rt(W,H,true),ACC=[rt(W,H),rt(W,H)],HACC=[rt(W,H),rt(W,H)],BG=rt(W/2,H/2,true),B2=rt(W/2,H/2),B4=[rt(W/4,H/4),rt(W/4,H/4)],B8=[rt(W/8,H/8),rt(W/8,H/8)],COMP=rt(W,H);
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const sh=(fs,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs});
const pass=(m,t)=>{qm.material=m;r.setRenderTarget(t);r.render(qs,qc)};const U=v=>({value:v});
const add=sh('uniform sampler2D a,b;uniform float w,k;void main(){gl_FragColor=k*texture2D(a,v)+w*texture2D(b,v);}',{a:U(null),b:U(null),w:U(1),k:U(0)});
const blur=sh('uniform sampler2D a;uniform vec2 d;void main(){vec4 s=vec4(0.);float W=0.;for(int i=-8;i<=8;i++){float f=float(i)/8.;float w=exp(-3.2*f*f);s+=w*min(texture2D(a,v+d*f),vec4(6.));W+=w;}gl_FragColor=s/W;}',{a:U(null),d:U(new T.Vector2())});
const comp=sh('uniform sampler2D f,b;uniform float hb;void main(){vec4 F=texture2D(f,v);vec3 B=texture2D(b,v).rgb;gl_FragColor=vec4(F.rgb+(1.-clamp(F.a,0.,1.))*B*hb,1.);}',{f:U(null),b:U(null),hb:U(1)});
const bright=sh('uniform sampler2D a;void main(){vec3 c=texture2D(a,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.80,1.6,l),1.);}',{a:U(null)});
const fin=sh(`uniform sampler2D c,g1,g2,h;uniform float bl;
vec3 neutral(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float D=1.-s;float n=1.-D*D/(p+D-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec3 x=texture2D(c,v).rgb+bl*(texture2D(g1,v).rgb*.35+texture2D(g2,v).rgb*.45);x=neutral(x*1.06);vec2 q=v-.5;x*=1.-.32*smoothstep(.35,.95,length(q*vec2(.85,1.05))*1.25);x=enc(x);x=mix(x,x*x*(3.-2.*x),.22);float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.10);vec4 H=texture2D(h,v);vec3 hc=H.a>.001?enc(clamp(H.rgb/max(H.a,.001),0.,1.)):vec3(0.);x=mix(x,hc,clamp(H.a,0.,1.));float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(x+(n-.5)/255.,1.);}`,{c:U(null),g1:U(null),g2:U(null),h:U(null),bl:U(.6)});
const cam=new T.PerspectiveCamera(34,9/16,.2,80);
function setCam(c,dx,dy,lx,ly){cam.fov=c.fov;cam.position.set(...c.pos);cam.up.set(0,1,0);cam.lookAt(...c.tgt);cam.updateMatrixWorld();const n=.2,f=80,h=n*Math.tan(c.fov*PI/360),w=h*9/16;const e=c.focus||8,ox=lx*(c.ap||0),oy=ly*(c.ap||0);if(ox||oy){const X=V(1,0,0).applyQuaternion(cam.quaternion),Y=V(0,1,0).applyQuaternion(cam.quaternion);cam.position.addScaledVector(X,ox).addScaledVector(Y,oy);cam.updateMatrixWorld()}
 const jx=dx*2*w/W,jy=dy*2*h/H,sx=-ox*n/e,sy=-oy*n/e;cam.projectionMatrix.makePerspective(-w+jx+sx,w+jx+sx,h+jy+sy,-h+jy+sy,n,f);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const hp=hud.cam.projectionMatrix.clone();
// scene changes and hard camera cuts: motion blur never mixes the two sides
const CUTS=[0,7,12.3,16,20,24,35,99];
window.frame=(t,N=6,HN=0)=>{HN=HN||N;const si=which(t),S=get(si);let c=S.update(t);
 // background, once
 if(S.bg){setCam(c,0,0,0,0);S.jitb&&S.jitb(0,1);r.setRenderTarget(BG);r.setClearColor(0,1);r.clear();r.render(S.bg,cam);const k=S.blur/ (H/2)*K*1.0;for(let i=0;i<2;i++){blur.uniforms.a.value=BG.texture;blur.uniforms.d.value.set(k*16/9*(i?.6:1),0);pass(blur,B2);blur.uniforms.a.value=B2.texture;blur.uniforms.d.value.set(0,k*(i?.6:1));pass(blur,BG)}}
 let ai=0;for(let i=0;i<N;i++){const u=(i+.5)/N-.5,ts=t+u*(1/30)*.55;const tt=Math.min(Math.max(ts,CUTS.findLast(x=>x<=t+1e-6)),CUTS.find(x=>x>t+1e-6)-1e-4);c=S.update(tt);const a=TAU*((i*.61803)%1),q=Math.sqrt((i+.5)/N);setCam(c,hal(i+1,2)-.5,hal(i+1,3)-.5,Math.cos(a)*q,Math.sin(a)*q);S.jit(i,N);r.setRenderTarget(A);r.setClearColor(0,0);r.clear();r.render(S.fg,cam);add.uniforms.a.value=ACC[ai].texture;add.uniforms.b.value=A.texture;add.uniforms.w.value=1/N;add.uniforms.k.value=i?1:0;pass(add,ACC[1-ai]);ai=1-ai}
 let hi=0;for(let i=0;i<HN;i++){const u=(i+.5)/HN-.5;hud.update(t+u*(1/30)*.55);hud.cam.projectionMatrix.copy(hp);const e=hud.cam.projectionMatrix.elements;e[8]+=(hal(i+1,2)-.5)*2/W;e[9]+=(hal(i+1,3)-.5)*2/H;r.setRenderTarget(A);r.setClearColor(0,0);r.clear();r.render(hud.s,hud.cam);add.uniforms.a.value=HACC[hi].texture;add.uniforms.b.value=A.texture;add.uniforms.w.value=1/HN;add.uniforms.k.value=i?1:0;pass(add,HACC[1-hi]);hi=1-hi}
 comp.uniforms.f.value=ACC[ai].texture;comp.uniforms.b.value=BG.texture;comp.uniforms.hb.value=S.bg?1:0;pass(comp,COMP);bright.uniforms.a.value=COMP.texture;pass(bright,B4[0]);
 const bl=(P,k)=>{blur.uniforms.a.value=P[0].texture;blur.uniforms.d.value.set(k*16/9,0);pass(blur,P[1]);blur.uniforms.a.value=P[1].texture;blur.uniforms.d.value.set(0,k);pass(blur,P[0])};bl(B4,.012);blur.uniforms.a.value=B4[0].texture;blur.uniforms.d.value.set(0,.02);pass(blur,B8[0]);bl(B8,.05);
 fin.uniforms.c.value=COMP.texture;fin.uniforms.g1.value=B4[0].texture;fin.uniforms.g2.value=B8[0].texture;fin.uniforms.h.value=HACC[hi].texture;fin.uniforms.bl.value=c.bloom||.6;pass(fin,null);return r.domElement.toDataURL('image/jpeg',.97)};
window.ready=1;
