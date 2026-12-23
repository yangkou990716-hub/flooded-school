// node tools/library-bake.mjs [spp] [first] : the library's light, in three rounds that are added up. Then packs it.
// 1 day, and the lamps of the ways between: the same bake as every other place. 2 the breath of light its ceiling gives the dark end. 3 the one reading lamp.
// Rounds 2 and 3 have no sky, and leave the ways between alone, which must look the same everywhere.
import fs from 'fs'; import {execFileSync as X} from 'child_process'; import {dec} from '../web/js/prep.js'; import {AREAS,extend} from '../web/js/areas.js';
const here=new URL('.',import.meta.url).pathname,N='library',file=here+'../web/data/'+N+'.bin',spp=+(process.argv[2]||96),first=+(process.argv[3]||32);
const run=(a,b,env={})=>{ console.log('round',env.LIBRARY||'day',a,b); X('node',[here+'bake.mjs',N,String(a),String(b)],{stdio:['ignore','ignore','inherit'],env:{...process.env,...env}}); const b_=fs.readFileSync(file); return b_.buffer.slice(b_.byteOffset,b_.byteOffset+b_.length); };
const enc=(r,g,b)=>{ const mx=Math.max(r,g,b,1e-9); let e=Math.max(-16,Math.floor(Math.log2(mx)))+16,d=2**(e-24); if(Math.round(mx/d)===512){ d*=2; e++; } const q=v=>Math.min(511,Math.max(0,Math.round(v/d))); return (q(r)|q(g)<<9|q(b)<<18|e<<27)>>>0; };
const day=run(spp,first),more=[run(Math.max(16,spp>>1),Math.max(8,first>>1),{NOSKY:'1',LIBRARY:'fill'}),run(spp,first,{NOSKY:'1',LIBRARY:'lamp'})].map(b=>new Uint32Array(b,0,b.byteLength>>2));
const [W,H,nt,x,y,z]=new Uint32Array(day,0,6),D=new Uint32Array(day,0,day.byteLength>>2),keep=new Uint8Array(W*H); await extend(N); const m=AREAS[N].build();
for(const q of m.quads) if(q.face?.way||q.face?.o?.wall&&m.voids[q.face.i]?.way) for(const r of q.rects) for(let j=-1;j<=q.lh;j++) for(let i=-1;i<=q.lw;i++){ const X=r.lx+i,Y=r.ly+j; if(X>=0&&Y>=0&&X<W&&Y<H) keep[Y*W+X]=1; }
let n=0; const from=10,to=10+W*H+nt+x*y*z; for(let i=from;i<to;i++){ if(i-from<W*H&&keep[i-from]){ n++; continue; } const c=dec(D[i]); for(const M of more){ const e=dec(M[i]); for(let k=0;k<3;k++) c[k]+=e[k]; } D[i]=enc(...c); }
fs.writeFileSync(file,Buffer.from(day)); console.log('added up; left alone in the ways between:',n,'texels'); X('node',[here+'pack.mjs',N],{stdio:'inherit'});
