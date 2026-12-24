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
  // the programs of the night are made on the side, long before they are wanted
  D.make=()=>{ if(!D.set&&R.nightPrograms(true)) D.set=true; };
  // everything loose is lit by hand and has to be told
  const relight=()=>{ for(const n in R.areas) B.changed.add(n); world.again?.('main',true); world.well?.relight?.(); };
  // for the tools and for trying things out: at once, wherever one stands
  D.now=t=>{ t=t?1:0; if(t) while(!R.nightPrograms()); reset(); R.mix=1; R.eye=t; if(R.time===t&&all().every(n=>R.areas[n].nt===t)) return; R.time=t; for(const n in R.areas) if(!t||D.have.has(n)) D.turn(n,t); relight(); D.since=0; D.next=long(); D.armed=false; };

  // ---- how it turns. Nobody is meant to notice, so there is nothing to see, to hear or to feel: only where day and night look alike does the one take the other's place, and what little is different there goes over slowly
  const WELL='stairwell',DEEP=-19.5,STAY=45,long=()=>(16+10*Math.random())*60,smooth=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
  Object.assign(D,{since:0,next:long(),low:0,armed:true,turns:[],state:'rest',cand:null,busy:false}); let queue=[],to=0,from=null,beat=0;
  const reset=()=>{ D.state='rest'; D.cand=null; queue=[]; R.hold=false; world.fate=null; D.low=0; };
  const all=()=>Object.keys(R.areas), ready=()=>D.set&&all().every(n=>D.have.has(n)), night=()=>R.time; D.ready=ready;
  const settled=A=>!A.dirty&&(A.captured||!!A.D.full);
  const rest=(t,first)=>{ queue=all().filter(n=>R.areas[n].nt!==t&&n!==world.here).sort((a,b)=>(b===first)-(a===first)); R.first=first||null; D.state='rest'; D.since=0; D.next=long(); D.low=0; D.armed=false; D.cand=null; R.hold=false; world.fate=null; D.turns.push([t,world.here]); };
  // the small ways without any light: how far one is past the corner's middle, below nothing on this side
  const dark=P=>{ for(const x of R.areas[world.here]?.m.exits||[]){ if(x.kind!=='dark'||Math.abs(P.p[1]-x.y)>.9) continue; const a=P.p[0]-x.p[0],b=P.p[2]-x.p[1],c=Math.cos(x.yaw),s=Math.sin(x.yaw),u=a*c+b*s,v=-a*s+b*c; if(u>4.2&&u<5.8&&v>-.8&&v<3.8) return {x,e:v-1.5}; } return null; };
  D.tick=(P,dt)=>{ if(!D.set) return; if(!D.tried&&D.have.has(world.here)&&!R.hold){ D.tried=true; R.rehearse(P.cam); } const here=world.here,A=R.areas[here],y=P.cam[1]; D.since+=dt; R.eye+=Math.sign(night()-R.eye)*Math.min(Math.abs(night()-R.eye),dt/9); if(queue.length&&(beat=(beat+1)%5)===0){ const n=queue.shift(); if(n!==world.here||R.areas[n].nt!==R.time) D.turn(n,R.time); }
    D.busy=!!queue.length||all().some(n=>n!==here&&!settled(R.areas[n]));
    if(D.state==='rest'&&!D.still){ // still: for the tools, it stays as it is
      if(!(here===WELL&&y<-6)) D.armed=true;
      // down there every wall looks the same by day and by night (deepK in render.js, nightAt in the shaders). Only straight up the shaft one still sees the daylight, however deep one is. So it waits until nobody looks up, and then it takes no time at all
      if(here===WELL&&D.armed&&y<DEEP+2&&ready()&&!D.busy){ D.low+=dt; if(D.low>STAY&&y<DEEP&&P.pitch<.68-(innerWidth<innerHeight?.675:.565)){ to=1-R.time; D.state='well'; R.hold=true; world.fate=null; R.time=to; R.mix=1; world.well?.relight?.(); D.turn(WELL,to); } } else if(y>DEEP+3||here!==WELL) D.low=0;
      // now and then, when it has been the same for very long: a place with such a way is brought over beforehand, while nobody can get to it
      if(D.state==='rest'&&here!==WELL&&D.since>D.next&&ready()){ const links=Object.values(world.node().links).map(l=>l.node.area),C=D.cand; if(C&&(C===here||links.includes(C))){ D.cand=null; D.turn(C,R.time); } else if(!C&&!D.busy){ const L=all().filter(n=>n!==here&&n!==WELL&&R.areas[n].nl&&!links.includes(n)&&(R.areas[n].m.exits||[]).some(x=>x.kind==='dark')); if(L.length){ D.cand=L[Math.floor(Math.random()*L.length)]; D.turn(D.cand,1-R.time); R.first=D.cand; } }
        else if(C&&settled(R.areas[C])){ const z=dark(P); if(z&&z.e>-1.3&&z.e<-.5){ D.state='dark'; from=here; to=1-R.time; world.fate=x=>x===z.x?C:null; } } } }
    else if(D.state==='well'){ // it has happened. What is left is work: the shadows and mirrors of this place, then the rest of the school, before one is up there again
      if(here!==WELL){ D.now(to); D.turns.push([to,here]); return; } if(y>-9||settled(A)){ if(!settled(A)) R.ready(A,true); rest(to); } }
    else { const z=dark(P),s=here===from?(z?z.e:-9):here===D.cand?(z?-z.e:9):-9, C=D.cand;
      if(s<-.5){ R.time=1-to; R.mix=1; R.hold=false; if(!z||z.e<-1.4){ D.state='rest'; world.fate=null; } }
      else if(s<.5){ R.time=1; R.hold=true; const k=smooth(-.5,.5,s); R.mix=to?k:1-k; B.changed.add(here); }
      else { R.time=to; R.mix=1; B.changed.add(here); const f=from; rest(to,f); } } };
  // how far the nearest tube is that still burns there, for its hum
  const burning={}; D.lamp=P=>{ const n=world.here,L=burning[n]??=(R.areas[n]?.m.lamps||[]).filter((l,i)=>l[3]&&l[3]<.65||cfg(n).on[i]||cfg(n).sp?.[i]); let d=40; for(const l of L) d=Math.min(d,Math.hypot(l[0]-P.cam[0],l[1]-P.cam[1],l[2]-P.cam[2])); return d; };
  return D; }
