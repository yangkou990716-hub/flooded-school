// The one change that is never seen: day becomes night, and night day. This part fetches the light of the night and brings the whole school over.
import {Mesh,MAT as M} from './geom.js'; import {lit} from './night.js';
// a tube that only burns at night: the glowing pane alone, where a dead lamp hangs, or with its case
function tube(box){ const m=new Mesh('ntube'); m.quad([-.58,-.079,-.095],[1.16,0,0],[0,0,.19],M.FROST,{tint:.985}); if(box) m.box([-.6,-.075,-.11],[.6,0,.11],M.CABINET,{skip:'Yy'}); return m; }
export function makeDusk(R,world,prepare){ const D={have:new Set(),ready:false}; R.addType('ntube',tube(0)); R.addType('nlamp',tube(1));
  const lamps=n=>{ const A=R.areas[n],o={}; for(const l of lit(n,A.m.lamps||[])) (o[l.box?'nlamp':'ntube']??=[]).push([l.g,[...l.p,0,0,Math.sin(-l.yaw/2),0,Math.cos(l.yaw/2),0,0,0]]); A.extra=()=>{ const r={}; for(const k in o){ const L=o[k].filter(([g])=>g!==3||A.sp>0).flatMap(([,v])=>v); if(L.length) r[k]=L; } return r; }; };
  D.fetch=async(n,rest)=>{ if(D.have.has(n)||!R.areas[n]) return; const r=await prepare(n,1); await rest(); R.addNight(n,r); lamps(n); D.have.add(n); };
  // everything loose is lit by hand and has to be told
  const relight=()=>{ for(const n in R.areas) world.bodies.changed.add(n); world.again?.('main',true); world.well?.relight?.(); };
  // for the tools and for trying things out: at once, wherever one stands
  D.now=t=>{ t=t?1:0; if(t) while(!R.nightPrograms()); R.mix=1; if(R.time===t) return; R.time=t; for(const n in R.areas) R.turnArea(R.areas[n],t); relight(); };
  return D; }
