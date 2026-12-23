// What is different when one comes back: one or two ordinary things, or nothing. Never while it could be seen, never with a sound.
// Some places never change, and nothing says which.
import {Carve} from './carve.js'; import {fwd} from './math.js';
export const RAISE=.15;                       // the water comes up by almost one step, and stays up
export const WET={ramp:1,wade:1,dive:1};      // ways between with water in them: it has to stand equally high at both ends
export function makeBehind(W,R,B){
  const A=R.areas,S={log:[],odds:1,wait:50,group:null},rnd=()=>Math.random(),pick=L=>L[Math.floor(rnd()*L.length)],group=n=>n==='main'?['main','r1','r2','r3'].filter(k=>A[k]):[n];
  S.group=group;
  // could this be seen from where one stands: itself, or its picture in the water? r: how large it is
  S.sees=(P,p,r=.6)=>{ const c=P.cam,f=fwd(P.yaw,P.pitch),asp=innerWidth/innerHeight,half=Math.atan(Math.tan((asp<1?1.35:1.13)/2)*Math.hypot(1,asp))+.12,lv=A[W.here]?.lv||0;
    const cone=y=>{ const d=[p[0]-c[0],y-c[1],p[2]-c[2]],L=Math.hypot(...d); return L<r+.5||Math.acos(Math.max(-1,Math.min(1,(d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/L)))<half+Math.asin(Math.min(1,r/L)); };
    if(!cone(p[1])&&!cone(2*lv-p[1])) return false;
    for(const [a,h] of [[0,0],[0,r],[0,-r*.8],[r,0],[-r,0]]){ const d=[p[0]-c[0],p[1]+h-c[1],p[2]-c[2]],l=Math.hypot(d[0],d[2])||1; d[0]+=-(p[2]-c[2])/l*a; d[2]+=(p[0]-c[0])/l*a; const L=Math.hypot(...d),n=Math.ceil(L/.14); let clear=true; for(let i=1;i<n;i++){ const t=i/n; if(t*L>L-r-.25) break; if(!W.eye.in(c[0]+d[0]*t,c[1]+d[1]*t,c[2]+d[2]*t)){ clear=false; break; } } if(clear) return true; } return false; };
  // how high the water stands in a place; what floats there comes up with it
  S.setLevel=(n,lv)=>{ for(const k of group(n)){ const was=A[k].lv||0; if(was===lv) continue; A[k].lv=lv; for(const b of B.list) if(b.area===k&&b.mode==='float') b.y+=lv-was; B.changed.add(k); } };
  // a door leaf standing open: the shut one is left out of the drawing, a loose one hangs in its place
  const leafs=n=>A[n].m.leaves||[], spot=(L,th)=>[Math.cos(L.yaw+th),Math.sin(L.yaw+th)];
  const swing=(n,L)=>{ for(const th of rnd()<.5?[1.35,-1.35,.9,-.9]:[-1.35,1.35,-.9,.9]){ const [c,s]=spot(L,th); if([.3,.6,.88].every(d=>[.3,1.1,2.0].every(h=>W.q.in(L.p[0]+c*d,L.p[1]+h,L.p[2]+s*d)))) return th; } return 0; };
  S.openLeaf=(n,nd,L)=>{ const th=swing(n,L); if(!th) return false; (nd.ajar??=new Map()).set(L.id,th); const b=B.add(n,'leaf',L.p[0],L.p[2],-(L.yaw+th),{y:L.p[1]+.004,floor:L.p[1],mode:'sunk',v:.5}); b.leaf=L.id; S.fit(n,nd); return true; };
  S.fit=(n,nd)=>{ const X=A[n]; X.ajar=nd.ajar||null; for(const L of leafs(n)){ const th=nd.ajar?.get(L.id),shut=X.m.blocks[L.b-1]; if(shut) shut.off=!!th; if(L.o) L.o.off=!th; if(th&&(!L.o||L.th!==th)){ const [c,s]=spot(L,th),q=(a,b)=>[L.p[0]+c*a-s*b,L.p[2]+s*a+c*b]; if(L.o) X.m.blocks.splice(X.m.blocks.indexOf(L.o),1); L.o=new Carve().block([q(.05,-.02),q(L.w,-.02),q(L.w,.02),q(.05,.02)],L.p[1],L.p[1]+2.1,'leaf'); L.th=th; X.m.blocks.push(L.o); } } X.num=nd.num||0; X.patchAll=1; W.again(n); };
  // ---- the kinds of change. each returns whether it found something to change
  const near=(p,Y)=>!Y||Math.hypot(p[0]-Y.p[0],p[2]-Y.p[1])<13, known=(L,nd,Y,at,id)=>{ const k=L.filter(o=>nd.seen?.has(id(o))); return k.length?k:L.filter(o=>near(at(o),Y)); };
  const chairs=n=>B.list.filter(b=>b.area===n&&b.type==='chair'&&b.mode==='stand'), cid=b=>b.id??=(S.ids=(S.ids||0)+1);
  const DO={
    chair:(n,nd,Y,ok)=>{ const b=pick(known(chairs(n),nd,Y,b=>[b.x,b.y,b.z],b=>'c'+cid(b)).filter(b=>!b.turned&&(!ok||ok([b.x,b.y+.4,b.z],.75)))); if(!b) return false; b.yaw+=(rnd()<.5?-1:1)*(1.45+rnd()*1.6); b.turned=1; B.changed.add(n); return true; },
    door:(n,nd,Y,ok)=>{ const L=pick(known(leafs(n).filter(L=>!nd.ajar?.has(L.id)&&(L.b?swing(n,L):0)),nd,Y,L=>L.p,L=>'d'+L.id).filter(L=>!ok||ok([L.p[0],L.p[1]+1.05,L.p[2]],1.5))); return !!L&&S.openLeaf(n,nd,L); },
    number:(n,nd,Y,ok)=>{ const L=A[n].m.boards||[]; if(!L.length||(nd.num||0)>2||ok&&!L.every(p=>ok(p,2.1))) return false; nd.num=(nd.num||0)+1; A[n].num=nd.num; return true; },
    water:(n,nd,Y,ok)=>{ if(ok||nd.lv||!Y||WET[Y.kind]) return false; nd.lv=RAISE; return true; },
    room:(n,nd,Y,ok)=>{ if(ok||n!=='main') return false; const d=pick(W.rooms().filter(d=>d.ready&&d.t<.1)); if(!d) return false; d.a=d.t=1.3; d.w=0; W.again(n,true); return true; },
    steps:(n,nd,Y,ok)=>ok||!Y?false:W.trail(n,Y) };
  const ODDS={chair:1.3,door:1.2,number:1.2,water:1.1,room:.6,steps:.3};
  const some=(n,nd,Y,k,ok)=>{ const L=Object.keys(ODDS),done=[]; while(k>0&&L.length){ let t=L.reduce((s,q)=>s+ODDS[q],0)*rnd(),i=0; while(i<L.length-1&&(t-=ODDS[L[i]])>0) i++; const q=L.splice(i,1)[0]; if(q==='steps'&&done.length===0&&rnd()<.6) continue; if(DO[q](n,nd,Y,ok)){ done.push(q); k--; } } if(done.length) S.log.push([n,...done]); return done; };
  S.some=some; S.DO=DO;
  // coming into a place by the way on Y. here: how high the water stood where one came from
  S.arrive=(n,nd,Y,here,back)=>{ nd.still??=nd.times>0?false:rnd()<.34; nd.lv??=0; const wet=Y&&WET[Y.kind]; if(back&&!nd.still&&S.t-(nd.left??-99)>12) some(n,nd,Y,rnd()<.62?1:2); if(wet) nd.lv=here; S.setLevel(n,nd.lv); S.fit(n,nd); S.nd=nd; S.n=n; S.L=null; S.seen=new Map(); S.quiet=0; };
  // ---- while one walks about in a place: what was looked at, and has been out of sight for a while, may not be as it was
  S.t=0; let at=0; S.tick=(dt,P)=>{ S.t+=dt; const n=S.n,nd=S.nd; if(!nd||W.here!==n) return; nd.left=S.t; S.quiet+=dt; if(!S.L||(at%600)===0) S.L=[...chairs(n).map(b=>['c'+cid(b),()=>[b.x,b.y+.4,b.z],.5]),...leafs(n).map(L=>['d'+L.id,()=>[L.p[0]+Math.cos(L.yaw)*.45,L.p[1]+1.05,L.p[2]+Math.sin(L.yaw)*.45],1]),...(A[n].m.boards||[]).map((p,i)=>['b'+i,()=>p,1.6])]; at++;
    const q=S.L[at%Math.max(1,S.L.length)]; if(q){ const p=q[1](); if(Math.hypot(p[0]-P.cam[0],p[2]-P.cam[2])<14&&S.sees(P,p,q[2])){ (nd.seen??=new Set()).add(q[0]); S.seen.set(q[0],S.t); } }
    if(nd.still||S.quiet<S.wait||(nd.turns||0)>3||at%60||rnd()>.07*S.odds) return; // about once in a quarter of a minute, after the first fifty seconds
    const ok=(p,r)=>Math.hypot(p[0]-P.cam[0],p[2]-P.cam[2])>4.5&&!S.sees(P,p,r), fresh=new Set([...S.seen].filter(([,t])=>S.t-t>9).map(([k])=>k)); if(!fresh.size) return; const keep=nd.seen; nd.seen=fresh; const d=S.some(n,nd,null,1,ok); nd.seen=keep; if(d.length){ S.quiet=0; nd.turns=(nd.turns||0)+1; } };
  return S;
}
