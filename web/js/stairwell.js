// THE STAIRWELL THAT KEEPS GOING DOWN. One school staircase round an open well, filled with clear water, a corridor at every landing.
// Eighteen floors are built. The five from LOOP on are built twice, exactly alike, so that a swimmer who has reached the second set
// can be set back into the first without seeing it (stairwell-run.js). What is above the water is only the top floor and a half.
import {KIND} from './dress.js'; import {AREAS,PLANS} from './areas.js'; import {MAT as M,V} from './geom.js'; import {Kit,RISE,GO} from './kit.js'; import {SIGN} from './layout.js'; import {S,done} from './places.js'; import {chairMesh} from './rooms.js';
const PI=Math.PI;
export const F0=1.23, H=3.3, HALF=H/2, LOOP=6, PERIOD=5, LAST=17, F=i=>F0-H*i;
export const NAME='stairwell', WELL={x0:1.8,x1:4.2,z0:1.7,z1:4.5}, SHAFT={x1:6,z1:6.6}, CZ=9.2, TOP=4.13, CH=2.85;
const C={blue:.82,green:.86,yellow:.90,orange:.94,leaf:.98};
// what each floor is like. l, r: how far its corridor runs to either side of the stairs; s: its walls; sun: windows on the sunny side
const KINDS=[
  {l:7.4,r:8.2,s:'green',sun:1,lampOn:[]},                      // 0  3F, dry
  {l:8.6,r:6.6,s:'green',sun:1},                                // 1  2F, water to the shoulders of the doors
  {l:7.0,r:8.6,s:'white',sun:1,room:1},                         // 2  1F, under water, still in the sun
  {l:6.2,r:7.4,s:'blue',bend:1},                                // 3  B1
  {l:7.6,r:6.4,s:'green',over:1},                               // 4  B2, the corridor that hangs the other way up
  {l:5.2,r:8.0,s:'pebble'},                                     // 5  B3
  {l:7.0,r:7.0,s:'green',lit:1},                                // 6  the landing where the light still works
  {l:8.4,r:5.4,s:'tan',bend:1},                                 // 7
  {l:7.4,r:8.2,s:'green',again:1},                              // 8  the top floor once more, under water and without its sun
  {l:5.6,r:7.8,s:'white'},                                      // 9
  {l:7.6,r:6.0,s:'blue'},                                       // 10
];
export const kind=i=>i<LOOP?i:LOOP+(i-LOOP)%PERIOD;
const put=(k,n,f,seed=7,top=2.4)=>{ let sd=seed; const r=()=>{ sd=(sd*48271)%2147483647; return sd/2147483647; }; KIND[n].make(f.at(0,KIND[n].y||0,.001),r,top); };
// everything made on this frame is turned half round, floor to ceiling, about height y
function over(k,y){ const was=k.fr; k.fr=(o,yaw)=>{ const c=[o[0],2*y-o[1],o[2]],a=[-Math.cos(yaw),0,-Math.sin(yaw)],n=[-Math.sin(yaw),0,Math.cos(yaw)],m=k.m,P=p=>[c[0]+a[0]*p[0]+n[0]*p[2],c[1]-p[1],c[2]+a[2]*p[0]+n[2]*p[2]],D=v=>[a[0]*v[0]+n[0]*v[2],-v[1],a[2]*v[0]+n[2]*v[2]];
    const f={o,yaw,P,D,quad(p,u,v,mat,opt){ m.quad(P(p),D(u),D(v),mat,opt); return f; },tube(p,q,r,mat,seg,opt){ m.tube(P(p),P(q),r,mat,seg,opt); return f; },
      box(p,q,mat,opt={}){ const s=opt.skip||'',[x0,y0,z0]=p,[x1,y1,z1]=q,X=x1-x0,Y=y1-y0,Z=z1-z0,g=(j,c,o,u,v)=>{ if(!s.includes(c)) f.quad(o,u,v,opt[j]??mat,opt); }; g('_','X',[x1,y0,z1],[0,0,-Z],[0,Y,0]); g('_','x',[x0,y0,z0],[0,0,Z],[0,Y,0]); g('top','Y',[x0,y1,z1],[X,0,0],[0,0,-Z]); g('bottom','y',[x0,y0,z0],[X,0,0],[0,0,Z]); g('front','Z',[x0,y0,z1],[X,0,0],[0,Y,0]); g('_','z',[x1,y0,z0],[-X,0,0],[0,Y,0]); if(opt.solid) f.block(p,q,opt.solid); return f; },
      block(p,q,tag){ k.c.block([[p[0],p[2]],[q[0],p[2]],[q[0],q[2]],[p[0],q[2]]].map(([x,z])=>{ const w=P([x,0,z]); return [w[0],w[2]]; }),c[1]-q[1],c[1]-p[1],tag); return f; },
      at(x,yy=0,z=0,t=0){ const w=P([x,yy,z]); return k.fr([w[0],2*y-w[1],w[2]],yaw+t); } }; return f; }; return ()=>{ k.fr=was; }; }
// a window in the outside wall. blind: the opening is there, but behind the glass is only the wall of the ground
function pane(k,v,x,z,w,y,h,o={}){ if(!o.blind){ k.light(v,x,z,w,y,h,o); k.m.curtains.length=0; return; } // no painted sky behind the glass: here the real one is there
  const f=k.edge(v,x,z),P=[[-w/2,.03],[w/2,.03],[w/2,-.24],[-w/2,-.24]].map(([a,c])=>{ const q=f.P([a,0,c]); return [q[0],q[2]]; }); k.room(P,y,h,{wall:{mat:M.CONCRETE,tint:0,texel:.1},floor:{mat:M.TERRAZZO,tint:.12},ceil:{mat:M.CONCRETE},tag:'window'}); const g=k.fr([f.o[0],y,f.o[2]],f.yaw); k.window(g,w,h,{d:-.12,...o}); g.quad([-w/2+.04,.04,-.128],[w-.08,0,0],[0,h-.08,0],M.DARKGLASS,{texel:.12}); g.block([-w/2,0,-.14],[w/2,h,-.08],'glass'); }
// a stretch of classroom wall as it is seen from the corridor: shut doors, dark glass
function front(k,g,L,plan,o={}){ let x=-L/2+.5; const hold=(a,b)=>o.hold?.push([a,b]); for(const c of plan){ if(c==='.'){ x+=.6; continue; } if(c==='d'){ if(x+.92>L/2) break; const f=g.at(x+.46,0,.03); hold(x-.08,x+1.0); k.door(f,{back:0,tint:o.tint}); f.quad([-.27,1.19,-.0095],[.54,0,0],[0,.57,0],M.DARKGLASS,{texel:.1}); f.block([-.5,0,-.05],[.5,2.16,.05],'shut'); x+=.92+.34; } else if(c==='w'){ if(x+1.7>L/2) break; const f=g.at(x+.85,.95,.03); hold(x-.05,x+1.75); f.quad([-.81,.04,-.012],[1.62,0,0],[0,1.02,0],M.DARKGLASS,{texel:.12}); k.window(f,1.7,1.1,{d:0,n:2}); const u=g.at(x+.85,2.2,.03); u.quad([-.81,.04,-.012],[1.62,0,0],[0,.34,0],M.DARKGLASS,{texel:.12}); k.window(u,1.7,.42,{d:0,n:2}); x+=1.7+.32; } } }
export function plan(){ const k=new Kit(NAME),T=k.m.things=[];
  const X1=SHAFT.x1,XM=X1/2,Z1=SHAFT.z1,{x0,x1,z0,z1}=WELL, k1=HALF/(z1-z0);
  // the hollow of the stairs, floor by floor, so that the painted band on its walls follows the steps
  const A=i=>[F(i),0,k1,0,z1], B=i=>[F(i)-H,0,-k1,0,z1]; // the line of the left flight down from floor i, of the right one arriving at the next
  for(let i=0;i<=LAST;i++){ const s=S[KINDS[kind(i)].s],end=i===LAST,o=(ref,tag)=>({...s,ref,tag});
    const up=i?F(i-1):TOP; k.room([[0,z1],[X1,z1],[X1,Z1],[0,Z1]],F(i),up-F(i),o(F(i),'landing'));
    if(end){ k.room([[0,0],[X1,0],[X1,z1],[0,z1]],F(i),.001,o(F(i),'slot')); continue; }
    const h=k.room([[0,0],[X1,0],[X1,z0],[0,z0]],F(i)-HALF,(i?F(i-1)-HALF:TOP)-(F(i)-HALF),o(F(i)-HALF,'half')); k.halves??=[]; k.halves[i]=h;
    k.c.prism([[0,z0],[XM,z0],[XM,z1],[0,z1]],A(i),i?A(i-1):TOP,o(A(i),'slot')); k.c.prism([[XM,z0],[X1,z0],[X1,z1],[XM,z1]],B(i),i?B(i-1):TOP,o(B(i),'slot')); }
  for(let i=0;i<=LAST;i++){ const y=F(i),K=KINDS[kind(i)],s=S[K.s]; if(i<LAST){
      if(i) k.mass([[0,z1],[X1,z1],[X1,Z1+.0],[0,Z1]],y-.2,y); else k.mass([[0,z1],[X1,z1],[X1,Z1],[0,Z1]],y-.2,y);
      k.mass([[0,0],[X1,0],[X1,z0],[0,z0]],y-HALF-.2,y-HALF); k.flight([x0/2,z1],-PI/2,x0,y,-10,{tongue:0}); k.flight([X1-x0/2,z0],PI/2,x0,y-HALF,-10,{tongue:0});
      // the last step of a flight is level with the landing: it has no edge to be marked
      k.m.quads=k.m.quads.filter(q=>!(q.mat===M.NOSING&&q.v[1]===0&&q.u[1]===0&&(Math.abs(q.o[1]-y+HALF-.0015)<1e-3&&q.o[2]<z0+.2||Math.abs(q.o[1]-y+H-.0015)<1e-3&&q.o[2]>z1-.2)));
      const r=.03; k.rail([x0+r,z1-.02],[x0+r,z0+.02],y,y-HALF); k.rail([x1-r,z0+.02],[x1-r,z1-.02],y-HALF,y-H); k.rail([x0+r,z0-r],[x1-r,z0-r],y-HALF,y-HALF); k.rail([x0+r,z1+r],[i?x1-r:X1,z1+r],y,y); }
    // the corridor
    const un=K.over?over(k,y+CH/2):null, turn=K.over?{wall:{...s.wall,uvw:p=>[p[0]+p[2],y+CH-p[1]]},floor:{mat:M.CEIL,tint:0},ceil:{mat:M.TERRAZZO,tint:0}}:s;
    const xa=-K.l,xb=X1+K.r, c=k.room([[xa,Z1],[xb,Z1],[xb,CZ],[xa,CZ]],y,CH,{...turn,tag:'corr'}); const near_=(x,yy=0)=>k.fr([x,y+yy,Z1],0), far=(x,yy=0)=>k.fr([x,y+yy,CZ],PI), endL=k.fr([xa,y,(Z1+CZ)/2],-PI/2), endR=k.fr([xb,y,(Z1+CZ)/2],PI/2); // frames: x along the wall, z out of it
    if(K.sun||K.again) for(const x of [xa+1.6,xa+4.4,X1+1.7,X1+4.5,X1+7.1]) if(x<-1.0&&x>xa+1||x>X1+1&&x<xb-1) pane(k,c,x,Z1,1.9,y+.95,1.5,{n:3,bar:1.05,blind:!K.sun});
    if(!i){ k.leave('slit',c,3,.55,y); k.leave('z',c,1,1.3,y); } // the ways on to the rest of the school: both ends of the dry corridor
    decorate(k,i,K,{y,xa,xb,near:near_,far,endL,endR,c,T}); un?.();
    // the windows of the stairs, one at every half landing
    if(i<LAST){ const v=k.halves[i],yh=y-HALF,sun=i<=2; if(!i) pane(k,v,3,0,3.7,yh+1.15,2.75,{n:4,bar:1.45}); else pane(k,v,3,0,3.0,yh+1.0,1.5,{n:3,bar:1.05,blind:!sun}); } }
  // the open water outside, so that there are waves for the light from the windows to come through
  // Above the surface only the walls of the building itself are there; under it the yard has a far side, the next wing, too deep in the water to be more than a shade.
  // It ends just below the surface, so that it takes no sun from the windows
  { const lo=-13,mid=-.35,hi=5,a=-.24,b=X1+.24,c=Z1-.24,wall={mat:M.TILE,tint:0,texel:.16},far={mat:M.TILE,tint:0,texel:.4},floor={mat:M.CONCRETE,texel:.4},open={open:1}, sides=(L,o)=>Object.fromEntries([0,1,2,3].map(j=>['w'+j,L[j]==='b'?wall:L[j]==='f'?o:open]));
    for(const [P,L] of [[[[-13,-8],[a,-8],[a,c],[-13,c]],'fbbf'],[[[b,-8],[19,-8],[19,c],[b,c]],'ffbb'],[[[a,-8],[b,-8],[b,a],[a,a]],'fobo'],[[[-1,CZ+7.86],[12.2,CZ+7.86],[12.2,CZ+12.4],[-1,CZ+12.4]],'bfff']]){ // edges: -z, +x, +z, -x. b this building, f the far side, o goes on
      k.room(P,lo,mid-lo,{...sides(L,far),floor,ceil:open,ref:-30,tag:'hole'}); k.room(P,mid,hi-mid,{...sides(L,open),floor:open,ceil:open,ref:-30,tag:'hole'}); }
    for(let i=2;i<5;i++) for(let x=-11.5;x<18;x+=3.1) k.fr([x,F(i)+1.0,-8],0).quad([-1,0,.01],[2,0,0],[0,1.5,0],M.DARKGLASS,{texel:.4}); for(let x=.6;x<12;x+=3.1) k.fr([x,F(2)+1.0,CZ+12.4],PI).quad([-1,0,.01],[2,0,0],[0,1.5,0],M.DARKGLASS,{texel:.4}); }
  return k; }
function decorate(k,i,K,o){ const {y,xa,xb,near,far,endL,endR,T}=o,D=y<-1; const L=xb-xa,mid=(xa+xb)/2,off=x=>-(x-mid); // far wall's own x runs the other way
  const on=(yaw,x,z,v=0,e={})=>{ k.between=true; const l=k.lamp(x,z,y+CH,yaw,v,e); k.between=false; return l; };
  const plans={0:'.w.d.w.w.d.w',1:'d.w.w.d..w.d',2:'',3:'..d.w.d.',4:'.w.d.w.w.d.',5:'d...d..w',6:'.d.w..w.d',7:'w.d.....d.w',8:'.w.d.w.w.d.w',9:'..w.w.d.',10:'d.w.w.w.d'}, id=kind(i);
  const held=[]; if(!K.room) front(k,far(mid),L-.6,plans[id],{hold:held});
  // something hung on the far wall goes to the free place nearest the one wanted
  const wall=(n,x)=>{ const w=KIND[n].w/2+.1,want=mid-x; let b=null; for(let t=-L/2+w+.2;t<L/2-w-.2;t+=.1) if(!held.some(([p,q])=>t+w>p&&t-w<q)&&(b===null||Math.abs(t-want)<Math.abs(b-want))) b=t; if(b===null) return; held.push([b-w,b+w]); put(k,n,far(mid).at(b,0,0),11+id*7); };
  for(const x of [xa+2.2,3,xb-2.4]) if(K.over&&x===3) on(0,x,(SHAFT.z1+CZ)/2,1.3); /* the tube by the stairs, underfoot here: always on and faint, enough to make out the tiles overhead */ else if(!(K.lit&&x===3)) k.lamp(x,(SHAFT.z1+CZ)/2,y+CH,0,K.over&&x===xb-2.4||id<2&&x===3?1:0); if(K.lit){ on(0,3,(SHAFT.z1+CZ)/2,1); k.between=true; k.lamp(3,5.35,y+H-.2,0,1,{drop:0}); k.between=false; }
  if(y<-9&&!K.lit) for(const x of id%2||K.over?[1.4,-3.6]:[4.4]){ let b=null; for(let t=-L/2+.6;t<L/2-.6;t+=.1) if(!held.some(([p,q])=>t+.25>p&&t-.25<q)&&(b===null||Math.abs(t-mid+x)<Math.abs(b-mid+x))) b=t; if(b!==null){ held.push([b-.25,b+.25]); { const n=k.m.quads.length; k.low(far(mid).at(b,.3,0)); for(const q of k.m.quads.slice(n)) if(q.emit) q.emit=q.emit.map(v=>v*7); /* it shows no brighter, but a little more of the floor can be made out by it */ } } } // a small green light low on the wall across from the stairs: only seen when level with it
  k.pipes([[xa+.05,CZ-.35],[xb-.05,CZ-.35]],y+CH-.13);
  // both ends are shut: a pair of fire doors, or bare wall
  const fire=(f)=>{ for(const s of [-1,1]){ const g=f.at(s*.46,0,.03); k.door(g,{back:0,tint:.5}); g.quad([-.2,1.25,-.0095],[.4,0,0],[0,.45,0],M.DARKGLASS,{texel:.1}); g.block([-.5,0,-.05],[.5,2.16,.05],'shut'); } if(y>-9||K.lit) k.sign(f.at(0,2.28,.0),.44,.22,SIGN(830,1430,300,150)); };
  if(i){ fire(endL); if(id%2===0) fire(endR); } if(i&&id%2)  put(k,'pipe',endR.at(.7,0,0),5,CH);
  if(K.room){ // a classroom that can be entered, its far windows on the open water
    const cl=k.classbox(5.6,CZ+.22+3.7,PI,y,{walls:['s','','','b'],board:1,clock:2,lamps:[],tint:0,h:CH}); for(const x of [2.0,8.9]){ const w=k.room([[x-.5,CZ-.01],[x+.5,CZ-.01],[x+.5,CZ+.24],[x-.5,CZ+.24]],y,2.12,{wall:{mat:M.WALL,tint:.5},floor:{mat:M.TERRAZZO,tint:0},tag:'door'}); void w; }
    front(k,far(5.45),6,'ww'); front(k,far(-3.4),7,'.d.w'); front(k,far(12),4.6,'.w'); T; k.rows(T,k.fr([5.6,0,CZ+3.92],PI),y,5,4,{x:-.3,skip:(a,b)=>(a*3+b*5)%7===2}); }
  const f=near, add=(n,g,s)=>put(k,n,g,s??11+id*7);
  if(id===0||id===8){ add('shoes',near(-1.15),3); add('plant',near(X1p(.72)),5); add('honour',near(X1p(3.1))); wall('clock',3); }
  if(id===1){ add('board',endR.at(0),3); add('table',near(X1p(.55))); wall('art',3); wall('speaker',-3); T.push(['paper',2.2,7.7,.4,{mode:'float',y:-.003,v:.35}],['paper',8.4,8.2,2.2,{mode:'float',y:-.003,v:.7}],['chair',-3.2,8.0,1.1,{mode:'float',y:-.17,v:.3}],['book',4.9,7.4,2.8,{mode:'float',y:-.017,v:.5}],['paper',3.1,3.0,1.2,{mode:'float',y:-.003,v:.1}]); add('extinguisher',endL.at(.95),4); }
  if(id===2){ add('extinguisher',near(X1p(.45))); add('clock',near(-.65)); add('mops',near(-1.45)); for(const [x,z,q,v] of [[2.2,7.6,.4,.3],[-2.6,8.3,1.9,.6],[8.7,7.4,2.6,.8]]) T.push(['book',x,z,q,{y,floor:y,mode:'sunk',v}]); add('art',endR.at(0)); }
  if(id===3){ add('mops',near(-1.1)); wall('water',1.4); k.basin(near(X1p(2.4)),2.4); }
  if(id===4){ add('shoes',near(-1.3)); wall('quiet',3.9); add('plug',near(X1p(.6))); }
  if(id===4) for(const [x,z,q] of [[7.6,7.5,.5],[8.5,8.2,2.2],[-2.6,8.4,1.2],[1.2,8.6,2.8]]) T.push(['chair',x,z,q,{y:y+CH,floor:y,mode:'sunk',roll:PI,v:.3}]); // at rest on what is a floor to them
  if(id===5){ add('bins',near(X1p(1.2))); k.hydrant(near(-.9)); }
  if(id===6){ wall('board',3); add('extinguisher',near(X1p(.5))); add('clock',near(-.8)); }
  if(id===7){ add('umbrellas',near(-.8)); wall('run',3); }
  if(id===9){ T.push(['chair',3.0,7.3,PI/2,{y,floor:y,mode:'sunk',v:.4}]); add('chairs',near(X1p(1.2))); wall('speaker',3); }
  if(id===10){ for(let j=0;j<5;j++) T.push(['chair',-6.4+j*1.05,CZ-.42,PI/2,{y,floor:y,mode:'sunk',v:.1+j*.17}]); add('desks',near(X1p(1.6))); wall('honour',3); }
  k.plate(3,SHAFT.z1+.02,y+CH-.62,0,id===6||id===10?0:id===0||id===8?2:3);
}
const X1p=v=>SHAFT.x1+v;
// the place says for itself how deep it is; what areas.js would work out ends at the depth of the other places
// carve.js moves the grain of a floor about with its height, so that no two are the same. The endless floors have to be: each takes the grain of the one it stands in for
function alike(m){ const span=PERIOD*H,top=F(LOOP+PERIOD-1)-.35,M=new Map(),r=v=>v.map(x=>Math.round(x*200)).join(),key=(q,d)=>r([q.o[0],q.o[1]+d,q.o[2]])+'|'+r(q.u)+'|'+r(q.v)+'|'+r(q.n)+'|'+q.mat,mid=q=>q.o[1]+(q.u[1]+q.v[1])/2; for(const q of m.quads) if(!q.cast){ const y=mid(q); if(y<=top+span&&y>top) M.set(key(q,0),q); }
  let n=0,lost=0; for(const q of m.quads) if(!q.cast){ const y=mid(q); if(y>top) continue; const d=span*Math.ceil((top-y)/span+1e-9),t=M.get(key(q,d)); if(!t){ lost++; continue; } n++; if(t.uvw) q.uvw=p=>t.uvw([p[0],p[1]+d,p[2]]); if(t.uv) q.uv=t.uv; q.tint=t.tint; } m.alike=[n,lost]; }
const Q={ build:()=>{ const m=done(plan()); for(const q of m.quads) if(!q.cast){ q.way=1; /* no scuffs, tape or old waterlines: they are strewn by height, so the endless floors would not be alike, and one would see them change on the way down */ const y=q.o[1]+(q.u[1]+q.v[1])/2; if(y<-4.5) q.coarse=(q.coarse||1)*(y<-9?6:2.5); } /* bent by the surface only when seen from the air; from there the deep floors are small */ alike(m); return m; }, probes:{min:[-12.4,F(LAST)+.35,.4],max:[24.4,3.9,16.6],step:.825}, sun:{x0:-13,z0:-8.5,size:33}, moon:{x0:-16,z0:-8.5,size:42}, sunY:[F(LAST)-.4,TOP+.4] };
{ const top=3.9,n=Math.floor((top-Q.probes.min[1])/.825); Q.probes.max[1]=Q.probes.min[1]+n*.825; }
Object.defineProperty(AREAS,NAME,{get:()=>Q,set(){},enumerable:false,configurable:true}); PLANS[NAME]=plan;
