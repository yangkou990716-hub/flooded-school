// Places. Each is one tangle carved out of the solid, with several ways out. None of them is a plan an architect would draw.
import {replay} from './dress.js'; import {DRESSED} from './dressed.js'; import {more} from './exits.js';
import {MAT as M} from './geom.js'; import {Kit, RISE, GO} from './kit.js'; import {SIGN, ROOMS, doorsOf} from './layout.js';
const W=-.42, D=.24, L=1.23, U=2.88, B=-3.72, B2=-2.07, PI=Math.PI;
// wall kinds: 0 green dado, .11 white square tile with a brick band, .15 tan split tile, .19 washed pebble below, .23 pale blue mosaic, .5 all white
export const S={ green:{wall:{mat:M.WALL,tint:0}}, white:{wall:{mat:M.WALL,tint:.11}}, tan:{wall:{mat:M.WALL,tint:.15}}, pebble:{wall:{mat:M.WALL,tint:.19}}, blue:{wall:{mat:M.WALL,tint:.23}}, bare:{wall:{mat:M.WALL,tint:.5}}, raw:{wall:{mat:M.CONCRETE,tint:0}} };
const DEF={skin:1,wall:{mat:M.WALL,tint:0},floor:{mat:M.TERRAZZO,tint:0},ceil:{mat:M.CEIL,tint:0}};
export const done=(k)=>{ k.c.faces(k.m,DEF); const m=k.m; m.voids=k.c.v; m.blocks=k.c.blocks; m.exits=k.exits; m.lampList=k.lamps; m.texel=.07;
  // where reflections are gathered: one spot in every hollow large enough to stand about in
  m.env=k.c.v.filter(v=>['step','window','hole','slot','door'].indexOf(v.tag)<0&&(v.hi[0]-v.lo[0])*(v.hi[2]-v.lo[2])>14&&v.hi[1]>1.2).map(v=>{ const c=[0,0]; for(const p of v.poly){ c[0]+=p[0]/v.poly.length; c[1]+=p[1]/v.poly.length; } const f=Math.max(v.lo[1],-.42); return {p:[c[0],Math.max(1.0,f+1.45),c[1]],a:[v.lo[0],f,v.lo[2]],b:[v.hi[0],v.hi[1],v.hi[2]]}; }); const B=[0,2].map(i=>[Math.min(...k.c.v.map(v=>v.lo[i])),Math.max(...k.c.v.map(v=>v.hi[i]))]),T=Math.max(...k.c.v.map(v=>v.hi[1])); const own=k.c.v.filter(v=>!v.way),I=[0,2].map(i=>[Math.min(...own.map(v=>v.lo[i])),Math.max(...own.map(v=>v.hi[i]))]); m.box3={x:B[0],z:B[1],top:T,in:{x:I[0],z:I[1],top:Math.max(...own.map(v=>v.hi[1]))}}; // in: without the ways between, which the sun never reaches
  return m.pack(1024,.07); };
export function plan1(){ const k=new Kit('main'),H=2.53; // underside of the slab over the wet level
  // ---- hollows
  const hall=k.room([[-1.6,-5.4],[3.3,-5.4],[3.3,-.4],[2.6,3.2],[-1.6,4.2]],B,[5.6,0,.07,0,0],{...S.green,ref:L,tag:'hall'});
  const west=k.room([[1.6,0],[15.2,0],[17.0,6.2],[12.4,12.2],[4.2,11.2],[1.2,5.0]],W,H-W,{...S.white,tag:'west'});
  const east=k.room([[13.2,0],[31.6,0],[33.0,4.6],[27.2,9.6],[14.6,8.2]],W,H-W,{...S.white,tag:'east'});
  const south=k.room([[6.4,8.6],[20.6,7.4],[23.8,13.4],[15.4,17.6],[7.2,15.6]],W,H-W,{...S.white,tag:'south'});
  k.room([[20.0,12.6],[22.2,13.4],[26.0,8.8],[22.8,6.8]],W,H-W,{...S.pebble,tag:'link'});
  // a shaft through all of it, glass above, a drowned floor below
  const shaft=k.room([[15.4,2.7],[20.2,1.9],[21.9,6.7],[16.4,8.0]],B,7.6-B,{...S.pebble,ref:W,ceil:{open:1},tag:'shaft'});
  // upper level: smaller, off the lines of the lower one
  const upA=k.room([[1.0,3.4],[9.8,1.2],[13.4,6.6],[8.4,12.0],[2.4,9.6]],U,2.55,{...S.tan,tag:'upA'});
  const upB=k.room([[12.0,5.4],[16.6,3.4],[17.4,7.2],[13.2,9.4]],U,2.3,{...S.tan,tag:'upB'});
  const upC=k.room([[20.4,3.3],[29.2,2.2],[30.4,7.4],[22.0,9.0]],U,2.7,{...S.blue,tag:'upC'}); const upD=k.room([[19.6,9.6],[24.0,6.4],[26.4,11.2],[21.4,13.6]],U,2.5,{...S.blue,tag:'upD'});
  // drowned floor
  k.room([[-1.6,-1],[7.6,-.6],[14.2,3.4],[12.0,9.4],[3.0,8.0]],B,2.85,{...S.green,tag:'drownA'}); k.room([[11.0,3.6],[23.0,2.4],[24.6,9.0],[13.4,11.6]],B,2.85,{...S.green,tag:'drownB'});
  // ---- the stair hall: a landing, one flight down into the water, one up the wall
  k.mass([[-1.6,-5.4],[3.3,-5.4],[3.3,-3.6],[-1.6,-3.6]],L-.22,L); k.flight([2.45,-3.6],PI/2,1.7,L,-10); k.mass([[1.0,-.8],[3.3,-.8],[3.3,-.4],[2.6,3.2],[-1.6,4.2],[-1.6,1.9]],W-.24,W);
  k.flight([-.1,-.55],-PI/2,1.5,W,-10); k.mass([[-1.6,-5.4],[1.7,-5.4],[1.7,-3.35],[-1.6,-3.35]],B2-.22,B2); k.flight([.95,-3.35],PI/2,1.4,B2,-10);
  k.mass([[1.78,-5.4],[3.3,-5.4],[3.3,-3.72],[1.78,-3.72]],B,L-.2,{side:M.WALL,st:.5,ref:W}); // nothing to swim into under the landing
  k.flight([-1.0,-3.6],PI/2+.0,1.2,L,10); k.mass([[-1.6,-.8],[-.4,-.8],[.5,2.0],[1.4,3.5],[-1.6,4.2]],U-.22,U); k.room([[-1.0,3.0],[1.2,2.6],[1.9,4.6],[.6,5.6]],U,2.2,S.tan);
  // ---- raised floors on the wet level, each met by steps from different sides
  const dk=[[7.4,3.6],[12.2,3.0],[13.6,6.8],[10.0,9.4],[6.6,7.0]]; k.mass(dk,W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([9.9,2.05],PI/2-.12,1.9,W,4); k.flight([5.65,8.05],-.62,1.5,W,4); k.flight([13.9,7.4],2.52,1.5,W,4);
  const dk2=[[24.4,3.4],[31.0,2.6],[33.0,4.6],[27.2,9.6],[24.6,8.6]]; k.mass(dk2,W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([23.3,5.6],.06,1.8,W,4); k.flight([29.0,1.75],PI/2-.12,1.6,W,4);
  const dk3=[[8.6,12.4],[14.2,11.4],[16.8,15.2],[15.4,17.6],[7.2,15.6]]; k.mass(dk3,W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([12.0,10.65],PI/2-.18,1.7,W,4);
  // ---- stairs up through the slab
  const thru=(p,yaw,w,y,n)=>{ const u=[Math.cos(yaw),Math.sin(yaw)],v=[-u[1],u[0]],l=n*GO,a=l*.22; k.room([[a,w/2],[l+.05,w/2],[l+.05,-w/2],[a,-w/2]].map(([c,d])=>[p[0]+u[0]*c+v[0]*d,p[1]+u[1]*c+v[1]*d]),H-.1,U+.6-H+.1,{...S.bare,tag:'slot'}); return k.flight(p,yaw,w,y,n); };
  thru([5.0,2.3],.95,1.5,W,20); thru([12.4,9.2],-1.25,1.3,D,16); thru([21.3,11.9],-.9,1.4,W,20);
  // the bridge across the shaft, and the stair inside it that goes the other way
  k.mass([[15.9,5.9],[21.6,5.4],[22.0,6.8],[16.3,7.4]],U-.24,U); k.flight([20.75,2.55],PI-.418,1.25,W,20);
  // ---- partitions: the wet level
  const P=(p,q,plan,o={})=>plan?k.classroom(p,q,o.y??W,o.top??H,plan,o):k.part(p,q,o.y??W,o.top??H,[],o), up=(p,q,plan,o={})=>P(p,q,plan,{y:U,top:U+(o.h||2.55),tint:.15,...o});
  const w1=P([4.15,2.95],[7.25,7.25],'wdw',{tint:.11}); P([6.7,0],[7.5,2.5],null,{tint:.11}); P([8.7,0],[8.5,2.7],'.o',{tint:.11}); P([12.7,0],[12.9,2.3],null,{tint:.19}); P([15.4,.0],[15.2,2.5],'.o',{tint:.19});
  P([2.3,8.0],[4.6,7.5],null,{tint:.11}); P([4.3,11.0],[6.3,8.9],'g',{tint:.11}); P([9.6,9.3],[10.7,5.4],'go',{tint:.11}); P([8.0,5.6],[9.9,4.2],null,{tint:.11});
  P([14.7,8.5],[17.0,11.8],'dw',{tint:.19}); P([17.0,11.8],[16.3,15.4],'wo',{tint:.19}); P([18.6,8.0],[19.6,10.9],'g',{tint:.19}); P([19.6,10.9],[18.0,13.2],'.o',{tint:0}); P([10.7,12.2],[11.5,16.2],'od',{tint:.11});
  P([21.9,0],[21.6,1.9],null,{tint:.23}); P([24.3,0],[24.7,3.2],'.o',{tint:.23}); P([25.4,3.5],[27.1,6.8],'gd',{tint:.23}); P([27.1,6.8],[30.3,6.0],'o.o',{tint:.23}); P([26.6,0],[26.88,.7],null,{tint:.23});
  // the upper level
  up([2.0,6.4],[5.2,6.9],'dw'); up([9.0,1.5],[9.3,4.3],'.o'); up([8.9,7.3],[12.6,6.9],'wo'); up([6.4,8.4],[7.0,11.3],'.o'); up([14.6,4.4],[15.0,6.5],null,{h:2.3}); up([24.6,2.9],[25.4,5.7],'wo',{tint:.23,h:2.7}); up([25.4,5.7],[28.6,6.2],'gd',{tint:.23,h:2.7}); up([21.6,10.0],[23.4,9.0],null,{tint:.23,h:2.5});
  // where the floor is missing
  k.room([[9.6,8.2],[11.1,8.4],[10.7,9.5],[9.3,9.2]],H-.1,U+.5-H,{...S.bare,tag:'hole'}); k.room([[26.0,7.0],[27.8,6.9],[27.6,8.2],[26.2,8.3]],H-.1,U+.5-H,{...S.bare,tag:'hole'});
  // ---- railings
  const R=(L,y,o)=>{ for(let i=0;i+1<L.length;i++) k.rail(L[i],L[i+1],y,y,o); }; R([[9.7,8.15],[11.2,8.35],[10.75,9.6],[9.2,9.3],[9.5,8.1]],U); R([[25.9,6.9],[27.9,6.8],[27.7,8.3],[26.1,8.4],[25.9,6.9]],U); R([[16.0,5.85],[21.4,5.35]],U); R([[16.45,7.35],[21.9,6.85]],U);
  R([[15.45,3.2],[16.35,7.9]],W); R([[16.6,8.05],[19.0,7.5]],W); R([[21.1,4.2],[21.9,6.6]],W); R([[1.05,-.75],[1.7,-.75]],W); R([[1.7,-3.55],[-.3,-3.55]],L); k.rail([1.6,-3.6],[1.6,-.8],L,W); k.rail([-.4,-3.6],[-.4,-.8],L,U); R([[-.4,-.8],[.5,2.0],[1.15,3.1]],U); k.rail([20.6,3.15],[15.5,5.45],W,U); k.rail([20.9,1.95],[15.8,4.2],W,U);
  R([[10.95,3.2],[12.2,3.05],[13.35,6.3]],D); R([[24.45,6.7],[24.65,8.5]],D); R([[24.45,3.45],[28.1,2.98]],D); R([[8.7,12.35],[11.0,11.95]],D);
  for(const [p,yaw,w,y,n] of [[[5.0,2.3],.95,1.5,W,20],[[12.4,9.2],-1.25,1.3,D,16],[[21.3,11.9],-.9,1.4,W,20]]) for(const s of [1,-1]){ const u=[Math.cos(yaw),Math.sin(yaw)],a=[p[0]-u[1]*s*w*.47,p[1]+u[0]*s*w*.47],l=n*GO; k.rail(a,[a[0]+u[0]*l,a[1]+u[1]*l],y+.1,y+n*RISE+.1); const c=[a[0]+u[0]*l*.24,a[1]+u[1]*l*.24]; k.rail(c,[a[0]+u[0]*l*.97,a[1]+u[1]*l*.97],U,U); }
  // ---- daylight
  k.light(hall,.85,-5.4,3.4,L+.95,2.6,{n:4,bar:1.9}); k.light(hall,-1.6,-1.6,2.6,U+.9,1.5,{n:3}); k.light(hall,-1.6,2.6,1.8,L+.2,1.3,{n:2});
  for(const x of [4.9,7.2]) k.light(upA,x,3.4-(x-1)*.25,1.8,U+.9,1.35,{n:2,grille:x>6}); for(const x of [22.6,25.6,27.7]) k.light(upC,x,3.2-(x-21)*.122,1.7,U+.9,1.4,{n:2}); k.light(upB,14.0,4.5,2.2,U+.9,1.1,{n:3}); k.light(upA,1.6,6.4,1.6,U+1.2,.9,{n:2}); k.light(west,1.256,4.298,1.2,W+1.7,.7,{n:2});
  k.light(south,7.0,13.0,2.2,D+.9,1.3,{n:3}); k.light(east,32.5,2.6,1.6,W+1.2,1.3,{n:2});
  // ---- the rooms' own doors
  ROOMS.forEach((r,i)=>doorsOf(r).forEach(([a,b])=>{ k.m.quads.push({o:[a-.4,W-.3,-.24],u:[b-a+.8,0,0],v:[0,2.9,0],n:[0,0,1],mat:1,cast:1,half:0,nobake:1}); const v=k.room([[a,-.2],[b,-.2],[b,.04],[a,.04]],W,2.1,{wall:{mat:M.WALL,tint:.5},tag:'door'}); for(const G of v.pl) if(G.n[2]<-.99) G.open=1; const f=k.fr([(a+b)/2,W,0],0); for(const [x0,y0,x1,y1] of [[-.535,0,-.475,2.1],[.475,0,.535,2.1],[-.535,2.1,.535,2.16]]) f.box([x0,y0,-.05],[x1,y1,.035],M.DOOR,{texel:.1,skip:'z'}); k.plate((a+b)/2+.75,.45,W+2.34,PI/2,i===2?2:i); }));
  for(const [x,g] of [[7.6,.52],[10.1,.52],[18.0,.16],[25.6,.42],[27.9,.42]]) k.window(k.fr([x,W+.95,.03],0),1.7,1.15,{d:0,n:2,glow:[g,g*.9,g*.72],gt:g<.2?.6:g<.5?.45:.3});
  // ---- ceilings: beams, posts, the fire main, lamps of which few are lit
  for(const [p,q] of [[[2.0,3.4],[14.6,1.6]],[[2.6,7.9],[15.6,5.2]],[[7.4,11.2],[21.6,9.4]],[[8.0,14.6],[22.6,12.8]],[[21.7,2.2],[32.2,1.6]],[[22.0,6.8],[31.2,5.6]],[[17.6,8.0],[19.0,15.4]]]) k.beam(p,q,H,{floor:W});
  for(const [x,z] of [[2.9,4.9],[8.2,2.6],[12.9,2.2],[5.0,6.2],[13.9,5.9],[14.3,9.9],[19.7,10.9],[17.2,15.2],[24.2,2.05],[30.6,1.0],[24.0,6.6],[12.0,14.0]]) k.post(x,z,.21,W,H,{tint:.19});
  k.pipes([[3.4,.7],[8.4,.55],[14.8,.8],[21.4,.6],[31.0,.5]],H-.2); k.pipes([[3.2,3.0],[5.5,10.4]],H-.22); k.pipes([[9.0,9.6],[14.6,9.6],[18.2,14.8]],H-.24); k.pipes([[25.0,3.6],[31.4,3.0]],H-.2); k.pipes([[1.0,4.1361],[2.0,3.9]],U+2.42); k.pipes([[2.0,3.9],[9.2,2.2]],U+2.42); k.pipes([[21.6,8.0],[29.6,6.9]],U+2.5);
  for(const [x,z,y,a,on] of [[5.6,1.5,H,.1,0],[10.6,1.2,H,0,1],[3.4,6.6,H,1.0,.8],[11.9,4.6,H,-.2,0],[14.1,6.9,H,.5,0],[9.0,10.6,H,.1,0],[13.6,13.2,H,-.1,1],[9.4,14.2,H,.2,0],[20.8,11.6,H,.9,0],[26.0,1.6,H,.05,0],[30.6,4.6,H,-.2,1],[28.6,8.0,H,.7,0],[6.0,4.4,U+2.55,-.25,0],[7.9,9.4,U+2.55,.2,.9],[26.8,4.2,U+2.7,-.1,0],[23.6,11.4,U+2.5,.4,.9],[14.6,7.4,U+2.3,.4,0]]) k.lamp(x,z,y,a,on);
  // ---- what a school leaves on its walls
  k.basin(k.edge(west,3.2,9.2),2.4); k.basin(k.edge(east,29.8,7.3).at(-2.2),1.5); k.hydrant(w1.front(.9)); k.hydrant(k.edge(south,20.4,15.0)); k.basin(k.edge(upA,11.6,4.0),2.0);
  k.sign(k.fr([9.4,W+1.0,.02],0).at(0,0,0),.01,.01,SIGN(0,776,1500,640)); k.sign(k.edge(upA,3.6,10.1).at(0,.95),2.0,.86,SIGN(0,776,1500,640)); k.sign(k.on(south,4,2.0).at(0,1.0),1.7,.73,SIGN(0,776,1500,640)); k.sign(k.edge(upC,30.0,5.2).at(0,1.1),.55,.7,SIGN(1530,776,500,640));
  // the glass over the shaft
  for(let i=0;i<=5;i++) k.m.tube([15.6+i*1.18,7.55,2.4-i*.14],[16.5+i*1.05,7.55,8.0-i*.27],.03,M.ALU,4,{step:3}); for(let i=0;i<4;i++) k.m.tube([15.3+i*.3,7.5,2.9+i*1.5],[20.6+i*.4,7.5,2.1+i*1.4],.03,M.ALU,4,{step:3});
  // a classroom that never left the bottom of the shaft; what floats has drifted out of it
  const T=k.m.things=[]; for(let i=0;i<4;i++) for(let j=0;j<4;j++){ if((i*5+j*3)%7===5) continue; const x=15.2+i*1.75,z=3.4+j*1.45,a=.12+.05*((i*7+j*3)%5-2); T.push(['desk',x,z,a,{y:B,floor:B,mode:'sunk',v:i*.21+j*.13}]); if((i+j)%4) T.push(['chair',x-.46,z+.05,a+.1*((i+j)%3-1),{y:B,floor:B,mode:'sunk',v:i*.13+j*.27}]); }
  for(const [x,z,a] of [[3.6,6.0,.4],[12.2,10.6,1.9],[13.6,3.0,2.6],[20.9,10.2,.7],[26.0,2.6,1.2],[17.9,14.0,2.2]]) T.push(['chair',x,z,a,{mode:'float',y:-.17,v:x*.11%1}]); for(const [x,z,a] of [[2.6,5.8,.3],[6.9,9.9,1.1],[14.2,5.2,.2],[15.6,9.9,2.0],[23.4,3.9,.9],[10.0,1.4,2.7],[19.8,12.2,.5]]) T.push([x>14?'paper':'book',x,z,a,{mode:'float',y:x>14?-.003:-.017,v:x*.13%1}]);
  for(const [x,z,a,y] of [[11.2,7.7,.5,D],[9.2,13.9,2.4,D],[9.9,14.6,1.2,D],[29.6,4.0,.9,D]]) T.push(['chair',x,z,a,{y,floor:y,v:x*.17%1}]);
  // ---- ways on
  k.exit('z',[11.0,16.5],1.81,D); k.exit('dark',[30.2,7.0],.86,D); k.exit('up',[23.9,12.38],1.124,U,'lo'); k.exit('up',[5.4,10.78],1.95,U,'hi'); k.leave('slit',east,1,4.22,D);
  more(k,'main'); return replay(k,DRESSED.main); }

// ---- k2: one tall hall with stairs that cross it in every direction and doors at heights no storey has
export function plan2(){ const k=new Kit('k2'),H=2.35;
  const T=k.room([[0,0],[9.5,-2.2],[15.5,3.0],[13.8,11.6],[4.6,13.4],[-2.2,7.0]],B,[8.8,.05,-.09,6,6],{wall:{mat:M.WALL,tint:.19},ref:W,tag:'tall'});
  const low=k.room([[-7.6,2.6],[-1.0,.6],[.6,8.4],[-4.0,12.8],[-8.6,8.8]],W,2.62,{...S.white,tag:'low'}), side=k.room([[12.6,2.2],[20.8,-.6],[23.4,5.2],[19.0,10.8],[13.4,9.2]],W,2.7,{...S.pebble,tag:'side'}), back=k.room([[3.0,12.0],[11.6,10.8],[14.8,16.4],[8.6,20.2],[1.8,17.8]],D,2.5,{...S.tan,tag:'back'});
  const m1=k.room([[-5.6,-2.6],[2.0,-4.6],[3.4,1.8],[-3.6,3.4]],U,2.5,{...S.blue,tag:'m1'}), m2=k.room([[13.0,6.2],[20.0,8.6],[17.6,15.4],[10.2,12.8]],U,2.45,{...S.green,tag:'m2'}), m3=k.room([[6.0,-6.4],[13.8,-5.0],[13.0,.6],[7.0,-.6]],L+.33,2.6,{...S.white,tag:'m3'}), top=k.room([[-3.4,8.0],[2.6,9.8],[2.0,16.2],[-4.8,14.2]],U+2.31,2.4,{...S.bare,tag:'top'});
  k.room([[-6.0,3.0],[2.0,1.0],[4.0,7.0],[-2.0,11.0]],B,2.85,{...S.green,tag:'drown'}); k.room([[11.0,3.0],[18.6,1.6],[19.6,8.4],[12.0,9.6]],B,2.85,{...S.green,tag:'drown2'});
  // floors that hang in the hall
  const slab=(P,y,o)=>k.mass(P,y-.24,y,o); slab([[-1.4,1.9],[2.6,.6],[3.9,4.4],[3.5,8.7],[1.2,9.4],[-2.2,7.4]],W); slab([[11.4,3.0],[15.8,3.0],[14.4,10.2],[11.2,9.0]],W); slab([[4.2,13.8],[3.6,9.3],[4.8,9.0],[8.8,10.0],[12.2,12.2]],D); slab([[5.7,.8],[9.4,-2.4],[13.0,.8],[9.8,2.4],[6.0,1.9]],L+.33); slab([[-.4,3.2],[.4,-.2],[5.0,-1.4],[5.0,.75],[2.2,3.4]],U); slab([[12.25,7.6],[14.8,7.0],[13.9,11.7],[12.4,12.1]],U); slab([[-1.6,7.6],[1.8,7.4],[3.6,10.6],[2.0,12.8]],U+2.31); slab([[1.4,8.6],[8.45,10.0],[8.6,11.6],[2.4,11.2]],U+2.31);
  // stairs, each from somewhere to somewhere
  const F=(p,yaw,w,y,n)=>{ const e=k.flight(p,yaw,w,y,n),u=[Math.cos(yaw),Math.sin(yaw)]; for(const s of [1,-1]){ const a=[p[0]-u[1]*s*w*.47,p[1]+u[0]*s*w*.47],l=Math.abs(n)*GO; k.rail(a,[a[0]+u[0]*l,a[1]+u[1]*l],y+.1*Math.sign(n),y+n*RISE+(n>0?.1:.1)); } return e; };
  F([3.5,2.9],-.52,1.5,W,12); F([7.25,.2],3.16,1.1,L+.33,8); F([11.45,6.2],-2.62,1.5,W,-20); F([8.3,10.3],-.42,1.3,D,16); F([3.0,8.6],.62,1.5,W,4); F([12.45,10.6],3.06,1.2,U,14); F([3.8,5.2],.25,1.4,W,-20);
  // walls that begin and end for no reason
  const P=(p,q,plan,o={})=>plan?k.classroom(p,q,o.y??W,o.top??2.2,plan,o):k.part(p,q,o.y??W,o.top??2.2,[],o);
  P([-6.8,5.4],[-2.8,4.4],'wd',{tint:.11}); P([-2.8,4.4],[-2.4,8.2],'.o',{tint:.11}); P([-6.2,8.2],[-3.4,10.6],'g',{tint:.11}); P([15.8,1.4],[17.0,5.2],'dw',{tint:.19,top:2.28}); P([17.0,5.2],[20.4,4.4],'g',{tint:.19,top:2.28}); P([16.6,7.0],[19.0,9.6],'o',{tint:.19,top:2.28});
  P([4.6,14.2],[8.4,13.2],'wo',{y:D,top:D+2.5,tint:.15}); P([8.4,13.2],[9.8,17.6],'gd',{y:D,top:D+2.5,tint:.15}); P([5.4,15.8],[6.4,18.8],null,{y:D,top:D+2.5,tint:.15});
  P([-2.6,-3.0],[-1.8,.6],'od',{y:U,top:U+2.5,tint:.23}); P([13.6,9.6],[17.6,11.0],'wd',{y:U,top:U+2.45}); P([14.6,11.6],[13.8,13.6],null,{y:U,top:U+2.45}); P([9.75,-4.5],[10.2,-1.8],'.o',{y:L+.33,top:L+2.93,tint:.11}); P([-1.6,10.2],[.6,13.6],'og',{y:U+2.31,top:U+4.71,tint:.5});
  const R=(L_,y)=>{ for(let i=0;i+1<L_.length;i++) k.rail(L_[i],L_[i+1],y,y); }; R([[2.69,.766],[3.1445,2.271]],W); R([[3.65,6.2],[3.45,8.2]],W); R([[11.35,6.9],[11.15,8.9]],W); R([[4.9,9.05],[7.6,9.75]],D); R([[4.4,1.35],[2.2,3.35],[-.2,3.2]],U); R([[12.3,9.3],[12.33,9.85]],U); R([[2.0,8.75],[8.4,10.05]],U+2.31); R([[3.4,11.2],[8.5,11.55]],U+2.31); R([[7.0,2.0],[9.7,2.35],[12.9,.9]],L+.33);
  // light: a high band to the sun, a hole in the roof
  k.room([[5.4,4.4],[8.6,3.6],[9.4,6.6],[6.0,7.4]],8,2.2,{...S.bare,ceil:{open:1},tag:'sky'});
  k.light(T,4.0,-1.0,3.2,U+3.0,1.5,{n:4}); k.light(T,7.4,-1.7,2.4,U+3.0,1.5,{n:3}); k.light(m1,-1.8,-3.6,2.0,U+.9,1.3,{n:2}); k.light(m3,8.4,-6.0,2.0,L+1.3,1.3,{n:2}); k.light(m3,11.8,-5.4,2.0,L+1.3,1.3,{n:2}); k.light(low,-4.6,1.7,1.8,W+1.2,1.1,{n:2}); k.light(side,17.0,.7,1.8,W+1.2,1.2,{n:2}); k.light(top,-4.0,11.2,1.4,U+3.3,1.0,{n:2}); k.light(back,2.2,16.0,1.6,D+.9,1.2,{n:2});
  for(const [x,z,y,a,on] of [[-5.0,7.0,2.2,.3,0],[-.9,9.6,2.2,.9,1],[-6.6,4.6,2.2,-.2,0],[18.2,3.0,2.28,.2,0],[19.4,6.6,2.28,1.1,1],[15.4,7.6,2.28,.1,0],[6.8,12.2,D+2.5,-.2,0],[10.8,15.4,D+2.5,.9,1],[3.6,16.4,D+2.5,.1,0],[-.4,-1.4,U+2.5,.2,0],[16.0,12.8,U+2.45,.3,.9],[10.8,-3.4,L+2.93,.1,0],[-2.0,12.4,U+4.71,.2,.8]]) k.lamp(x,z,y,a,on);
  for(const [p,q,y] of [[[-7.4,6.0],[.4,4.0],2.2],[[-5.6,11.0],[-.2,7.6],2.2],[[13.6,5.8],[22.6,3.4],2.28],[[2.4,14.8],[13.4,13.6],D+2.5]]) k.beam(p,q,y,{floor:W}); for(const [x,z,y0,y1] of [[-2.5,4.2,W,2.2],[-5.2,9.4,W,2.2],[16.9,5.4,W,2.28],[18.8,9.4,W,2.28],[7.9,12.0,D,D+2.5],[12.0,14.0,D,D+2.5]]) k.post(x,z,.21,y0,y1,{tint:.19});
  k.pipes([[-7.0,4.0],[-1.2,2.4]],2.0); k.pipes([[13.8,4.2],[20.6,1.0]],2.05); k.pipes([[3.4,13.2],[11.0,12.4],[13.4,15.6]],D+2.3); k.pipes([[-4.8,-1.8],[2.2,-3.6]],U+2.3); k.pipes([[-1.2,9.4],[1.4,15.0]],U+4.5);
  k.basin(k.edge(low,-8.1,5.6),2.4); k.basin(k.edge(m2,11.8,9.6).at(.0),.01); k.hydrant(k.edge(side,22.2,2.4)); k.basin(k.edge(m1,-4.6,.2),2.0); k.sign(k.edge(back,13.2,13.6).at(0,.95),2.0,.86,SIGN(0,776,1500,640)); k.sign(k.on(low,2,4.4).at(0,1.0),1.7,.73,SIGN(0,776,1500,640)); k.sign(k.edge(m2,18.8,12.0).at(0,1.1),.55,.7,SIGN(1530,776,500,640));
  const Q=k.m.things=[]; for(let i=0;i<9;i++) Q.push(['desk',5.2+(i%3)*1.7+.2*Math.sin(i*3),4.0+Math.floor(i/3)*1.6,.5+.4*Math.sin(i*5),{y:B,floor:B,mode:'sunk',v:i*.11}]); for(const [x,z,a] of [[6.4,4.6,.4],[9.0,7.6,2.0],[-4.4,6.6,1.0],[17.8,7.4,2.6],[4.0,5.4,1.3]]) Q.push(['chair',x,z,a,{mode:'float',y:-.17,v:Math.abs(x*.13)%1}]); for(const [x,z,a] of [[7.4,8.6,.2],[-5.8,9.0,1.4],[14.6,4.4,.8],[21.0,5.4,2.2],[8.4,2.6,.5]]) Q.push(['paper',x,z,a,{mode:'float',y:-.003,v:Math.abs(x*.17)%1}]); for(const [x,z,a,y] of [[-3.8,-1.0,.6,U],[16.2,10.0,2.0,U],[12.2,14.8,1.2,D],[6.8,17.4,.3,D],[8.2,-3.6,2.7,L+.33]]) Q.push(['chair',x,z,a,{y,floor:y,v:Math.abs(x*.19)%1}]);
  k.exit('z',[-6.2,10.8],2.37,W+.66); k.exit('dark',[21.4,7.75],.67,W+.66); k.exit('up',[-1.4,15.2],1.86,U+2.31,'hi'); k.exit('up',[14.0,14.15],1.92,U,'lo'); k.exit('z',[5.4,18.95],1.91,D); k.leave('dark',m1,3,5.45,U); k.leave('slit',m3,0,4.17,L+.33);
  k.mass([[-6.8,9.4],[-4.2,9.6],[-4.0,12.8],[-7.4,9.9]],W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([-3.0,8.6],2.4,1.4,W,4); k.mass([[19.6,6.4],[22.8,5.4],[19.0,10.8],[18.2,9.6]],W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([17.6,6.6],.55,1.4,W,4);
  more(k,'k2'); return replay(k,DRESSED.k2); }

// ---- k3: classrooms that have run into one another, each at its own angle and its own height
export function plan3(){ const k=new Kit('k3'),T=k.m.things=[],X=(p,q,y,plan,o={})=>plan?k.classroom(p,q,y,y+(o.h||2.95),plan,o):k.part(p,q,y,y+(o.h||2.95),[],o);
  const a=k.classbox(0,0,.12,W,{walls:['s','','','b'],shut:[2],shift:[0,0,0,1.5],board:0,clock:0,lamps:[2]}), b=k.classbox(9.0,2.6,.66,D,{walls:['','b','',''],shift:[0,-1.5,0,0],board:1,clock:1,tint:.11,lamps:[4]}), c=k.classbox(4.0,10.2,-.38,L,{walls:['b','n','',''],shift:[-.5,.95,0,0],board:2,clock:2,lamps:[1,4],h:3.1}), d=k.classbox(-6.8,7.2,.95,D,{walls:['','','n',''],lamps:[0],tint:.11}), e=k.classbox(14.6,10.6,1.32,W,{walls:['','b','s',''],shut:[0,2],shift:[0,-.8,0,0],board:0,clock:3,lamps:0}), f=k.classbox(7.0,20.6,.28,U,{walls:['','b','','n'],board:1,clock:0,lamps:[3]}); k.light(e,10.4084,9.1476,1.533,W+.95,1.55,{n:2,bar:1.1}); k.light(f,8.4,17.4,1.9,U+.95,1.5,{n:3,bar:1.1}); k.light(f,10.7,18.1,1.7,U+.95,1.5,{n:2,bar:1.1});
  k.light(b,8.9,-2.16,1.9,D+.95,1.55,{n:3,bar:1.1}); k.light(b,13.64,1.52,1.9,D+.95,1.55,{n:3,bar:1.1}); k.light(d,-11.3,5.0,1.9,D+.95,1.5,{n:3,bar:1.1}); k.light(d,-7.3,2.1,1.9,D+.95,1.5,{n:3,bar:1.1});
  // what joins them
  const s=(p,yaw,w,y,n)=>k.flight(p,yaw,w,y,n);
  k.mass([[4.6,.2],[7.0,-1.8],[13.8,3.6],[9.2,7.6],[5.6,4.4]],W-.1,D,{side:M.TERRAZZO,st:.12}); s([3.55,1.6],.1,1.6,W,4); k.way([[-4.2,1.2,1.5],[-7.4,-.6,1.4],[-10.4,1.8,1.4],[-9.6,4.0,1.5]],W,2.25,1.4,{wall:{mat:M.WALL,tint:.3}}); k.steps([-9.55,4.1],1.45,1.4,W,4,2.25,{wall:{mat:M.WALL,tint:.3},ceil:2.4});
  k.steps([-2.85,9.8],.02,1.5,D,6,2.4,{...S.green,ceil:3.6}); k.room([[-1.2,8.9],[1.0,8.6],[1.2,10.8],[-1.2,10.6]],L,2.4,S.green);
  s([8.1,4.27],2.23,1.6,D,6); k.room([[5.6,5.2],[7.7,6.35],[7.4,8.0],[5.2,7.4]],L,2.3,S.white); k.steps([11.4,5.9],1.2,1.7,D,-4,2.5,{...S.white,ceil:2.8}); k.steps([4.4,13.8],1.45,1.5,L,10,2.4,{...S.tan}); k.room([[3.9,16.4],[6.0,16.2],[6.4,18.2],[4.1,18.3]],U,2.3,S.tan);
  const lo=k.room([[8.6,14.0],[13.2,13.4],[15.0,19.2],[9.6,20.2]],W,2.7,{...S.pebble,tag:'under'}); k.way([[13.4,13.0,1.6],[12.4,15.2,1.6]],W,2.4,1.6,S.pebble); k.steps([9.5,14.7],PI+.6,1.4,W,10,2.4,{...S.pebble}); k.room([[5.9,12.2],[7.6,12.2],[7.7,13.9],[6.1,13.9]],L,2.35,S.pebble);
  // the drowned room, straight under the first, a step out of line with it
  k.classbox(1.2,1.4,.31,B,{walls:['b','','','n'],board:2,clock:1,lamps:0,h:2.85}); const pit=k.room([[-2.4,-2.6],[1.2,-2.9],[1.6,-.4],[-2.0,.3]],B+2.5,W-B-2.4,{...S.bare,ref:B,tag:'pit'}); k.way([[5.0,3.6,2.4],[9.6,7.4,2.0],[13.4,10.4,2.4]],B,2.6,2,S.green); k.room([[12.4,9.0],[15.0,8.2],[16.0,11.0],[13.2,11.8]],B,W-B+.1,{...S.pebble,ref:W,tag:'pit2'});
  k.rail([-2.5,-2.4],[-2.05,.4],W,W); k.rail([-2.0,.42],[1.6,-.3],W,W); k.rail([15.05,8.1],[16.1,11.0],W,W); k.rail([12.35,9.0],[15.0,8.15],W,W);
  // walls left standing where two rooms meet
  X([4.72,-.4],[5.4,4.2],W,'o',{tint:0,start:1.5}); X([-3.4,4.0],[-1.8,7.0],D,'g',{h:2.2,tint:.11}); X([10.6,14.2],[11.4,18.6],W,'.oo',{tint:.19,h:2.7}); X([16.0,6.0],[17.4,8.6],W,null); X([3.2,19.0],[3.9,22.4],U,'.o',{tint:.15}); X([9.8,17.6],[9.0,21.2],U,'wo',{tint:0});
  k.rows(T,a.g,W,5,4,{face:0,x:.4,skip:(i,j)=>i<3&&j<2||i===4&&j===3}); k.rows(T,b.g,D,5,4,{face:PI,x:-.2,skip:(i,j)=>i===0&&j>1||i===2&&j===3}); k.rows(T,c.g,L,6,4,{face:PI/2,skip:(i,j)=>j===0||i===5&&j===3||i===0,bare:(i,j)=>i===2&&j===1}); k.rows(T,d.g,D,4,4,{face:-PI/2,x:1,skip:(i,j)=>i===3&&j===3}); k.rows(T,e.g,W,4,3,{face:0,x:1.2,skip:(i,j)=>i===0}); k.rows(T,k.fr([1.2,0,1.4],.31),B,6,4,{face:PI}); k.rows(T,f.g,U,5,1,{face:0,z:1.5});
  for(const [x,z,q] of [[1.6,3.4,.6],[14.0,13.6,2.0],[11.8,16.4,1.1],[-1.0,2.6,2.8]]) T.push(['chair',x,z,q,{mode:'float',y:-.17,v:Math.abs(x*.13)%1}]); for(const [x,z,q] of [[-2.8,2.2,.2],[2.8,-1.8,1.4],[16.4,12.0,.8],[12.4,17.8,2.2],[-7.6,-.4,.5],[13.0,9.2,1.9]]) T.push([x>10?'book':'paper',x,z,q,{mode:'float',y:x>10?-.017:-.003,v:Math.abs(x*.17)%1}]);
  k.plate(4.0,.2,W+2.36,1.7,0); k.plate(8.8,5.9,D+2.3,.4,0); k.plate(12.2,16.0,W+2.36,1.75,2); k.pipes([[5.0,5.0],[12.6,3.2]],D+2.62); k.pipes([[9.0,14.6],[13.8,18.8]],W+2.45); k.pipes([[-10.9,2.2],[-7.4,-1.0],[-4.0,.7]],W+2.05); k.basin(k.edge(lo,11.0,19.9),2.4); k.hydrant(k.edge(lo,14.3,16.6)); k.basin(k.edge(e,18.0,12.0),1.8); k.lamp(12.0,17.2,W+2.7,.9,1); k.lamp(-8.9,.6,W+2.25,.9,0); k.lamp(5.0,16.8,U+2.3,1.4,.8);
  k.exit('z',[-7.7,12.1],2.525,D); k.leave('wade',a,0,7.5,W); k.leave('wade',lo,2,1.15,W); k.exit('dark',[17.6,13.2],-.25,D); k.mass([[16.2,12.4],[18.6,11.8],[19.2,14.6],[16.4,14.4]],W-.1,D,{side:M.TERRAZZO,st:.12}); s([15.2,13.5],.0,1.4,W,4); k.exit('up',[.6,13.6],1.83,L,'lo'); k.exit('up',[7.9,24.5],1.85,U,'hi'); k.exit('dark',[11.0,-.5],-.91,D);
  more(k,'k3'); return replay(k,DRESSED.k3); }

// ---- k4: a yard with the building folded round it. Every side has its storeys at its own height
export function plan4(){ const k=new Kit('k4'),C=[[0,0],[17,-1.5],[20,10.5],[9,15],[-2,11]],M1=4.53,N1=6.18;
  const Y=k.room(C,B,9.4-B,{wall:{mat:M.WALL,tint:.165},ref:W,ceil:{open:1},tag:'yard'});
  const SD=C.map((p,i)=>{ const q=C[(i+1)%5],l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[u[1],-u[0]]; return {l,u,n,yaw:Math.atan2(n[1],n[0]),dir:Math.atan2(u[1],u[0]),at:(s,d)=>[p[0]+u[0]*s+n[0]*d,p[1]+u[1]*s+n[1]*d]}; });
  const [N,E,S1,S2,V]=SD, quad=(X,a,b,c,d)=>[X.at(a,c),X.at(b,c),X.at(b,d),X.at(a,d)];
  // a storey along one side: an open corridor, posts and a rail to the yard, rooms behind if dep is larger
  const storey=(X,a,b,y,h,dep,o={})=>{ const v=k.room(quad(X,a,b,-.05,dep),y,h,{...(o.s||S.green),tag:'gallery'}); const m=Math.max(1,Math.round((b-a)/3.6)); for(let i=0;i<=m;i++){ const s=a+.22+(b-a-.44)*i/m; if((o.gaps||[]).some(g=>s>g[0]-.2&&s<g[1]+.2)) continue; k.mass(quad(X,s-.2,s+.2,-.04,.34),y,y+h,{side:M.WALL,st:.19,ref:y,skip:['floor','ceil'],tag:'post',texel:.09}); }
    let s=a+.05; for(const g of [...(o.gaps||[]),[b-.05,b]]){ if(g[0]-s>.3) k.rail(X.at(s,.12),X.at(g[0],.12),y,y); s=g[1]; } k.beam(X.at(a+.05,.15),X.at(b-.05,.15),y+h,{floor:y,h:.34,w:.28}); if(o.plan) k.classroom(X.at(a+.02,o.cor||2.5),X.at(b-.02,o.cor||2.5),y,y+h,o.plan,{tint:(o.s||S.green).wall.tint,glow:o.glow}); for(const w of o.cut||[]) k.part(X.at(w,o.cor||2.5),X.at(w+.5,dep),y,y+h,[[1.0,2.0,0,2.1]],{tint:.11}); return v; };
  const nW=storey(N,.6,16.4,W,2.75,8.0,{s:S.white,gaps:[[.65,5.0],[7.2,8.4],[12.0,16.3]],plan:'owwod.wwo',cut:[7.4]}), nU=storey(N,1.2,15.6,U,2.6,2.5,{s:S.green,gaps:[[2.6,4.2],[7.7,9.3],[12.6,14.5]]}), nT=storey(N,1.2,11.0,N1,2.55,2.5,{s:S.bare,gaps:[[2.6,4.2],[7.7,9.3]]});
  const eL=storey(E,.7,11.6,L,2.7,2.5,{s:S.blue,gaps:[[.8,2.3],[9.7,11.5]]}), eR=k.room(quad(E,7.3,11.6,2.68,7.4),L,2.7,{...S.white,tag:'class'}), eM=storey(E,.7,8.4,M1,2.6,2.5,{s:S.tan,gaps:[[.8,2.3]]});
  const sW=storey(S1,.6,11.2,W,2.75,6.4,{s:S.green,gaps:[[5.6,11.1]],plan:'ow.owoo',cut:[5.6]}), sU=storey(S1,1.4,11.2,U,2.7,7.4,{s:S.white,gaps:[[3.0,4.7]],plan:'owwdow',cut:[5.0]});
  const tL=storey(S2,.8,11.0,L,2.7,6.8,{s:S.pebble,gaps:[[3.1,4.9],[8.8,10.9]],plan:'wodwwd'}), vL=storey(V,.6,10.6,L,2.7,2.5,{s:S.blue,gaps:[[.65,2.6],[9.0,10.5]]}), vM=storey(V,2.4,10.6,M1,2.6,2.5,{s:S.green,gaps:[[9.0,10.5]]});
  k.room(quad(E,8.3,9.4,2.45,2.72),L,2.1,{...S.white,tag:'door'});
  // what hangs over the water in the yard
  const slab=(P,y)=>k.mass(P,y-.24,y,{}); const inn=(X,a,b,d0,d1)=>quad(X,a,b,-d1,-d0);
  slab(inn(N,.35,7.1,0,2.3),W); slab(inn(N,9.95,16.7,0,2.3),W); slab(inn(N,7.1,9.95,0,.42),W); slab(inn(S1,5.4,11.6,0,3.6),W); slab(inn(S2,.1,3.4,0,2.8),W);
  slab(inn(S1,2.95,4.75,0,2.45),U); slab(inn(S2,3.05,4.95,0,2.35),L); slab(inn(N,2.6,4.25,0,2.2),U); slab(inn(N,2.6,4.25,0,2.2),N1); slab(inn(N,12.55,14.55,0,1.9),U); slab(inn(N,7.65,9.35,0,.42),U); slab(inn(N,7.65,9.35,0,.42),N1);
  slab(inn(E,9.7,11.55,0,.95),L);
  slab([V.at(.3,0),V.at(2.7,0),S2.at(8.7,-1.9),S2.at(8.7,0),S2.at(11.4,0)],L);
  const F=(p,yaw,w,y,n)=>{ const e=k.flight(p,yaw,w,y,n),u=[Math.cos(yaw),Math.sin(yaw)]; for(const s of [1,-1]){ const a=[p[0]-u[1]*s*w*.47,p[1]+u[0]*s*w*.47],l=Math.abs(n)*GO; k.rail(a,[a[0]+u[0]*l,a[1]+u[1]*l],y+.1*Math.sign(n),y+n*RISE+.1); } return e; };
  const g=10*GO; F(N.at(17.35-g,-1.15),N.dir,1.4,W,10); F(N.at(17.35-g,-1.15),N.dir,1.4,U,10); F(N.at(2.62-g,-1.4),N.dir,1.3,L,10); F(N.at(2.62-g,-1.4),N.dir,1.3,M1,10); F(S1.at(2.98-g,-1.65),S1.dir,1.4,L,10); F(S2.at(3.08-g,-1.55),S2.dir,1.4,W,10); F(N.at(12.4,-2.25),N.dir+PI/2+.12,1.8,W,-20);
  // a stair that turns round a post, from the bottom of the yard to the highest floor
  { const c=N.at(8.5,-1.72),n=20,a0=N.yaw-PI/n; k.post(c[0],c[1],.15,B,N1+1.0,{mat:M.TERRAZZO,tint:.12}); const treads=[]; for(let i=0;i<60;i++){ const a=a0+i*2*PI/n,b=a+2*PI/n+.03,y=B+(i+1)*RISE,P=[[.12,a],[1.3,a],[1.3,b],[.12,b]].map(([r,t])=>[c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r]); treads.push([P,y-.2,y]); const h=i%n; if(h>0&&h<n-1){ const q=t=>[c[0]+Math.cos(t)*1.26,c[1]+Math.sin(t)*1.26]; k.rail(q(a),q(b-.03),y-.08,y+.08); } } k.masses(treads,{tt:.12,side:M.TERRAZZO,st:.12,tag:'step',texel:.07}); }
  const R=(X,L_,y)=>{ for(let i=0;i+1<L_.length;i++) k.rail(X.at(...L_[i]),X.at(...L_[i+1]),y,y); }; R(N,[[.45,-2.2],[6.9,-2.2]],W); R(N,[[14.0,-2.2],[15.2,-2.2]],W); R(S1,[[5.5,-.4],[5.5,-3.5],[8.0,-3.5]],W); R(N,[[4.17,-.05],[4.17,-2.1],[2.75,-2.1]],U); R(N,[[4.17,-.05],[4.17,-2.1],[2.75,-2.1]],N1); R(S1,[[4.67,0],[4.67,-2.37],[3.1,-2.37]],U); R(S2,[[4.87,0],[4.87,-2.27],[3.2,-2.27]],L); R(N,[[12.62,0],[12.62,-1.82],[14.4,-1.82]],U);
  // sun and sky for the rooms behind
  for(const [v,X,s,d,y,w] of [[nW,N,2.4,8.0,W,2.2],[nW,N,5.4,8.0,W,2.2],[nW,N,14.2,8.0,W,2.2],[sU,S1,9.0,7.4,U,2.0],[tL,S2,3.0,6.8,L,2.0],[tL,S2,9.4,6.8,L,2.0],[vM,V,6.6,2.5,M1,2.4],[vL,V,9.0,2.5,L,1.8],[nT,N,8.6,2.5,N1,2.0]]){ const p=X.at(s,d); k.light(v,p[0],p[1],w,y+.95,1.25,{n:w>2.1?3:2}); }
  // the pole, and a hoop whose ring is just under the surface
  k.post(12.2,7.8,.05,B,8.6,{mat:M.CABINET,tint:.3}); { const f=k.fr([5.2,B,8.6],2.2); f.box([-.09,0,-.09],[.09,2.7,.09],M.IRON,{tint:.95,texel:.1}); f.tube([0,2.6,0],[0,3.1,1.0],.05,M.IRON,8,{tint:.95}); f.box([-.9,2.85,1.0],[.9,3.92,1.05],M.CABINET,{tint:.3,texel:.08}); for(let i=0;i<14;i++){ const a=i*PI/7,b=a+PI/7; f.tube([Math.cos(a)*.225,3.05,1.3+Math.sin(a)*.225],[Math.cos(b)*.225,3.05,1.3+Math.sin(b)*.225],.010,M.HANDRAIL,5); } f.block([-.1,0,-.1],[.1,2.7,.1],'prop'); f.block([-.9,2.85,.98],[.9,3.92,1.07],'prop'); }
  const I=(X,s,d,y,h,p,r)=>{ const q=X.at(s,d),f=k.fr([q[0],y+h,q[1]],X.dir); return f; };
  k.pipes([N.at(1.0,2.1),N.at(16.0,2.1)],W+2.5); k.pipes([S1.at(1.0,2.1),S1.at(10.8,2.1)],U+2.45); k.pipes([S2.at(1.2,2.1),S2.at(10.6,2.1)],L+2.45); k.pipes([V.at(1.0,2.1),V.at(10.2,2.1)],L+2.45); k.pipes([E.at(1.0,2.1),E.at(11.2,2.1)],L+2.45);
  for(const [X,s,d,y,h,t] of [[N,5.0,1.2,W,2.36,0],[S1,3.4,1.2,U,2.3,2],[S2,6.4,1.2,L,2.3,0],[E,6.0,1.2,L,2.3,1],[V,5.0,1.2,M1,2.2,2]]){ const p=X.at(s,d); k.plate(p[0],p[1],y+h,X.yaw,t); }
  k.hydrant(k.edge(eL,...E.at(5.0,2.5))); k.basin(k.edge(vL,...V.at(6.4,2.5)),2.4); k.basin(k.edge(nU,...N.at(5.6,2.5)),2.4);
  const T=k.m.things=[]; const rows=(X,s,d,y,nx,nz,face,skip)=>{ const p=X.at(s,d); k.rows(T,k.fr([p[0],y,p[1]],X.dir),y,nx,nz,{face,skip}); }; rows(N,3.9,5.3,W,5,3,0,(i,j)=>i===4&&j===0); rows(S1,8.0,5.0,U,3,3,PI,(i,j)=>i===2&&j===0); rows(S2,6.2,4.8,L,6,2,PI/2,(i,j)=>i===1); rows(E,9.5,5.2,L,2,3,.4,()=>false);
  for(let i=0;i<11;i++) T.push(['desk',6.4+(i%4)*2.1+.5*Math.sin(i*3),5.0+Math.floor(i/4)*2.3+.4*Math.sin(i*7),i*1.3,{y:B,floor:B,mode:'sunk',v:i*.09}]); for(const [x,z,a] of [[9.6,6.6,.4],[14.4,5.2,2.0],[4.2,6.0,1.0],[11.0,9.8,2.6]]) T.push(['chair',x,z,a,{mode:'float',y:-.17,v:Math.abs(x*.13)%1}]); for(const [x,z,a] of [[8.0,8.6,.2],[13.2,8.9,1.4],[6.0,4.4,.8]]) T.push(['paper',x,z,a,{mode:'float',y:-.003,v:Math.abs(x*.17)%1}]);
  const X=(kind,S,s,d,y,to)=>k.exit(kind,S.at(s,d),S.yaw,y,to); X('z',V,2.6,2.45,L); X('dark',E,8.6,7.35,L); X('z',S1,3.0,7.35,U); X('up',E,1.9,2.45,M1,'hi'); X('up',N,9.4,2.45,U,'lo'); X('dark',N,2.4,2.45,N1);
  more(k,'k4'); return replay(k,DRESSED.k4); }
