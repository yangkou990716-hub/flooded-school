// The library. An ordinary school library, too tall. Its lower shelves are under water, its upper ones dry.
// plan() is carved and baked like every other place; live() is what the page itself has to do for it: hang up the print, let the books drift. See LIBRARY.md
import {MAT as M} from './geom.js'; import {Kit, RISE, GO} from './kit.js'; import {S} from './places.js'; import {PRINT} from './library-print.js';
const W=-.42, D=.24, L=1.23, U=2.88, B=-3.72, PI=Math.PI;
export const step=1.0;
// ---- print. Every printed face is given a plain material that comes near its colour, and its place on data/library.jpg moved eight sheets down.
// live() finds it by that and by the odd last digits of its tint, and turns it into print. Without live() the plain colours stay.
const PLAIN=[[M.CABINET,.82,.06,.17,.36],[M.CABINET,.86,.07,.26,.15],[M.CABINET,.90,.62,.44,.07],[M.CABINET,.94,.58,.20,.05],[M.CABINET,.7,.42,.47,.47],[M.CABINET,.3,.70,.70,.66],[M.CLOTH,.8,.235,.045,.048],[M.CLOTH,.2,.50,.50,.36],[M.WOOD,.5,.22,.13,.07],[M.HANDRAIL,0,.36,.135,.075],[M.NOSING,0,.12,.115,.105],[M.DOOR,0,.33,.47,.44]];
const plain=c=>{ let b=null,m=9; const l=c.map(v=>v**2.2); for(const p of PLAIN){ const d=(p[2]-l[0])**2+(p[3]-l[1])**2+(p[4]-l[2])**2; if(d<m){ m=d; b=p; } } return b; };
const uv=(x,y,w,h)=>[x/PRINT.w,(y+h)/PRINT.h+8,(x+w)/PRINT.w,y/PRINT.h+8], MARK=.0013; // a hair more tint than any plain face has
const PX=PRINT.d*1000; // pixels to a metre of spine
const paperish={mat:M.PAPER,tint:0};
// a printed sheet lying in frame f: from (x,y), w by h, on its face c
const sheet=(f,n,x,y,w,h,c=.002,o={})=>{ const b=PRINT.box[n]; return f.quad([x,y,c],[w,0,0],[0,h,0],o.mat??M.PAPER,{uvr:uv(...b),texel:o.texel||Math.max(.02,Math.min(w,h)/6),tint:(o.tint||0)+MARK}); };
// ---- shelves
const T=.028; // a board
const rows={ lit:['lit1','lit1','pocket'], sci:['sci','sci','big'], hum:['hum','hum','big'], ref:['ref','big','hum'], any:['lit1','sci','hum','pocket'], tide:['tide'], deep:['deep','deep','tide'], same:['same'] };
class Books{
  constructor(k,seed){ this.k=k; this.s=seed; this.n=0; } r(){ this.s=(this.s*48271)%2147483647; return this.s/2147483647; }
  pick(L){ return L[Math.floor(this.r()*L.length)]; }
  // one book or a few side by side, cut from a row of the sheet
  take(row,most,room,tol){ const R=PRINT.rows[row],A=R.b; for(let t=0;t<4;t++){ const i=Math.floor(this.r()*A.length),h=A[i][2]; let j=i+1; if(A[i][1]/PX>room) continue; while(j<A.length&&j-i<most&&(A[j][0]+A[j][1]-A[i][0])/PX<=room&&Math.abs(A[j][2]-h)<tol) j++; const L=A.slice(i,j),hm=Math.max(...L.map(b=>b[2])),x=L[0][0],w=L[L.length-1][0]+L[L.length-1][1]-x; return {R,x,w,hm,W:w/PX,H:hm/PX,c:L[0][3],e:L[L.length-1][3]}; } return null; }
  // stand it in frame f at s, its back at depth c. side faces only where a neighbour leaves them bare
  stand(f,g,s,y,c,o,left,right,top){ const [mat,tint]=plain(g.c),q={tint:tint+MARK,texel:.11,coarse:o.coarse||1}; f.quad([s,y,c],[g.W,0,0],[0,g.H,0],mat,{...q,uvr:uv(g.x,g.R.y+g.R.h-g.hm,g.w,g.hm)}); this.n++;
    if(left>0) f.quad([s,y,c-left],[0,0,left],[0,g.H,0],mat,{...q,uvr:uv(g.x+.5,g.R.y+g.R.h-g.hm,1.5,g.hm)}); if(right>0) f.quad([s+g.W,y,c],[0,0,-right],[0,g.H,0],mat,{...q,uvr:uv(g.x+g.w-2,g.R.y+g.R.h-g.hm,1.5,g.hm)});
    if(top>0) f.quad([s,y+g.H,c],[g.W,0,0],[0,0,-top],M.PAPER,{texel:.11,tint:MARK,uvr:uv(g.x,g.R.y-20,g.w,18)}); }
  // a shelf from s0 to s1. o: rows, most (books to a piece), empty, tops (how deep they are seen from above), hole (where a book is missing)
  run(f,s0,s1,y,gap,o){ const N=[]; let s=s0+.003+.006*this.r(),guard=0; const hole=o.hole;
    while(s<s1-.016&&guard++<400){ if(hole&&s>=hole[0]-1e-6&&s<hole[1]){ s=hole[1]; N.push(null); continue; } const end=hole&&s<hole[0]?hole[0]:s1; if(this.r()<o.empty){ const w=.02+.13*this.r()*this.r()*2; const lean=this.r(); if(lean<.55&&end-s>w+.12){ const g=this.take(this.pick(o.rows),1,.05,0); if(g&&N.length&&N[N.length-1]&&g.H<gap-.03){ this.lean(f,g,s,y,-.03-.02*this.r(),.10+.16*this.r(),o); s+=g.W+g.H*.2+.012; N.push(null); continue; } } s+=w; N.push(null); continue; }
      const g=this.take(this.pick(o.rows),o.most,end-s,o.most>6?99:18); if(!g){ if(end<s1){ s=end; N.push(null); continue; } break; } if(g.H>gap-.012){ g.hm=Math.floor((gap-.012)*PX); g.H=g.hm/PX; } g.s=s; g.cc=-.016-.020*this.r()-(this.r()<.08?.025:0); N.push(g); s+=g.W+.0006; }
    const G=N.filter(Boolean),dp=.15; G.forEach((g,i)=>{ const a=N[N.indexOf(g)-1],b=N[N.indexOf(g)+1],side=(n)=>!n?dp:n.H<g.H-.011&&o.most<=6?dp:n.cc<g.cc-.003?Math.min(dp,g.cc-n.cc+.002):0; this.stand(f,g,g.s,y,g.cc,o,side(a),side(b),o.tops||0); }); return G; }
  lean(f,g,s,y,c,t,o){ const [mat,tint]=plain(g.c),C=Math.cos(t),K=Math.sin(t),x=s+g.H*K,q={tint:tint+MARK,texel:.08}; f.quad([x,y,c],[g.W*C,g.W*K,0],[-g.H*K,g.H*C,0],mat,{...q,uvr:uv(g.x,g.R.y+g.R.h-g.hm,g.w,g.hm)}); f.quad([x,y,c-.15],[0,0,.15],[-g.H*K,g.H*C,0],mat,{...q,uvr:uv(g.x+.5,g.R.y+g.R.h-g.hm,1.5,g.hm)}); f.quad([x+g.W*C,y+g.W*K,c],[0,0,-.15],[-g.H*K,g.H*C,0],mat,{...q,uvr:uv(g.x+g.w-2,g.R.y+g.R.h-g.hm,1.5,g.hm)}); f.quad([x-g.H*K,y+g.H*C,c],[g.W*C,g.W*K,0],[0,0,-.15],M.PAPER,{texel:.1,tint:MARK,uvr:uv(g.x,g.R.y-20,g.w,18)}); }
}
// one face of a case. f: frame on the floor line at its left end, c=0 the front edge of the boards. ys: where the boards' upper sides lie, the last one is its lid
// zone(i,y): what stands on board i
function face(k,bk,f,len,ys,o){ const n=Math.max(1,Math.round(len/(o.bay||.92))),p=len/n,dep=o.dep||.28,w={tint:.34,texel:.09},y0=o.y0??ys[0]-.08,top=ys[ys.length-1];
  f.quad([0,y0,-dep+.004],[len,0,0],[0,top-y0,0],M.WOOD,{tint:.62,texel:.2}); // its back
  ys.forEach((y,i)=>{ const hi=y>2.6?3:1; f.quad([0,y-T,0],[len,0,0],[0,T,0],M.WOOD,{...w,coarse:hi}); if(i) f.quad([0,y-T,-dep],[len,0,0],[0,0,dep],M.WOOD,{tint:.38,texel:.11,coarse:hi}); if(y<(o.seen??1.9)||i===ys.length-1&&!o.lid) f.quad([0,y,0],[len,0,0],[0,0,-dep],M.WOOD,{tint:.36,texel:.11}); });
  for(let j=0;j<=n;j++){ const x=Math.min(len-T,Math.max(0,j*p-T/2)); f.quad([x+T,y0,.003],[0,top-y0,0],[-T,0,0],M.WOOD,{tint:.40,texel:.12}); if(j) f.quad([x,y0,.003],[0,top-y0,0],[0,0,-dep],M.WOOD,{tint:.44,texel:.13,coarse:2}); if(j<n) f.quad([x+T,y0,-dep],[0,top-y0,0],[0,0,dep+.003],M.WOOD,{tint:.44,texel:.13,coarse:2}); }
  if(y0<ys[0]-T-.01) f.quad([0,y0,-.03],[len,0,0],[0,ys[0]-T-y0,0],M.WOOD,{tint:.52,texel:.1}); // kick board
  for(let i=0;i+1<ys.length;i++) for(let j=0;j<n;j++){ const z=o.zone(i,ys[i],j); if(!z) continue; bk.run(f,j*p+T/2+.002,(j+1)*p-T/2-.002,ys[i],ys[i+1]-T-ys[i],z); if(z.label&&bk.r()<z.label){ const q=PRINT.box['e'+(z.cls??Math.floor(bk.r()*10))]; f.quad([j*p+p*(.3+.4*bk.r()),ys[i]-T+.002,.0025],[.084,0,0],[0,.024,0],M.PAPER,{uvr:uv(...q),texel:.03,tint:MARK}); } }
}
// heights of boards: one low shelf that is always under, then the dry ones
const shelfY=(from,to,h)=>{ const n=Math.max(1,Math.round((to-from)/h)); return [...Array(n+1)].map((_,i)=>from+(to-from)*i/n); };
const WET=-.34, DRY=.062;
export function plan(){ const k=new Kit('library'),H=9.2,X1=12.9,Z1=25.2,bk=new Books(k,4177);
  const hall=k.room([[0,0],[X1,0],[X1,Z1],[0,Z1]],W,H-W,{...S.green,tag:'hall'});
  k.room([[2.5,0],[10.3,0],[10.3,21.8],[2.5,21.8]],B,.6-B,{...S.green,ref:W,tag:'pit'});
  // the desk stands dry, in the light
  k.mass([[8.3,0],[X1,0],[X1,3.2],[8.3,3.2]],W-.1,D,{side:M.TERRAZZO,st:.12}); k.flight([11.6,4.32],-PI/2,1.75,W,4);
  // windows, high and only at this end
  for(const x of [1.65,4.75,7.85,10.95]){ const g=k.light(hall,x,0,2.35,3.4,5.0,{n:3}); for(const y of [1.25,2.5,3.75]) g.box([-1.13,y-.02,-.155],[1.13,y+.02,-.085],M.ALU,{texel:.25,skip:'xX'}); }
  // columns between which the wall cases stand, and the beams they carry
  const ZC=[4.2,8.4,12.6,16.8,21.0]; for(const z of ZC){ k.mass([[X1-.40,z-.2],[X1+.02,z-.2],[X1+.02,z+.2],[X1-.40,z+.2]],W-.05,H+.02,{side:M.WALL,st:0,ref:W,skip:['floor','ceil'],tag:'post',texel:.1}); k.beam([0,z],[X1,z],H,{h:.5,w:.36,floor:W}); }
  // ---- the east wall, seven metres of it
  const near=(rows,o={})=>({rows,most:5,empty:.045,...o}), wall=(i,y)=>y<0?near(rows.deep,{tops:.1}):y<.2?near(rows.tide,{tops:.1,label:.3,cls:8}):y<1.2?near(rows.lit,{tops:.09,label:.5,cls:8}):y<2.4?near(rows.lit,{label:.5,cls:8}):y<4?near(rows.any,{most:9,empty:.05,coarse:3}):near(rows.any,{most:16,empty:.06,coarse:3});
  const YE=[WET,...shelfY(DRY,7.25,.342)]; for(let j=0;j+1<ZC.length;j++){ const a=ZC[j]+.2,b=ZC[j+1]-.2,f=k.fr([X1-.34,0,a],PI/2); face(k,bk,f,b-a,YE,{zone:wall,y0:W}); f.block([0,W-.02,-.36],[b-a,7.25,.0],'case'); }
  // ---- the row across from it
  const YR=[WET,...shelfY(DRY,4.0,.342)], row=(i,y)=>y<0?near(rows.deep,{tops:.1}):y<.2?near(rows.tide,{tops:.1,label:.3,cls:3}):y<1.2?near(rows.sci,{tops:.09,label:.5,cls:3}):y<2.4?near(rows.sci,{label:.5,cls:4}):near(rows.any,{most:8,empty:.06,coarse:3});
  for(const [a,b] of [[3.6,11.9],[13.3,21.6]]){ const f=k.fr([10.6,0,b],-PI/2); face(k,bk,f,b-a,YR,{zone:row,y0:W}); f.block([0,W-.02,-.6],[b-a,4.0,0],'case'); for(const [z,t] of [[a,PI],[b,0]]){ const e=k.fr([t?10.6:10.0,0,z],t); e.quad([0,B,.004],[0,4.0-B,0],[-.6,0,0],M.WOOD,{tint:.47,texel:.12}); } }
  k.lamp(11.55,9.0,5.6,PI/2,0,{drop:3.6}); k.lamp(11.55,14.6,5.6,PI/2,0,{drop:3.6});
  k.m.things=[];
  k.leave('slit',hall,1,1.6,D); k.leave('wade',hall,2,1.6,W);
  k.m.more={live:'library'}; k.books=bk.n; return k; }
// ---- on the page ----
// fs: the page's own {R,P,world}. r: the place as prep.js hands it over, not yet given to the renderer. Called once.
export async function live(fs,r,rest=async()=>{}){ const {R,world}=fs,v=r.verts,name=r.name;
  for(let i=0;i<v.length;i+=15) if(v[i+7]>7.9&&v[i+7]<9.1&&Math.abs(v[i+14]*100%1-.13)<.02){ v[i+7]-=8; v[i+13]=(v[i+13]>=128?128:0)+M.BOARD; v[i+14]=0; }
  // the sheet stands in for the school's blackboards, but only while this place is what is being drawn
  const url=new URL('../data/library.jpg',import.meta.url).href; let tex=null; try{ tex=await R.setStrips(await (await import('./prep.js')).strips(url,256),rest); }catch(e){ const i=new Image(); i.crossOrigin='anonymous'; i.src=url; await i.decode(); tex=R.setSign(0,0,i); }
  let boards=R.board; const frame=R.frame,drawn=()=>{ const o=String(R.op||''); return o.startsWith('mirror ')?o.slice(7):R.area?.name; }; R.frame=(...a)=>{ R.op=''; return frame(...a); }; Object.defineProperty(R,'board',{configurable:true,get:()=>drawn()===name?tex:boards,set:x=>{ boards=x; }});
  // loose things with print on them
  const {KIND}=await import('./bodies.js'),{Mesh}=await import('./geom.js'),X=PRINT.box,q=(b,m=0)=>[b[0]/PRINT.w,(b[1]+b[3])/PRINT.h,(b[0]+b[2])/PRINT.w,b[1]/PRINT.h],bit=b=>[(b[0]+4)/PRINT.w,(b[1]+b[3]*.3)/PRINT.h,(b[0]+7)/PRINT.w,(b[1]+b[3]*.3-2)/PRINT.h],P=M.BOARD;
  const type=(n,m,K)=>{ KIND[n]={r:.12,m:.4,h:.02,...K}; R.addType(n,m); };
  for(let i=0;i<6;i++){ const m=new Mesh('b'),b=X['v'+i],w=.074+.004*(i%3),h=.104+.004*(i%2),t=.018+.004*(i%3),y=-.012,s={uvr:bit(b)}; m.quad([-w,y+t,h],[2*w,0,0],[0,0,-2*h],P,{uvr:q(b)}); m.quad([-w,y,-h],[2*w,0,0],[0,0,2*h],P,s); m.quad([-w,y,-h],[0,0,2*h],[0,t,0],P,s); m.box([-w+.003,y+.002,-h+.003],[w-.004,y+t-.002,h-.003],M.PAPER,{skip:'xyY'}); type('lib'+i,m,{}); }
  { const m=new Mesh('o'),c=[[0,.004],[.012,.013],[.05,.016],[.10,.013],[.146,.006]],h=.105; for(const s of [1,-1]) for(let i=0;i<4;i++){ const [a,ya]=c[i],[b,yb]=c[i+1],u=x=>(s>0?x/.146:1-x/.146),B=X[s>0?'p1':'p2'],U=x=>(B[0]+B[2]*u(x))/PRINT.w,V0=(B[1]+B[3])/PRINT.h,V1=B[1]/PRINT.h; s>0?m.quad([a,ya,h],[b-a,yb-ya,0],[0,0,-2*h],P,{uvr:[U(a),V0,U(b),V1]}):m.quad([-b,yb,h],[b-a,ya-yb,0],[0,0,-2*h],P,{uvr:[U(b),V0,U(a),V1]}); m.quad(s>0?[a,-.010,h]:[-b,-.010,h],[b-a,0,0],[0,(ya+yb)/2+.010,0],M.PAPER,{}); m.quad(s>0?[b,-.010,-h]:[-a,-.010,-h],[a-b,0,0],[0,(ya+yb)/2+.010,0],M.PAPER,{}); } for(const s of [1,-1]) m.quad([s*.146,-.010,s*h],[0,0,-2*s*h],[0,.016,0],M.PAPER,{}); m.quad([-.152,-.012,-h-.004],[.304,0,0],[0,0,2*h+.008],P,{uvr:bit(X.v5)}); type('libopen',m,{r:.16}); }
  const leaf=(n,a,b,w,h,k=.006)=>{ const m=new Mesh('l'),N=4,y=i=>k*Math.sin(i*1.9+.4); for(let i=0;i<N;i++){ const x0=-w/2+w*i/N,x1=x0+w/N,f=(B,t,z)=>{ const c=X[B],U=j=>(c[0]+c[2]*(t?1-j/N:j/N))/PRINT.w; return [U(i),(c[1]+c[3])/PRINT.h,U(i+1),c[1]/PRINT.h]; }; m.quad([x0,y(i),h/2],[w/N,y(i+1)-y(i),0],[0,0,-h],P,{uvr:f(a,0)}); const g=f(b,1); m.quad([x1,y(i+1)-.0012,h/2],[-w/N,y(i)-y(i+1),0],[0,0,-h],P,{uvr:[g[2],g[1],g[0],g[3]]}); } type(n,m,{r:.10,m:.02,h:.01}); };
  leaf('libpage','p3','p1',.148,.21); leaf('libpage2','p2','p3',.148,.21,.009); leaf('libslip','slip','slip',.148,.21,.004); leaf('libcard1','card1','card1',.076,.127,.001); leaf('libcard2','card2','card2',.076,.127,.001); leaf('libcard3','card3','card3',.076,.127,.001);
  for(const f of r.m.things||[]) if(f[4]?.as&&KIND[f[4].as]) f[0]=f[4].as;
  // a slow current, felt only near by. What hangs in the deep water gives way to whoever swims past, and comes to rest somewhere else
  const S=world.bodies; let t=0; const flow=(x,z,s)=>[Math.sin(z*.55+s*.031+1.7)*.6+Math.sin((x+z)*.31-s*.023)*.4,Math.sin(x*.49-s*.027)*.6+Math.sin((x-z)*.37+s*.019+2.1)*.4];
  const drift=(dt,P)=>{ t+=dt; let any=false; for(const b of S.list){ if(b.area!==name) continue; const dx=b.x-P.p[0],dz=b.z-P.p[2],d=Math.hypot(dx,dz); if(d>10) continue; const u=flow(b.x,b.z,t+b.v*40);
      if(b.mode==='float'){ b.vx+=u[0]*.020*dt; b.vz+=u[1]*.020*dt; b.w+=Math.sin(t*.11+b.v*20)*.010*dt; b.awake=true; b.still=0; any=true; }
      else if(b.hover){ const eye=P.cam||P.p,ey=b.y-(eye[1]-.35),e=Math.hypot(dx,ey,dz),sp=P.sp||0; if(e<.95&&sp>.05){ const k=(1-e/.95)*sp*dt*2.6; b.vx+=(dx/e*.7+P.v[0]*.45)*k; b.vy+=(ey/e*.5+P.v[1]*.3)*k; b.vz+=(dz/e*.7+P.v[2]*.45)*k; b.w+=(b.v-.5)*k*3; b.wp=(b.wp||0)+(b.v-.35)*k*3; } const f=Math.exp(-dt*.55); b.vx=(b.vx+u[0]*.007*dt)*f; b.vz=(b.vz+u[1]*.007*dt)*f; b.vy=(b.vy+(b.y0+.10*Math.sin(t*.13+b.v*30)-b.y)*.012*dt)*f; b.w=(b.w+Math.sin(t*.09+b.v*17)*.006*dt)*f; b.wp=((b.wp||0)+Math.sin(t*.07+b.v*23)*.005*dt)*f;
        const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt,q=world.q,free=(x,y,z)=>!q||q.in(x,y,z)&&q.in(x+.13,y,z)&&q.in(x-.13,y,z)&&q.in(x,y,z+.13)&&q.in(x,y,z-.13)&&q.in(x,y-.1,z); if(free(nx,b.y,b.z)) b.x=nx; else b.vx*=-.4; if(free(b.x,b.y,nz)) b.z=nz; else b.vz*=-.4; if(ny<-.12&&free(b.x,ny,b.z)) b.y=ny; else b.vy*=-.4; b.yaw+=b.w*dt; b.pitch+=b.wp*dt; b.roll+=(b.w*.5-b.wp*.3)*dt; any=true; } }
    if(any) S.changed.add(name); };
  const up=world.update; world.update=(dt,P)=>{ if(world.here===name) drift(dt,P); up(dt,P); }; }
