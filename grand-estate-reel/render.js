// node render.js OUT_DIR START END [STEP] — renders frames; START may be a comma list of single frames. Writes sfx.json too.
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
(async()=>{const[,,out,a,b,st]=process.argv;fs.mkdirSync(out,{recursive:true});const ty={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf'};
const srv=http.createServer((q,r)=>{const p=path.join(__dirname,path.normalize(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{r.writeHead(e?404:200,{'content-type':ty[path.extname(p)]||'text/plain'});r.end(d)})}).listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));
const B=await chromium.launch(),p=await B.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error('PAGE',e);process.exit(1)});p.on('console',m=>m.type()=='error'&&console.error(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/web/index.html`);await p.waitForFunction('window.READY');const N=await p.evaluate('TOTAL');fs.writeFileSync('work/sfx.json',JSON.stringify(await p.evaluate('SFX')));
let L=[];if(a.includes(',')||b===undefined)L=a.split(',').map(Number);else for(let i=+a;i<Math.min(+b,N);i+=+(st||1))L.push(i);
for(const f of L){await p.evaluate(f=>frame(f),f);await p.screenshot({path:`${out}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:95})}
console.log('ok',L.length,'of',N);await B.close();srv.close()})();
