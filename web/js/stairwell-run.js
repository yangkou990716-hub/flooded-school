// What the stairwell needs while it is being swum: the floors that go on for ever, the painted numbers, the light that a swimmer's
// strokes send down the walls, and the sound that closes in with depth. Used by stairwell.html; to plug it into the school see STAIRWELL.md.
import {Mesh,MAT as M} from './geom.js'; import {DIGITS} from './stairwell-digits.js'; import {NAME,LOOP,PERIOD,LAST,F,H,HALF,SHAFT,WELL,kind} from './stairwell.js';
const span=PERIOD*H;
// the number painted on the wall of a floor, `turns` rounds of the endless part further down
export const label=(i,turns=0)=>{ if(kind(i)===8) return '3F'; const n=i+turns*PERIOD; return n<3?(3-n)+'F':'B'+(n-2); };
function numeral(ch){ const m=new Mesh('n'+ch),[w,P]=DIGITS[ch],h=.46; m.quads.push({o:[0,0,0],u:[w*h,0,0],v:[0,h,0],n:[0,0,1],mat:M.CABINET,tint:.86,texel:.2,polys:P.map(p=>p.map(([x,y])=>[x/w,y]))}); return m; }
export function stairwell(R,world,P){ const A=R.areas[NAME],W={turns:0,max:0}; let shown='';
  for(const ch in DIGITS) R.addType('n'+ch,numeral(ch));
  // the numbers are laid out anew for every round, together with whatever else is loose in the place
  const extra={}; const lay=()=>{ for(const k in extra) delete extra[k]; for(let i=0;i<LAST;i++) for(const [x,z,yaw] of [[SHAFT.x1-.012,5.62,-Math.PI/2]]){ const y=F(i)+1.42,t=label(i,i>=LOOP?W.turns:0),w=[...t].reduce((s,c)=>s+DIGITS[c][0]*.46,0); let s=-w/2; for(const c of t){ const p=[x+Math.cos(yaw)*s,y,z-Math.sin(yaw)*s]; (extra['n'+c]??=[]).push(...p,0,0,Math.sin(yaw/2),0,Math.cos(yaw/2),...R.probeAt(A,[p[0]-.3,y+.2,z]).map(v=>v*1.28)); s+=DIGITS[c][0]*.46; } } };
  // world.js lays out what lies about anew for every visit: some of it turned, some missing. What lies on the second set of the endless floors, and below, has to lie as it does on the first
  const twin=()=>{ const L=world.bodies.list,on=b=>b.area===NAME,deep=F(sinks)+.1; for(let i=L.length;i--;) if(on(L[i])&&L[i].floor<deep) L.splice(i,1); for(const b of L.filter(b=>on(b)&&b.floor<F(LOOP)+.1)) for(let d=span;b.floor-d>F(LAST)-.1;d+=span) L.push({...b,id:undefined,y:b.y-d,floor:b.floor-d}); world.bodies.changed.add(NAME); };
  // the water stays where it is here. A little higher, the strip of wall it has newly covered still has the light of a dry wall: from under water that is a pale band all along the corridor of 2F
  const D=world.behind?.DO; if(D?.water){ const rise=D.water; D.water=(n,...o)=>n===NAME?false:rise(n,...o); }
  const sinks=LOOP+PERIOD,come=world.arrive; world.arrive=(n,...o)=>{ come(n,...o); if(n===NAME) twin(); }; twin(); W.twin=twin;
  const was=R.setLoose; R.setLoose=(a,data,shade)=>was(a,a===A&&!('door' in data)?{...data,...extra}:data,shade); const show=()=>{ const s=''+W.turns; if(s===shown) return; shown=s; lay(); world.bodies.changed.add(NAME); }; W.show=show;
  // swimming past the second set of the endless floors: set back into the first, where everything looks the same. Only while the
  // surface, which is nearer from there, is not in the picture. Nothing is counted on the way up: it is always shorter
  W.loop=P=>{ if(world.here!==NAME) return false; const y=P.cam[1],deep=F(sinks)+.6; if(y>deep) return false; if(P.pitch>.05&&y>F(LAST-2)) return false; P.carry(p=>p,0,span); W.turns++; W.max=Math.max(W.max,W.turns); show(); return true; };
  // how deep the eye is, 0 at the surface, 1 where no light comes down any more
  W.depth=P=>Math.max(0,Math.min(1,-P.cam[1]/22));
  // the waves are only kept in a square round the eye. Light slants in from the windows, so under water the square goes to where the light in view came through the surface
  { const w=R.water,st=w.step; w.step=(dt,x,z,lit)=>{ const d=R.area===A?Math.min(6.2,Math.max(0,eyeY)):0; st(dt,x-.28*d,z-.70*d,lit); }; } let eyeY=0; W.look=y=>{ eyeY=-y; };
  // Two of the three pictures behind every frame are of the surface. Deep down, or round the corner in a corridor, it cannot be in sight: then they are left empty.
  // render.js goes through the list of what is in sight once to prepare and once for each picture, the surface's two first
  const all=[{A}]; W.sealed=(p,pitch,fov=1.13)=>{ const d=-p[1]; return p[2]>SHAFT.z1+.3?d>7.6:d>6&&pitch+fov/2+.25<Math.atan2(d,5); }; W.see=(p,pitch,fov)=>{ if(pitch<.12-(fov||1.13)/2||!W.sealed(p,pitch,fov)) return all; /* with the head down render.js leaves them out by itself, and the count would be wrong */ let n=0; return {map:f=>all.map(f),find:f=>all.find(f),[Symbol.iterator]:()=>(n++===1||n===3?[]:all)[Symbol.iterator]()}; };
  // what a swimmer moves under water comes up as slow swells, and those carry the light on the walls
  let t=0,side=1; W.stir=(P,dt)=>{ if(P.cam[1]>-.05+(A.lv||0)||P.cam[1]<-13) return; const go=Math.min(1,Math.hypot(...P.v)/1.0); t+=dt*(.25+go); if(t<.42) return; t=0; side=-side; const k=(.35+.65*go)*(1+P.cam[1]/16); if(go<.12) return; const r=()=>Math.random()-.5;
    for(let i=0;i<3;i++) world.water.push((WELL.x0+WELL.x1)/2+r()*2.2,(WELL.z0+WELL.z1)/2+r()*2.6,.13+.10*Math.random(),side*(i-1||1)*.020*k); // over the well
    for(let i=0;i<5;i++) world.water.push(P.cam[0]+r()*6,-.9-3.6*Math.random(),.13+.12*Math.random(),(i&1?1:-1)*.022*k); }; // and outside, over the light that comes in at the windows
  // player.js takes a body that gets no further sideways for one that is stuck, and after nine seconds puts it back where it came from. Someone swimming straight down is not stuck:
  // a millimetre to and fro, taken back before anything is drawn, says so. It also lets the strokes be heard on the way down
  // up against a railing, a sill or a desk while swimming on: the body is carried over it, as anyone's would be
  let gone=0,from=[9e9,0]; const lift=(dt,I)=>{ if(Math.hypot(P.p[0]-from[0],P.p[2]-from[1])>.6){ from=[P.p[0],P.p[2]]; gone=0; } if(gone>1.25||I.z<.4||I.down||P.pitch<-.7||P.sp>.35) return; const q=world.q,y=P.p[1]+P.eye,a=-Math.sin(P.yaw),b=-Math.cos(P.yaw),at=h=>[.25,.30,.35,.40].every(s=>q.in(P.p[0]+a*s,y+h,P.p[2]+b*s)); if(at(-.55)&&at(-.25)&&at(.05)) return; let h=.2; while(h<1.35&&!(at(h)&&at(h+.35)&&at(h+.7))) h+=.1; if(h>=1.35) return; const r=.75*dt; if(q.in(P.p[0],y+.2+r,P.p[2])){ gone+=r; P.p[1]+=r; P.camY+=r; P.cam[1]+=r; if(P.v[1]<0) P.v[1]=0; } };
  { const up=P.update; let s=1; P.update=(dt,I)=>{ P.climb=world.here===NAME&&!!P.cam&&P.cam[1]<-1.2; /* climbing out looks for the highest floor under the sky: from a drowned landing that is the one three storeys up */ const go=world.here===NAME&&P.swim>.5&&Math.abs(P.v[1])>.12,e=go?s*Math.max(.00105,.085*dt):0; P.p[0]+=e; up(dt,I); if(world.here===NAME&&P.swim>.5) lift(dt,I); if(!go) return; P.p[0]-=e; P.cam[0]-=e; s=-s; }; }
  // with the eye in the surface itself everything is drawn twice, above and below, and that is by far the slowest picture there is. Crossing is worth it;
  // someone who only lies there floats a hand higher instead, eased in and out so that nothing jumps
  let rise=0,lie=0; const float=dt=>{ const y=P.cam[1]-(A.lv||0) /* on a later visit the water can stand higher */,on=P.swim>.5&&y>-.05&&y<.14&&Math.abs(P.v[1])<.25&&P.pitch>-.6; lie=on?lie+dt:0; const to=lie>.35?.15-y:0; rise+=Math.max(-.35*dt,Math.min(.22*dt,to-rise)); if(rise>1e-4) P.cam[1]+=rise; };
  W.tick=(P,dt)=>{ if(world.here!==NAME) return; float(dt); W.look(P.cam[1]); W.stir(P,dt); W.loop(P); };
  show(); return W; }
// world.js expects the stairs of the main building to be there. On the test page only this place is loaded, so it stands in for them
export function standIn(R){ const A=R.areas[NAME]; R.areas.main={...A,name:'main',m:{...A.m,exits:[]},loose:{},patches:[]}; return ()=>{ delete R.areas.main; }; }
export const START={p:[3.1,F(0),5.1],yaw:.0,pitch:-.62};
