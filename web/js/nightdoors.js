// The corridor of doors. An ordinary school corridor, far too long, with still water to the ankles, and on both sides the same classroom door again and again.
// plan() is carved and baked like every other place; what the page itself has to do for it is in nightdoors-live.js. See NIGHTDOORS.md
import {MAT as M} from './geom.js'; import {Kit, RISE, GO} from './kit.js'; import {S} from './places.js'; import {SHEET} from './nightdoors-print.js';
const D=.24, F=D-2*RISE, PI=Math.PI; // the dry floor of the whole school, and two steps below it the floor here: nine centimetres of water
export const step=1.0;
// the corridor runs along x. Everything lies at z<-.2, because the renderer clips whatever is seen through a doorway there
export const HALL={x0:0,x1:108,z0:-25.4,z1:-22.6,y:F,h:2.9};
const {z0:N,z1:Z,h:H}=HALL, MID=(N+Z)/2, TOP=F+H;
// ---- the printed sheet
const uv=(n,a=0,b=0,c=1,d=1)=>{ const [x,y,w,h]=SHEET[n],s=SHEET.size; return [(x+w*a)/s,(y+h*(1-b))/s,(x+w*c)/s,(y+h*(1-d))/s]; }; // from (a,b) to (c,d), as shares of the picture, b upwards. a>c turns it round
// ---- one door. f: a frame on the wall, its foot on the floor, c=0 the face of the wall
export const PART={glass:1,lit:2,shutN:3,shutS:4}, GLASS=.062; // pieces that are not in every picture, by number; and how deep in the wall all shut panes lie: one plane on either side, see nightdoors-live.js
const LW=.89, LH=2.055, PANE=[-.23,1.16,.23,1.78], PANEL=[-.30,.17,.30,.93], DEEP=GLASS+.004; // width and height of the leaf, its glass, the moulding below it (as in tools/art/nightdoors.py), and how deep the opening is
const disc=(k,f,a,b,c,r,mat,o={})=>{ const {seg:n=14,...q}=o; k.m.quads.push({o:f.P([a-r,b-r,c]),u:f.D([2*r,0,0]),v:f.D([0,2*r,0]),n:f.D([0,0,1]),mat,texel:.05,...q,polys:[[...Array(n)].map((_,i)=>[.5+.5*Math.cos(i/n*2*PI),.5+.5*Math.sin(i/n*2*PI)])]}); };
const hollow=(k,f,a0,a1,c0,c1,h,o)=>k.room([[a0,c0],[a1,c0],[a1,c1],[a0,c1]].map(([a,c])=>{ const p=f.P([a,0,c]); return [p[0],p[2]]; }),f.o[1],h,o);
// the leaf by itself, hung at depth c: painted wood round the glass, a moulding below, a round lock. s: 1 the lock is on the right
export function leaf(k,f,n,c,s,o={}){ const q=(a0,b0,a1,b1)=>f.quad([a0,b0,c],[a1-a0,0,0],[0,b1-b0,0],M.DECAL,{uvr:uv('leaf'+n,.5+s*a0/LW,b0/LH,.5+s*a1/LW,b1/LH),texel:.075,...o}),[x0,y0,x1,y1]=PANE,w=LW/2;
  q(-w,-.02,x0,LH); q(x1,-.02,w,LH); q(x0,-.02,x1,y0); q(x0,y1,x1,LH);
  const t=.018,m=(a,b,d,e,p,r,sk)=>f.box([a,b,c+p],[d,e,c+r],M.DOOR,{skip:'z'+sk,texel:.12,tint:.3,...o}); m(x0-t,y0-t,x0,y1+t,-.016,.011,''); m(x1,y0-t,x1+t,y1+t,-.016,.011,''); m(x0,y0-t,x1,y0,-.016,.011,'xX'); m(x0,y1,x1,y1+t,-.016,.011,'xX');
  { const [a,b,d,e]=PANEL,z=.02; m(a,b,a+z,e,0,.010,''); m(d-z,b,d,e,0,.010,''); m(a+z,b,d-z,b+z,0,.010,'xX'); m(a+z,e-z,d-z,e,0,.010,'xX'); }
  f.quad([x0,y0,c-.014],[x1-x0,0,0],[0,y1-y0,0],M.DARKGLASS,{texel:.12,...o,...(o.glass?{leaf:PART.glass}:{})});
  const a=.385*s,b=1.0; if(o.lock!==0){ disc(k,f,a,b,c+.006,.033,M.ALU,o); f.tube([a,b,c],[a,b,c+.006],.033,M.ALU,14,{step:.1}); f.tube([a,b,c+.006],[a,b,c+.036],.012,M.ALU,8,{step:.1}); f.tube([a,b,c+.032],[a,b,c+.040],.021,M.ALU,14,{step:.1}); f.tube([a,b,c+.038],[a,b,c+.060],.0265,M.ALU,14,{step:.1}); disc(k,f,a,b,c+.060,.0265,M.ALU,o); disc(k,f,a,b,c+.0605,.006,M.NOSING,{seg:8,...o}); }
  for(const y of [.24,1.04,1.84]) f.box([-s*w-.011,y,c],[-s*w+.011,y+.09,c+.009],M.ALU,{skip:'z',texel:.1,...o}); }
// the class plate stands out from the wall. t: how far it has sunk at the outer end; age 0 to 3
function plate(f,a,age,t){ const L=.5,h=.23,e=[0,-Math.sin(t),Math.cos(t)],v=[0,Math.cos(t),Math.sin(t)],p=[a,2.10,.03],w=.011,at=(x,y,z)=>[p[0]+x,p[1]+e[1]*y+v[1]*z,p[2]+e[2]*y+v[2]*z],m=(q,s)=>q.map(k=>k*s);
  f.quad(at(-w,0,0),m(e,L),m(v,h),M.DECAL,{uvr:uv('plate'+age),texel:.06}); f.quad(at(w,L,0),m(e,-L),m(v,h),M.DECAL,{uvr:uv('plate'+(age^1)),texel:.06});
  f.quad(at(-w,L,h),[2*w,0,0],m(e,-L),M.ALU,{texel:.2}); f.quad(at(-w,L,0),[2*w,0,0],m(v,h),M.ALU,{texel:.2}); f.quad(at(-w,0,0),[2*w,0,0],m(e,L),M.ALU,{texel:.2}); f.box([a-.022,2.09,0],[a+.022,2.34,.032],M.ALU,{skip:'z',texel:.1}); }
// the window over the door, hung from its upper edge. t: how far its foot has been pushed out
function transom(f,t,k){ const y0=2.105,y1=2.545,w=LW/2,g=.035,C=Math.cos(t),q=Math.sin(t),P=(a,b,z)=>[a,y1-(y1-b)*C+z*q,-.045+(y1-b)*q+z*C],U=(b,z)=>[0,b*C+z*q,-b*q+z*C]; // b up along the pane, z out of it
  const bar=(a0,b0,a1,b1)=>{ const X=[a1-a0,0,0],Y=U(b1-b0,0),o={texel:.12,tint:.3}; f.quad(P(a0,b0,.012),X,Y,M.DOOR,o); f.quad(P(a0,b1,.012),X,U(0,-.03),M.DOOR,o); f.quad(P(a0,b0,-.018),X,U(0,.03),M.DOOR,o); f.quad(P(a1,b0,.012),U(0,-.03),Y,M.DOOR,o); f.quad(P(a0,b0,-.018),U(0,.03),Y,M.DOOR,o); };
  bar(-w,y0,-w+g,y1); bar(w-g,y0,w,y1); bar(-w+g,y0,w-g,y0+g); bar(-w+g,y1-g,w-g,y1); f.quad(P(-w+g,y0+g,t?.002:.045-GLASS),[2*(w-g),0,0],U(y1-y0-2*g,0),M.DARKGLASS,{texel:.12,leaf:PART.glass}); if(t){ const n=f.D([0,q,C]),p=f.P(P(0,(y0+y1)/2,.002)),e=[f.P([-w,0,0])[0],f.P([w,0,0])[0]].sort((a,b)=>a-b); (k.ajar??=[]).push({n,p,box:[...e,f.o[1]+y0-.02,f.o[1]+y1,p[2]-.11]}); for(const s of [-1,1]) f.tube([s*(w-.012),y0+.10,-.07],P(s*(w-.012),y0+.06,-.01),.004,M.ALU,4,{step:.5}); } }
// the opening, its frame, what is over it, the plate beside it; and in it, unless o.open, the shut leaf
function door(k,f,o){ const w=LW/2,s=o.s||1,v=hollow(k,f,-.5,.5,-DEEP,.03,2.6,{wall:{open:1},ceil:{open:1},tag:'door'}); // its sides are hidden by the frame, its back by the leaf
  if(!o.open) f.quad([-.5,-.05,-DEEP],[1,0,0],[0,2.7,0],M.NOSING,{hide:1,texel:.6}); // only for the bake, so that nothing shines in from behind
  for(const a of [-1,1]){ const x=a*w; f.box(a<0?[-.53,-.02,0]:[w,-.02,0],a<0?[-w,2.63,.014]:[.53,2.63,.014],M.DOOR,{skip:'zy',texel:.09}); a<0?f.quad([x,-.02,0],[0,0,-DEEP],[0,2.6,0],M.DOOR,{texel:.09}):f.quad([x,-.02,-DEEP],[0,0,DEEP],[0,2.6,0],M.DOOR,{texel:.09}); }
  f.box([-w,2.545,0],[w,2.63,.014],M.DOOR,{skip:'zxX',texel:.09}); f.quad([-w,2.545,-DEEP],[2*w,0,0],[0,0,DEEP],M.DOOR,{texel:.09}); f.box([-w,LH,-DEEP],[w,2.105,-.012],M.DOOR,{skip:'zxX',texel:.09}); transom(f,o.air||0,k); plate(f,.77,o.age||0,o.sunk||0);
  if(!o.open){ leaf(k,f,o.n||0,.014-GLASS,s,{glass:1}); f.block([-.5,-.1,-DEEP],[.5,2.7,-.046],'shut'); } return v; }
// ---- light: two tubes on a white batten, hung across the corridor lower than the beams, so that the farthest can still be seen. on: each of the two: 1 burns, 0 is dead, 2 is about to fail
const GLOW={1:{emit:[39,42,38],tube:true},2:{emit:[10,6.4,4.2]}};
function tubes(k,x,z,y,o={}){ const f=k.fr([x,y,z],PI/2+(o.yaw||0)),L=.615,W=M.CABINET,w={tint:.3,texel:.05};
  f.quad([-L,.012,.030],[2*L,0,0],[0,.052,.058],W,w); f.quad([L,.012,-.030],[-2*L,0,0],[0,.052,-.058],W,w); f.quad([-L,.012,-.030],[2*L,0,0],[0,0,.060],W,w); f.quad([-L,.064,.088],[2*L,0,0],[0,0,-.176],W,{...w,texel:.1}); for(const s of [-1,1]) f.box([s>0?L:-L-.012,-.030,-.085],[s>0?L+.012:-L,.066,.085],W,{...w,texel:.08}); // its white wings throw the light down
  for(const [c,on] of [[.052,(o.on||[1,1])[0]],[-.052,(o.on||[1,1])[1]]]){ const a=L-.010,b=-.006,e=.0105,l=2*a-.04; for(const s of [-1,1]) f.tube([s*a,b,c],[s*(a-.016),b,c],.0145,M.ALU,10,{step:.1}); f.tube([-a+.016,b,c],[a-.016,b,c],.0118,on===1?M.FROST:M.PAPER,10,{step:on===2?.05:.3,tint:on===1?1:on===2?.002:0});
    if(on){ const E={...GLOW[on],hide:1,texel:.3}; f.quad([-l/2,b-e,c-e],[l,0,0],[0,0,2*e],M.FROST,E); f.quad([-l/2,b+e,c+e],[l,0,0],[0,0,-2*e],M.FROST,E); f.quad([-l/2,b-e,c+e],[l,0,0],[0,2*e,0],M.FROST,E); f.quad([l/2,b-e,c-e],[-l,0,0],[0,2*e,0],M.FROST,E); } } // what lights the walls is a square rod around the round one, only there for the bake
  for(const s of [-.42,.42]) f.tube([s,.06,0],[s,TOP-y,0],.0045,M.ALU,4,{step:2}); return f; }
// ceiling between two beams, where the damp has come through
const damp=(k,x,i)=>k.m.quad([x+1.88,TOP-.002,N],[0,0,Z-N],[-3.76,0,0],M.DECAL,{uvr:uv('damp'+i),texel:.08});
const LAMPS=[[8.7,{}],[30.4,{}],[52.4,{on:[2,0]}],[76.2,{}],[94.6,{on:[1,0]}]]; // few, and far apart
export function plan(){ const k=new Kit('nightdoors');
  // ---- the hollow. Every length of it has its own piece of the lightmap and gathers its own reflections. They meet in the dark, behind a door, where nobody can see that they do
  const cuts=[HALL.x0,20,40,64,84,HALL.x1]; for(let i=0;i+1<cuts.length;i++) k.room([[cuts[i],N],[cuts[i+1],N],[cuts[i+1],Z],[cuts[i],Z]],F,H,{...S.green,tag:'hall'});
  const at=(x,s)=>k.fr([x,F,s>0?N:Z],s>0?0:PI); // the wall on the north side (1) or the south side (-1), at x
  // ---- where one comes in: a dry landing, two steps down
  k.mass([[0,N],[1.5,N],[1.5,Z],[0,Z]],F-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([1.5+2*GO,MID],PI,2.8,F,2); k.exit('z',[.05,MID],PI,D);
  // ---- the doors
  const LOOK={ // which of the leaves, how old the plate, how far it has sunk, the window over it
    '4,1':{n:0,age:0},'4,-1':{n:5,age:1},'8,1':{n:3,age:2,sunk:.035},'8,-1':{n:1,age:0,air:.24},'12,1':{n:4,age:1},'12,-1':{n:7,age:3,sunk:.075} };
  for(let x=4;x<=12;x+=4) for(const s of [1,-1]) door(k,at(x,s),LOOK[x+','+s]);
  // ---- overhead: beams, the fire main, the tubes
  for(let x=2;x<HALL.x1;x+=4) k.beam([x,N],[x,Z],TOP,{floor:F,h:.26,w:.24});
  k.pipes([[0,Z-.26],[HALL.x1,Z-.26]],TOP-.30,{set:[[0,.034,.95]]});
  for(const [x,o] of LAMPS) tubes(k,x,MID,2.41,o);
  damp(k,12,0);
  k.m.things=[['paper',6.1,-23.3,.7,{mode:'float',y:-.003,v:.34}]]; k.m.more={live:'nightdoors-live',ajar:k.ajar};
  return k; }
