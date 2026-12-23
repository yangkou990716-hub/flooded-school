// Layout of the main area: one stair bay, one corridor on two storeys, the building across the water.
// Units are metres. y = 0 is the water. Rooms are described as data so the corridor can keep growing.
import { Mesh, MAT as M } from './geom.js';
export const F3=-.42, STOREY=3.3, F2=F3-STOREY, SLAB=.16, CEIL3=F3+STOREY-SLAB, CEIL2=F3-SLAB, ROOF=F3+STOREY;
export const BAY={x0:0,x1:3.6,z0:-5.6,z1:-1.2,zl:-3.9,mid:F3+1.65,low:F3-1.65};
export const COR={x0:-1.6,x1:45,z0:0,z1:2.6,dark:31};
// bays along the corridor; every classroom has a front and a back door
export const ROOMS=[
  {id:'r1',x0:3.8,x1:12.8,name:'三年二班'},
  {id:'r2',x0:12.8,x1:21.8,name:'音樂教室'},
  {id:'r3',x0:21.8,x1:30.8,name:'三年四班'} ];
export const DOOR={w:.95,h:2.1}, doorsOf=r=>[r.x0+.75,r.x1-.75-.95].map(x=>[x,x+DOOR.w]);
export const START={p:[2.75,BAY.mid,-5.0],yaw:Math.PI,pitch:-.22};

function flight(m,x0,x1,z,dir,y0,inner){ // z = foot of the flight, climbs along dir
  const xa=x0,xb=x1; if(inner>0) x0-=.04; else x1+=.04; const N=10,R=.165,T=.3,w=x1-x0;
  for(let i=0;i<N;i++){
    const zi=z+dir*T*i, y=y0+R*i;
    // riser faces against dir
    if(dir<0) m.quad([x0,y,zi],[w,0,0],[0,R,0],M.TERRAZZO,{tint:.12,uv:[x0*1.7+i*.77,i*1.31],texel:.06});
    else m.quad([x1,y,zi],[-w,0,0],[0,R,0],M.TERRAZZO,{tint:.12,uv:[x0*1.7+i*.77,i*1.31],texel:.06});
    if(i<N-1){ const za=dir<0?zi-T:zi, yt=y+R; m.quad([x0,yt,za+T],[w,0,0],[0,0,-T],M.TERRAZZO,{tint:.12,uv:[x0*2.3+i*.61,i*.87+y0],texel:.05});
      // two worn anti-slip strips
      for(const o of [.035,.065]){ const c=dir<0?zi-o:zi+o; m.box([x0+.06,yt,c-.007],[x1-.06,yt+.003,c+.007],M.NOSING,{skip:'yxXzZ',nobake:1,texel:.12}); }
    }
    const yb=y0+R*(i+1), zz=dir<0?[zi-T,zi]:[zi,zi+T]; if(i<N-1) m.solid([x0,yb-R-.18,zz[0]],[x1,yb,zz[1]],'step');
  }
  const L=N-1, rise=R*(N-1), run=T*L, th=.17, a=[x0,y0-th+.0,z], up=[0,rise,dir*run];
  // soffit
  if(dir<0) m.quad([x0,y0-th,z],up.map(v=>v),[w,0,0].map(v=>v),M.CEIL,{}); else m.quad([x1,y0-th,z],up,[-w,0,0],M.CEIL,{});
  // stringer on the open side
  const xi=inner>0?x1:x0, sgn=inner; const h=th;
  const strip=(o,u,v)=>{ const n=[u[1]*v[2]-u[2]*v[1]][0]; (n*sgn>0)?m.quad(o,u,v,M.WALL,{tint:.5}):m.quad([o[0]+v[0],o[1]+v[1],o[2]+v[2]],u,v.map(k=>-k),M.WALL,{tint:.5}); };
  strip([xi,y0-h,z],up,[0,h,0]);
  for(let i=0;i<L;i++){ const o=[xi,y0+R*i,z+dir*T*i]; // little triangle under each tread: corner at riser top
    const c=[xi,o[1]+R,o[2]], u=[0,-R,0], v=[0,0,dir*T]; const n=u[1]*v[2]-u[2]*v[1]; (n*sgn>0)?m.quad(c,u,v,M.WALL,{half:1,small:1,tint:.5}):m.quad(c,v,u,M.WALL,{half:1,small:1,tint:.5}); }
  // railing
  const xr=xi-sgn*.055, y=(k,add)=>y0+R*(k+1)+add;
  for(let i=0;i<L;i++) for(const f of [.25,.75]) m.tube([xr,y(i,0),z+dir*T*(i+f)],[xr,y(i,0)+.80+R*(f-.5),z+dir*T*(i+f)],.008,M.IRON,5,{step:.9});
  const p0=[xr,y0+R+.80-R*.5,z], p1=[xr,y0+R*N+.80-R*.5,z+dir*run];
  m.tube(p0,p1,.026,M.HANDRAIL,10,{step:.35}); m.tube([xr,p0[1]-.70,p0[2]],[xr,p1[1]-.70,p1[2]],.011,M.IRON,6);
  for(const [q,k] of [[p0,0],[p1,L-1]]) m.tube([xr,q[1]-.85+(k?0:.04),q[2]],[xr,q[1]+.05,q[2]],.022,M.IRON,8);
  m.solid([xr-.03,y0+.3,Math.min(z,z+dir*run)],[xr+.03,y0+.31,Math.max(z,z+dir*run)],'rail-slope'); m.rails=(m.rails||[]).concat([{x:xr,z0:z,z1:z+dir*run,y0,y1:y0+rise}]);
  return {p0,p1};
}
// aluminium sliding window set in an opening of a wall whose outer face is at z=pos
export function windowZ(m,x0,x1,y0,y1,z,n,opt={}){
  const f=.045,d=.05,A=M.ALU,o={texel:.12,small:1};
  m.box([x0,y0,z-d/2],[x1,y0+f,z+d/2],A,o); m.box([x0,y1-f,z-d/2],[x1,y1,z+d/2],A,o); m.box([x0,y0+f,z-d/2],[x0+f,y1-f,z+d/2],A,o); m.box([x1-f,y0+f,z-d/2],[x1,y1-f,z+d/2],A,o);
  m.solid([x0,y0,z-.03],[x1,y1,z+.03],'glass'); let yb=y0+f; const yt=y1-f; if(opt.transom){ m.box([x0+f,opt.transom-.02,z-d/2],[x1-f,opt.transom+.02,z+d/2],A,o); }
  const w=(x1-x0-2*f)/n;
  for(let i=0;i<n;i++){ const a=x0+f+w*i,b=a+w,zz=z+(i%2?.012:-.012),s=.03; if(i) m.box([a-s/2,yb,z-.022],[a+s/2,yt,z+.022],A,o);
    if(opt.frost!=null) m.quad([a,yb,zz],[w,0,0],[0,yt-yb,0],M.FROST,{emit:opt.frost,texel:.1,tint:opt.ft||0}); else m.pane([a,yb,zz],[w,0,0],[0,yt-yb,0]); }
}
function corridor(m,F,top){
  const {x0,x1,z0,z1,dark}=COR,C=F+STOREY-SLAB,o={};
  // floor in 9 m strips so the lightmap stays dense
  for(let x=x0;x<x1-.01;x+=9){ const e=Math.min(x1,x+9); m.quad([x,F,z1+.15],[e-x,0,0],[0,0,-(z1+.2)],M.TERRAZZO,{uvw:p=>[p[0],p[2]],tint:0}); m.quad([x,C,-.05],[e-x,0,0],[0,0,z1+.2],M.CEIL,{});
    m.quad([x,F-SLAB,z1+.15],[e-x,0,0],[0,SLAB,0],M.TILE,{}); }
  m.solid([x0-.3,F-SLAB,-.2],[x1+.3,F,z1+.15],'floor'); m.solid([x0-.3,C,-.2],[x1+.3,C+SLAB,z1+.35],'floor');
  // inner wall
  const holes=[[BAY.x0,BAY.x1,F-.03,C-.28]];
  for(const r of ROOMS){ const [d0,d1]=doorsOf(r); for(const d of [d0,d1]) holes.push([d[0],d[1],F-.03,F+DOOR.h]);
    const a=d0[1]+.35,b=d1[0]-.35,n=3,w=(b-a-.35*(n-1))/n; for(let i=0;i<n;i++){ const p=a+i*(w+.35); holes.push([p,p+w,F+.95,F+2.1],[p,p+w,F+2.3,F+2.75]); } }
  m.wall('z',-.2,.2,x0-.04,x1+.04,F-.03,C+.03,holes,null,M.WALL,{uvw:p=>[p[0]+p[2],p[1]-F],reveal:M.WALL});
  for(const r of ROOMS){ const wet=F<-2, gl=wet?[.05,.12,.12]:r.id==='r2'?[.16,.13,.10]:r.id==='r3'?[.42,.40,.34]:[.52,.47,.37];
    const [d0,d1]=doorsOf(r),a=d0[1]+.35,b=d1[0]-.35,n=3,w=(b-a-.35*(n-1))/n; for(let i=0;i<n;i++){ const p=a+i*(w+.35); windowZ(m,p,p+w,F+.95,F+2.1,-.1,4,{frost:gl,ft:r.id==='r2'?.6:.2}); windowZ(m,p,p+w,F+2.3,F+2.75,-.1,4,{frost:gl.map(v=>v*1.15),ft:.1}); }
    for(const [k,d] of [d0,d1].entries()) { const n=m.quads.length,c=m.colliders.length; door(m,d[0],d[1],F,-.06,gl); if(top){ m.quads.slice(n).forEach(q=>q.live=1); m.colliders.slice(c).forEach(s=>{ s.tag='door'; s.door=r.id+k; }); } }
    // name plate above the front door, set out from the wall so it can be read along the corridor
    m.box([d0[0]+.35,F+2.32,.02],[d0[0]+.38,F+2.56,.52],M.CABINET,{texel:.1,tint:.4}); }
  // columns, beams, railing on the open side
  const zc=z1-.32; for(let x=3.7;x<dark+.5;x+=4.5){ m.box([x-.16,F,zc],[x+.16,C,z1+.02],M.WALL,{skip:'yY',uvw:p=>[p[0]+p[2],p[1]-F],solid:1}); m.box([x-.13,C-.34,.0],[x+.13,C,zc],M.CEIL,{skip:'YzZ'}); }
  m.box([x0,C-.42,z1-.18],[dark,C,z1+.15],M.CEIL,{skip:'YxX'});
  for(let x=x0;x<dark-.01;x+=9){ const e=Math.min(dark,x+9); m.box([x,F,z1-.05],[e,F+.12,z1+.15],M.TERRAZZO,{skip:'yxX',tint:.12,uvw:p=>[p[0],p[2]+p[1]]}); }
  m.solid([x0,F,z1-.05],[dark,F+1.12,z1+.15],'railing');
  const xs=[]; for(let x=x0+.06;x<dark;x+=.125){ if(Math.abs((x-3.7+4.5*9)%4.5)<.17||Math.abs((x-3.7+4.5*9)%4.5)>4.33) continue; xs.push(x); }
  for(const x of xs) m.tube([x,F+.12,z1+.05],[x,F+1.06,z1+.05],.0085,M.IRON,5,{step:.42});
  let s=x0; for(let x=3.7;x<dark+5;x+=4.5){ const e=Math.min(dark,x-.16); if(e>s){ m.tube([s,F+1.09,z1+.05],[e,F+1.09,z1+.05],.032,M.HANDRAIL,10,{step:.45}); m.tube([s,F+.2,z1+.05],[e,F+.2,z1+.05],.012,M.IRON,6); } s=x+.16; }
  // closed far end
  m.wall('z',z1-.05,.2,dark,x1+.04,F-.03,C+.03,[],M.WALL,M.TILE,{uvw:p=>[p[0],p[1]-F]});
  m.quad([x1,F-.03,-.04],[0,0,z1+.08],[0,C-F+.06,0],M.WALL,{uvw:p=>[p[2],p[1]-F]}); m.solid([x1,F,-.2],[x1+.2,C,z1+.2],'wall');
  m.quad([x0,F-.03,z1+.15],[0,0,-z1-.19],[0,C-F+.06,0],M.WALL,{uvw:p=>[p[2],p[1]-F]}); m.solid([x0-.2,F,-.2],[x0,C,z1+.35],'wall');
}
export function door(m,x0,x1,F,z,gl,opt={}){ // painted timber door with a frosted light in the upper half
  const y0=F+.01,y1=F+DOOR.h-.01,D=M.DOOR,o={texel:.07}; const f=.12;
  m.box([x0+.01,y0,z-.02],[x1-.01,y0+.95,z+.02],D,o); m.box([x0+.01,y1-f,z-.02],[x1-.01,y1,z+.02],D,o);
  m.box([x0+.01,y0+.95,z-.02],[x0+f,y1-f,z+.02],D,o); m.box([x1-f,y0+.95,z-.02],[x1-.01,y1-f,z+.02],D,o);
  m.box([x0+f+.05,y0+.14,z+.02],[x1-f-.05,y0+.80,z+.028],D,{texel:.07,skip:'z',tint:.3});
  m.quad([x0+f,y0+.95,z],[x1-x0-2*f,0,0],[0,y1-f-y0-.95,0],M.FROST,{emit:gl,texel:.1});
  m.box([x1-f+.02,y0+.98,z+.02],[x1-f+.05,y0+1.14,z+.055],M.ALU,{skip:'z',texel:.1});
  if(!opt.live) m.solid([x0,F,z-.03],[x1,F+DOOR.h,z+.03],'wall');
}
function stairbay(m){
  const {x0,x1,z0,z1,zl,mid,low}=BAY, top=5.45, W=M.WALL, uw=F=>p=>[p[0]+p[2],p[1]-F];
  // side walls, cut along the walking lines so the painted dado climbs with the stairs
  const segs=(rt)=>[[z0,zl,[[F2,F2],[low,low],[mid,mid],[top,top]]], rt?[zl,z1,[[low,F2],[mid,F3],[top,top]]]:[zl,z1,[[F2,F2],[low,F3],[mid,ROOF],[top,top]]], [z1,0,[[F2,F2],[F3,F3],[ROOF,ROOF],[top,top]]]];
  for(const rt of [0,1]) for(const [za,zb,L] of segs(rt)) for(let i=0;i+1<L.length;i++){ const [a0,a1]=L[i],[b0,b1]=L[i+1],dz=zb-za,x=rt?x1:x0,line=p=>a0+(a1-a0)*(p[2]-za)/dz;
    if(rt) m.quad([x,a0,za],[0,a1-a0,dz],[0,b0-a0,0],W,{w:[0,(b1-a1)-(b0-a0),0],uvw:p=>[p[2]+3.3,p[1]-line(p)]}); else m.quad([x,a1,zb],[0,a0-a1,-dz],[0,b1-a1,0],W,{w:[0,(b0-a0)-(b1-a1),0],uvw:p=>[p[2],p[1]-line(p)]}); }
  m.solid([x0-.2,F2-1,z0-.2],[x0,top,0],'wall'); m.solid([x1,F2-1,z0-.2],[x1+.2,top,0],'wall');
  // outer wall with the two landing windows
  const win=[[.5,3.1,mid+.95,4.7],[.5,3.1,low+.95,mid-.62]];
  m.wall('z',z0-.2,.2,x0,x1,F2-.4,top,win,M.TILE,W,{uvw:p=>[p[0]+7,p[1]>mid-.2?p[1]-mid:p[1]-low],reveal:M.WALL});
  windowZ(m,.5,3.1,mid+.95,4.7,z0-.1,4,{transom:3.75}); windowZ(m,.5,3.1,low+.95,mid-.62,z0-.1,4,{});
  // landings and the slabs in front of the flights
  const slab=(xa,xb,y,za,zb,mat=M.TERRAZZO,front)=>{ m.quad([xa-.04,y,zb],[xb-xa+.08,0,0],[0,0,za-zb],mat,{uvw:p=>[p[0]+y*3.1,p[2]+y]}); m.quad([xa,y-SLAB,za],[xb-xa,0,0],[0,0,zb-za],M.CEIL,{}); if(front) m.quad(front>0?[xa,y-SLAB,zb]:[xb,y-SLAB,za],[front>0?xb-xa:xa-xb,0,0],[0,SLAB,0],M.WALL,{tint:.5,small:1}); m.solid([xa,y-SLAB,za],[xb,y,zb],'floor'); };
  slab(x0,x1,mid,z0,zl,undefined,1); slab(x0,x1,low,z0,zl,undefined,1); slab(x0,x1,ROOF,z1,0,undefined,-1);
  m.quad([x0-.05,F3,.0],[x1-x0+.1,0,0],[0,0,z1],M.TERRAZZO,{uvw:p=>[p[0],p[2]]}); m.quad([x0,CEIL2,z1],[x1-x0,0,0],[0,0,-z1],M.CEIL,{}); m.quad([x1,CEIL2,z1],[x0-x1,0,0],[0,SLAB,0],M.WALL,{tint:.5,small:1}); m.solid([x0,CEIL2,z1],[x1,F3,0],'floor');
  m.quad([x0-.05,F2,0],[x1-x0+.1,0,0],[0,0,z0-.05],M.TERRAZZO,{uvw:p=>[p[0],p[2]]}); m.solid([x0-.2,F2-SLAB,z0-.2],[x1+.2,F2,0],'floor');
  // stair house on the roof: walls, ceiling, a shut steel door
  m.wall('z',0,.2,x0,x1,ROOF,top,[[.45,1.35,ROOF,ROOF+2.05]],W,M.TILE,{uvw:p=>[p[0],p[1]-ROOF],reveal:M.WALL});
  m.box([.46,ROOF+.01,.08],[1.34,ROOF+2.04,.12],M.CABINET,{tint:.7,texel:.07}); m.box([1.2,ROOF+.98,.05],[1.26,ROOF+1.1,.08],M.ALU,{small:1}); m.solid([.45,ROOF,.08],[1.35,ROOF+2.05,.12],'wall');
  m.quad([x0,top,z0],[x1-x0,0,0],[0,0,-z0],M.CEIL,{}); m.box([x0-.4,top+.12,z0-.6],[x1+.4,top+.3,.6],M.CONCRETE,{texel:.2}); m.solid([x0,top,z0],[x1,top+.2,0],'floor');
  // four flights around the narrow well
  flight(m,1.9,3.6,z1,-1,F3,-1); flight(m,0,1.7,zl,1,mid,1);
  flight(m,0,1.7,zl,1,low,1); flight(m,1.9,3.6,z1,-1,F2,-1);
  // guard rail at the roof landing, above the open flight
  for(let x=1.96;x<3.58;x+=.125) m.tube([x,ROOF,z1+.05],[x,ROOF+.9,z1+.05],.008,M.IRON,5,{step:.9}); m.tube([1.845,ROOF+.92,z1+.05],[3.6,ROOF+.92,z1+.05],.026,M.HANDRAIL,10); m.solid([1.85,ROOF,z1],[3.6,ROOF+1,z1+.1],'wall');
  // turns of the handrail at the landings
  for(const y of [mid,low]) m.tube([1.645,y+.80+.0825,zl],[1.955,y+.80-.0825+.0,zl],.026,M.HANDRAIL,10);
  // lower storey: a drawn scissor gate closes the bay, the flooded floor is seen through it
  const g0=F2,g1=F2+2.35; for(let x=.06;x<3.58;x+=.17){ m.tube([x,g0+.03,-.1],[x,g1,-.1],.011,M.IRON,5,{tint:.5,step:.6}); }
  for(let x=.06;x<3.40;x+=.17) for(let k=0;k<4;k++){ const y=g0+.12+k*.55; m.tube([x,y,-.112],[x+.17,y+.27,-.112],.006,M.IRON,4,{tint:.5,step:2}); m.tube([x+.17,y,-.088],[x,y+.27,-.088],.006,M.IRON,4,{tint:.5,step:2}); }
  m.box([0,g1,-.14],[3.6,g1+.05,-.06],M.IRON,{small:1,tint:.5}); m.solid([0,F2,-.13],[3.6,CEIL2,-.07],'gate');
  // the lintel over the lower opening and the beam over the upper one are part of the corridor wall; close their backs
  for(const F of [F2,F3]) m.quad([x1,F+STOREY-SLAB-.28,-.2],[x0-x1,0,0],[0,.28,0],W,{small:1});
}
// a round wall clock: eight kite-shaped quads for the dial and sixteen for the case; c on the wall, e to the reader's right
export function roundClock(m,c,e,R,uv,dial){ const n=[-e[2],0,e[0]],at=(a,r,d)=>[c[0]+e[0]*Math.cos(a)*r+n[0]*d,c[1]+Math.sin(a)*r,c[2]+e[2]*Math.cos(a)*r+n[2]*d],o=at(0,0,.034),r=R*.985,S=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
  const uvw=p=>{ const h=(e[0]*(p[0]-c[0])+e[2]*(p[2]-c[2]))/R*.5+.5,v=(p[1]-c[1])/R*.5+.5; return [uv[0]+(uv[2]-uv[0])*h,uv[1]+(uv[3]-uv[1])*v]; };
  for(let k=0;k<8;k++){ const a=k*Math.PI/4,u=S(at(a,r,.034),o),v=S(at(a+Math.PI/4,r,.034),o),q=S(at(a+Math.PI/8,r,.034),o); m.quad(o,u,v,dial,{w:S(S(q,u),v),uvw,texel:.04}); }
  for(let k=0;k<16;k++){ const a=k*Math.PI/8,b=a+Math.PI/8,p=at(a,r,0); m.quad(p,S(at(b,r,0),p),S(at(a,r,.034),p),M.NOSING,{texel:.04,small:1}); } }
export const SIGN=(x,y,w,h)=>[x/2048,(y+h)/2048,(x+w)/2048,y/2048]; // atlas rectangle in pixels to uv, v up
function box2(m,a,b,mat,o={}){ m.box(a,b,mat,{texel:.08,...o}); }
// things a school leaves in its corridor. wall face is z=0, people walk at z>0
function dress(m){
  const F=F3,C=CEIL3,D=M.DECAL,A=M.ALU,cab=M.CABINET;
  const flat=(x,y,z,w,h,r,o={})=>m.quad([x,y,z],[w,0,0],[0,h,0],D,{uvr:r,texel:.07,...o});
  ROOMS.forEach((r,i)=>{ const x=doorsOf(r)[0][0]+.38; // plates stand out from the wall
    const y=F+2.32; m.quad([x+.002,y,.52],[0,0,-.5],[0,.24,0],D,{uvr:SIGN(i*512+6,5,500,230),texel:.05}); m.quad([x-.034,y,.02],[0,0,.5],[0,.24,0],D,{uvr:SIGN(i*512+6,5,500,230),texel:.05}); });
  // clock, speaker and a sheet of rules by the stairs
  const clock=(x,y,k)=>roundClock(m,[x,y,0],[1,0,0],.142,SIGN(k*512+6,262,500,500),D);
  const speaker=(x,y)=>{ box2(m,[x-.17,y-.11,0],[x+.17,y+.11,.12],M.WOOD,{skip:'z',tint:.30}); flat(x-.15,y-.09,.122,.3,.18,SIGN(6,1600,300,180)); m.tube([x,y+.11,.03],[x,C,.03],.008,M.CABINET,5,{step:2}); };
  ROOMS.forEach((r,k)=>{ const [p,q]=doorsOf(r),a=p[1]+.35,w=(q[0]-.35-a-.7)/3; clock(a+w+.175,F+2.47,k); speaker(r.x0+.21,F+2.74); });
  // notice board on the dark stretch before it gets dark, motto by the stairs
  box2(m,[31.6,F+.95,0],[33.7,F+1.88,.035],M.ALU,{skip:'z'}); flat(31.63,F+.98,.037,2.04,.87,SIGN(0,776,1500,640),{texel:.05});
  m.quad([-1.595,F+1.25,2.0],[0,0,-.55],[0,.704,0],D,{uvr:SIGN(1530,776,500,640),texel:.05});
  // cleaning cupboard, extinguisher
  box2(m,[-1.45,F+.04,.02],[-.55,F+1.72,.50],cab,{skip:'zy',solid:1,tint:.2}); m.box([-1.005,F+.08,.50],[-.995,F+1.68,.502],M.NOSING,{skip:'z',small:1,texel:.2}); flat(-1.36,F+1.42,.504,.30,.09,SIGN(6,1430,500,150)); for(const x of [-1.40,-.92]) flat(x,F+.22,.504,.30,.16,SIGN(316,1600,300,160)); m.box([-1.06,F+.92,.50],[-1.04,F+1.06,.525],A,{texel:.1}); m.box([-.96,F+.92,.50],[-.94,F+1.06,.525],A,{texel:.1});
  m.tube([13.55-.75,F+.62,.12],[13.55-.75,F+1.02,.12],.065,M.IRON,12,{tint:.95,step:.2}); m.tube([12.80,F+1.02,.12],[12.80,F+1.10,.12],.022,M.NOSING,8); flat(12.68,F+1.32,.006,.24,.12,SIGN(520,1430,300,150));
  // wash trough in terrazzo along the railing, four taps
  const w0=14.2,w1=16.4,zf=1.98,zb=2.42; box2(m,[w0,F,zf],[w1,F+.62,zb],M.TERRAZZO,{tint:.12,skip:'yY',solid:1}); box2(m,[w0,F+.62,zf],[w1,F+.80,zf+.07],M.TERRAZZO,{tint:.12,skip:'y'}); box2(m,[w0,F+.62,zb-.02],[w1,F+1.12,zb+.06],M.TERRAZZO,{tint:.12,skip:'y'}); for(const x of [w0,w1-.07]) box2(m,[x,F+.62,zf+.07],[x+.07,F+.80,zb-.02],M.TERRAZZO,{tint:.12,skip:'y'}); m.quad([w0+.07,F+.625,zb-.02],[w1-w0-.14,0,0],[0,0,-(zb-zf-.09)],M.TERRAZZO,{tint:.12});
  m.tube([w0+.1,F+1.02,zb-.05],[w1-.1,F+1.02,zb-.05],.011,A,6); for(let i=0;i<4;i++){ const x=w0+.35+i*.5; m.tube([x,F+1.02,zb-.05],[x,F+1.0,zb-.17],.010,A,8,{step:.05}); m.tube([x,F+1.005,zb-.17],[x,F+.94,zb-.17],.009,A,8); m.tube([x-.025,F+1.045,zb-.10],[x+.025,F+1.045,zb-.10],.006,A,6); }
  // conduit, junction boxes, tube lights that are off
  m.tube([COR.x0,C-.05,.05],[COR.x1,C-.05,.05],.011,M.CEIL,6,{step:1.2}); for(let x=1.4;x<44;x+=4.5){ const z=1.15; box2(m,[x-.62,C-.075,z-.05],[x+.62,C-.03,z+.05],cab,{skip:'',tint:.4}); m.tube([x-.6,C-.10,z],[x+.6,C-.10,z],.013,M.PAPER,8,{step:.4}); for(const k of [-.61,.59]) m.box([x+k,C-.12,z-.02],[x+k+.02,C-.075,z+.02],cab,{texel:.1,tint:.4}); for(const k of [-.4,.4]) m.tube([x+k,C-.03,z],[x+k,C,z],.006,A,4,{step:1}); }
  // the shut double door at the far end, a pane of day in each leaf
  const X=COR.x1-.05; for(const [a,b] of [[.42,1.28],[1.32,2.18]]){ m.box([X-.03,F+.01,a],[X+.01,F+2.1,b],M.DOOR,{texel:.07,skip:'X'}); m.quad([X-.034,F+1.0,a+.18],[0,0,b-a-.36],[0,.86,0],M.FROST,{emit:[1.5,1.38,1.12],tint:.95,texel:.1}); m.box([X-.075,F+.92,a<1?b-.09:a+.06],[X-.03,F+1.06,a<1?b-.06:a+.09],A,{texel:.1}); } box2(m,[X-.05,F,.34],[X+.03,F+2.18,.42],M.DOOR); box2(m,[X-.05,F,2.18],[X+.03,F+2.18,2.26],M.DOOR); box2(m,[X-.05,F+2.1,.42],[X+.03,F+2.18,2.18],M.DOOR); m.quad([X-.02,F+2.24,.9],[0,0,.75],[0,.27,0],D,{uvr:SIGN(830,1430,300,150)});
}
function shell(m){ // the rest of our own block, only what can be seen or cast shade
  const {x0,x1,z1}=COR,top=ROOF+.0; m.box([x0-.4,ROOF,-9],[x1+.4,ROOF+.12,z1+.5],M.CONCRETE,{texel:.4,skip:'',outdoor:0});
  // cut the slab over the stair bay by moving it out of the way: roof is two boxes
  m.quads.splice(-6); m.box([x1*0+3.8,ROOF,-9],[x1+.4,ROOF+.12,z1+.5],M.CONCRETE,{texel:.5}); m.box([x0-6,ROOF,-9],[-.2,ROOF+.12,z1+.5],M.CONCRETE,{texel:.5}); m.box([-.2,ROOF,0],[3.8,ROOF+.12,z1+.5],M.CONCRETE,{texel:.5});
  m.box([x0-6,ROOF+.12,z1+.35],[x1+.4,ROOF+.95,z1+.5],M.TILE,{texel:.4});
  // back of the block, windowless here because it is only seen edge-on
  { const n=m.quads.length; m.box([3.8,F2-7,-8.2],[x1,ROOF,-8],M.TILE,{texel:.6}); m.box([x0-6,F2-7,-8.2],[-.2,ROOF,-8],M.TILE,{texel:.6}); m.quads.slice(n).forEach(q=>q.live=1); } m.box([-.4,F2-7,-8],[-.2,ROOF,-5.6],M.TILE,{texel:.4}); m.box([3.8,F2-7,-8],[3.87,ROOF,-5.6],M.TILE,{texel:.4});
}
function across(m){ // the block on the other side of the courtyard, two storeys above the water
  const Z=37,o={outdoor:1,texel:.16,coarse:5}, xa=-46,xb=70,p=4.5;
  m.quad([xb,-1.5,Z+2.6],[xa-xb,0,0],[0,9,0],M.WALL,{...o,texel:.3,uvw:q=>[q[0],((q[1]+3.72+33)%3.3)]});
  for(let k=0;k<3;k++){ const F=F3+k*3.3; m.box([xa,F-.3,Z],[xb,F,Z+2.6],M.TILE,o); if(k<2) m.box([xa,F,Z],[xb,F+1.02,Z+.14],M.TILE,o); }
  m.box([xa,F3+6.6,Z],[xb,F3+7.5,Z+.16],M.TILE,o); m.box([xa,F3-4,Z],[xb,F3-.3,Z+.2],M.TILE,o);
  for(let x=xa;x<=xb;x+=p) m.box([x-.2,F3-4,Z-.06],[x+.2,F3+6.6,Z+.32],M.TILE,o);
  for(let k=0;k<2;k++){ const F=F3+k*3.3; for(let x=xa;x<xb-1;x+=p){ const g={...o,tint:m.rnd()}; m.quad([x+p-.35,F+.95,Z+2.58],[-(p-1.75),0,0],[0,1.6,0],M.DARKGLASS,g); m.quad([x+1.2,F,Z+2.57],[-.95,0,0],[0,2.1,0],M.DOOR,g); } }
  m.box([20,F3+6.6,Z+.6],[26,F3+10,Z+6],M.TILE,o); m.box([19.6,F3+10,Z+.2],[26.4,F3+10.2,Z+6.4],M.CONCRETE,o);
  m.box([21.4,F3+7.6,Z+.59],[24.6,F3+9.3,Z+.6],M.DARKGLASS,{...o,skip:'xXyYZ'});
  // water tanks on the roof
  for(const x of [-9,-6.6,48]) m.tube([x,F3+7.3,Z+3],[x,F3+9.2,Z+3],.9,M.ALU,20,{outdoor:1,step:2});
}
export function buildMain(opt={}){
  const m=new Mesh('main'); m.liveDoors=!!opt.liveDoors;
  stairbay(m); corridor(m,F3,true); corridor(m,F2,false); dress(m); shell(m); across(m);
  m.texel=.055; m.pack(1024,m.texel); return m;
}
