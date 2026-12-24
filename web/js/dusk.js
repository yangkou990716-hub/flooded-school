// The one change that is never seen: day becomes night, and night day. This part fetches the light of the night and brings the whole school over.
import {Mesh,MAT as M} from './geom.js'; import {lit,cfg} from './night.js'; import {THINGS,NIGHT_TYPES,MOVED,GONE} from './night-things.js';
// a tube that only burns at night: the glowing pane alone, where a dead lamp hangs, or with its case
function tube(box){ const m=new Mesh('ntube'); m.quad([-.58,-.079,-.095],[1.16,0,0],[0,0,.19],M.FROST,{tint:.985}); if(box) m.box([-.6,-.075,-.11],[.6,0,.11],M.CABINET,{skip:'Yy'}); return m; }
export function makeDusk(R,world,prepare){ const D={have:new Set()},B=world.bodies; R.addType('ntube',tube(0)); R.addType('nlamp',tube(1)); for(const k in NIGHT_TYPES) R.addType(k,NIGHT_TYPES[k]());
  const q=y=>[0,Math.sin(y/2),0,Math.cos(y/2)],special=n=>{ const A=R.areas[n],T=THINGS[n]; A.sp=cfg(n).always||T&&(!T.odd||A.odd)?1:0; };
  // what is drawn there at night and not by day
  const things=n=>{ const A=R.areas[n],o={},put=(k,g,p,y,c)=>(o[k]??=[]).push([g,p,y,c]); for(const l of lit(n,A.m.lamps||[])) put(l.box?'nlamp':'ntube',l.g,l.p,-l.yaw,l.box?1:0); for(const [k,x,y,z,a] of THINGS[n]?.show||[]) put(k,k==='nclock'?0:3,[x,y,z],a,['ntv','nfloorlamp','ncart'].includes(k)?-1:1); /* lit from the side one sees it from */ A.ghost=THINGS[n]?.ghost; special(n);
    A.extra=()=>{ if(!A.nt) return {}; const r={}; for(const k in o){ const L=o[k].filter(([g])=>g!==3||A.sp>0).flatMap(([,p,y,c])=>[...p,0,...q(y),...(c?R.probeAt(A,[p[0]+Math.sin(y)*c*.4,p[1]+.5,p[2]+Math.cos(y)*c*.4]):[0,0,0])]); if(L.length) r[k]=L; } if(THINGS[n]?.flames&&A.sp){ const L=B.list.filter(b=>b.area===n&&b.type==='boat').flatMap(b=>[b.x,b.y,b.z,0,...q(b.yaw),.3,.13,.03]); if(L.length) r.nflame=L; } return r; }; };
  // what lies otherwise at night, and what is gone. A place that has just been laid out lies as by day
  const away={}; const arrange=(n,t)=>{ const A=R.areas[n]; if(!A) return; const L=B.list.filter(b=>b.area===n&&(b.nt||0)!==t); if(MOVED[n]) MOVED[n](L); if(GONE[n]){ if(t) for(let i=B.list.length;i--;){ const b=B.list[i]; if(b.area===n&&!b.nt&&GONE[n](b)){ (away[n]??=[]).push(b); B.list.splice(i,1); } } else if(away[n]){ B.list.push(...away[n]); away[n]=null; } } for(const b of L) b.nt=t;
    if(THINGS[n]?.solid&&A.solidAt!==t){ A.solidAt=t; const C=A.m.colliders; if(t) for(const [a,b] of THINGS[n].solid) C.push({a,b,tag:'prop',night:1}); else for(let i=C.length;i--;) if(C[i].night) C.splice(i,1); world.again?.(n); } special(n); B.changed.add(n); };
  world.laid=n=>{ away[n]=null; if(D.have.has(n)||!R.areas[n].nt) arrange(n,R.areas[n].nt?1:0); };
  D.fetch=async(n,rest)=>{ if(D.have.has(n)||!R.areas[n]) return; const r=await prepare(n,1); await rest(); R.addNight(n,r); things(n); D.have.add(n); };
  D.turn=(n,t)=>{ R.turnArea(R.areas[n],t); arrange(n,t); };
  // everything loose is lit by hand and has to be told
  const relight=()=>{ for(const n in R.areas) B.changed.add(n); world.again?.('main',true); world.well?.relight?.(); };
  // for the tools and for trying things out: at once, wherever one stands
  D.now=t=>{ t=t?1:0; if(t) while(!R.nightPrograms()); R.mix=1; if(R.time===t) return; R.time=t; for(const n in R.areas) if(!t||D.have.has(n)) D.turn(n,t); relight(); };
  return D; }
