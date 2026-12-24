// The corridor of doors. An ordinary school corridor, far too long, with still water to the ankles, and on both sides the same classroom door again and again.
// plan() is carved and baked like every other place; what the page itself has to do for it is in nightdoors-live.js. See NIGHTDOORS.md
import {MAT as M} from './geom.js'; import {Kit, RISE, GO} from './kit.js'; import {S} from './places.js'; import {deskMesh, chairMesh} from './rooms.js'; import {SHEET} from './nightdoors-print.js';
const D=.24, F=D-2*RISE, B=-3.72, PI=Math.PI; // the dry floor of the whole school, two steps below it the floor here: nine centimetres of water. B: how deep the school goes
export const step=1.0;
// the corridor runs along x. Everything lies at z<-.2, because the renderer clips whatever is seen through a doorway there
export const HALL={x0:0,x1:108,z0:-25.4,z1:-22.6,y:F,h:2.9};
const {z0:N,z1:Z,h:H}=HALL, MID=(N+Z)/2, TOP=F+H, W=.2; // W: how thick its walls are
export const SAME={x:76,by:HALL.z1-HALL.z0+W,deep:W/2}; // where the corridor opens on itself, how far apart it lies from itself, and how much of the wall between the two belongs to each
export const ODD=[48,-1], DROP=[12.34,-24.47]; // the door that is not like the others; where the ceiling lets a drop through now and then
// ---- the printed sheet
const uv=(n,a=0,b=0,c=1,d=1)=>{ const [x,y,w,h]=SHEET[n],s=SHEET.size; return [(x+w*a)/s,(y+h*(1-b))/s,(x+w*c)/s,(y+h*(1-d))/s]; }; // from (a,b) to (c,d), as shares of the picture, b upwards. a>c turns it round
const dice=sd=>()=>(sd=sd*48271%2147483647)/2147483647;
// ---- one door. f: a frame on the wall, its foot on the floor, c=0 the face of the wall
// pieces that are not in every picture, by number (see nightdoors-live.js), and how deep in the wall all shut panes lie: one plane on either side
export const PART={lit:2,air:10,fine:100,glass:200,dull:299,hall:300,room:400}, GLASS=.062, CELL=6, HULL=9; // small things are numbered by the stretch of corridor they stand in, CELL long, the corridor itself by stretches of HULL
// what is built behind its walls: from and to in x, on which side, and from where on it can be seen through its door: [middle, how far from it]
export const ROOMS=[[-99,0,0,0,999],[15,22,1,18,11],[22,35,1,28,14],[58,67,1,62,11],[86,97,-1,92,14],[108,199,0,108,999]]; // the ways on at its two ends are always in sight
const LW=.89, LH=2.055, w=LW/2, PANE=[-.23,1.16,.23,1.78], PANEL=[-.30,.17,.30,.93], DEEP=GLASS+.004; // width and height of the leaf, its glass, the moulding below it (as in tools/art/nightdoors.py), and how deep the opening of a shut door is
const disc=(k,f,a,b,c,r,mat,o={})=>{ const {seg:n=14,...q}=o; k.m.quads.push({o:f.P([a-r,b-r,c]),u:f.D([2*r,0,0]),v:f.D([0,2*r,0]),n:f.D([0,0,1]),mat,texel:.05,...q,polys:[[...Array(n)].map((_,i)=>[.5+.5*Math.cos(i/n*2*PI),.5+.5*Math.sin(i/n*2*PI)])]}); };
const hollow=(k,f,a0,a1,c0,c1,h,o)=>k.room([[a0,c0],[a1,c0],[a1,c1],[a0,c1]].map(([a,c])=>{ const p=f.P([a,0,c]); return [p[0],p[2]]; }),f.o[1],h,o);
const box=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const fine=f=>({leaf:PART.fine+Math.max(0,Math.floor(f.o[0]/CELL))}); // what nobody can make out from afar, and is left out there
// the leaf by itself, hung at depth c: painted wood round the glass, a moulding below, a round lock. s: 1 the lock is on the right. o.pane: what the glass is numbered, null for an opening without any
export function leaf(k,f,n,c,s,o={}){ const {pane=PART.dull,lock=1,...e}=o,d_={...fine(f),...e},q=(a0,b0,a1,b1)=>f.quad([a0,b0,c],[a1-a0,0,0],[0,b1-b0,0],M.DECAL,{uvr:uv('leaf'+n,.5+s*a0/LW,b0/LH,.5+s*a1/LW,b1/LH),texel:.075,...e}),[x0,y0,x1,y1]=PANE;
  q(-w,-.02,x0,LH); q(x1,-.02,w,LH); q(x0,-.02,x1,y0); q(x0,y1,x1,LH);
  const t=.018,m=(a,b,d,g,p,r,sk)=>f.box([a,b,c+p],[d,g,c+r],M.DOOR,{skip:'z'+sk,texel:.12,tint:.3,...d_}); m(x0-t,y0-t,x0,y1+t,-.016,.011,''); m(x1,y0-t,x1+t,y1+t,-.016,.011,''); m(x0,y0-t,x1,y0,-.016,.011,'xX'); m(x0,y1,x1,y1+t,-.016,.011,'xX');
  { const [a,b,d,g]=PANEL,z=.02; m(a,b,a+z,g,0,.010,''); m(d-z,b,d,g,0,.010,''); m(a+z,b,d-z,b+z,0,.010,'xX'); m(a+z,g-z,d-z,g,0,.010,'xX'); }
  if(pane!==null) f.quad([x0,y0,c-.014],[x1-x0,0,0],[0,y1-y0,0],M.DARKGLASS,{texel:.12,...e,leaf:e.leaf||pane});
  const a=.385*s,b=1.0; if(lock){ disc(k,f,a,b,c+.006,.033,M.ALU,d_); f.tube([a,b,c],[a,b,c+.006],.033,M.ALU,14,{step:.1}); f.tube([a,b,c+.006],[a,b,c+.036],.012,M.ALU,8,{step:.1}); f.tube([a,b,c+.032],[a,b,c+.040],.021,M.ALU,14,{step:.1}); f.tube([a,b,c+.038],[a,b,c+.060],.0265,M.ALU,14,{step:.1}); disc(k,f,a,b,c+.060,.0265,M.ALU,d_); disc(k,f,a,b,c+.0605,.006,M.NOSING,{seg:8,...d_}); }
  for(const y of [.24,1.04,1.84]) f.box([-s*w-.011,y,c],[-s*w+.011,y+.09,c+.009],M.ALU,{skip:'z',texel:.1,...d_}); }
// a leaf that stands open, seen from both sides. b: the frame of its door, th: how far it is turned into the room, n and m: its two faces
function swung(k,b,th,n,m){ const h=b.P([-w,0,-W-.022]),y=b.yaw-th,f=k.fr([h[0]+Math.cos(y)*(w+.004),h[1],h[2]+Math.sin(y)*(w+.004)],y); leaf(k,f,n,.0175,1); leaf(k,f.at(0,0,0,PI),m,.0175,-1); f.box([-w,-.02,-.0175],[w,LH,.0175],M.DOOR,{skip:'zZ',texel:.09}); f.block([-w,-.1,-.025],[w,LH,.025],'prop'); }
// the class plate stands out from the wall. t: how far it has sunk at the outer end; age 0 to 3
function plate(f,a,age,t){ const L=.5,h=.23,e=[0,-Math.sin(t),Math.cos(t)],v=[0,Math.cos(t),Math.sin(t)],p=[a,2.10,.03],q=.011,at=(x,y,z)=>[p[0]+x,p[1]+e[1]*y+v[1]*z,p[2]+e[2]*y+v[2]*z],m=(q,s)=>q.map(k=>k*s);
  f.quad(at(-q,0,0),m(e,L),m(v,h),M.DECAL,{uvr:uv('plate'+age),texel:.06}); f.quad(at(q,L,0),m(e,-L),m(v,h),M.DECAL,{uvr:uv('plate'+(age^1)),texel:.06});
  f.quad(at(-q,L,h),[2*q,0,0],m(e,-L),M.ALU,{texel:.2}); f.quad(at(-q,L,0),[2*q,0,0],m(v,h),M.ALU,{texel:.2}); f.quad(at(-q,0,0),[2*q,0,0],m(e,L),M.ALU,{texel:.2}); f.box([a-.022,2.09,0],[a+.022,2.34,.032],M.ALU,{skip:'z',texel:.1}); }
// the window over the door, hung from its upper edge. t: how far its foot has been pushed out. pane: as for the leaf
function transom(f,t,k,pane){ const y0=2.105,y1=2.545,g=.035,C=Math.cos(t),q=Math.sin(t),P=(a,b,z)=>[a,y1-(y1-b)*C+z*q,-.045+(y1-b)*q+z*C],U=(b,z)=>[0,b*C+z*q,-b*q+z*C]; // b up along the pane, z out of it
  const bar=(a0,b0,a1,b1)=>{ const X=[a1-a0,0,0],Y=U(b1-b0,0),o={texel:.12,tint:.3,...fine(f)}; f.quad(P(a0,b0,.012),X,Y,M.DOOR,{texel:.12,tint:.3}); f.quad(P(a0,b1,.012),X,U(0,-.03),M.DOOR,o); f.quad(P(a0,b0,-.018),X,U(0,.03),M.DOOR,o); f.quad(P(a1,b0,.012),U(0,-.03),Y,M.DOOR,o); f.quad(P(a0,b0,-.018),U(0,.03),Y,M.DOOR,o); };
  if(t){ const n=f.D([0,q,C]),p=f.P(P(0,(y0+y1)/2,.002)),e=[f.P([-w,0,0])[0],f.P([w,0,0])[0]].sort((a,b)=>a-b); k.ajar??=[]; pane=PART.air+k.ajar.length; k.ajar.push({id:pane,n,p,box:[...e,f.o[1]+y0-.02,f.o[1]+y1,p[2]-.11]}); for(const s of [-1,1]) f.tube([s*(w-.012),y0+.10,-.07],P(s*(w-.012),y0+.06,-.01),.004,M.ALU,4,{step:.5}); }
  bar(-w,y0,-w+g,y1); bar(w-g,y0,w,y1); bar(-w+g,y0,w-g,y0+g); bar(-w+g,y1-g,w-g,y1); f.quad(P(-w+g,y0+g,t?.002:.045-GLASS),[2*(w-g),0,0],U(y1-y0-2*g,0),M.DARKGLASS,{texel:.12,leaf:pane}); }
// what a lit corridor throws into a dark room, made stronger than it is, so that the room can be seen: thin rods across the doorway, only there for the bake. f: the inner face of the wall
const spill=(f,e)=>{ for(let i=0;i<6;i++) f.quad([-.37+i*.145,.12,-.02],[.02,0,0],[0,1.86,0],M.FROST,{emit:[e,1.06*e,.97*e],tube:true,hide:1,texel:.6}); };
const frame=(f)=>{ for(const a of [-1,1]) f.box(a<0?[-.53,-.02,0]:[w,-.02,0],a<0?[-w,2.63,.014]:[.53,2.63,.014],M.DOOR,{skip:'zy',texel:.09}); f.box([-w,2.545,0],[w,2.63,.014],M.DOOR,{skip:'zxX',texel:.09}); };
// the opening, its frame, what is over it, the plate beside it; and in it, unless o.open, the shut leaf. An open doorway is made of two of these back to back, each with half of the wall
function door(k,f,o){ const s=o.s||1,d=o.open?W/2:DEEP,pane=o.pane||PART.dull; hollow(k,f,-.5,.5,-d,.03,2.6,{wall:{open:1},ceil:{open:1},tag:'door'}); // its sides are hidden by the frame, its back by the leaf
  if(!o.open) f.quad([-.5,-.05,-DEEP],[1,0,0],[0,2.7,0],M.NOSING,{hide:1,texel:.6}); // only for the bake, so that nothing shines in from behind
  frame(f); for(const x of [-w,w]) x<0?f.quad([x,-.02,0],[0,0,-d],[0,2.6,0],M.DOOR,{texel:.09}):f.quad([x,-.02,-d],[0,0,d],[0,2.6,0],M.DOOR,{texel:.09});
  f.quad([-w,2.545,-d],[2*w,0,0],[0,0,d],M.DOOR,{texel:.09}); f.box([-w,LH,-d],[w,2.105,-.012],M.DOOR,{skip:'zxX',texel:.09}); transom(f,o.air||0,k,pane); if(!o.inner) plate(f,.77,o.age||0,o.sunk||0);
  if(o.odd){ const [x0,y0,x1,y1]=PANE,e={leaf:PART.lit,nobake:1,texel:.3}; f.quad([x0,y0,.001-GLASS],[x1-x0,0,0],[0,y1-y0,0],M.DECAL,{uvr:uv('lit'),...e}); f.quad([-w+.035,2.14,.001-GLASS],[LW-.07,0,0],[0,.37,0],M.DECAL,{uvr:uv('litair'),...e}); }
  if(!o.open){ leaf(k,f,o.n||0,.014-GLASS,s,{pane}); f.block([-.5,-.1,-DEEP],[.5,2.7,-.046],'shut'); } }
// ---- light: two tubes on a white batten, hung across the corridor lower than the beams, so that the farthest can still be seen. on: each of the two: 1 burns, 0 is dead, 2 is about to fail
const GLOW={1:{emit:[52,56,50.6],tube:true},2:{emit:[18,12.8,9.6]}};
function tubes(k,x,z,y,o={}){ const f=k.fr([x,y,z],PI/2+(o.yaw||0)),L=.615,C=M.CABINET,q={tint:.3,texel:.05};
  f.quad([-L,.012,.030],[2*L,0,0],[0,.052,.058],C,q); f.quad([L,.012,-.030],[-2*L,0,0],[0,.052,-.058],C,q); f.quad([-L,.012,-.030],[2*L,0,0],[0,0,.060],C,q); f.quad([-L,.064,.088],[2*L,0,0],[0,0,-.176],C,{...q,texel:.1}); for(const s of [-1,1]) f.box([s>0?L:-L-.012,-.030,-.085],[s>0?L+.012:-L,.066,.085],C,{...q,texel:.08}); // its white wings throw the light down
  for(const [c,on] of [[.052,(o.on||[1,1])[0]],[-.052,(o.on||[1,1])[1]]]){ const a=L-.010,b=-.006,e=.0105,l=2*a-.04,T=(p,r,mat,tint)=>f.tube([p,b,c],[r,b,c],.0118,mat,10,{step:.3,tint}); for(const s of [-1,1]) f.tube([s*a,b,c],[s*(a-.016),b,c],.0145,M.ALU,10,{step:.1});
    if(on<2) T(-a+.016,a-.016,on?M.FROST:M.PAPER,on); else for(const s of [-1,1]) for(const [p,r,mat,t] of [[a-.016,a-.030,M.NOSING,0],[a-.030,a-.052,M.FROST,.95],[a-.052,a-.092,M.NOSING,0],[a-.092,a-.21,M.FROST,.2],[a-.21,0,M.FROST,.6]]) T(s*p,s*r,mat,t); // about to fail: its ends still burn, beside them the glass has gone black, and the middle hardly glows
    if(on){ const E={...GLOW[on],hide:1,texel:.3}; f.quad([-l/2,b-e,c-e],[l,0,0],[0,0,2*e],M.FROST,E); f.quad([-l/2,b+e,c+e],[l,0,0],[0,0,-2*e],M.FROST,E); f.quad([-l/2,b-e,c+e],[l,0,0],[0,2*e,0],M.FROST,E); f.quad([l/2,b-e,c-e],[-l,0,0],[0,2*e,0],M.FROST,E); } } // what lights the walls is a square rod around the round one, only there for the bake
  for(const s of [-.42,.42]) f.tube([s,.06,0],[s,TOP-y,0],.0045,M.ALU,4,{step:2}); return f; }
const LAMPS=[[8.7,{}],[27.4,{}],[52.4,{on:[2,0]}],[SAME.x,{}],[92.4,{on:[1,0]}]]; // few, and far apart
// ceiling between two beams, where the damp has come through; and what it has let fall: flakes of paint, most afloat, some gone down. x: the first beam, i: which of the two pictures
const damp=(k,x,i)=>k.m.quad([x+3.88,TOP-.002,N],[0,0,Z-N],[-3.76,0,0],M.DECAL,{uvr:uv('damp'+i),texel:.08});
function flakes(k,x,z,n,sd){ const r=dice(sd); for(let i=0;i<n;i++){ const d=.95*Math.sqrt(-Math.log(1-.98*r())),a=r()*6.28,px=x+d*Math.cos(a)*1.25,pz=Math.max(N+.05,Math.min(Z-.05,z+d*Math.sin(a)*.8)),R=r()<.15?.03+.035*r():.007+.02*r(),m=5+(r()*3|0),up=r()<.8,t=r()*6.28,P=[...Array(m)].map((_,j)=>{ const g=t+j/m*6.28+(r()-.5)*.7,q=.55+.45*r(); return [.5+.5*q*Math.cos(g),.5+.5*q*Math.sin(g)]; });
    k.m.quads.push({o:[px-R,up?.0022+.0016*r():F+.003,pz+R],u:[2*R,0,0],v:[0,0,-2*R],n:[0,1,0],mat:M.CEIL,texel:.05,polys:[P]}); } }
// ---- a thing from rooms.js set down for good: it is baked with the walls, and throws a shadow
const settle=(k,mesh,x,y,z,a,v=0)=>{ const c=Math.cos(a),s=Math.sin(a),R=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]; for(const q of mesh.quads){ const o=R(q.o); k.m.quad([o[0]+x,o[1]+y,o[2]+z],R(q.u),R(q.v),q.mat,{tint:q.tint,texel:.07,...(q.tint===.8&&q.n[1]>.5?{uvr:[[0,0,.42,.6],[.42,.6,0,0],[.42,0,0,.6],[0,.6,.42,0]][v]}:{})}); } };

const GAPS=[[18,'slit',1.0,2.3],[62,'dark',1.25,2.15]]; // where, which way on, how wide and how high
export function plan(){ const k=new Kit('nightdoors'),at=(x,s)=>k.fr([x,F,s>0?N:Z],s>0?0:PI),inner=(x,s)=>k.fr([x,F,s>0?N-W:Z+W],s>0?PI:0); // the wall on the north side (1) or the south side (-1), at x; and the other face of that wall
  // ---- the hollow. Every length of it has its own piece of the lightmap and gathers its own reflections. They meet in the dark, behind a door, where nobody can see that they do
  const cuts=[HALL.x0,20,40,64,84,HALL.x1]; for(let i=0;i+1<cuts.length;i++) k.room(box(cuts[i],N,cuts[i+1],Z),F,H,{...S.green,tag:'hall'});
  // ---- its two ends: a dry landing, two steps up
  k.mass(box(0,N,1.5,Z),F-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([1.5+2*GO,MID],PI,2.8,F,2); k.exit('z',[.05,MID],PI,D);
  k.mass(box(106.5,N,108,Z),F-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([106.5-2*GO,MID],0,2.8,F,2); k.exit('up',[107.95,MID],0,D,'lo');
  // ---- the doors: every four metres, on both sides. No leaf is worn like the one beside it or across from it
  const r=dice(4177),LOOK={'4,1':{n:0,age:0},'4,-1':{n:5,age:1},'8,1':{n:3,age:2,sunk:.035},'8,-1':{n:1,age:0,air:.24},'12,1':{n:4,age:1},'12,-1':{n:7,age:3,sunk:.075}},GONE={[SAME.x+',1']:1,[SAME.x+',-1']:1,'28,1':1,'92,-1':1};
  const PANES={1:{run:0},'-1':{run:0}}; k.panes=[]; // the panes of up to five doors in a row have one number. run: those with neither an open door nor a gap between them
  for(let x=4;x<=104;x+=4) for(const s of [1,-1]){ const o=LOOK[x+','+s]??={n:0,age:Math.min(3,r()*r()*5.4|0),sunk:r()<.34?.015+.06*r():0,air:x===80&&s===1?.17:0,fresh:1}; if(o.fresh) do o.n=r()*8|0; while([[x-4,s],[x-8,s],[x,-s],[x-4,-s]].some(p=>LOOK[p.join()]?.n===o.n)); const open=GONE[x+','+s],gap=s>0&&GAPS.some(([g])=>g>x-4&&g<x),odd=x===ODD[0]&&s===ODD[1],e=PANES[s]; if(gap) e.run++,e.g=null; if(open) k.panes.push({id:PART.glass+k.panes.length,s,run:++e.run+.5,x0:x-.46,x1:x+.46,y0:2.14}),e.g=null; else{ if(!e.g||e.g.n>4) k.panes.push(e.g={id:PART.glass+k.panes.length,s,run:e.run,x0:x-.6,n:0}); e.g.n++; e.g.x1=x+.6; } door(k,at(x,s),{...o,open,odd,pane:odd?0:open?PART.glass+k.panes.length-1:e.g.id}); }
  // ---- overhead: beams, the fire main, the tubes
  for(let x=2;x<HALL.x1;x+=4) k.beam([x,N],[x,Z],TOP,{floor:F,h:.26,w:.24});
  k.pipes([[0,Z-.26],[HALL.x1,Z-.26]],TOP-.30,{set:[[0,.034,.95]]});
  for(const [x,o] of LAMPS) tubes(k,x,MID,2.41,o);
  damp(k,10,0); flakes(k,12.4,-24.5,64,911); damp(k,78,1); flakes(k,80.6,-23.4,26,337);
  // ---- two gaps in the north wall, each up two steps, and no light in either
  for(const [x,kind,b,h] of GAPS){ k.steps([x,N],-PI/2,b,F,2,h,{...S.green,ref:F,ceil:D+h}); k.exit(kind,[x,N-2*GO+.05],-PI/2,D); }
  // ---- what hangs on the wall between two doors: once
  { const f=at(26,-1),I=M.IRON,q={skip:'z',tint:.95,texel:.06}; f.box([-.33,.42,0],[.33,1.42,.19],I,q); f.box([-.30,.45,.19],[.30,1.39,.197],I,q); f.quad([-.21,1.02,.1985],[.42,0,0],[0,.21,0],M.DECAL,{uvr:uv('hydrant'),texel:.05}); f.box([.205,.84,.197],[.235,.96,.222],M.ALU,{texel:.1}); f.block([-.33,.42,0],[.33,1.42,.2],'prop'); }
  // ---- 28: a classroom. Everything is in its place, and every desk has been turned to the door
  { const x=28,z=N-W,b=at(x,1),X=[26,34],far=z-7.4; k.classbox(30,z-3.7,0,F,{l:8,w:7.4,h:H,walls:['','n','',''],lamps:[]}); door(k,inner(x,1),{open:1,inner:1}); spill(inner(x,1),11); swung(k,b,1.80,2,6);
    k.masses([[box(X[0],far,X[0]+1.45,z-1.5),F-.1,D],[box(X[0]+1.45,far,X[0]+1.75,z-1.5),F-.1,F+RISE]],{side:M.TERRAZZO,st:.12}); k.exit('room',[X[0]+.72,far+.05],-PI/2,D); // the platform in front, and at its far end the way on
    const f=k.fr([X[0],D,z-4.2],-PI/2); f.quad([-1.8,.80,.03],[3.6,0,0],[0,1.09,0],M.DECAL,{uvr:uv('board'),texel:.06}); for(const [a,c,e,g] of [[-1.85,.75,1.85,.80],[-1.85,1.89,1.85,1.94],[-1.85,.8,-1.8,1.89],[1.8,.8,1.85,1.89]]) f.box([a,c,0],[e,g,.05],M.WOOD,{texel:.12,skip:'z'}); f.box([-1.6,.725,0],[1.6,.75,.11],M.WOOD,{texel:.12});
    { const g=inner(32,1); frame(g); g.box([-w,LH,0],[w,2.105,.012],M.DOOR,{skip:'zxX',texel:.09}); g.quad([-w,-.02,.003],[LW,0,0],[0,LH+.02,0],M.DOOR,{texel:.09}); g.quad([-w,2.105,.003],[LW,0,0],[0,.44,0],M.DARKGLASS,{texel:.12,leaf:PART.dull}); // the other door of the room, and the cupboard somebody pushed in front of it
      const C=M.CABINET,q={texel:.07,tint:.3}; g.box([-.50,.06,.04],[.42,1.84,.48],C,{...q,skip:'z'}); g.box([-.47,-.02,.07],[.39,.06,.46],C,{...q,skip:'zYy',tint:.7}); for(const [a,c] of [[-.49,-.045],[-.035,.41]]) g.box([a,.09,.48],[c,1.81,.487],C,{...q,skip:'z'}); for(const a of [-.075,-.025]) g.box([a,.95,.487],[a+.02,1.07,.503],M.ALU,{texel:.1,skip:'z'}); g.block([-.5,-.1,.04],[.42,1.84,.49],'prop'); }
    const dm=deskMesh(),cm=chairMesh(),e=dice(53); for(let i=0;i<4;i++) for(let j=0;j<5;j++){ const px=29.35+i*1.12+.03*Math.sin(i*7+j*3),pz=z-1.35-j*1.28+.03*Math.sin(i*5+j*11),a=Math.atan2(-(N+.1-pz),x-px)+.05*(e()-.5),c=Math.cos(a),q=Math.sin(a); settle(k,dm,px,F,pz,a,e()*4|0); settle(k,cm,px-.41*c,F,pz+.41*q,a+.06*(e()-.5)); k.fr([px,F,pz],-a).block([-.60,-.1,-.31],[.21,.72,.31],'railing'); } }
  // ---- 92: a room that is only water
  { const x=92,z=Z+W,b=at(x,-1); k.room(box(88,z,96,z+7),B,TOP-B,{...S.green,ref:F,floor:{open:1},tag:'pool'}); /* no floor is ever seen */ k.mass(box(x-.58,z,x+.58,z+.06),F-.14,F,{side:M.TERRAZZO,st:.12,texel:.05}); door(k,inner(x,-1),{open:1,inner:1}); spill(inner(x,-1),9); swung(k,b,1.66,3,0); for(const a of [90,94]) k.beam([a,z],[a,z+7],TOP,{floor:F,h:.34}); k.exit('z',[x,z+6.95],PI/2,D); }
  // ---- 76: through these two, facing each other, one comes out of the other. Their leaves are folded back against the wall
  for(const s of [1,-1]){ const f=at(SAME.x,s),g=f.at(-LW-.012,0,0),n=s>0?5:2; hollow(k,f,-.5,.5,-SAME.deep-.6,-SAME.deep,2.6,{wall:{open:1},ceil:{open:1},floor:{open:1},tag:'same'}); leaf(k,g,n,.057,-1,{pane:null}); g.box([-w,.004,.022],[w,LH,.057],M.DOOR,{skip:'zZ',texel:.09}); f.quad([-.5,-.05,-SAME.deep],[1,0,0],[0,2.7,0],M.DOOR,{hide:1,texel:.3}); } // for the bake it is shut: as much light comes in as goes out
  k.m.things=[...[[6.1,-23.3,.7,.34],[21.6,-24.75,2.1,.62],[35.3,-23.2,.2,.11],[55.7,-24.6,1.3,.80],[77.9,-23.35,2.7,.45],[88.6,-24.9,.5,.27]].map(([x,z,a,v])=>['paper',x,z,a,{mode:'float',y:-.003,v}]),['chair',74.55,-22.98,1.72,{y:F,floor:F,v:.3}]];
  k.m.more={live:'nightdoors-live',ajar:k.ajar,panes:k.panes,burning:LAMPS.map(([x])=>[x,2.41,MID])}; return k; }
