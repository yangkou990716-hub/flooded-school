// What the page itself does for the corridor of doors, before the place is handed to the renderer: see plan() in nightdoors.js, and NIGHTDOORS.md
import {HALL,PART,GLASS} from './nightdoors.js'; import {mulM} from './math.js';
const GLEAM=.10; // how much of the light a dark pane throws back
export async function live(fs,r,rest=async()=>{}){ const {R,world}=fs,G=R.G,gl=G.gl,name=r.name;
  r.D.sun={x0:1e4,z0:1e4,size:8}; // no daylight ever comes here: the smallest map of the sun, and nothing in it
  // the printed sheet: leaves, plates, the blackboard, the ceiling. It takes the place of the school's signs while this place is drawn
  const url=new URL('../data/nightdoors.jpg',import.meta.url).href; let sheet; try{ sheet=await R.setStrips(await (await import('./prep.js')).strips(url,256),rest); }catch{ const i=new Image(); i.crossOrigin='anonymous'; i.src=url; await i.decode(); sheet=R.setSign(0,0,i); }
  const black=G.tex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR,new Uint8Array([0,0,0,255]));
  // every list of triangles is put in a new order: those of the corridor itself apart from those of the rooms and ways behind its walls
  for(const k of ['above','below','aboveC','belowC']) hallFirst(r[k],r.verts);
  // ---- the same corridor, drawn once more from somewhere else. An echo is the place itself with another camera: what() turns the camera, and the corridor appears where it is wanted. The renderer
  // takes it for one more area seen through doorways, and knows nothing of this; G.use sees which area it is about to draw by the array that every area hands over as uPrS
  let A=null,mode=0,glimpse=false,mine=false,flipped=false,eye=[0,0,0]; const echoes=[];
  const use=G.use; G.use=(P,v)=>{ if(v&&A){ if(v.uLM!==undefined){ mine=v.uLM===A.lm; const e=mine&&v.uPrS.echo; if(flipped&&!e?.mirror){ gl.frontFace(gl.CCW); flipped=false; } if(mine){ mode=v.uMode; glimpse=v.uEnvK<0; v.uSign=sheet; if(!e) eye=v.uEye; else{ e.what(v); if(e.mirror){ gl.frontFace(gl.CW); flipped=true; } } } } else if(v.uSky!==undefined&&mine){ v.uSky=black; v.uAmb=0; flipped=false; } } use(P,v); };
  const echo=(what,box,o={})=>{ const X=Object.create(A); X.prS=[...A.prS]; X.prS.echo={what,...o}; for(const k of ['above','below','aboveC','belowC']) X[k]={v:A[k].v,parts:A[k].parts.filter(p=>p.hall).map(p=>({...p,...box(p)}))}; Object.defineProperty(X,'ajar',{get:()=>({has:id=>id===PART.lit?mode!==2:id!==PART.glass})}); return X; };
  // ---- the dark panes. By night a pane before a dark room is a mirror. All shut panes of a wall lie in one plane, so one mirrored corridor serves them all. It is drawn as if the tubes burned at a tenth, and pressed flat against
  // the back of the wall (every point is moved towards the eye, which changes nothing in the picture), so that no room behind can stand in its way.
  // n: which way the glass looks, p: a point of it, side: 1 the north wall, -1 the south wall, from: how far from that wall begins what is mirrored
  const mirror=(n,p,side,from)=>{ const d=n[0]*p[0]+n[1]*p[1]+n[2]*p[2],wall=side>0?HALL.z0:HALL.z1,back=wall-side*(GLASS+.001),to=q=>{ const s=n[0]*q[0]+n[1]*q[1]+n[2]*q[2]-d; return q.map((c,i)=>c-2*s*n[i]); };
    return echo(v=>{ const e=v.uEye,k=.98/Math.max((e[2]-back)*side,.02),T=[]; for(let j=0;j<4;j++){ const c=[0,1,2].map(i=>(i===j?1:0)-2*n[i]*(j<3?n[j]:-d)),w=(j===3?1:0)+k*side*((j===3?back:0)-c[2]),u=w-(j===3?1:0); T.push(c[0]+e[0]*u,c[1]+e[1]*u,c[2]+e[2]*u,w); } v.uVP=mulM(v.uVP,T); v.uEye=to(e); v.uDim*=GLEAM; v.uLM=black; v.uCl=[side,wall+side*from,0]; },
      b=>{ const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]; for(let c=0;c<8;c++) to([0,1,2].map(i=>(c>>i&1?b.hi:b.lo)[i])).forEach((w,i)=>{ lo[i]=Math.min(lo[i],w); hi[i]=Math.max(hi[i],w); }); return {lo,hi}; },{mirror:true}); };
  const straight=(rects,n,p)=>({[Symbol.iterator]:()=>(mode===0&&(!n||eye.reduce((t,c,i)=>t+(c-p[i])*n[i],0)>.03)?rects:[])[Symbol.iterator]()}); // seen only straight, not in the water nor through it: there the panes are plain dark glass
  const add=R.addArea; R.addArea=async(q,w)=>{ const X=await add(q,w); if(q===r){ R.addArea=add; A=X; const y=HALL.y; for(const [z,s] of [[HALL.z0,1],[HALL.z1,-1]]) echoes.push({A:mirror([0,0,s],[0,0,z-s*GLASS],s,-.05),through:straight([[HALL.x0,HALL.x1,y+1.1,y+2.6,z-.11]])});
      for(const {n,p,box} of r.m.more.ajar||[]){ const s=Math.sign(n[2]),z=s>0?HALL.z0:HALL.z1; echoes.push({A:mirror(n,p,s,.62),through:straight([box],n,p)}); }
      const exits=A.m.exits; Object.defineProperty(A.m,'exits',{get:()=>world.here===name||night()?exits:[]});
      Object.defineProperty(A,'ajar',{configurable:true,get:()=>({has:id=>id===PART.glass?mode===0&&!glimpse:id===PART.lit?mode!==2:true}),set(){}}); } return X; };
  const see=world.see; world.see=()=>{ const L=see(); return world.here===name&&A?[...L,...echoes]:L; };
  // ---- how it fits into the school. Every visit finds it as it was built: no desk turned, no water risen, nothing changed behind one's back, and the tubes as bright as ever
  const come=world.arrive; world.arrive=(n,nd,...o)=>{ if(n===name){ nd.how=0; nd.still=true; nd.dim=1; } return come(n,nd,...o); };
  // Only the night leads here. R.time is 1 at night, 0 by day (branch v5). A school that knows no night leads here only when asked to by ?with=nightdoors
  const asked=new URLSearchParams(location.search).get('with')===name,night=()=>R.time===undefined?asked:R.time===1;
  // It is baked and drawn the same way at any hour, by the programs of the day, and the eye gets used to it as it does by day
  const frame=R.frame,ready=R.isReady,meter=R.meter; R.frame=(...a)=>{ if(!R.time||!A||R.area!==A) return frame(...a); const t=R.time; R.time=0; try{ return frame(...a); }finally{ R.time=t; } };
  R.isReady=X=>X===A?!A.dirty&&!!A.captured:ready(X); R.meter=(X,p,under)=>{ if(!R.time||X!==A) return meter(X,p,under); const t=R.time; R.time=0; try{ return meter(X,p,under); }finally{ R.time=t; } }; fs.dusk?.have?.add(name);
  const up=world.update; let was=''; world.update=(dt,P)=>{ const now=world.here+night(); if(now!==was){ was=now; if(!night()&&world.here!==name) for(const nd of world.nodes) for(const i in nd.links) if(nd.links[i].node.area===name) delete nd.links[i]; } up(dt,P); };
}
function hallFirst(q,v,sd=15){ const {ix}=q,out=new Uint32Array(ix.length),parts=[]; let n=0; const far=1e9,inside=i=>{ const z=v[i*sd+2]; return z>HALL.z0-.115&&z<HALL.z1+.115; };
  for(const p of q.parts) for(const hall of [true,false]){ const from=n,lo=[far,far,far],hi=[-far,-far,-far]; for(let t=p.off/4,e=t+p.n;t<e;t+=3){ if((inside(ix[t])&&inside(ix[t+1])&&inside(ix[t+2]))!==hall) continue; for(let j=0;j<3;j++){ const i=ix[t+j]; out[n++]=i; for(let c=0;c<3;c++){ const w=v[i*sd+c]; if(w<lo[c]) lo[c]=w; if(w>hi[c]) hi[c]=w; } } } if(n>from) parts.push({off:from*4,n:n-from,lo,hi,leaf:p.leaf,hall}); }
  q.ix=out; q.parts=parts; }
