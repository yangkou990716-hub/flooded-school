// Gets one area ready to draw: reads its baked light, builds its geometry, sorts it into parts.
// Runs in a worker so that nobody walking the stairs feels it; the same function runs on the page where workers are refused.
import {AREAS,extend} from './areas.js'; import {MOON} from './night.js';
const MAGIC=0x54434552; // "RECT": the bake wrote down where each patch lies in the lightmap
export const bytes=t=>{ if(Uint8Array.fromBase64) return Uint8Array.fromBase64(t); const s=atob(t),u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; };
export const dec=v=>{ const e=2**((v>>>27)-24); return [(v&511)*e,(v>>>9&511)*e,(v>>>18&511)*e]; };
// The page must read each patch from where the bake put it. Working the layout out again is not safe: engines
// round sin and cos differently, one patch comes out a texel longer, and every patch after it shows another's light.
export function placeRects(m,buf,W,H){
  const u8=new Uint8Array(buf),dv=new DataView(buf),end=buf.byteLength; if(end<8||dv.getUint32(end-4,true)!==MAGIC) return false;
  const n=dv.getUint32(end-8,true),L=m.quads.reduce((a,q)=>a+q.rects.length,0); if(n!==L) return false;
  let at=end-8-n*8; for(const q of m.quads) for(const r of q.rects){ r.lx=dv.getUint16(at,true); r.ly=dv.getUint16(at+2,true); q.lw=r.lw=dv.getUint16(at+4,true); q.lh=r.lh=dv.getUint16(at+6,true); at+=8; }
  m.lmW=W; m.lmH=H; return true; }
const slim=v=>({pl:v.pl.map(p=>({n:p.n,d:p.d})),poly:v.poly,lo:v.lo,hi:v.hi,tag:v.tag,i:v.i,way:v.way});
// the corners of a piece in a new order: first those that no sun ever comes to, for they can be drawn without asking for it. nd: how many
const shy=(L,dark)=>{ const a=[],b=[]; for(let i=0;i<L.length;i+=3) (dark(L[i])?a:b).push(L[i],L[i+1],L[i+2]); const nd=a.length; for(const v of b) a.push(v); return {L:a,nd}; };
export function prepare(name,buf){
  const Q=AREAS[name],m=Q.build(),h=new Uint32Array(buf,0,6),f=new Float32Array(buf,24,4),[W,H,nt,gx,gy,gz]=h;
  if(!placeRects(m,buf,W,H)&&(W!==m.lmW||H!==m.lmH)) console.warn('bake is older than the layout',name,W,H,m.lmW,m.lmH);
  let off=40; const lm=new Uint32Array(buf.slice(off,off+=W*H*4)),tv=new Uint32Array(buf.slice(off,off+=nt*4)),pr=new Uint32Array(buf.slice(off,off+=gx*gy*gz*4));
  const vc=new Float32Array(nt*3); for(let i=0;i<nt;i++) vc.set(dec(tv[i]),i*3);
  const fl=new Uint8Array(buf,off); let i=0; if(fl.length) for(const q of m.quads) for(const R of q.rects) R.dark=!fl[i++]; // walls the sun can never reach
  // the light of the place's own tubes, kept apart so that it can be turned up and down
  const nl=W*H+nt+gx*gy*gz,own=buf.byteLength-off-i-8-i*8>=nl,ll=own?new Uint8Array(buf.slice(off+i,off+i+W*H)):null,tl=own?new Uint8Array(buf,off+i+W*H,nt):null,pl=own?new Uint8Array(buf.slice(off+i+W*H+nt,off+i+nl)):null; const lamp=v=>4*(v/255)**3;
  const b=m.build(vc,Q.edge||.42,tl&&(k=>lamp(tl[k]))),vb=b.verts,sd=b.stride;
  // parts for culling, each with its own box
  const LA=m.leafAt||[],leafOf=i=>{ let a=0,b=LA.length; while(a<b){ const c=(a+b)>>1; LA[c][0]<=i?a=c+1:b=c; } return a?LA[a-1][1]:0; }; const parts=ix=>{ const g=new Map(); let lf=0; for(let i=0;i<ix.length;i+=3){ const a=ix[i]*sd,p=ix[i+1]*sd,q=ix[i+2]*sd,x=(vb[a]+vb[p]+vb[q])/3,y=(vb[a+1]+vb[p+1]+vb[q+1])/3,z=(vb[a+2]+vb[p+2]+vb[q+2])/3,k=(y<0?'l':Math.min(vb[a+1],vb[p+1],vb[q+1])<.2?'s':y<2.6?'m':'u')+Math.floor(x/6)+','+Math.floor(z/6)+(LA.length&&(lf=leafOf(ix[i]))?'#'+lf:''); let L=g.get(k); if(!L) g.set(k,L=[]); L.push(ix[i],ix[i+1],ix[i+2]); }
    const all=new Uint32Array(ix.length),out=[]; let n=0; for(const [key,L0] of g){ const {L,nd}=shy(L0,i=>{ const k=vb[i*sd+13]|0; return (k&192)>0; }); const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]; for(const i of L) for(let c=0;c<3;c++){ const v=vb[i*sd+c]; if(v<lo[c]) lo[c]=v; if(v>hi[c]) hi[c]=v; } out.push({off:n*4,n:L.length,nd,lo,hi,leaf:+(key.split('#')[1]||0)}); all.set(L,n); n+=L.length; } return {ix:all,parts:out}; };
  const gv=[],pane=(g,y0,y1)=>{ const o=g.o,u=g.u,hh=g.v[1],lo=Math.max(o[1],y0),hi=Math.min(o[1]+hh,y1); if(hi-lo<1e-4) return; for(const [a,c] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) gv.push(o[0]+u[0]*a,lo+(hi-lo)*c,o[2]+u[2]*a,...g.n,a,c,-1,-1,0,0,0,0,0); };
  m.glass.forEach(g=>pane(g,0,99)); const ga=gv.length/sd; m.glass.forEach(g=>pane(g,-99,0));
  // behind every clear window hangs the sky itself, so that nothing else built out there can be seen through it
  const cv=[]; for(const g of m.curtains||[]) for(const [a,c] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) cv.push(g.o[0]+g.u[0]*a+g.v[0]*c,g.o[1]+g.v[1]*c,g.o[2]+g.u[2]*a+g.v[2]*c);
  const plain=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const plan={at:Int32Array.from(m.quadAt),nv:vb.length/sd,rects:m.quads.map(q=>q.rects.length)}; plans.set(name,plan);
  return {name,W,H,lm,ll,pl,pr,prO:[f[0],f[1],f[2],f[3]],prS:[gx,gy,gz],verts:vb,above:parts(b.above),below:parts(b.below),aboveC:parts(b.aboveC),belowC:parts(b.belowC),cast:b.cast.length?parts(b.cast):null,gv:new Float32Array(gv),ga:[ga,gv.length/sd-ga],cv:new Float32Array(cv),
    D:plain({room:/^r\d$/.test(name)?1:0,full:Q.full,sun:Q.sun,sunY:Q.sunY,moon:m.moon??Q.moon??moonlit(m,Q),env:Q.env??m.env}),m:{voids:m.voids?.map(slim),blocks:m.blocks?.map(slim),colliders:plain(m.colliders),rails:plain(m.rails),exits:plain(m.exits),things:plain(m.things),lamps:plain(m.lampList),leaves:plain(m.leaves),boards:m.quads.filter(q=>q.mat===10&&q.tint>.15&&q.tint<.3).map(q=>[0,1,2].map(k=>q.o[k]+(q.u[k]+q.v[k])/2)),more:plain(m.more)}}; }
// how much ground the moon's map must cover: it stands low, so what is high up throws its shadow far
const moonlit=(m,Q)=>{ const b=m.box3?.in; if(!b) return Q.sun; const kx=MOON[0]/MOON[1],kz=-MOON[2]/MOON[1]; return {x0:b.x[0]-2-kx*b.top,z0:b.z[0]-2,size:Math.max(b.x[1]-b.x[0]+kx*b.top,b.z[1]-b.z[0]+kz*b.top)+4}; };
// the light of the night, made ready for the renderer. File: see tools/night-bake.mjs
const plans=new Map(); export async function night(name){ const plan=plans.get(name); if(!plan) throw new Error('no plan of '+name); const z=bytes((await import('../data/'+name+'-n.js')).default),b=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const [W,H,nt,np,nr,nq]=new Uint32Array(b.buffer,0,6),n=W*H,nl=new Uint8Array(n*4),o1=24+n*4,o2=o1+nt*4,o3=o2+np*4,o4=o3+nr; if(nq!==plan.rects.length) throw new Error('the night of '+name+' belongs to another plan'); for(let g=0;g<4;g++) for(let y=0,i=24+g*n,o=g;y<H;y++) for(let x=0,v=0;x<W;x++,o+=4) nl[o]=v=x?v+b[i++]&255:b[i++];
  // what every corner has to know: on a wall, does the moon come to it, how brightly does it glow, is that the special light; on a pipe or a rail, the light itself
  const nv=new Uint8Array(plan.nv*4),first=[]; plan.rects.reduce((a,c,i)=>(first[i]=a,a+c),0); for(let i=0;i<plan.at.length;i+=2){ const from=plan.at[i],q=plan.at[i+1],to=q<0?plan.nv:plan.at[i+2]; if(q<0){ nv.set(b.subarray(o1,o1+Math.min(nt,to-from)*4),from*4); continue; } let m=0; for(let k=0;k<plan.rects[q];k++) m|=b[o3+first[q]+k]; const k=b[o4+q*2],s=b[o4+q*2+1]; for(let v=from;v<to;v++){ nv[v*4]=m?255:0; nv[v*4+1]=k; nv[v*4+3]=s?255:0; } }
  return {W,H,nl,np:b.slice(o2,o3),nv}; }
export async function load(name){ await extend(name); return prepare(name,bytes((await import('../data/'+name+'.js')).default).buffer); }
// a large picture, decoded away from the page and handed over in strips small enough to upload one a frame
export async function strips(url,rows=400){ const b=await createImageBitmap(await (await fetch(url)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),L=[]; for(let y=0;y<b.height;y+=rows) L.push(await createImageBitmap(b,0,y,b.width,Math.min(rows,b.height-y),{premultiplyAlpha:'none',colorSpaceConversion:'none'})); return {w:b.width,h:b.height,rows,strips:L}; }
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope) self.onmessage=async e=>{ const {id,name,url}=e.data; try{ if(url===1){ const r=await night(name); self.postMessage({id,r},[r.nl.buffer,r.np.buffer,r.nv.buffer]); return; } if(url){ const r=await strips(url); self.postMessage({id,r},r.strips); return; } const r=await load(name),T=[r.lm,r.pr,r.ll,r.pl,r.verts,r.gv,r.cv,...[r.above,r.below,r.aboveC,r.belowC,r.cast].filter(Boolean).map(p=>p.ix)].filter(Boolean).map(a=>a.buffer); self.postMessage({id,r},T); }catch(x){ self.postMessage({id,err:String(x?.message||x)}); } };
