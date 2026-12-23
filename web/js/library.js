// The library. An ordinary school library, too tall. Its lower shelves are under water, its upper ones dry.
// plan() is carved and baked like every other place; live() is what the page itself has to do for it: hang up the print, let the books drift. See LIBRARY.md
import {MAT as M} from './geom.js'; import {Kit, RISE, GO} from './kit.js'; import {KIND} from './dress.js'; import {PRINT} from './library-print.js';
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
const rows={ lit:['lit1','lit1','pocket'], sci:['sci','sci','lit1'], hum:['hum','hum','lit1'], big:['big','big','ref'], ref:['ref','big'], any:['lit1','sci','hum','pocket'], tide:['tide'], deep:['deep','deep','tide'], same:['same'] };
class Books{
  constructor(k,seed){ this.k=k; this.s=seed; this.n=0; this.old=[]; } r(){ this.s=(this.s*48271)%2147483647; return this.s/2147483647; }
  pick(L){ return L[Math.floor(this.r()*L.length)]; }
  // one book or a few side by side, cut from a row of the sheet
  take(row,most,room,tol){ const R=PRINT.rows[row],A=R.b; for(let t=0;t<7;t++){ let i=Math.floor(this.r()*A.length); if(A[i][4]&&this.r()<.72) i=Math.floor(this.r()*A.length); const h=A[i][2]; /* long sets come up less often */ let j=i+1; if(A[i][1]/PX>room||t<3&&this.old.some(o=>o[0]===row&&Math.abs(o[1]-i)<3)) continue; /* not what stood here a moment ago */ while(j<A.length&&j-i<most&&(A[j][0]+A[j][1]-A[i][0])/PX<=room&&Math.abs(A[j][2]-h)<tol) j++; this.old.push([row,i]); if(this.old.length>26) this.old.shift(); const L=A.slice(i,j),hm=Math.max(...L.map(b=>b[2])),x=L[0][0],w=L[L.length-1][0]+L[L.length-1][1]-x; return {R,x,w,hm,W:w/PX,H:hm/PX,c:L[0][3],e:L[L.length-1][3]}; } return null; }
  // stand it in frame f at s, its back at depth c. side faces only where a neighbour leaves them bare
  stand(f,g,s,y,c,o,left,right,top){ const [mat,tint]=plain(g.c),q={tint:tint+MARK,texel:.11,coarse:o.coarse||1}; f.quad([s,y,c],[g.W,0,0],[0,g.H,0],mat,{...q,uvr:uv(g.x,g.R.y+g.R.h-g.hm,g.w,g.hm)}); this.n++;
    if(left>0) f.quad([s,y,c-left],[0,0,left],[0,g.H,0],mat,{...q,uvr:uv(g.x+.5,g.R.y+g.R.h-g.hm,1.5,g.hm)}); if(right>0) f.quad([s+g.W,y,c],[0,0,-right],[0,g.H,0],mat,{...q,uvr:uv(g.x+g.w-2,g.R.y+g.R.h-g.hm,1.5,g.hm)});
    if(top>0) f.quad([s,y+g.H,c],[g.W,0,0],[0,0,-top],M.PAPER,{texel:.11,tint:MARK,uvr:uv(g.x,g.R.y-20,g.w,18)}); }
  // a shelf from s0 to s1. o: rows, most (books to a piece), empty, tops (how deep they are seen from above), hole (where a book is missing)
  run(f,s0,s1,y,gap,o){ const N=[]; let s=s0+.003+.006*this.r(),guard=0; const hole=o.hole;
    while(s<s1-.016&&guard++<400){ if(hole&&s>=hole[0]-1e-6&&s<hole[1]){ s=hole[1]; N.push(null); continue; } const end=hole&&s<hole[0]?hole[0]:s1; if(this.r()<o.empty){ const w=.02+.13*this.r()*this.r()*2; const lean=this.r(); if(lean<.55&&end-s>w+.12){ const g=this.take(this.pick(o.rows),1,.05,0); if(g&&N.length&&N[N.length-1]&&g.H<gap-.03){ this.lean(f,g,s,y,-.03-.02*this.r(),.10+.16*this.r(),o); s+=g.W+g.H*.2+.012; N.push(null); continue; } } s+=w; N.push(null); continue; }
      const g=this.take(this.pick(o.rows),o.most,end-s,o.most>6?99:26); if(!g){ if(end<s1){ s=end; N.push(null); continue; } break; } if(g.H>gap-.012){ g.hm=Math.floor((gap-.012)*PX); g.H=g.hm/PX; } g.s=s; g.cc=o.most>6?-.022-.004*this.r():-.016-.018*this.r()-(this.r()<.08?.025:0); N.push(g); s+=g.W+.0006; }
    const G=N.filter(Boolean),dp=.15; G.forEach((g,i)=>{ const a=N[N.indexOf(g)-1],b=N[N.indexOf(g)+1],side=(n)=>!n?dp:n.H<g.H-.018&&o.most<=6?dp:n.cc<g.cc-.006?Math.min(dp,g.cc-n.cc+.002):0; this.stand(f,g,g.s,y,g.cc,o,side(a),side(b),o.tops||0); }); return G; }
  lean(f,g,s,y,c,t,o){ const [mat,tint]=plain(g.c),C=Math.cos(t),K=Math.sin(t),x=s+g.H*K,q={tint:tint+MARK,texel:.08}; f.quad([x,y,c],[g.W*C,g.W*K,0],[-g.H*K,g.H*C,0],mat,{...q,uvr:uv(g.x,g.R.y+g.R.h-g.hm,g.w,g.hm)}); f.quad([x,y,c-.15],[0,0,.15],[-g.H*K,g.H*C,0],mat,{...q,uvr:uv(g.x+.5,g.R.y+g.R.h-g.hm,1.5,g.hm)}); f.quad([x+g.W*C,y+g.W*K,c],[0,0,-.15],[-g.H*K,g.H*C,0],mat,{...q,uvr:uv(g.x+g.w-2,g.R.y+g.R.h-g.hm,1.5,g.hm)}); f.quad([x-g.H*K,y+g.H*C,c],[g.W*C,g.W*K,0],[0,0,-.15],M.PAPER,{texel:.1,tint:MARK,uvr:uv(g.x,g.R.y-20,g.w,18)}); }
}
// one face of a case. f: frame on the floor line at its left end, c=0 the front edge of the boards. ys: where the boards' upper sides lie, the last one is its lid
// zone(i,y): what stands on board i
function face(k,bk,f,len,ys,o){ const n=Math.max(1,Math.round(len/(o.bay||.92))),p=len/n,dep=o.dep||.28,w={tint:.34,texel:.09},y0=o.y0??ys[0]-.08,top=ys[ys.length-1];
  f.quad([0,y0,-dep+.004],[len,0,0],[0,top-y0,0],M.WOOD,{tint:.62,texel:.28,coarse:2}); // its back
  ys.forEach((y,i)=>{ const hi=y>.3?4:y<-1?2:1; f.quad([0,y-T,0],[len,0,0],[0,T,0],M.WOOD,{...w,texel:.12,coarse:hi}); if(i) f.quad([0,y-T,-dep],[len,0,0],[0,0,dep],M.WOOD,{tint:.38,texel:.15,coarse:hi}); if(y<(o.seen??1.9)||i===ys.length-1&&!o.lid) f.quad([0,y,0],[len,0,0],[0,0,-dep],M.WOOD,{tint:.36,texel:.15,coarse:hi}); });
  for(let j=0;j<=n;j++){ const x=Math.min(len-T,Math.max(0,j*p-T/2)); f.quad([x+T,y0,.003],[0,top-y0,0],[-T,0,0],M.WOOD,{tint:.40,texel:.16,coarse:2}); if(j) f.quad([x,y0,.003],[0,top-y0,0],[0,0,-dep],M.WOOD,{tint:.44,texel:.19,coarse:2}); if(j<n) f.quad([x+T,y0,-dep],[0,top-y0,0],[0,0,dep+.003],M.WOOD,{tint:.44,texel:.19,coarse:2}); }
  if(y0<ys[0]-T-.01) f.quad([0,y0,-.03],[len,0,0],[0,ys[0]-T-y0,0],M.WOOD,{tint:.52,texel:.1}); // kick board
  for(let i=0;i+1<ys.length;i++) for(let j=0;j<n;j++){ const z=o.zone(i,ys[i],j); if(!z) continue; bk.run(f,j*p+T/2+.002,(j+1)*p-T/2-.002,ys[i],ys[i+1]-T-ys[i],z); if(z.label&&bk.r()<z.label){ const q=PRINT.box['e'+(z.cls??Math.floor(bk.r()*10))]; f.quad([j*p+p*(.3+.4*bk.r()),ys[i]-T+.002,.0025],[.084,0,0],[0,.024,0],M.PAPER,{uvr:uv(...q),texel:.03,tint:MARK}); } }
}
// places.js finishes a place in one go and writes down its box near the end: the one moment when every wall is cut and nothing is laid out yet
const finish=(m,fn)=>{ let b; Object.defineProperty(m,'box3',{configurable:true,enumerable:true,get:()=>b,set:v=>{ b=v; fn(m,v); }}); };
// heights of boards: one low shelf that is always under, then the dry ones
const shelfY=(from,to,h)=>{ const n=Math.max(1,Math.round((to-from)/h)); return [...Array(n+1)].map((_,i)=>from+(to-from)*i/n); };
const WET=-.34, DRY=.062, FILL=[.076,.089,.083], LAMP=[230,150,66];
// ---- things that stand about
const put=(k,n,v,i,s,y=null,top=2.4)=>{ let sd=1+Math.round(Math.abs(s*977+i*131+17)); const r=()=>{ sd=(sd*48271)%2147483647; return sd/2147483647; }; KIND[n].make(k.on(v,i,s,y).at(0,KIND[n].y||0,.001),r,top); };
const wood=(t,q=.08)=>({tint:t,texel:q});
function table(k,x,z,yaw,y,l=1.8,w=.86){ const f=k.fr([x,y,z],yaw),a=l/2,b=w/2; f.box([-a,.70,-b],[a,.735,b],M.WOOD,wood(.71,.05)); f.box([-a+.07,.61,-b+.06],[a-.07,.70,b-.06],M.WOOD,{...wood(.52),skip:'Y'}); for(const p of [-a+.07,a-.14]) for(const q of [-b+.06,b-.13]) f.box([p,0,q],[p+.07,.61,q+.07],M.WOOD,{...wood(.47,.1),skip:'yY'}); f.box([-a+.14,.14,-.02],[a-.14,.19,.02],M.WOOD,wood(.47,.1)); f.block([-a,.60,-b],[a,.735,b],'prop'); return f.at(0,.735,0); }
// a book left open: s how large, l and r its two pages
function open(f,x,z,t,l='p2',r='p1',s=1){ const g=f.at(x,0,z,t),c=[[0,.010],[.013,.019],[.05,.022],[.10,.018],[.148,.010]],h=.105*s; for(const e of [1,-1]) for(let i=0;i<4;i++){ const [a,p]=c[i],[b,q]=c[i+1],B=PRINT.box[e>0?r:l],u=x=>B[0]+B[2]*(e>0?x/.148:1-x/.148),m={texel:.05,tint:MARK}; if(e>0) g.quad([a*s,p*s,h],[(b-a)*s,(q-p)*s,0],[0,0,-2*h],M.PAPER,{...m,uvr:uv(u(a),B[1],u(b)-u(a),B[3])}); else g.quad([-b*s,q*s,h],[(b-a)*s,(p-q)*s,0],[0,0,-2*h],M.PAPER,{...m,uvr:uv(u(b),B[1],u(a)-u(b),B[3])}); }
  g.box([-.154*s,0,-h-.004],[.154*s,.005,h+.004],M.CLOTH,{tint:.8,texel:.08,skip:'y'}); for(const e of [1,-1]) g.quad([e>0?0:-.148*s,.005,h],[.148*s,0,0],[0,.011*s,0],M.PAPER,{texel:.08}); }
// a shut one lying down, its cover up
const shut=(f,x,y,z,t,n,s=1)=>{ const g=f.at(x,y,z,t),w=.074*s,h=.104*s,b=PRINT.box['v'+n],e=[b[0]+3,b[1]+80,2,6]; g.quad([-w,.024,h],[2*w,0,0],[0,0,-2*h],M.PAPER,{texel:.05,tint:MARK,uvr:uv(...b)}); g.quad([-w,0,-h],[0,0,2*h],[0,.024,0],M.PAPER,{texel:.08,tint:MARK,uvr:uv(...e)}); g.box([-w+.003,.002,-h+.003],[w-.003,.022,h-.003],M.PAPER,{texel:.09,skip:'xyY'}); };
// one leaf, not quite flat
const leafy=(f,n,x,y,z,t,w=.148,h=.21,k=.004)=>{ const g=f.at(x,y,z,t),b=PRINT.box[n],q=i=>k*(1+Math.sin(i*2.1+x*9)); for(let i=0;i<3;i++) g.quad([-w/2+w*i/3,q(i)+.0015,h/2],[w/3,q(i+1)-q(i),0],[0,0,-h],M.PAPER,{texel:.05,tint:MARK,uvr:uv(b[0]+b[2]*i/3,b[1],b[2]/3,b[3])}); };
// a reading lamp: a brass foot, a rod, half a cylinder of enamel. on: the only one in the place
function lamp(f,x,z,t,on){ const g=f.at(x,0,z,t),A=M.HANDRAIL; g.tube([0,0,0],[0,.016,0],.075,A,14,{step:1}); g.quad([-.052,.0165,.052],[.104,0,0],[0,0,-.104],A,{texel:.05}); g.tube([0,.016,0],[0,.40,0],.009,A,7,{step:.2}); g.tube([-.15,.40,0],[.15,.40,0],.006,A,6,{step:.1});
  const n=6,R=.085,y0=.345,P=i=>{ const a=PI*(i+.5)/(n+1)+PI/(2*(n+1)); return [Math.cos(PI*i/n)*R,y0+Math.sin(PI*i/n)*R*.86]; }; for(let i=0;i<n;i++){ const [z0,a]=P(i),[z1,b]=P(i+1); g.quad([-.19,a,z0],[.38,0,0],[0,b-a,z1-z0],M.DOOR,{tint:.1,texel:.06}); g.quad([.19,a-.002,z0*.965],[-.38,0,0],[0,b-a,(z1-z0)*.965],M.PAPER,{texel:.05}); }
  for(const e of [1,-1]) for(let i=0;i<3;i++){ const [z0,a]=P(i),[z1,b]=P(i+1); /* the two ends, closed */ const o=e>0?[.19,y0,-z0]:[-.19,y0,z0]; g.quad(o,[0,0,(e>0?1:-1)*2*z0],[0,(b+a)/2-y0,0],M.DOOR,{tint:.1,texel:.08}); }
  if(on) g.quad([-.15,.372,-.012],[.30,0,0],[0,0,.024],M.FROST,{emit:on,tint:.905,texel:.05}); else g.quad([-.15,.372,-.012],[.30,0,0],[0,0,.024],M.CABINET,{texel:.1}); }
export function plan(){ const k=new Kit('library'),H=9.2,X1=12.9,Z1=25.3,ZM=18.9,bk=new Books(k,4177),T_=k.m.things=[];
  const G=(w,f,c)=>({wall:{mat:M.WALL,tint:0,texel:w},floor:{mat:M.TERRAZZO,tint:0,texel:f},ceil:{mat:M.CEIL,tint:0,texel:c}}), hall=k.room([[0,0],[X1,0],[X1,Z1],[0,Z1]],W,H-W,{...G(.12,.10,.16),tag:'hall'});
  k.room([[2.5,0],[10.3,0],[10.3,21.8],[2.5,21.8]],B,.6-B,{...G(.17,.11,.16),ref:W,tag:'pit'});
  // ---- floors: the desk stands dry in the light; a bridge just under the water; a gallery across the dark end
  k.masses([[[[8.3,0],[10.35,0],[10.35,3.2],[8.3,3.2]],B,D],[[[10.35,0],[X1,0],[X1,3.2],[10.35,3.2]],W-.1,D]],{side:M.TERRAZZO,st:.12}); k.flight([11.6,4.32],-PI/2,1.75,W,4);
  k.mass([[2.5,11.9],[10.3,11.9],[10.3,13.3],[2.5,13.3]],W-.24,W); k.mass([[0,ZM],[X1,ZM],[X1,Z1],[0,Z1]],U-.24,U,{tag:'gallery'});
  k.flight([5.2,13.3],PI/2,1.5,W,20); k.flight([5.2,11.9],-PI/2,1.5,W,-20);
  // ---- windows, high and only at this end
  for(const x of [1.65,4.75,7.85,10.95]){ const g=k.light(hall,x,0,2.6,2.95,5.75,{n:3}); for(const y of [1.45,2.9,4.35]) g.box([-1.255,y-.02,-.155],[1.255,y+.02,-.085],M.ALU,{texel:.25,skip:'xX'}); }
  // ---- columns with the wall cases between them, and the beams they carry
  for(const z of [4.2,8.4,16.8,21.0]) for(const x of [0,X1]){ const a=x?X1-.40:-.02,b=x?X1+.02:.40; k.mass([[a,z-.2],[b,z-.2],[b,z+.2],[a,z+.2]],W-.05,H+.02,{side:M.WALL,st:0,ref:W,skip:['floor','ceil'],tag:'post',texel:.1}); } for(const z of [4.2,8.4,12.6,16.8,21.0]) k.beam([0,z],[X1,z],H,{h:.5,w:.36,floor:W});
  for(const x of [2.2,10.7]) k.post(x,ZM+.32,.17,W-.1,U-.2,{tint:.19,ref:W}); for(const x of [3.9,7.0]) k.post(x,ZM+.32,.17,B,U-.2,{tint:.19,ref:W});
  // ---- the books. fine: how near one comes to them on foot
  const zone=(dry,cls,o={})=>(i,y)=>{ const n=o.fine?(y<2?5:y<3.1?8:15):(y<-1.7?11:y<1.3?6:y<2.4?10:16); return {rows:y<-.1?rows.deep:y<.2?rows.tide:dry,most:n,empty:n>9?.06:.045,tops:y>-3&&y<(o.fine?1.2:.4)?.1:0,label:y>0&&y<2.3?.45:0,cls,coarse:y>2.4?3:1,hole:o.hole}; };
  const TOP=4.0,YW=[WET,...shelfY(DRY,7.25,.342)],YR=[WET,...shelfY(DRY,TOP,.342)],YD=[...shelfY(B+.10,WET,.328),...shelfY(DRY,TOP,.342)];
  const east=(a,b,z,ys=YW,y0=W)=>{ const f=k.fr([X1-.34,0,a],PI/2); face(k,bk,f,b-a,ys,{zone:z,y0}); f.block([0,y0-.02,-.36],[b-a,ys[ys.length-1],0],'case'); return f; }, west=(a,b,z,ys=YW,y0=W)=>{ const f=k.fr([.34,0,b],-PI/2); face(k,bk,f,b-a,ys,{zone:z,y0}); f.block([0,y0-.02,-.36],[b-a,ys[ys.length-1],0],'case'); return f; };
  east(4.4,8.2,zone(rows.lit,8,{fine:1})); east(8.6,11.5,zone(rows.lit,8,{fine:1})); east(13.7,16.6,zone(rows.any,8,{fine:1})); east(17.0,18.7,zone(rows.hum,1,{fine:1}));
  west(4.4,8.2,zone(rows.any,0,{fine:1})); west(8.6,11.5,zone(rows.hum,1,{fine:1,hole:[1.20,1.245]})); west(13.7,16.6,zone(rows.ref,0,{fine:1})); west(17.0,18.7,zone(rows.ref,0,{fine:1}));
  for(const [a,b,x] of [[11.5,13.7,X1],[11.5,13.7,0]]) for(const [z,t] of [[a,0],[b,PI]]){ const e=k.fr([x?(t?X1:X1-.34):(t?.34:0),0,z],t); e.quad([.34,W,.002],[0,7.25-W,0],[-.34,0,0],M.WOOD,{tint:.47,texel:.12}); }
  // the rows. x: their middle; L, R: what they show to the west and to the east; how far down each side goes
  const row=(x,a,b,wy,wz,ey,ez,sa,sb)=>{ const l=b-a,fw=k.fr([x-.3,0,a],PI/2),fe=k.fr([x+.3,0,b],-PI/2); face(k,bk,fw,l,wy?YD:YR,{zone:wz,y0:wy?B:W}); face(k,bk,fe,l,ey?YD:YR,{zone:ez,y0:ey?B:W}); fe.block([0,B-.02,-.6],[l,TOP,0],'case'); fe.quad([0,TOP-.004,-.26],[l,0,0],[0,0,-.08],M.WOOD,{tint:.36,texel:.2});
    for(const [z,t,n] of [[a,PI,sa],[b,0,sb]]){ const e=k.fr([t?x+.3:x-.3,0,z],t); e.quad([.6,wy||ey?B:W,.004],[0,TOP-(wy||ey?B:W),0],[-.6,0,0],M.WOOD,{tint:.47,texel:.12}); for(const s of [0,.565]) e.box([s,W,.004],[s+.035,TOP,.022],M.WOOD,{tint:.42,texel:.16,skip:'zyY'}); if(n!=null){ const q=e.at(.3,1.62,.024); q.box([-.262,-.012,0],[.262,.176,.012],M.WOOD,{tint:.62,skip:'z',texel:.12}); sheet(q,'c'+n,-.25,0,.5,.162,.0135); } } };
  row(2.5,3.6,11.9,0,zone(rows.any,8,{fine:1}),1,zone(rows.hum,1),8,1); row(2.5,13.3,18.5,0,zone(rows.ref,0,{fine:1}),1,zone(rows.hum,2),0,2);
  row(7.9,5.0,11.9,1,zone(rows.big,9),1,zone(rows.hum,5),9,5); row(7.9,13.3,18.5,1,zone(rows.big,7),1,zone(rows.hum,6),7,6);
  row(10.3,3.6,11.9,1,zone(rows.sci,3),0,zone(rows.sci,3,{fine:1}),3,4); row(10.3,13.3,18.5,1,zone(rows.sci,4),0,zone(rows.sci,4,{fine:1}),4,3);
  // the last case of all, against the far wall where hardly any light comes
  { const f=k.fr([9.4,0,Z1-.34],PI),ys=[WET,...shelfY(DRY,2.1,.342)]; face(k,bk,f,5.6,ys,{zone:(i,y,j)=>j>1&&j<5?{rows:rows.same,most:3,empty:0,tops:y<1.2?.1:0}:zone(rows.ref,9,{fine:1})(i,y),y0:W}); f.block([0,W-.02,-.36],[5.6,2.1,0],'case'); const q=f.at(2.8,2.2,.012); sheet(q,'c10',-.25,0,.5,.162,.0135); q.box([-.262,-.012,0],[.262,.176,.012],M.WOOD,{tint:.62,skip:'z',texel:.12}); }
  // ---- rails
  const RL=(L,y)=>{ for(let i=0;i+1<L.length;i++) k.rail(L[i],L[i+1],y,y); }; for(const s of [-.71,.71]){ k.rail([5.2+s,13.35],[5.2+s,ZM],W+.1,U+.1); k.rail([5.2+s,11.85],[5.2+s,6.3],W-.1,B+.1); }
  for(const z of [11.96,13.24]) for(const [a,b] of [[2.85,4.42],[5.98,7.55]]) RL([[a,z],[b,z]],W);
  RL([[.38,ZM+.06],[4.42,ZM+.06]],U); RL([[5.98,ZM+.06],[X1-.38,ZM+.06]],U); RL([[8.36,.1],[8.36,3.14],[10.66,3.14]],D); RL([[2.44,.1],[2.44,1.9]],W); RL([[2.44,18.6],[2.44,21.86],[4.5,21.86]],W); RL([[5.9,21.86],[10.36,21.86],[10.36,18.6]],W);
  // ---- what hangs from too high a ceiling: tubes, none of them burning, and fans
  for(const x of [1.25,9.1,11.55]) for(const z of [6.3,10.5,14.7]) k.lamp(x,z,5.35,PI/2,0,{drop:H-5.35}); for(const z of [6.3,10.5,14.7]) for(const x of [3.9,6.6]) k.lamp(x,z,5.9,PI/2,0,{drop:H-5.9});
  for(const [z,t] of [[4.6,.4],[8.9,1.3],[17.0,.9]]){ const y=6.5; k.m.tube([5.25,y,z],[5.25,H,z],.013,M.CABINET,6,{step:2}); k.m.tube([5.25,y-.06,z],[5.25,y+.05,z],.09,M.CABINET,10); for(let j=0;j<3;j++) k.fr([5.25,y,z],t+j*2.094).box([.08,-.006,-.06],[.66,.004,.06],M.CABINET,{texel:.12}); }
  // ---- reading tables on the drowned floor, and the one lamp
  const seat=(x,z,yaw,y,skip=[],pull=null)=>{ const f=table(k,x,z,yaw,y); [[-.45,.66,-PI/2],[.45,.66,-PI/2],[-.45,-.66,PI/2],[.45,-.66,PI/2]].forEach(([a,c,t],i)=>{ if(skip.includes(i)) return; const d=pull===i?.30:0,p=f.P([a+d*.3,0,c+Math.sign(c)*d]),an=-yaw+(c>0?PI/2:-PI/2)+(pull===i?.35:.02*(i-1.5)); T_.push(['chair',p[0],p[2],an,{y,floor:y,mode:y<-1?'sunk':'stand',v:.2+i*.17}]); }); return f; };
  { const f=seat(3.62,8.3,PI/2+.02,B); open(f,-.45,.2,.1); shut(f,.35,0,-.12,.5,2); shut(f,.37,.024,-.11,.2,3); } { const f=seat(6.82,7.1,PI/2-.03,B,[1]); shut(f,-.5,0,.16,-.3,0); leafy(f,'p3',.25,0,.08,.4); } { const f=seat(6.8,10.1,PI/2+.01,B,[],3); open(f,.4,-.2,3.2,'p3','p1'); }
  { const f=seat(4.9,3.2,.03,B,[2]); shut(f,-.3,0,.1,.7,4); shut(f,.5,0,-.2,-.2,5); } { const f=seat(6.85,19.6,PI/2-.02,B,[0]); shut(f,.1,0,.0,.3,1); }
  { const f=seat(3.64,16.1,PI/2+.015,B,[],1); lamp(f,.02,-.12,0,LAMP); open(f,-.02,.17,PI+.03); leafy(f,'slip',-.42,0,.14,PI-.12); leafy(f,'card3',-.20,0,.21,PI+.22,.076,.127,.001); shut(f,.52,0,-.14,.4,1); shut(f,.5,.024,-.13,.15,2); shut(f,.53,.048,-.15,.62,3); }
  // ---- ways on
  k.leave('slit',hall,1,1.6,D); k.leave('wade',hall,1,12.6,W); k.leave('ramp',hall,3,Z1-12.6,W,'lo'); k.leave('dive',hall,2,1.5,W); k.leave('wade',hall,2,11.4,W);
  k.leave('z',hall,3,2.6,U); k.leave('up',hall,2,4.0,U,'lo'); k.leave('dark',hall,1,22.9,U);
  finish(k.m,(m,b)=>{ b.in={x:[3.6,15],z:[3.2,14.6],top:0}; // the sun only comes in through the north wall: its map need cover no more than the water those windows light
    for(const q of m.quads) if(q.face?.tag==='hall'&&q.n[1]<-.9) q.emit=FILL; }); // the ceiling gives the dark end a breath of light, in the bake only
  k.m.more={live:'library'}; k.books=bk.n; return k; }
// ---- on the page ----
// fs: the page's own {R,P,world}. r: the place as prep.js hands it over, not yet given to the renderer. Called once.
export async function live(fs,r,rest=async()=>{}){ const {R,world}=fs,v=r.verts,name=r.name;
  for(let i=0;i<v.length;i+=15) if(v[i+7]>7.9&&v[i+7]<9.1&&Math.abs(v[i+14]*100%1-.13)<.02){ v[i+7]-=8; v[i+13]=(v[i+13]>=128?128:0)+M.BOARD; v[i+14]=0; }
  // the sheet stands in for the school's blackboards, but only while this place is what is being drawn
  const url=new URL('../data/library.jpg',import.meta.url).href; let tex=null; try{ tex=await R.setStrips(await (await import('./prep.js')).strips(url,256),rest); }catch(e){ const i=new Image(); i.crossOrigin='anonymous'; i.src=url; await i.decode(); tex=R.setSign(0,0,i); }
  let boards=R.board; const frame=R.frame,drawn=()=>{ const o=String(R.op||''); return o.startsWith('mirror ')?o.slice(7):R.area?.name; }; R.frame=(...a)=>{ R.op=''; return frame(...a); }; Object.defineProperty(R,'board',{configurable:true,get:()=>drawn()===name?tex:boards,set:x=>{ boards=x; }});
  // loose things with print on them
  const {KIND:BODY}=await import('./bodies.js'),{Mesh}=await import('./geom.js'),X=PRINT.box,q=(b,m=0)=>[b[0]/PRINT.w,(b[1]+b[3])/PRINT.h,(b[0]+b[2])/PRINT.w,b[1]/PRINT.h],bit=b=>[(b[0]+4)/PRINT.w,(b[1]+b[3]*.3)/PRINT.h,(b[0]+7)/PRINT.w,(b[1]+b[3]*.3-2)/PRINT.h],P=M.BOARD;
  const type=(n,m,K)=>{ BODY[n]={r:.12,m:.4,h:.02,...K}; R.addType(n,m); };
  for(let i=0;i<6;i++){ const m=new Mesh('b'),b=X['v'+i],w=.074+.004*(i%3),h=.104+.004*(i%2),t=.018+.004*(i%3),y=-.012,s={uvr:bit(b)}; m.quad([-w,y+t,h],[2*w,0,0],[0,0,-2*h],P,{uvr:q(b)}); m.quad([-w,y,-h],[2*w,0,0],[0,0,2*h],P,s); m.quad([-w,y,-h],[0,0,2*h],[0,t,0],P,s); m.box([-w+.003,y+.002,-h+.003],[w-.004,y+t-.002,h-.003],M.PAPER,{skip:'xyY'}); type('lib'+i,m,{}); }
  { const m=new Mesh('o'),c=[[0,.004],[.012,.013],[.05,.016],[.10,.013],[.146,.006]],h=.105; for(const s of [1,-1]) for(let i=0;i<4;i++){ const [a,ya]=c[i],[b,yb]=c[i+1],u=x=>(s>0?x/.146:1-x/.146),B=X[s>0?'p1':'p2'],U=x=>(B[0]+B[2]*u(x))/PRINT.w,V0=(B[1]+B[3])/PRINT.h,V1=B[1]/PRINT.h; s>0?m.quad([a,ya,h],[b-a,yb-ya,0],[0,0,-2*h],P,{uvr:[U(a),V0,U(b),V1]}):m.quad([-b,yb,h],[b-a,ya-yb,0],[0,0,-2*h],P,{uvr:[U(b),V0,U(a),V1]}); m.quad(s>0?[a,-.010,h]:[-b,-.010,h],[b-a,0,0],[0,(ya+yb)/2+.010,0],M.PAPER,{}); m.quad(s>0?[b,-.010,-h]:[-a,-.010,-h],[a-b,0,0],[0,(ya+yb)/2+.010,0],M.PAPER,{}); } for(const s of [1,-1]) m.quad([s*.146,-.010,s*h],[0,0,-2*s*h],[0,.016,0],M.PAPER,{}); m.quad([-.152,-.012,-h-.004],[.304,0,0],[0,0,2*h+.008],P,{uvr:bit(X.v5)}); type('libopen',m,{r:.16}); }
  const leaf=(n,a,b,w,h,k=.006)=>{ const m=new Mesh('l'),N=4,y=i=>k*Math.sin(i*1.9+.4); for(let i=0;i<N;i++){ const x0=-w/2+w*i/N,x1=x0+w/N,f=(B,t,z)=>{ const c=X[B],U=j=>(c[0]+c[2]*(t?1-j/N:j/N))/PRINT.w; return [U(i),(c[1]+c[3])/PRINT.h,U(i+1),c[1]/PRINT.h]; }; m.quad([x0,y(i),h/2],[w/N,y(i+1)-y(i),0],[0,0,-h],P,{uvr:f(a,0)}); const g=f(b,1); m.quad([x1,y(i+1)-.0012,h/2],[-w/N,y(i)-y(i+1),0],[0,0,-h],P,{uvr:[g[2],g[1],g[0],g[3]]}); } type(n,m,{r:.10,m:.02,h:.01}); };
  leaf('libpage','p3','p1',.148,.21); leaf('libpage2','p2','p3',.148,.21,.009); leaf('libslip','slip','slip',.148,.21,.004); leaf('libcard1','card1','card1',.076,.127,.001); leaf('libcard2','card2','card2',.076,.127,.001); leaf('libcard3','card3','card3',.076,.127,.001);
  for(const f of r.m.things||[]) if(f[4]?.as&&BODY[f[4].as]) f[0]=f[4].as;
  // a slow current, felt only near by. What hangs in the deep water gives way to whoever swims past, and comes to rest somewhere else
  const S=world.bodies; let t=0; const flow=(x,z,s)=>[Math.sin(z*.55+s*.031+1.7)*.6+Math.sin((x+z)*.31-s*.023)*.4,Math.sin(x*.49-s*.027)*.6+Math.sin((x-z)*.37+s*.019+2.1)*.4];
  const drift=(dt,P)=>{ t+=dt; let any=false; for(const b of S.list){ if(b.area!==name) continue; const dx=b.x-P.p[0],dz=b.z-P.p[2],d=Math.hypot(dx,dz); if(d>10) continue; const u=flow(b.x,b.z,t+b.v*40);
      if(b.mode==='float'){ b.vx+=u[0]*.020*dt; b.vz+=u[1]*.020*dt; b.w+=Math.sin(t*.11+b.v*20)*.010*dt; b.awake=true; b.still=0; any=true; }
      else if(b.hover){ const eye=P.cam||P.p,ey=b.y-(eye[1]-.35),e=Math.hypot(dx,ey,dz),sp=P.sp||0; if(e<.95&&sp>.05){ const k=(1-e/.95)*sp*dt*2.6; b.vx+=(dx/e*.7+P.v[0]*.45)*k; b.vy+=(ey/e*.5+P.v[1]*.3)*k; b.vz+=(dz/e*.7+P.v[2]*.45)*k; b.w+=(b.v-.5)*k*3; b.wp=(b.wp||0)+(b.v-.35)*k*3; } const f=Math.exp(-dt*.55); b.vx=(b.vx+u[0]*.007*dt)*f; b.vz=(b.vz+u[1]*.007*dt)*f; b.vy=(b.vy+(b.y0+.10*Math.sin(t*.13+b.v*30)-b.y)*.012*dt)*f; b.w=(b.w+Math.sin(t*.09+b.v*17)*.006*dt)*f; b.wp=((b.wp||0)+Math.sin(t*.07+b.v*23)*.005*dt)*f;
        const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt,nz=b.z+b.vz*dt,q=world.q,free=(x,y,z)=>!q||q.in(x,y,z)&&q.in(x+.13,y,z)&&q.in(x-.13,y,z)&&q.in(x,y,z+.13)&&q.in(x,y,z-.13)&&q.in(x,y-.1,z); if(free(nx,b.y,b.z)) b.x=nx; else b.vx*=-.4; if(free(b.x,b.y,nz)) b.z=nz; else b.vz*=-.4; if(ny<-.12&&free(b.x,ny,b.z)) b.y=ny; else b.vy*=-.4; b.yaw+=b.w*dt; b.pitch+=b.wp*dt; b.roll+=(b.w*.5-b.wp*.3)*dt; any=true; } }
    if(any) S.changed.add(name); };
  // the sunlight here falls in at a slant and wants a finer map than its size would give it
  const add=R.addArea; R.addArea=async(q,w)=>{ const A=await add(q,w); if(q===r){ R.addArea=add; const n=matchMedia('(pointer:coarse)').matches?2048:3072; if(A.sun.n<n){ R.G.gl.deleteTexture(A.sun.t); A.sun=R.G.shadow(n); A.dirty=true; } } return A; };
  const up=world.update; world.update=(dt,P)=>{ if(world.here===name) drift(dt,P); up(dt,P); }; }
