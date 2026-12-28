// A phone cannot hold the whole school. This keeps the place one is in, the one one came from, and as many others as are needed for every way out to lead somewhere; what is left behind is let go.
// Nothing else has to know. world.js never leads into a place that is not in R.areas, and has always had to do with places that are not there yet; a place that is let go is simply gone from that list, and comes back the same.
//   packed   the small files (web/data/phone), as they came down the line: all of them stay, 6.5 MB, so that nothing is fetched twice. A minute or two after the start the whole school is there, and from then on nothing needs the line any more
//   raise    unpack and build in the worker, hand it to the renderer a bite at a time, shadows, mirrors. Then it is in R.areas
//   let go   its pictures and buffers are emptied. The object itself stays, asleep: others (stairwell-run.js, library-draw.js, nightdoors-live.js) hold on to it for good
//   mirrors  a large place has up to 27 spots where its reflections are gathered, and only the nearest one is ever looked at. Here only those near by are made, and those by the doors one may come in at
import INDEX from '../data/phone/index.js'; import {weigh} from './phone-format.js';
const OTHER={'up/lo':'up/hi','up/hi':'up/lo','ramp/lo':'ramp/hi','ramp/hi':'ramp/lo'},end=k=>OTHER[k]||k,ROOMS=['r1','r2','r3'],LISTS=['above','below','aboveC','belowC','cast'];
export const hostOf=n=>ROOMS.includes(n)?'main':n;
export const LIMIT={places:7,mb:118}; // how many places at most, and how much of the graphics chip's memory all of them together
const url=f=>new URL('../data/phone/'+f,import.meta.url).href,sleep=ms=>new Promise(r=>setTimeout(r,ms)); export const awake=()=>document.hidden?new Promise(r=>{ const f=()=>{ if(!document.hidden){ document.removeEventListener('visibilitychange',f); r(); } }; document.addEventListener('visibilitychange',f); }):Promise.resolve();
// ---- files. A line that breaks is tried again for as long as it takes
const plain=t=>{ const s=t.slice(t.indexOf('"')+1,t.lastIndexOf('"')); if(Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const b=atob(s),u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; };
const packed=new Map(),arrived=new Set(); export const files={bytes:0,note:()=>{},retrying:new Set(),onRetry:()=>{}}; const early=f=>{ const p=f==='main.js'&&self.FIRST||null; if(p) self.FIRST=null; return p; }; // FIRST: index.html has asked for that one before this file was even here
// One timer per failed download. A slow first response or a slow worker is not a network failure.
const failures=new Map();
function failed(f){
  if(failures.has(f)) return;
  failures.set(f,setTimeout(()=>{ files.retrying.add(f); files.onRetry(); },10000));
}
function received(f){
  clearTimeout(failures.get(f)); failures.delete(f);
  if(files.retrying.delete(f)) files.onRetry();
}
export function file(f){ let p=packed.get(f); if(!p) packed.set(f,p=(async()=>{ for(let k=0;;k++){ await awake(); try{ const r=await (early(f)||fetch(url(f))); if(!r.ok) throw new Error(f+' '+r.status); const u=plain(await r.text()); files.bytes+=u.length; arrived.add(f); received(f); return u; }catch(e){ failed(f); if(k===1) try{ const u=plain('"'+(await import(url(f))).default+'"'); arrived.add(f); received(f); return u; }catch{} if(k) files.note(e); await sleep(Math.min(12000,700*2**k)); } } })()); return p; }
const all=n=>[n+'.js',...(INDEX.places[n].night?[n+'-n.js']:[])],landed=n=>all(n).every(f=>arrived.has(f));
// the printed sheets stay too, and are handed out as an address in memory
const sheets=new Map(); export const sheet=f=>{ let p=sheets.get(f); if(!p){ sheets.set(f,p=(async()=>{ const r=await fetch(url(f+'.jpg')); if(!r.ok) throw new Error(f+' '+r.status); const b=await r.blob(); files.bytes+=b.size; received(f+'.jpg'); return URL.createObjectURL(b); })()); p.catch(()=>{ failed(f+'.jpg'); sheets.delete(f); }); } return p; };
// ---- the worker. index.html has hired the first one before this file was even here. Building a large place leaves two or three hundred megabytes of rubbish, which Safari would let lie for a long time: so after that much work
// the worker is sent home, and takes it all along. The next one starts from nothing
let W=self.HAND||null,count=0,idle=0,done=0,own=null; self.HAND=null; /* own: the worker's program, once it is kept in memory, see phone-code.js */ const wait=new Map(),HEAVY=8<<20; const ears=()=>{ W.onmessage=e=>{ const p=wait.get(e.data.id); wait.delete(e.data.id); e.data.err?p?.no(new Error(e.data.err)):p?.ok(e.data.x); }; W.onerror=e=>{ e.preventDefault?.(); W=own=null; for(const p of wait.values()) p.no(new Error('the worker stopped: '+(e.message||''))); wait.clear(); }; };
const hire=()=>{ if(W) return W; done=0; try{ W=new Worker(own||new URL('./phone-prep.js',import.meta.url),{type:'module'}); ears(); }catch{ W=null; } return W; },home=()=>{ if(W&&!wait.size){ W.terminate(); W=null; } }; if(W) ears();
const ask=m=>{ clearTimeout(idle); const w=hire(); if(!w) return (async()=>{ const P=await import('./phone-prep.js'); return m.url?P.picture(m.url,m.rows):m.day?P.place(m.name,m.day,m.night):{r:null,n:await P.dark(m.night,m.plan)}; })(); return new Promise((ok,no)=>{ const id=++count; wait.set(id,{ok,no}); w.postMessage({id,...m}); const late=()=>{ if(!wait.has(id)) return; if(document.hidden) return void setTimeout(late,20000); wait.delete(id); if(W===w){ w.terminate(); W=null; } no(new Error('no answer from the worker: '+(m.name||m.url))); }; setTimeout(late,m.url?120000:60000); }).then(x=>{ if(x.r) done+=x.r.verts.byteLength; return x; }).finally(()=>{ clearTimeout(idle); idle=setTimeout(home,done>HEAVY?0:15000); }); };
const twice=async m=>{ try{ return await ask(m); }catch(e){ files.note(e); if(own){ own=null; if(W&&!wait.size){ W.terminate(); W=null; } } return ask(m); } }; // one from memory that fails: the next one comes down the line again
export const build=async(n,night=true)=>{ const [day,z]=await Promise.all([file(n+'.js'),night&&INDEX.places[n].night?file(n+'-n.js'):null]); return twice({name:n,day,night:z}); };
// the night of a place whose day has been built without it. plan: what came with the day
export const nightOf=async(n,plan)=>(await twice({name:n,plan,night:await file(n+'-n.js')})).n;
// a printed sheet, in strips small enough to hand over one a frame. A browser that cannot cut it up gives it as a whole
export const picture=async f=>{ for(let k=0;;k++){ await awake(); let u=''; try{ u=await sheet(f); return await ask({url:u,rows:256}); }catch(e){ if(k) files.note(e); } if(k&&u) try{ const i=new Image(); i.src=u; await i.decode(); return {img:i}; }catch{} await sleep(Math.min(12000,500*2**k)); } };
// everything that may still be wanted from the line, one after the other while one is walking: the worker's program, the rest of the school, the last two sheets, and the program files that some places bring along
// Gives back whether all of it is there; if not, ask again later. What has been seen to once is not asked for again
const seen_=new Set(); export const keep=async gone=>{ let good=true; const once=async(k,f)=>{ if(seen_.has(k)||gone()) return; try{ await f(); seen_.add(k); }catch(e){ good=false; console.info('phone: '+k+' is not kept yet:',e?.message||e); } };
  await once('the worker',async()=>{ const {pack,prove}=await import('./phone-code.js'),p=await pack(); if(await prove(p.url)) own=p.url; else console.info('phone: here no worker starts from memory'); }); for(const m of ['prep','library','library-beams','stairwell-run','nightdoors-live']) await once(m+'.js',()=>import('./'+m+'.js'));
  for(const n of Object.keys(INDEX.places)) for(const f of all(n)) if(!gone()&&!arrived.has(f)){ await file(f); await sleep(50); } for(const f of Object.keys(INDEX.pictures)) await once(f+'.jpg',()=>sheet(f)); return good; };
export const hang=(R,s,rest)=>s.img?R.setSign(0,0,s.img):R.setStrips(s,rest);

// before a place is handed over: only the first of its mirrors is asked for. After: the others are known, and made when they are wanted
export const mirrors=r=>{ const L=r.D.env; if(L?.length>1) r.D.env=[L[0]]; return A=>{ A.all=(L||[]).map((e,i)=>i?{...e,t:null,face:0,on:false}:A.env[0]); if(!A.all.length) A.all=[...A.env]; A.env=[A.all[0]]; }; };
export function makeNear({R,world,P,dusk,fs,rest,gone,note,ahead=new Map()}){ const gl=R.G.gl,asleep=new Map(),cost=new Map(),visits={main:1},seen={main:1},N={want:[],now:'',R,asleep,cost,made:0,left:0}; let here='main',prev=null,turn=1,time=R.time||0;
  const has=n=>!!R.areas[n],kinds=n=>n==='nightdoors'&&!R.time?[]:(INDEX.places[n]?.ways||[]).map(w=>w[0]),offers=(n,k)=>kinds(n).includes(k),PLACES=Object.keys(INDEX.places).filter(n=>!ROOMS.includes(n)&&kinds(n).length||n==='nightdoors'),mb=n=>cost.get(n)??INDEX.places[n].mb??20;
  // ---- is there somewhere to go from n, whichever way one takes? Only then may one be led there
  const open=(n,L)=>kinds(n).every(k=>L.some(m=>m!==n&&offers(m,end(k)))||OTHER[k]&&offers(n,end(k)))&&(n!=='main'||ROOMS.every(r=>L.includes(r))); N.open=open;
  const guard=()=>{ if(R.isReady?.mine) return; const f=R.isReady; R.isReady=A=>f(A)&&open(A.name,Object.keys(R.areas)); R.isReady.mine=true; }; guard();
  // ---- which places are wanted now. In this order: here; where one came from; one for every way out that has none, the nearest ways first; one for every way out of those. What is at hand already is taken before anything new,
  // for building costs time and makes the phone warm. Then whatever else is at hand and still fits, the least seen first; and, each time one goes somewhere else, one place that one has not seen for long
  const some=(L,f)=>{ const w=L.map(f),t=w.reduce((a,b)=>a+b,0); let r=Math.random()*t; for(let i=0;i<L.length;i++) if((r-=w[i])<=0) return L[i]; return L[L.length-1]; },old=n=>1/(1+(visits[n]||0))**1.4;
  const big=n=>INDEX.places[n].size>30,full=L=>L.reduce((a,m)=>a+mb(m),0)+(L.includes('main')?ROOMS.reduce((a,m)=>a+mb(m),0):0),fits=(T,n)=>T.length<LIMIT.places&&full([...T,n])<=LIMIT.mb;
  function plan(also=[]){ const T=[here]; for(const n of [prev,dusk.cand,...also]) if(n&&!T.includes(n)) T.push(n); const free=()=>PLACES.filter(n=>!T.includes(n)&&(n!=='nightdoors'||R.time===1)),serve=e=>{ const L=free().filter(n=>offers(n,e)),H=L.filter(has); if(L.length) T.push(some(H.length?H:L,n=>old(n)/Math.max(3,mb(n)))); };
    const ways=[...(INDEX.places[here].ways||[])].sort((a,b)=>Math.hypot(a[1]-P.p[0],a[3]-P.p[2])-Math.hypot(b[1]-P.p[0],b[3]-P.p[2])); for(const [k] of ways) if(!T.some(n=>n!==here&&offers(n,end(k)))) serve(end(k));
    const close=()=>{ for(let i=0;i<T.length;i++) for(const k of kinds(T[i])){ const e=end(k); if(!T.some(m=>m!==T[i]&&offers(m,e))&&!(OTHER[k]&&offers(T[i],e))) serve(e); } }; close();
    const add=L=>{ L=L.filter(n=>fits(T,n)); if(!L.length) return; T.push(some(L,n=>old(n)*(big(n)&&!T.some(m=>m!==here&&m!==prev&&big(m))?2:1))); close(); }; const news=free().filter(n=>!has(n)); add(news); if(!Object.keys(R.areas).some(n=>n!==here)) add(free()); for(let i=0;i<6;i++) add(free().filter(has));
    const rooms=T.includes('main')?ROOMS:[]; N.want=here==='main'?[...T.slice(0,2),...rooms,...T.slice(2)]:[...T,...rooms]; }
  // ---- letting go
  const cut=n=>{ const all=new Set(),go=nd=>{ if(!nd||all.has(nd)) return; all.add(nd); for(const i in nd.links){ if(nd.links[i].node.area===n) delete nd.links[i]; else go(nd.links[i].node); } }; world.nodes.forEach(go); go(world.node()); };
  const handles=A=>{ if(A.vb) return; A.eb={}; for(const k of LISTS) if(A[k]){ gl.bindVertexArray(A[k].v); A.vb??=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); A.eb[k]=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); } gl.bindVertexArray(null); };
  { const f=R.addNight; R.addNight=(n,r)=>{ f(n,r); const A=R.areas[n]; if(A?.nl&&!A.nb){ gl.bindVertexArray(A.vaos[0]); A.nb=gl.getVertexAttrib(9,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); gl.bindVertexArray(null); } }; }
  const noNight=A=>{ if(!A.nl) return; for(const v of A.vaos){ gl.bindVertexArray(v); gl.disableVertexAttribArray(9); gl.bindBuffer(gl.ARRAY_BUFFER,A.vb); gl.vertexAttribPointer(9,4,gl.UNSIGNED_BYTE,true,60,0); } gl.bindVertexArray(null); if(A.nb) gl.deleteBuffer(A.nb); A.nb=null; gl.deleteTexture(A.nl); gl.deleteTexture(A.np3); A.nl=null; };
  const shade=T=>{ gl.deleteTexture(T.t); if(T.f) gl.deleteFramebuffer(T.f); };
  function letGo(n){ const A=R.areas[n]; if(!A) return; handles(A); delete R.areas[n]; asleep.set(n,A); cut(n); noNight(A); for(const k of ['lm','ll','pl3','p3']) if(A[k]) gl.deleteTexture(A[k]); A.maps=[A.sun.n,A.mir.n]; shade(A.sun); shade(A.mir); for(const E of A.all) bare(E); A.env=A.all.slice(0,1); if(A.litW){ if(A.litW.s) gl.deleteSync(A.litW.s); gl.deleteBuffer(A.litW.b); A.litW=null; }
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER,A.vb); gl.bufferData(gl.ARRAY_BUFFER,4,gl.STATIC_DRAW); for(const k in A.eb){ gl.bindVertexArray(A[k].v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,A.eb[k]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,4,gl.STATIC_DRAW); } gl.bindVertexArray(null);
    if(ROOMS.includes(n)){ for(const d of world.rooms()) if(d.room===n){ d.ready=false; d.a=d.t=d.w=0; } if(has('main')) world.again('main',true); } N.left++; }
  // what may go: whatever is not wanted, the longest unseen first. Never what still has to be there for the ways out of here
  function trim(hard){ const T=N.want,out=()=>Object.keys(R.areas).filter(n=>!T.includes(n)&&hostOf(n)!==here&&n!==here&&n!==prev&&n!==dusk.cand&&!busy.has(n)).sort((a,b)=>(seen[a]||0)-(seen[b]||0)),sum=()=>Object.keys(R.areas).reduce((a,n)=>a+mb(n),0); const all=T.every(has); for(const n of out()){ const L=Object.keys(R.areas).filter(m=>m!==n); if(!all&&!(hard&&(sum()>LIMIT.mb||L.length>=LIMIT.places+3))) return; if(!all&&open(here,Object.keys(R.areas))&&!open(here,L)) continue; letGo(n); } }
  // ---- coming (back)
  const busy=new Set(),EMPTY={ix:new Uint32Array(0),parts:[]};
  const bites=async(target,buf,vao,data)=>{ const N=2<<20,u=new Uint8Array(data.buffer,data.byteOffset,data.byteLength),at=()=>{ gl.bindVertexArray(vao); gl.bindBuffer(target,buf); }; at(); gl.bufferData(target,u.length,gl.STATIC_DRAW); for(let i=0;i<u.length;i+=N){ if(i){ gl.bindVertexArray(null); await rest(); at(); } gl.bufferSubData(target,i,u,i,Math.min(N,u.length-i)); } gl.bindVertexArray(null); };
  // library.js and nightdoors-live.js change a few numbers of their place before it is handed over, once. What they changed is written down, and done again whenever the place is built anew
  const before=r=>({v:r.verts.slice(),ix:Object.fromEntries(LISTS.filter(k=>r[k]).map(k=>[k,r[k].ix.slice()]))}),changed=(w,r)=>{ const a=new Int32Array(w.v.buffer),b=new Int32Array(r.verts.buffer,r.verts.byteOffset,r.verts.length); let n=0; for(let i=0;i<a.length;i++) if(a[i]!==b[i]) n++; const at=new Uint32Array(n),to=new Float32Array(n); for(let i=0,k=0;i<a.length;i++) if(a[i]!==b[i]){ at[k]=i; to[k++]=r.verts[i]; } const ix={}; for(const k in w.ix){ const p=w.ix[k],q=r[k].ix; if(p.length!==q.length||p.some((v,i)=>v!==q[i])) ix[k]=q.slice(); } return {at,to,ix}; };
  async function again(A,r){ const n=A.name,d=A.change; if(d){ for(let i=0;i<d.at.length;i++) r.verts[d.at[i]]=d.to[i]; for(const k in d.ix) r[k].ix=d.ix[k]; }
    const t=n+'~',B=await R.addArea({...r,name:t,D:{...A.D,env:[A.all[0]]},verts:new Float32Array(15),above:EMPTY,below:EMPTY,aboveC:EMPTY,belowC:EMPTY,cast:null,gv:new Float32Array(0),ga:[0,0],cv:new Float32Array(0)},rest); delete R.areas[t]; handles(B); // the renderer makes the pictures of the light as it always does, for a place without walls; the walls go into the old buffers
    for(const k of ['lm','ll','pl3','p3']) A[k]=B[k]; [['sun',0],['mir',1]].forEach(([k,i])=>{ if(B[k].n<A.maps[i]){ shade(B[k]); A[k]=R.G.shadow(A.maps[i]); } else A[k]=B[k]; }); gl.deleteTexture(B.env[0].t); for(const M of [B.above,B.below,B.aboveC,B.belowC]) gl.deleteVertexArray(M.v); gl.deleteVertexArray(B.gv); gl.deleteVertexArray(B.cv); gl.deleteBuffer(B.vb); for(const k in B.eb) gl.deleteBuffer(B.eb[k]);
    await bites(gl.ARRAY_BUFFER,A.vb,null,r.verts); for(const k in A.eb){ await bites(gl.ELEMENT_ARRAY_BUFFER,A.eb[k],A[k].v,r[k].ix); } A.dirty=true; A.half=0; A.captured=false; A.patches.length=0; asleep.delete(n); R.areas[n]=A; return A; }
  async function raise(n){ if(has(n)||busy.has(n)) return; busy.add(n); const held=fs.books.keep; fs.books.keep??=[]; try{ const b=ahead.get(n)||build(n); ahead.delete(n); const {r,n:night}=await b; if(gone()) return; await rest(); let A=asleep.get(n);
      if(A) A=await again(A,r); else { let w=null; if(r.m.more?.live){ w=before(r); await (await import('./'+r.m.more.live+'.js')).live(fs,r,rest); guard(); } if(gone()) return; const all=mirrors(r); A=await R.addArea(r,rest); if(w) A.change=changed(w,r); all(A); handles(A);
        if(r.D.room!==1){ world.fill(n); if(n==='stairwell') world.well=(await import('./stairwell-run.js')).stairwell(R,world,P); } else world.furnish(n); }
      if(night){ if(dusk.have.has(n)) R.addNight(n,night); else { N.nights.set(n,night); await dusk.fetch(n,rest); } } A.lit=false; world.bodies.changed.add(n); if(A.nt!==R.time&&A.nl) dusk.turn(n,R.time); if(r.D.room===1) world.ready(n); cost.set(n,weigh(r,A.sun.n)); N.made++; }finally{ busy.delete(n); fs.books.keep=held; } }
  // A queued room can also be waiting for the current download to finish.
  const retrying=n=>all(n).some(f=>files.retrying.has(f));
  N.retrying=room=>files.retrying.size>0&&(retrying(room)||!has(room)&&[...busy].some(retrying));
  N.nights=new Map(); N.raise=raise; N.letGo=letGo;
  // ---- mirrors
  const cube=()=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_CUBE_MAP,t); gl.texStorage2D(gl.TEXTURE_CUBE_MAP,7,gl.RGBA16F,64,64); gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR); return t; };
  function bare(E){ if(E.t) gl.deleteTexture(E.t); E.t=null; E.face=0; E.on=false; }
  const flat=(E,x,z)=>Math.hypot(E.p[0]-x,E.p[2]-z);
  const doors=n=>{ const A=R.areas[n]; return A.doors??=(()=>{ const out=new Set(); for(const w of INDEX.places[n]?.ways||[]) out.add(A.all.reduce((a,b)=>flat(a,w[1],w[3])<=flat(b,w[1],w[3])?a:b)); return out.size?[...out]:[A.all[0]]; })(); };
  const by=(n,x,z,k)=>[...R.areas[n].all].sort((a,b)=>flat(a,x,z)-flat(b,x,z)).filter((E,i)=>i<k||i<10&&flat(E,x,z)<9);
  const wanted=n=>n===hostOf(world.here)?by(n,P.p[0],P.p[2],4):ROOMS.includes(n)?R.areas[n].all:doors(n);
  // one face of one mirror. The renderer makes whatever is missing in A.env of a place that is not `captured`: so for a moment it is told that this mirror is all there is
  function face(A,E){ E.t??=cube(); const L=A.env,was=A.captured,first=R.first; A.env=[E]; A.captured=false; R.first=A.name; R.warm(); R.first=first; A.env=L; A.captured=was; if(E.face>=6){ E.on=true; if(!L.includes(E)) L.push(E); A.env=L.filter(q=>q.on||q.t); } }
  // the least that has to be there before a place can be shown at all: its shadows and its nearest mirror, at once
  N.now1=()=>{ const A=R.area; if(A.dirty) R.ready(A,false); if(A.D.full||!A.all) return; const E=by(A.name,P.p[0],P.p[2],1)[0]; for(let i=0;i<8&&(!E.on||E.face<6);i++) face(A,E); if(E.on) A.env=A.env.filter(q=>q.on); }; // face<6 although it is on: it shows the other time of day
  // one small piece of getting ready. Gives back whether there was any. First every place gets what it cannot do without: its shadows and one mirror. Then one can go in. All the other mirrors come after that, those around one's own head before the rest
  const step=()=>{ const h=hostOf(world.here); if(R.hold) return false; const order=[...new Set([h,world.here,dusk.cand,...N.want,...Object.keys(R.areas)])].filter(n=>R.areas[n]?.all);
    for(const n of order){ const A=R.areas[n]; if(A.dirty&&n!==world.here&&A!==R.area){ const f=R.first; R.first=n; R.warm(); R.first=f; return true; } if(A.D.full){ A.captured=true; continue; } const E=A.env.find(E=>E.t&&E.face<6)||!A.env.some(E=>E.on)&&wanted(n)[0]; if(E){ face(A,E); return true; } A.captured=true; }
    for(const n of order){ const A=R.areas[n],E=!A.D.full&&wanted(n).find(E=>!E.on); if(E){ face(A,E); return true; } } return false; };
  N.step=step;
  // for the tools: which ways out of here lead somewhere just now
  N.ways=()=>{ const h=hostOf(world.here); return (R.areas[h]?.m.exits||[]).map(x=>{ const k=x.kind+(x.kind==='up'||x.kind==='ramp'?'/'+x.to:''); return [k,Object.keys(R.areas).filter(n=>n!==h&&R.isReady(R.areas[n])&&(R.areas[n].m.exits||[]).some(e=>e.kind===x.kind&&(OTHER[k]?e.to!==x.to:true))).length]; }); };
  // mirrors that are far off again are given back. Those by the doors stay as long as the place does
  const tidy=()=>{ for(const n in R.areas){ const A=R.areas[n]; if(!A.all||A.env.length<(n===hostOf(world.here)?13:9)) continue; const k=new Set([...wanted(n),...doors(n)]),far=A.env.filter(E=>!k.has(E)).sort((a,b)=>flat(b,P.p[0],P.p[2])-flat(a,P.p[0],P.p[2])); for(const E of far.slice(0,2)){ A.env=A.env.filter(q=>q!==E); bare(E); } } };
  // ---- every frame: has one gone somewhere else, has it become night?
  let since=0; N.tick=dt=>{ const nd=world.node(); for(const i in nd.links) if(!has(nd.links[i].node.area)) delete nd.links[i]; const h=hostOf(world.here); if(h!==here||R.time!==time){ if(h!==here){ prev=here; here=h; visits[h]=(visits[h]||0)+1; seen[h]=++turn; } time=R.time; plan(); trim(false); } if((since+=dt)>1){ since=0; tidy(); trim(true); } N.now=here; };
  N.start=(at='main')=>{ for(const n in R.areas) handles(R.areas[n]); fs.books.keep=null; here=at; plan(at==='main'?['s4','s6']:[]); if(at==='main'){ const L=['main','s4','r1','s6','r2','r3']; N.want=[...L,...N.want.filter(n=>!L.includes(n))]; } }; // s4 and s6 are small, and between them they serve every way out of the main building. The first way out is three seconds from the start, the first classroom door five
  N.done=()=>N.want.every(has); N.busy=()=>[...busy].join();
  // the work itself: one place after the other, for as long as the page lives
  N.run=async()=>{ let bad=0; while(!gone()){ await awake(); const L=N.want.filter(n=>!has(n)),n=L.find(n=>ahead.has(n)||landed(n))||L[0]; for(const m of L.slice(0,3)) all(m).forEach(file); /* the next three are on their way while one is being made, and what is there already does not wait for what is not */ if(!n||busy.has(n)||performance.now()<bad){ trim(false); await sleep(250); continue; } trim(true); try{ await raise(n); }catch(e){ note(e); bad=performance.now()+4000; asleep.has(n)||delete R.areas[n+'~']; } } };
  { const t=dusk.turn,u=R.turnArea; dusk.turn=(n,k)=>{ if(has(n)) t(n,k); }; R.turnArea=(A,k)=>{ const L=A.litW,r=u(A,k); if(r&&L?.s){ gl.deleteSync(L.s); gl.deleteBuffer(L.b); } if(r&&A.all){ if(A!==R.area) A.env=A.env.slice(0,1); for(const E of A.all) if(!A.env.includes(E)) bare(E); } return r; }; /* where nobody is, one mirror is enough to begin with */ const a=world.again; world.again=(n,d)=>a(n,d&&has('main')); } // dusk.js may ask for a place that has gone in the meantime
  return N; }
