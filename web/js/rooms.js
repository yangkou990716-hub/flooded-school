// The rooms behind the doors. Each is its own area: built, lit and drawn only when it can be seen.
import { Mesh, MAT as M } from './geom.js';
import { F3, CEIL3, ROOMS, doorsOf, DOOR, windowZ, SIGN, roundClock } from './layout.js';
const room=id=>ROOMS.find(r=>r.id===id);
export const ZW=-8, ZI=-.2; // outer wall and inner face of the corridor wall
export const BOARD=(k,w=2048,h=620,H=4790)=>[0,(k*h+h)/H,w/2048,(k*h)/H];
export function obox(m,c,h,yaw,mat,o={}){ // box turned about the vertical axis
  const C=Math.cos(yaw),S=Math.sin(yaw),X=[C,0,-S],Z=[S,0,C],P=(a,b,d)=>[c[0]+X[0]*a*h[0]+Z[0]*d*h[2],c[1]+b*h[1],c[2]+X[2]*a*h[0]+Z[2]*d*h[2]],k=(v,s)=>v.map(t=>t*s),w=2*h[0],d=2*h[2],e=[0,2*h[1],0];
  m.quad(P(1,-1,1),k(Z,-d),e,mat,o); m.quad(P(-1,-1,-1),k(Z,d),e,mat,o); m.quad(P(-1,-1,1),k(X,w),e,mat,o); m.quad(P(1,-1,-1),k(X,-w),e,mat,o); m.quad(P(-1,1,1),k(X,w),k(Z,-d),mat,o); m.quad(P(-1,-1,-1),k(X,w),k(Z,d),mat,o);
}
// the outside face of a wall, only there to stop the sun
function outer(m,z,x0,x1,y0,y1,holes){ const t=new Mesh('t'); t.wall('z',z,.2,x0,x1,y0,y1,holes,M.CONCRETE,null,{reveal:M.CONCRETE}); for(const q of t.quads) if(q.n[2]<-.9) m.quads.push({...q,cast:1}); }
function shellRoom(m,r,o={}){ // walls, floor, ceiling, beams, outer windows, corridor side
  const F=F3,C=CEIL3,xa=r.x0+.1,xb=r.x1-.1,h=C-F,uw=p=>[p[0]+p[2],p[1]-F]; m.xa=xa; m.xb=xb;
  m.quad([xa-.05,F,ZI],[xb-xa+.1,0,0],[0,0,ZW-ZI-.05],M.TERRAZZO,{uvw:p=>[p[0]+r.x0*.37,p[2]]}); m.quad([xa-.05,C,ZW-.05],[xb-xa+.1,0,0],[0,0,ZI-ZW+.1],M.CEIL,{}); m.quad([xa-2.4,C+.25,ZI+3],[xb-xa+4.8,0,0],[0,0,ZW-ZI-3.3],M.CONCRETE,{cast:1}); m.quad([xa-3,F+.85,ZW-.2],[xb-xa+6,0,0],[0,0,-5],M.CONCRETE,{cast:1}); for(const x of [xa-3.2,xb+.02]) m.quad([x,F+.5,1],[3.18,0,0],[0,0,ZW-1.2],M.CONCRETE,{cast:1}); m.solid([xa-.3,F-.2,ZW-.3],[xb+.3,F,ZI],'floor'); m.solid([xa-.3,C,ZW-.3],[xb+.3,C+.2,ZI],'floor');
  m.quad([xa,F-.03,ZI+.04],[0,0,ZW-ZI-.08],[0,h+.06,0],M.WALL,{uvw:uw}); m.quad([xb,F-.03,ZW-.04],[0,0,ZI-ZW+.08],[0,h+.06,0],M.WALL,{uvw:uw}); m.solid([xa-.3,F,ZW],[xa,C,ZI],'wall'); m.solid([xb,F,ZW],[xb+.3,C,ZI],'wall');
  // outer wall: three wide windows
  const n=3,g=.5,w=(xb-xa-g*(n+1))/n,H=[]; for(let i=0;i<n;i++){ const p=xa+g+i*(w+g); H.push([p,p+w,F+.9,F+2.6]); } m.windows=H; outer(m,ZW-.2,xa-.04,xb+.04,F-.03,C+.03,H);
  m.wall('z',ZW-.2,.2,xa-.04,xb+.04,F-.03,C+.03,H,null,M.WALL,{uvw:uw,reveal:M.WALL}); for(const q of H) windowZ(m,q[0],q[1],q[2],q[3],ZW-.1,4,{});
  // corridor wall seen from inside
  const D=doorsOf(r),W=[]; { const a=D[0][1]+.35,b=D[1][0]-.35,k=3,ww=(b-a-.35*(k-1))/k; for(let i=0;i<k;i++){ const p=a+i*(ww+.35); W.push([p,p+ww,F+.95,F+2.1],[p,p+ww,F+2.3,F+2.75]); } }
  const hs=[...D.map(d=>[d[0],d[1],F,F+DOOR.h]),...W]; { const A=[...new Set([xa-.04,xb+.04,...hs.flatMap(t=>[t[0],t[1]])])].sort((p,q)=>p-q); for(let i=0;i+1<A.length;i++){ const p=A[i],q=A[i+1]; let y=F-.03; const S=[]; for(const t of hs.filter(t=>t[0]<q-1e-6&&t[1]>p+1e-6).sort((s,t)=>s[2]-t[2])){ if(t[2]>y) S.push([y,t[2]]); y=t[3]; } S.push([y,C+.03]); for(const [b,t] of S){ m.quad([q,b,ZI],[p-q,0,0],[0,t-b,0],M.WALL,{uvw:uw}); m.solid([p,b,ZI],[q,t,0],'wall'); } } }
  for(const t of W){ m.quad([t[1],t[2],ZI+.05],[t[0]-t[1],0,0],[0,t[3]-t[2],0],M.FROST,{emit:o.glow||[.30,.33,.33],tint:o.gt??.42,texel:.1}); for(let k=0;k<=4;k++){ const x=t[0]+(t[1]-t[0])*k/4; m.box([x-.018,t[2],ZI-.004],[x+.018,t[3],ZI+.04],M.ALU,{skip:'Z',texel:.14}); } for(const y of [t[2],t[3]-.036]) m.box([t[0],y,ZI-.006],[t[1],y+.036,ZI+.04],M.ALU,{skip:'Z',texel:.14}); m.solid([t[0],t[2],ZI],[t[1],t[3],0],'glass'); }
  for(const d of D){ for(const x of [d[0]-.05,d[1]]) m.box([x,F,ZI-.015],[x+.05,F+DOOR.h+.05,ZI],M.DOOR,{skip:'Z',texel:.12}); m.box([d[0],F+DOOR.h,ZI-.015],[d[1],F+DOOR.h+.05,ZI],M.DOOR,{skip:'Z',texel:.12}); }
  for(const x of [xa+(xb-xa)/3,xa+(xb-xa)*2/3]) m.box([x-.14,C-.36,ZW],[x+.14,C,ZI],M.CEIL,{skip:'YzZ'});
}
function lampsFans(m,xs,zs,fans){ const C=CEIL3; for(const x of xs) for(const z of zs){ m.box([x-.62,C-.42,z-.09],[x+.62,C-.375,z+.09],M.CABINET,{tint:.4,texel:.09}); for(const k of [-.05,.05]) m.tube([x-.59,C-.44,z+k],[x+.59,C-.44,z+k],.013,M.PAPER,8,{step:.4}); for(const k of [-.45,.45]) m.tube([x+k,C-.375,z],[x+k,C,z],.006,M.ALU,4,{step:1}); }
  for(const [x,z,a] of fans){ m.tube([x,C,z],[x,C-.32,z],.013,M.CABINET,8); m.tube([x,C-.02,z],[x,C-.08,z],.055,M.CABINET,12,{step:.06}); m.tube([x,C-.31,z],[x,C-.42,z],.095,M.CABINET,16,{step:.055}); m.quad([x-.07,C-.42,z-.07],[.14,0,0],[0,0,.14],M.CABINET,{small:1,tint:.4}); for(let i=0;i<3;i++){ const t=a+i*2.0944,L=.34; obox(m,[x+Math.cos(t)*(.12+L),C-.375,z-Math.sin(t)*(.12+L)],[L,.004,.062],t,M.CABINET,{tint:.4,texel:.07}); } } }
export function speaker(m,x,y,z,s=1){ m.box([x-.17,y-.11,Math.min(z,z+.12*s)],[x+.17,y+.11,Math.max(z,z+.12*s)],M.WOOD,{tint:.3,texel:.06}); }
function curtain(m,x0,x1,y0,y1,z){ const n=Math.max(4,Math.round((x1-x0)/.055)),d=(x1-x0)/n; for(let i=0;i<n;i++){ const a=z+(i&1?.035:-.02),b=z+(i&1?-.02:.035); m.quad([x0+i*d,y0,a],[d,0,b-a],[0,y1-y0,0],M.CLOTH,{texel:.12,uv:[i*d,0]}); m.quad([x0+(i+1)*d,y0,b-.004],[-d,0,a-b],[0,y1-y0,0],M.CLOTH,{texel:.2,uv:[i*d,0]}); } m.tube([x0-.05,y1+.02,z],[x1+.05,y1+.02,z],.012,M.ALU,6); }

// ---- three thirty-two class: everything is in order, except which way the desks look
export function deskSpots(){ const r=room('r1'),o=[]; for(let c=0;c<5;c++) for(let k=0;k<6;k++) o.push([r.x0+2.55+k*1.03+((k*7+c*3)%5-2)*.012,-1.45-c*1.24+((k*5+c)%5-2)*.014,((k*3+c*7)%7-3)*.012]); return o; }
export function buildR1(){
  const r=room('r1'),m=new Mesh('r1'),F=F3; shellRoom(m,r); const {xa,xb}=m;
  lampsFans(m,[xa+1.45,xa+4.4,xa+7.3],[-2.2,-4.1,-6.0],[[xa+2.95-.05,-3.1,.3],[xa+5.9,-3.1,1.1],[xa+2.95-.05,-5.2,.8],[xa+5.9,-5.2,.1]]);
  // front: podium, chalkboard, clock, speaker
  m.box([xa,F,-6.6],[xa+1.05,F+.16,-2.1],M.WOOD,{skip:'xy',solid:1,texel:.07}); const b0=-6.15,b1=-2.35,by=F+1.0;
  m.quad([xa+.035,by,b1],[0,0,b0-b1],[0,1.15,0],M.BOARD,{uvr:BOARD(0),tint:.5,texel:.05}); m.box([xa,by-.05,b0-.05],[xa+.06,by,b1+.05],M.WOOD,{texel:.09}); m.box([xa,by+1.15,b0-.05],[xa+.05,by+1.2,b1+.05],M.WOOD,{texel:.09}); for(const z of [b0-.05,b1]) m.box([xa,by,z],[xa+.05,by+1.15,z+.05],M.WOOD,{texel:.09});
  m.box([xa,by-.075,b0+.3],[xa+.12,by-.05,b1-.3],M.WOOD,{texel:.09}); for(const [z,c] of [[-3.1,0],[-3.22,0],[-4.9,0]]) m.tube([xa+.08,by-.043,z],[xa+.08,by-.043,z-.055],.006,M.PAPER,6); m.box([xa+.05,by-.05,-3.62],[xa+.10,by-.01,-3.48],M.CLOTH,{texel:.05});
  roundClock(m,[xa,F+2.58,-4.25],[0,0,-1],.165,SIGN(3*512+6,262,500,500),M.DECAL);
  m.box([xa,F+2.5,-6.9],[xa+.12,F+2.72,-6.56],M.WOOD,{tint:.3,texel:.06}); m.quad([xa+.122,F+2.52,-6.58],[0,0,-.3],[0,.18,0],M.DECAL,{uvr:SIGN(6,1600,300,180),texel:.05});
  // teacher's table
  const T=[xa+1.35,-6.2]; m.box([T[0],F+.70,T[1]-.35],[T[0]+.62,F+.74,T[1]+.75],M.WOOD,{texel:.05,tint:.4}); m.box([T[0]+.03,F+.45,T[1]-.32],[T[0]+.59,F+.70,T[1]+.72],M.WOOD,{texel:.06,skip:'Yy',tint:.2}); for(const x of [T[0]+.03,T[0]+.54]) for(const z of [T[1]-.32,T[1]+.67]) m.box([x,F,z],[x+.05,F+.45,z+.05],M.WOOD,{texel:.08,skip:'Yy',solid:1}); m.solid([T[0],F+.45,T[1]-.35],[T[0]+.62,F+.74,T[1]+.75],'table');
  // back wall: pin board and lockers
  const z0=-6.4,z1=-2.0; m.box([xb-.03,F+1.02,z0-.04],[xb,F+2.12,z1+.04],M.ALU,{skip:'X',texel:.1}); m.quad([xb-.034,F+1.06,z0],[0,0,z1-z0],[0,1.02,0],M.BOARD,{uvr:BOARD(3),texel:.05});
  for(let i=0;i<10;i++){ const z=z0+.02+i*.436; for(let j=0;j<2;j++){ const y=F+.04+j*.44; m.box([xb-.36,y,z],[xb-.02,y+.02,z+.436],M.WOOD,{texel:.09,tint:.5,skip:'X'}); m.box([xb-.36,y,z],[xb-.02,y+.44,z+.018],M.WOOD,{texel:.09,tint:.5,skip:'XyY'}); m.quad([xb-.03,y,z],[0,0,.436],[0,.44,0],M.WOOD,{texel:.09,tint:.5}); } } m.box([xb-.38,F+.92,z0],[xb,F+.945,z0+4.40],M.WOOD,{texel:.06,tint:.5}); m.box([xb-.36,F+.04,z0+4.38],[xb-.02,F+.92,z0+4.398],M.WOOD,{texel:.09,tint:.5,skip:'X'}); m.solid([xb-.36,F,z0],[xb,F+.94,z0+4.4],'locker');
  m.windows.forEach((w,i)=>{ curtain(m,w[0]-.08,w[0]+.26,F+.78,F+2.68,ZW+.09); curtain(m,w[1]-.26,w[1]+.08,F+.78,F+2.68,ZW+.09); });
  // furniture shades the floor in the bake but lives as loose bodies in the page
  const n=m.quads.length,nt=m.tubes.length; for(const [x,z,a] of deskSpots()){ placed(m,deskMesh(),x,z,a); placed(m,chairMesh(),x-.44,z,a); } m.quads.slice(n).forEach(q=>q.live=1); m.liveTubes=m.tubes.splice(nt);
  m.texel=.05; m.pack(1024,m.texel); return m;
}
function placed(m,k,x,z,a){ const C=Math.cos(a),S=Math.sin(a),R=v=>[v[0]*C+v[2]*S,v[1],-v[0]*S+v[2]*C]; for(const q of k.quads){ const o=R(q.o); m.quad([o[0]+x,o[1]+F3,o[2]+z],R(q.u),R(q.v),q.mat); } }

// ---- loose things, modelled at the origin, feet at y=0, facing +x
export function deskMesh(){ const m=new Mesh('desk'),W=M.WOOD,o={tint:.35}; m.box([-.21,.70,-.30],[.21,.722,.30],W,{tint:.8}); m.box([-.19,.54,-.28],[.19,.552,.28],W,o); m.box([-.19,.552,-.28],[-.178,.70,.28],W,{...o,skip:'yY'}); for(const z of [-.28,.268]) m.box([-.19,.552,z],[.19,.70,z+.012],W,{...o,skip:'yY'});
  for(const x of [-.19,.155]) for(const z of [-.28,.245]) m.box([x,0,z],[x+.035,.54,z+.035],W,{...o,skip:'Y'}); for(const z of [-.27,.25]) m.box([-.16,.12,z],[.16,.145,z+.02],W,o); m.box([-.02,.12,-.25],[.01,.145,.25],W,o); return m; }
export function chairMesh(){ const m=new Mesh('chair'),W=M.WOOD,o={tint:.55}; m.box([-.18,.40,-.18],[.18,.418,.18],W,{tint:.7}); for(const z of [-.18,.15]){ m.box([-.18,0,z],[-.15,.78,z+.03],W,o); m.box([.15,0,z],[.18,.40,z+.03],W,{...o,skip:'Y'}); m.box([-.15,.17,z+.006],[.15,.19,z+.024],W,o); m.box([-.15,.36,z+.004],[.15,.40,z+.026],W,o); } m.box([-.176,.60,-.15],[-.160,.76,.15],W,{tint:.7}); m.box([-.176,.47,-.15],[-.162,.52,.15],W,o); m.box([.16,.20,-.15],[.174,.22,.15],W,o); return m; }
export function bookMesh(t=.2){ const m=new Mesh('book'); m.box([-.095,0,-.13],[.095,.004,.13],M.CABINET,{tint:t}); m.box([-.09,.004,-.126],[.092,.019,.126],M.PAPER,{skip:'yY'}); m.box([-.095,.019,-.13],[.095,.023,.13],M.CABINET,{tint:t,skip:'y'}); m.box([-.097,0,-.13],[-.093,.023,.13],M.CABINET,{tint:t,skip:'yY'}); m.quad([-.043,.0236,-.012],[.094,0,0],[0,0,-.062],M.PAPER,{tint:.7,uvr:[0,1,1,0]}); return m; }
// a sheet that has gone soft: it lies on the water as a leaf does, and its corners have begun to go under. v chooses one of the six pages of marks.jpg
export function paperMesh(){ const m=new Mesh('paper'),A=6,B=8,w=.21,l=.296,sub=(a,b)=>a.map((v,k)=>v-b[k]),H=(a,b)=>{ const x=a/A*2-1,z=b/B*2-1; return .0042-.0052*x*x*z*z-.0030*Math.pow(Math.abs(z),3)+.0026*Math.sin(a*1.9+b*1.1)*Math.cos(b*1.3)-.0068*Math.max(0,x+z-1.35)*2.2; },P=(a,b)=>[(a/A-.5)*w*(1-.012*Math.sin(b*2.1)),H(a,b),(.5-b/B)*l*(1-.010*Math.cos(a*1.7))],N=(a,b)=>{ const e=.5,dx=(H(a+e,b)-H(a-e,b))/(w/A),dz=(H(a,b+e)-H(a,b-e))/(l/B),k=2.4,n=Math.hypot(dx*k,1,dz*k); return [-dx*k/n,1/n,dz*k/n]; };
  for(let a=0;a<A;a++) for(let b=0;b<B;b++){ const p=P(a,b),q=P(a+1,b),r=P(a+1,b+1),s=P(a,b+1),C=[[p,N(a,b)],[q,N(a+1,b)],[r,N(a+1,b+1)],[s,N(a,b+1)]],nf=k=>v=>{ let n=C[0][1],e=9; for(const [c,m] of C){ const d=Math.hypot(c[0]-v[0],c[2]-v[2]); if(d<e){ e=d; n=m; } } return n.map(x=>x*k); };
    m.quad(p,sub(q,p),sub(s,p),M.PAPER,{w:sub(sub(r,q),sub(s,p)),nf:nf(1),tint:.5,uvr:[a/A,1-b/B,(a+1)/A,1-(b+1)/B]}); m.quad(q,sub(p,q),sub(r,q),M.PAPER,{w:sub(sub(s,p),sub(r,q)),nf:nf(-1),tint:.1}); } return m; }
export function doorMesh(gl=.2){ const m=new Mesh('door'),w=DOOR.w-.02,h=DOOR.h-.02,D=M.DOOR,f=.12; const b=(a,c,o)=>m.box(a,c,D,o); b([0,0,-.02],[w,.95,.02]); b([0,h-f,-.02],[w,h,.02]); b([0,.95,-.02],[f,h-f,.02]); b([w-f,.95,-.02],[w,h-f,.02]); for(const s of [1,-1]){ b([f+.04,.14,s>0?.02:-.028],[w-f-.04,.80,s>0?.028:-.02],{tint:.3}); m.box([w-f+.04,.98,s>0?.02:-.055],[w-f+.07,1.14,s>0?.055:-.02],M.ALU); } m.quad([f,.95,.002],[w-2*f,0,0],[0,h-f-.95,0],M.FROST,{tint:gl}); m.quad([w-f,.95,-.002],[2*f-w,0,0],[0,h-f-.95,0],M.FROST,{tint:.42}); return m; }

// ---- the music room, water to the ceiling
export function buildR2(){
  const r=room('r2'),m=new Mesh('r2'),F=F3,C=CEIL3; shellRoom(m,r,{glow:[.10,.13,.13],gt:.6}); const {xa,xb}=m;
  lampsFans(m,[xa+1.5,xa+4.4,xa+7.4],[-2.6,-5.6],[[xa+2.95,-4.1,.5],[xa+5.95,-4.1,1.2]]);
  // staves on the front board, instruments on the side wall, sound-absorbing panels at the back
  const b0=-6.0,b1=-2.3,by=F+.95; m.quad([xa+.035,by,b1],[0,0,b0-b1],[0,1.12,0],M.BOARD,{uvr:BOARD(4),texel:.05}); for(const [y0,y1] of [[by-.05,by],[by+1.12,by+1.17]]) m.box([xa,y0,b0-.05],[xa+.06,y1,b1+.05],M.WOOD,{texel:.09}); for(const z of [b0-.05,b1]) m.box([xa,by,z],[xa+.05,by+1.12,z+.05],M.WOOD,{texel:.09});
  roundClock(m,[xa,F+2.52,-4.16],[0,0,-1],.165,[820/2048,(5*620+745)/BH,1110/2048,(5*620+455)/BH],M.BOARD);
  for(let i=0;i<9;i++) for(let j=0;j<4;j++){ const z=-7.35+i*.72,y=F+.42+j*.60; m.box([xb-.035,y+.006,z+.006],[xb,y+.594,z+.714],M.CLOTH,{texel:.12,skip:'X'}); }
  m.quad([xa+3.35,F+1.42,ZW+.012],[.5,0,0],[0,.8,0],M.BOARD,{uvr:[0,(4*620+1240)/BH,.18,(4*620+640)/BH],texel:.08}); m.quad([xa+6.1,F+1.42,ZW+.012],[.5,0,0],[0,.8,0],M.BOARD,{uvr:[.20,(4*620+1240)/BH,.38,(4*620+640)/BH],texel:.08});
  // upright piano against the board wall, its lid open
  const px=xa+1.75,pz=-6.75,W=M.WOOD,o={texel:.05,tint:.12}; m.box([px-.75,F,pz-.30],[px+.75,F+1.22,pz],W,{...o,skip:'y'}); m.box([px-.77,F+1.22,pz-.32],[px+.77,F+1.25,pz+.02],W,o); m.box([px-.75,F+.60,pz],[px+.75,F+.68,pz+.32],W,o); for(const x of [px-.75,px+.70]) m.box([x,F,pz],[x+.05,F+.84,pz+.32],W,o); m.box([px-.70,F+.70,pz],[px+.70,F+.72,pz+.02],W,o); m.quad([px-.66,F+.80,pz+.012],[1.32,0,0],[0,.16,-.0],W,o);
  for(let i=0;i<52;i++){ const x=px-.655+i*.0252; m.box([x,F+.68,pz+.12],[x+.0238,F+.705,pz+.27],M.PAPER,{texel:.12,skip:'yz'}); if([0,1,3,4,5].includes((i+5)%7)&&i<51) m.box([x+.017,F+.70,pz+.12],[x+.031,F+.717,pz+.215],M.NOSING,{texel:.12,skip:'yz'}); } m.solid([px-.77,F,pz-.32],[px+.77,F+1.25,pz+.3],'piano'); m.box([px-.38,F+.47,pz+.62],[px+.38,F+.53,pz+.94],W,o); for(const x of [px-.36,px+.31]) for(const z of [pz+.64,pz+.87]) m.box([x,F,z],[x+.05,F+.47,z+.05],W,o); m.solid([px-.38,F,pz+.62],[px+.38,F+.53,pz+.94],'stool');
  m.windows.forEach(w=>{ curtain(m,w[0]-.1,w[0]+.5,F+.75,F+2.70,ZW+.10); curtain(m,w[1]-.5,w[1]+.1,F+.75,F+2.70,ZW+.10); });
  const n=m.quads.length; for(const [x,z,a] of chairSpots()) placed(m,chairMesh(),x,z,a); m.quads.slice(n).forEach(q=>q.live=1);
  m.texel=.055; m.pack(1024,m.texel); return m;
}
const BH=4790; // boards.jpg is this tall
export function chairSpots(){ const r=room('r2'),o=[]; for(let k=0;k<4;k++) for(let c=0;c<6;c++) o.push([r.x0+3.6+k*1.05,-1.75-c*.82+(k&1)*.2,Math.PI+((k*5+c*3)%7-3)*.02]); return o; }

// ---- the third door. The hall behind it is larger than the building that holds it.
export const HALL={x0:2,x1:52,z0:-34.2,top:12,floor:-.15,courts:[11.5,28,44.5],zc:-17.2};
export function buildR3(){
  const r=room('r3'),m=new Mesh('r3'),{x0,x1,z0,top,floor:Y,courts,zc}=HALL,F=F3,W=M.WOOD,big={texel:.22,coarse:3},D=doorsOf(r); m.xa=x0; m.xb=x1;
  // floor, cut away in front of the two doors where two steps come up out of the corridor water
  const pit=D.map(d=>[d[0]-.35,d[1]+.35]),zp=-1.5; let x=x0; for(const [a,b] of [...pit,[x1,x1]]){ m.quad([x,Y,ZI+.0],[a-x,0,0],[0,0,zp-ZI],M.SPORT,{texel:.12,uvw:p=>[p[0],p[2]]}); m.solid([x-.2,Y-.4,zp],[a,Y,ZI],'floor'); x=b; }
  for(let i=0;i<5;i++) m.quad([x0+i*10-(i?0:.05),Y,zp],[i===4?10.05:10.0+(i?0:.05),0,0],[0,0,z0-zp-.05],M.SPORT,{...big,uvw:p=>[p[0],p[2]]}); m.solid([x0-.3,Y-.4,z0-.3],[x1+.3,Y,zp],'floor');
  for(const [a,b] of pit){ m.quad([a-.02,F,ZI+.03],[b-a+.04,0,0],[0,0,-.75],M.TERRAZZO,{uvw:p=>[p[0],p[2]]}); m.solid([a,F-.3,-.95],[b,F,ZI],'floor'); const y1=(F+Y)/2; m.box([a,F-.02,-1.23],[b,y1,-.95],M.TERRAZZO,{skip:'yzxX',tint:.12}); m.solid([a,F-.3,-1.23],[b,y1,-.95],'step'); m.quad([a,y1,-1.23],[b-a,0,0],[0,Y-y1,0],M.TERRAZZO,{tint:.12}); m.quad([a,Y,-1.23],[b-a,0,0],[0,0,zp+1.23],M.SPORT,{uvw:p=>[p[0],p[2]]}); m.solid([a,F-.3,zp],[b,Y,-1.23],'step'); m.quad([a,F-.02,-1.5],[0,0,1.3],[0,Y-F+.02,0],M.WALL,{tint:.5}); m.quad([b,F-.02,ZI],[0,0,-1.3],[0,Y-F+.02,0],M.WALL,{tint:.5}); }
  // walls: panelled below, plain above, a band of high windows on both long sides
  const n=9,w=4.3,g=(x1-x0-n*w)/(n+1),band=(y0,y1)=>Array.from({length:n},(_,i)=>{ const a=x0+g+i*(w+g); return [a,a+w,y0,y1]; });
  const far=band(6.6,10.2),hs=D.map(d=>[d[0],d[1],F,F+DOOR.h]); const uw=p=>[p[0]+p[2],p[1]+30];
  m.wall('z',z0-.25,.25,x0-.05,x1+.05,2.38,top+.03,far,null,M.WALL,{...big,uvw:uw,reveal:M.WALL}); m.quad([x0,Y-.03,z0+.03],[x1-x0,0,0],[0,2.6,0],W,{...big,tint:.4}); m.quad([x0,2.42,z0+.0],[x1-x0,0,0],[0,.13,0],M.CEIL,{texel:.3});
  outer(m,z0-.45,x0-.05,x1+.05,-.2,top+.03,far); const near=band(6.6,10.2); const NW=new Mesh('t'); NW.wall('z',ZI,.25,x0-.05,x1+.05,2.38,top+.03,near,M.WALL,null,{...big,uvw:uw,reveal:M.WALL}); m.quads.push(...NW.quads);
  { const A=[x0-.04,...hs.flatMap(h=>[h[0],h[1]]),x1+.04]; for(let i=0;i<A.length;i+=2) m.quad([A[i+1],F-.03,ZI-.03],[A[i]-A[i+1],0,0],[0,2.95,0],W,{...big,texel:.12,tint:.4}); for(const h of hs) m.quad([h[1],h[3],ZI-.03],[h[0]-h[1],0,0],[0,2.52-h[3],0],W,{texel:.12,tint:.4}); let q=x0; for(const h of [...hs,[x1,x1]]){ m.solid([q===x0?x0-.2:q,F,-.45],[h[0],top,ZI],'wall'); q=h[1]; } for(const h of hs){ for(const x of [h[0]-.06,h[1]]) m.box([x,F,ZI-.05],[x+.06,F+DOOR.h+.06,ZI],M.DOOR,{texel:.12}); m.box([h[0],F+DOOR.h,ZI-.05],[h[1],F+DOOR.h+.06,ZI],M.DOOR,{texel:.12}); } }
  for(const [a,b,c,d] of far) windowZ(m,a,b,c,d,z0-.12,4,{transom:(c+d)/2}); for(const [a,b,c,d] of near) windowZ(m,a,b,c,d,ZI+.12,4,{transom:(c+d)/2});
  for(const s of [0,1]){ const X=s?x1:x0; const f=(y,h,mat,o)=>s?m.quad([X,y,z0-.04],[0,0,ZI-z0+.08],[0,h,0],mat,o):m.quad([X,y,ZI+.04],[0,0,z0-ZI-.08],[0,h,0],mat,o); f(Y-.03,2.6,W,{...big,tint:.4}); f(2.42,top-2.37,M.WALL,{...big,uvw:uw}); m.solid([X-(s?0:.3),F,z0],[X+(s?.3:0),top,ZI],'wall'); } m.solid([x0,F,z0-.3],[x1,top,z0],'wall');
  // roof on steel trusses
  m.quad([x0-.05,top,z0-.05],[x1-x0+.1,0,0],[0,0,ZI-z0+.1],M.CEIL,{...big}); m.quad([x0-8,top+.6,2],[x1-x0+16,0,0],[0,0,z0-2.4],M.CONCRETE,{cast:1}); m.quad([x0-4,6.4,z0-.26],[x1-x0+8,0,0],[0,0,-9],M.CONCRETE,{cast:1}); for(const x of [x0-9,x1+.02]) m.quad([x,1.2,2],[8.98,0,0],[0,0,z0-3],M.CONCRETE,{cast:1});
  for(let k=0;k<8;k++){ const X=x0+3.2+k*6.24; const N=14,zz=i=>ZI-.05+(z0-ZI+.1)*i/N,yb=i=>top-1.35+.55*Math.sin(Math.PI*i/N); m.tube([X,top-.12,ZI],[X,top-.12,z0],.075,M.CABINET,8,{step:2.4}); for(let i=0;i<N;i++){ m.tube([X,yb(i),zz(i)],[X,yb(i+1),zz(i+1)],.06,M.CABINET,8,{step:3}); m.tube([X,yb(i),zz(i)],[X,top-.12,zz(i+.5)],.03,M.CABINET,6,{step:3}); m.tube([X,top-.12,zz(i+.5)],[X,yb(i+1),zz(i+1)],.03,M.CABINET,6,{step:3}); }
    for(const z of [-6,-12,-18,-24,-30]) if(k<7){ const q=X+3.12; m.tube([q,top,z],[q,top-2.0,z],.008,M.ALU,4,{step:2}); m.tube([q,top-2.0,z],[q,top-2.12,z],.09,M.CABINET,12,{step:.2}); m.tube([q,top-2.12,z],[q,top-2.32,z],.24,M.CABINET,16,{step:.2}); m.quad([q-.2,top-2.31,z-.2],[.4,0,0],[0,0,.4],M.PAPER,{texel:.4}); } }
  for(let i=1;i<9;i++) m.tube([x0,top-.06,z0+i*3.8],[x1,top-.06,z0+i*3.8],.035,M.CABINET,6,{step:3});
  // baskets
  for(const c of courts) for(const s of [1,-1]){ const zb=zc+s*14,p=zb-s*1.2; m.box([c-.45,Y,zb+s*.9-.5],[c+.45,Y+.32,zb+s*.9+.5],M.IRON,{texel:.1,tint:.2,solid:1}); m.tube([c,Y+.3,zb+s*.9],[c,3.15,zb+s*.55],.07,M.IRON,10,{step:.8}); m.tube([c,3.05,zb+s*.6],[c,3.25,p],.045,M.IRON,8); m.tube([c,2.3,zb+s*.7],[c,2.95,p],.03,M.IRON,8); m.box([c-.9,2.75,p-.02],[c+.9,3.80,p+.02],M.PAPER,{texel:.07}); const f=p-s*.022; for(const [a,b,d,e] of [[-.9,.9,2.75,2.80],[-.9,.9,3.75,3.80],[-.9,-.85,2.8,3.75],[.85,.9,2.8,3.75],[-.295,.295,2.90,2.94],[-.295,.295,3.31,3.35],[-.295,-.255,2.94,3.31],[.255,.295,2.94,3.31]]) s>0?m.quad([c+b,d,f],[a-b,0,0],[0,e-d,0],M.IRON,{tint:.95,texel:.2}):m.quad([c+a,d,f],[b-a,0,0],[0,e-d,0],M.IRON,{tint:.95,texel:.2});
    const rz=p-s*.40; for(let i=0;i<16;i++){ const a=i/16*6.2832,b=(i+1)/16*6.2832,R=.23; m.tube([c+Math.cos(a)*R,2.9,rz+Math.sin(a)*R],[c+Math.cos(b)*R,2.9,rz+Math.sin(b)*R],.011,M.IRON,5,{tint:.95,step:1}); if(i%2) { m.tube([c+Math.cos(a)*R,2.89,rz+Math.sin(a)*R],[c+Math.cos(b)*.12,2.47,rz+Math.sin(b)*.12],.004,M.PAPER,4,{step:1}); m.tube([c+Math.cos(b)*R,2.89,rz+Math.sin(b)*R],[c+Math.cos(a)*.12,2.47,rz+Math.sin(a)*.12],.004,M.PAPER,4,{step:1}); } } m.tube([c,2.9,rz+s*.23],[c,2.9,p],.014,M.IRON,6,{tint:.95}); }
  // the stage, dry, its curtain half drawn
  const sx=x0+5.5,sa=-25.4,sb=-9.0,sy=.85; m.quad([x0,sy,sb],[sx-x0,0,0],[0,0,sa-sb],W,{texel:.1,tint:.7,uvw:p=>[p[0],p[2]]}); m.quad([sx,Y-.02,sb],[0,0,sa-sb],[0,sy-Y+.02,0],W,{texel:.1,tint:.25}); m.quad([x0,Y-.02,sb],[sx-x0,0,0],[0,sy-Y+.02,0],W,{texel:.1,tint:.25}); m.quad([sx,Y-.02,sa],[x0-sx,0,0],[0,sy-Y+.02,0],W,{texel:.1,tint:.25}); m.solid([x0,F,sa],[sx,sy,sb],'stage');
  for(let i=0;i<4;i++){ const y=Y+(sy-Y)*(i+1)/5; m.box([sx-1.6,Y-.02,sb+.30*(3-i)],[sx-.4,y,sb+.30*(4-i)],W,{skip:'yz',texel:.08,tint:.6}); m.solid([sx-1.6,F,sb+.30*(3-i)],[sx-.4,y,sb+.30*(4-i)],'step'); }
  const cur=(za,zb)=>{ const k=Math.round((zb-za)/.11),d=(zb-za)/k; for(let i=0;i<k;i++){ const a=sx-.5+(i&1?.06:-.05),b=sx-.5+(i&1?-.05:.06); m.quad([b,sy+.02,za+(i+1)*d],[a-b,0,-d],[0,4.6,0],M.CLOTH,{texel:.14,tint:.8,uv:[i*d,0],coarse:3}); m.quad([a-.01,sy+.02,za+i*d],[b-a,0,d],[0,4.6,0],M.CLOTH,{texel:.3,tint:.8,uv:[i*d,0],coarse:3}); } }; cur(sa,sa+5.2); cur(sb-3.1,sb); m.box([sx-.75,sy+4.4,sa],[sx-.30,sy+5.3,sb],M.CLOTH,{texel:.14,tint:.8,coarse:2}); m.box([x0,sy+5.3,sa-.3],[sx-.2,sy+5.5,sb+.3],M.CEIL,{...big}); for(const z of [sa-.3,sb]) m.box([x0,sy,z],[sx-.2,sy+5.3,z+.3],M.WALL,{...big,texel:.15,tint:.5,solid:1});
  // scoreboard, clock, benches
  const S=[820/2048,(5*620+440)/BH,(820+1180)/2048,(5*620+20)/BH]; m.box([x1-.09,3.7,zc-2.2],[x1,5.45,zc+2.2],M.CABINET,{texel:.12,tint:.7,skip:'X'}); m.quad([x1-.094,3.79,zc-2.1],[0,0,4.2],[0,1.56,0],M.BOARD,{uvr:S,texel:.08}); const K=[1100/2048,(5*620+745)/BH,1390/2048,(5*620+455)/BH]; roundClock(m,[x1,6.45,zc],[0,0,1],.36,K,M.BOARD);
  for(let i=0;i<9;i++){ const a=x0+8.5+i*4.7; m.box([a,Y+.40,z0+.35],[a+3.6,Y+.44,z0+.70],W,{texel:.08,tint:.6}); for(const q of [a+.2,a+3.3]) m.box([q,Y,z0+.40],[q+.06,Y+.40,z0+.65],W,{texel:.1,skip:'Yy',tint:.3}); m.solid([a,Y,z0+.35],[a+3.6,Y+.44,z0+.70],'bench'); }
  m.texel=.2; m.pack(1024,m.texel); return m;
}

// one leaf of an inner door, hung at its edge: the same panel and handle as Kit.door draws when it is shut
export function leafMesh(){ const m=new Mesh('leaf'),w=.9,h=2.1,D=M.DOOR; m.quad([0,0,.0125],[w,0,0],[0,h,0],D); m.quad([w,0,-.0125],[-w,0,0],[0,h,0],D); m.quad([w,0,.0125],[0,0,-.025],[0,h,0],D); m.quad([0,0,-.0125],[0,0,.025],[0,h,0],D); m.quad([0,h,.0125],[w,0,0],[0,0,-.025],D);
  for(const s of [1,-1]){ m.box([.14,1.15,s>0?.0125:-.0205],[w-.14,1.8,s>0?.0205:-.0125],D,{tint:.3,skip:s>0?'z':'Z'}); m.box([w-.1,.95,s>0?.0125:-.052],[w-.07,1.1,s>0?.052:-.0125],M.ALU); } return m; }
export function ballMesh(){ const m=new Mesh('ball'),R=.12,A=12,B=8,P=(i,j)=>{ const t=j/B*Math.PI,a=i/A*Math.PI*2; return [R*Math.sin(t)*Math.cos(a),R-R*Math.cos(t),R*Math.sin(t)*Math.sin(a)]; }; const d=(a,b)=>a.map((v,k)=>v-b[k]);
  for(let j=0;j<B;j++) for(let i=0;i<A;i++){ const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),e=P(i,j+1),u=d(e,a),v=d(b,a),w=d(d(c,e),v); m.quad(a,u,v,M.HANDRAIL,{w,nf:p=>{ const l=Math.hypot(p[0],p[1]-R,p[2]); return [p[0]/l,(p[1]-R)/l,p[2]/l]; }}); } return m; }
