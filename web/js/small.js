// Small places. A few steps across, never without two ways on. What lies between the large ones.
import {KIND} from './dress.js'; import {MAT as M} from './geom.js'; import {Kit, RISE, GO} from './kit.js'; import {SIGN} from './layout.js'; import {S} from './places.js'; import {more} from './exits.js';
const W=-.42, D=.24, L=1.23, U=2.88, B=-3.72, PI=Math.PI;
// set one of the things from dress.js against edge i of hollow v, s metres along it
const put=(k,n,v,i,s,y=null,top=2.4)=>{ let sd=1+Math.round(Math.abs(s*977+i*131+v.i*17)); const r=()=>{ sd=(sd*48271)%2147483647; return sd/2147483647; }; KIND[n].make(k.on(v,i,s,y).at(0,KIND[n].y||0,.001),r,top); };

// s1: where hands were washed. Three windows on the sun
export function small1(){ const k=new Kit('s1'); const v=k.room([[0,0],[9,-1.1],[9.8,2.6],[.3,3.2]],W,2.75,{...S.white,tag:'wash'});
  for(const x of [1.7,4.4,7.1]) k.light(v,x,-x*.122,2.1,W+1.0,1.5,{n:3,bar:1.0});
  k.mass([[0,.95],[2.1,.9],[2.15,3.15],[.3,3.2]],W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([3.2,1.95],PI,1.6,W,4); k.rail([.1,.98],[2.1,.94],D,D);
  k.part([6.35,2.85],[6.1,1.15],W,W+2.75,[],{tint:.11}); k.basin(k.on(v,2,5.2),2.0); put(k,'mops',v,2,2.95); put(k,'water',v,2,7.7,D); put(k,'clock',v,1,.7); put(k,'bins',v,1,3.1);
  k.pipes([[.4,2.9],[9.4,2.35]],W+2.55); k.lamp(7.9,1.4,W+2.75,.1,.7); k.lamp(3.6,1.6,W+2.75,-.1,0);
  k.m.things=[['chair',4.4,.8,.7,{mode:'float',y:-.17,v:.3}],['paper',7.6,.3,1.2,{mode:'float',y:-.003,v:.6}],['book',5.2,1.2,2.2,{mode:'float',y:-.017,v:.4}]];
  k.leave('slit',v,3,1.3,D); k.leave('ramp',v,1,1.7,W,'lo'); k.leave('wade',v,2,1.25,W); k.leave('dive',v,2,6.55,W); return more(k,'s1'); }

// s2: a yard no wider than a room, open to the sky, with a passage round it
export function small2(){ const k=new Kit('s2'),O=[[0,0],[9,-.5],[9.6,9],[.4,9.6]],I=[[2.4,2],[6.9,1.8],[7.2,7.1],[2.6,7.3]]; const v=k.room(O,B,D+2.45-B,{...S.green,ref:D,tag:'ring'}); k.room(I,D+2.35,1.1,{...S.bare,ceil:{open:1},tag:'hole'});
  k.masses([0,1,2,3].map(i=>{ const j=(i+1)%4; return [[O[i],O[j],I[j],I[i]],D-.24,D]; })); const R=(a,b,t0=0,t1=1)=>k.rail([a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0],[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1],D,D); R(I[0],I[1],.02,.98); R(I[1],I[2],.02,.98); R(I[3],I[0],.02,.98); R(I[2],I[3],.02,.32); R(I[2],I[3],.70,.98);
  k.flight([4.95,7.25],-PI/2+.05,1.5,D,-15); for(const s of [1,-1]) k.rail([4.95+s*.74,7.2],[4.95+s*.74-.1,3.1],D-.1,D-15*RISE+.1);
  for(const p of I) k.post(p[0]+(p[0]>4.8?.18:-.18),p[1]+(p[1]>4.5?.18:-.18),.17,D,D+2.45,{tint:.19,ref:D});
  k.part([9.1,3.4],[8.1,3.45],D,D+2.45,[],{tint:0}); k.part([.25,6.1],[1.25,6.0],D,D+2.45,[],{tint:0});
  put(k,'shoes',v,2,7.6,D); put(k,'plant',v,1,8.4,D); put(k,'art',v,3,7.9,D); put(k,'honour',v,2,2.2,D); put(k,'extinguisher',v,0,1.0,D);
  k.pipes([[.3,.7],[8.9,.2]],D+2.25); k.lamp(8.2,4.9,D+2.45,PI/2,0); k.lamp(1.3,4.2,D+2.45,PI/2,.6); k.lamp(5.0,8.3,D+2.45,0,0);
  const T=k.m.things=[]; for(let i=0;i<4;i++) T.push(['desk',3.6+(i%2)*2.0+.3*i,3.4+Math.floor(i/2)*1.9,i*1.1,{y:B,floor:B,mode:'sunk',v:i*.2}]); T.push(['chair',3.4,5.2,.8,{mode:'float',y:-.17,v:.2}],['paper',6.1,2.6,.3,{mode:'float',y:-.003,v:.7}]);
  k.leave('z',v,0,6.9,D); k.leave('slit',v,1,2.2,D); k.leave('room',v,1,6.0,D); k.leave('ramp',v,2,4.7,D,'hi'); k.leave('dark',v,3,4.4,D); return more(k,'s2'); }

// s3: where things are put away. One tube, one small window with bars
export function small3(){ const k=new Kit('s3'),v=k.room([[0,0],[6.6,.5],[6.2,5.2],[-.4,4.6]],D,2.5,{...S.raw,tag:'store'}); k.part([3.45,.25],[3.05,4.95],D,D+2.5,[[2.9,3.95,0,2.1]],{tint:.5});
  k.light(v,1.5,.1,.8,D+1.55,.6,{n:1,grille:1}); put(k,'desks',v,3,3.3,D); put(k,'chairs',v,0,5.6,D); put(k,'mops',v,2,5.7,D); put(k,'umbrellas',v,1,4.1,D);
  for(const [i,s] of [[2,2.0]]){ const f=k.on(v,i,s,D); for(let j=0;j<4;j++) f.box([-.9,.1+j*.5,0],[.9,.14+j*.5,.42],M.WOOD,{texel:.08}); for(const x of [-.9,.86]) for(const z of [.02,.38]) f.box([x,0,z],[x+.04,1.75,z+.04],M.WOOD,{texel:.15}); f.block([-.9,0,0],[.9,1.75,.44],'prop'); for(const [x,y,w,h,t] of [[-.7,.14,.4,.3,.3],[.1,.14,.5,.26,.86],[-.5,.64,.6,.28,.3],[.35,1.14,.34,.36,.9]]) f.box([x,y,.06],[x+w,y+h,.36],M.CABINET,{texel:.1,tint:t,skip:'y'}); }
  k.pipes([[-.1,3.9],[6.3,4.6]],D+2.3); k.lamp(1.4,2.6,D+2.5,.2,.75,{len:.9}); k.lamp(5.0,2.4,D+2.5,1.5,0);
  k.m.things=[['chair',2.3,1.5,2.0,{y:D,floor:D,v:.3}],['chair',5.4,1.8,.4,{y:D,floor:D,v:.6}]];
  for(const [i,s] of [[3,2.05],[1,.95],[0,5.05]]) k.low(k.on(v,i,s,D).at(0,.3,.001)); // by the gaps, where nothing else would show them
  k.leave('slit',v,3,1.2,D); k.leave('slit',v,1,1.7,D); k.leave('room',v,2,3.55,D); k.leave('dark',v,0,4.3,D); return more(k,'s3'); }

// s4: three passages that meet at a post
export function small4(){ const k=new Kit('s4'),h=2.4; const n=k.room([...Array(6)].map((_,i)=>[Math.cos(i*PI/3+.2)*2.3,Math.sin(i*PI/3+.2)*2.3]),D,2.75,{...S.pebble,tag:'node'}); k.post(0,0,.24,D,D+2.75,{tint:.19,ref:D});
  const [a1,a2]=k.way([[1.2,.1],[7.4,-.6],[9.6,2.6]],D,h,1.7,S.pebble), [b1,b2]=k.way([[-.8,1.2],[-3.2,6.0],[-1.0,9.4]],D,h,1.6,S.green), [c1]=k.way([[-1.0,-1.0],[-6.6,-4.2]],D,h,1.5,S.tan);
  k.light(a1,3.4,-1.1,1.5,D+.95,1.2,{n:2}); k.light(a1,5.7,-1.3,1.5,D+.95,1.2,{n:2}); k.light(c1,-4.6,-3.9,1.0,D+1.5,.6,{n:1,grille:1});
  k.lamp(0,1.3,D+2.75,.4,.7); k.lamp(-2.4,4.3,D+h,2.03,0); put(k,'extinguisher',b1,0,3.4,D); put(k,'plan',a1,2,3.9,D); put(k,'run',b1,2,3.6,D); k.plate(1.55,.1,D+2.2,PI/2-.1,0); k.plate(-1.25,-.9,D+2.2,PI/2+.5,2);
  k.pipes([[1.6,.6],[7.2,.05]],D+h-.14); k.pipes([[-1.4,1.0],[-3.6,5.5]],D+h-.14);
  k.m.things=[['chair',1.4,-1.2,.9,{y:D,floor:D,v:.4}]];
  k.low(k.on(b1,0,2.6,D).at(0,.3,.001)); k.leave('up',a2,1,null,D,'lo'); k.leave('slit',a1,2,1.7,D); k.leave('room',b2,1,null,D); k.leave('z',c1,1,null,D); k.leave('dark',b1,0,1.55,D); return more(k,'s4'); }

// s5: a passage that is all window, and a very small classroom behind it
export function small5(){ const k=new Kit('s5'),h=2.95; const a=k.room([[0,0],[8.0,-.8],[8.4,1.9],[.2,2.4]],W,h,{...S.white,tag:'walk'}),b=k.room([[7.2,-.72],[14.4,1.5],[13.5,4.1],[7.0,1.95]],W,h,{...S.white,tag:'walk'}),c=k.room([[.2,2.2],[6.9,1.8],[7.1,6.0],[.7,6.5]],W,h,{...S.green,tag:'class'});
  for(const x of [1.6,4.1,6.6]) k.light(a,x,-x*.1,2.2,W+.75,1.9,{n:3,bar:1.2}); for(const t of [.24,.56,.84]) k.light(b,7.2+7.2*t,-.72+2.22*t,1.9,W+.75,1.9,{n:3,bar:1.2});
  k.classroom([.3,2.45],[6.95,2.03],W,W+h,'owo',{start:.75,tint:.11}); k.beam([7.5,-.7],[7.2,1.95],W+h,{floor:W,h:.34});
  k.mass([[.6,4.7],[3.3,4.5],[3.45,6.35],[.7,6.5]],W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([4.45,5.35],PI+.06,1.4,W,4);
  { const f=k.on(c,1,2.1,W); f.quad([-1.5,1.05,.035],[3.0,0,0],[0,.905,0],M.BOARD,{uvr:[0,(2*620+620)/4790,1,(2*620)/4790],texel:.06,tint:.2}); for(const [x0,y0,x1,y1] of [[-1.55,1.0,1.55,1.05],[-1.55,1.955,1.55,2.005],[-1.55,1.05,-1.5,1.955],[1.5,1.05,1.55,1.955]]) f.box([x0,y0,0],[x1,y1,.055],M.WOOD,{texel:.12,skip:'z'}); }
  k.lamp(3.4,3.6,W+h-.38,0,0,{drop:.38}); k.lamp(5.4,4.6,W+h-.38,0,.6,{drop:.38}); put(k,'table',b,2,3.4); put(k,'plant',b,2,1.2); put(k,'clock',c,1,3.6);
  const T=k.m.things=[]; k.rows(T,k.fr([4.6,0,3.7],-.06),W,3,2,{face:0,skip:(i,j)=>i===0&&j===1}); T.push(['chair',10.4,1.6,.7,{mode:'float',y:-.17,v:.4}],['paper',2.4,1.2,.5,{mode:'float',y:-.003,v:.2}],['paper',12.2,2.4,1.5,{mode:'float',y:-.003,v:.8}]);
  k.leave('ramp',a,3,1.25,W,'lo'); k.leave('wade',b,1,1.3,W); k.leave('dive',c,2,1.5,W); k.leave('slit',c,3,1.0,D); return more(k,'s5'); }

// s6: where the water is kept. One small window, high up
export function small6(){ const k=new Kit('s6'),v=k.room([[0,0],[7.2,-.4],[7.8,6.6],[-.4,7.1]],B,4.9-B,{...S.raw,ref:W,tag:'cistern'});
  k.masses([[[[0,0],[7.2,-.4],[7.25,1.35],[0,1.65]],W-.24,W],[[[0,0],[1.7,1.5],[1.6,7.0],[-.4,7.1]],W-.24,W]]); k.masses([[[[5.35,-.3],[7.2,-.4],[7.3,1.4],[5.45,1.45]],L-.24,L],[[[5.9,1.3],[7.3,1.2],[7.8,6.6],[6.0,6.7]],L-.24,L]]);
  k.flight([2.6,.62],-.04,1.25,W,10); k.rail([2.62,1.28],[5.4,1.17],W,L); k.rail([5.45,1.42],[5.85,1.42],L,L); k.rail([5.92,1.45],[6.02,6.6],L,L); k.rail([1.68,1.72],[1.6,4.6],W,W); k.rail([1.75,1.63],[5.3,1.5],W,W);
  k.light(v,3.2,-.2,.62,3.6,.62,{n:1}); k.lamp(6.9,5.2,L+2.3,PI/2,.0); k.pipes([[.2,6.6],[7.4,6.2]],4.3); k.pipes([[.4,.6],[.2,6.6]],2.6); put(k,'extinguisher',v,1,3.6,L);
  k.m.things=[['chair',3.6,4.4,.7,{mode:'float',y:-.17,v:.4}],['book',4.4,3.0,1.7,{mode:'float',y:-.017,v:.2}],['desk',3.4,3.6,.4,{y:B,floor:B,mode:'sunk',v:.1}],['desk',4.6,5.0,1.9,{y:B,floor:B,mode:'sunk',v:.5}]];
  k.leave('wade',v,3,.95,W); k.leave('dive',v,3,6.0,W); k.leave('z',v,1,2.6,L); k.leave('dark',v,2,.95,L); return more(k,'s6'); }
