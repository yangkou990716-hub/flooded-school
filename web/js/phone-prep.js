// Gets one place ready for a phone, in a worker: unpacks the small copy of its light (phone-format.js), lets prep.js build the place from it as it always does, and then keeps every corner once.
// The files themselves are fetched and kept, packed, by the page (phone-near.js); a place that is built a second time costs no second download.
import {prepare,strips} from './prep.js'; import {AREAS,extend} from './areas.js'; import * as F from './phone-format.js';
import './places.js'; import './small.js'; import './rooms.js'; import './kit.js'; import './carve.js'; import './geom.js'; import './layout.js'; import './dress.js'; import './dressed.js'; import './exits.js'; import './night.js'; import './light.js'; // named here only so that all of them are asked for at once, and not one after the other
const open=async z=>new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
// Four corners for every little square is how geom.js builds: most of them lie on each other. Those that are alike in all fifteen numbers and belong to the same face become one. Half of the memory, the same picture.
// face: which face a corner belongs to. Gives back the new number of every old corner
export function once(v,face,sd=15){ const n=v.length/sd,w=new Int32Array(v.buffer,v.byteOffset,v.length); let size=1024; while(size<n*2) size*=2; const T=new Int32Array(size).fill(-1),to=new Uint32Array(n),mask=size-1; let m=0;
  for(let i=0,a=0;i<n;i++,a+=sd){ let h=Math.imul(face[i]+1,0x9E3779B1); for(let k=0;k<sd;k++) h=Math.imul(h^w[a+k],0x85EBCA6B)^h>>>13; h=(h^h>>>16)&mask; for(;;){ const j=T[h]; if(j<0){ T[h]=i; to[i]=m++; break; } if(face[j]===face[i]){ const b=j*sd; let k=0; while(k<sd&&w[a+k]===w[b+k]) k++; if(k===sd){ to[i]=to[j]; break; } } h=h+1&mask; } }
  const out=new Float32Array(m*sd); let next=0; for(let i=0;i<n;i++) if(to[i]===next){ out.set(v.subarray(i*sd,i*sd+sd),next*sd); next++; } return {verts:out,to,n:m}; }
const LISTS=['above','below','aboveC','belowC','cast'];
let last=null; // what the night of a place has to know of its day: kept until the night has come, for one place
export async function place(name,day,night){ await extend(name); const Q=AREAS[name],build=Q.build; let m=null; const {buf,layout}=F.day(await open(day)); Q.build=()=>m=build(); let r; try{ r=prepare(name,buf); }finally{ Q.build=build; }
  const at=m.quadAt,nv=r.verts.length/15,face=new Int32Array(nv); for(let i=0;i<at.length;i+=2) face.fill(at[i+1],at[i],i+2<at.length?at[i+2]:nv); const o=once(r.verts,face); r.verts=o.verts; for(const k of LISTS) if(r[k]){ const ix=r[k].ix; for(let i=0;i<ix.length;i++) ix[i]=o.to[ix[i]]; }
  last={name,at,nv,to:o.to,n:o.n,layout,rects:m.quads.map(q=>q.rects.length)}; const n=night?await dark(name,night):null; return {r,n}; }
// the same as night() in prep.js, from the small copy and for the fewer corners
export async function dark(name,z){ const L=last; if(L?.name!==name) throw new Error('the day of '+name+' is not at hand'); const {W,H,nl,tubes,probes,moon,glow}=F.night(await open(z),L.layout),nv=new Uint8Array(L.n*4),first=[]; L.rects.reduce((a,c,i)=>(first[i]=a,a+c),0);
  for(let i=0;i<L.at.length;i+=2){ const from=L.at[i],q=L.at[i+1],to=q<0?L.nv:L.at[i+2]; if(q<0){ for(let v=from,k=0;v<to&&k<tubes.length;v++,k+=4){ const t=L.to[v]*4; for(let j=0;j<4;j++) nv[t+j]=tubes[k+j]; } continue; } let b=0; for(let k=0;k<L.rects[q];k++) b|=moon[first[q]+k]; const g=glow[q*2],s=glow[q*2+1]; for(let v=from;v<to;v++){ const t=L.to[v]*4; nv[t]=b?255:0; nv[t+1]=g; nv[t+3]=s?255:0; } }
  last=null; return {W,H,nl,np:probes,nv}; }
export const picture=strips;
const buffers=x=>[...new Set([x.r&&[x.r.lm,x.r.pr,x.r.ll,x.r.pl,x.r.verts,x.r.gv,x.r.cv,...LISTS.map(k=>x.r[k]?.ix)],x.n&&[x.n.nl,x.n.np,x.n.nv]].flat().filter(Boolean).map(a=>a.buffer))];
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope) self.onmessage=async e=>{ const {id,name,day,night,url,rows}=e.data; try{ if(url){ const x=await strips(url,rows); self.postMessage({id,x},x.strips); return; } const x=day?await place(name,day,night):{r:null,n:await dark(name,night)}; self.postMessage({id,x},buffers(x)); }catch(x){ self.postMessage({id,err:String(x?.stack||x).slice(0,400)}); } };
