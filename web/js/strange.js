// Still things. At most one in a room, in most rooms none; each of them in one spot of the whole school. Nothing explains them.
import {Mesh,MAT as M,V} from './geom.js'; import {MARK} from './marks.js';
const at=r=>[r[0]/MARK.size[0],(r[1]+r[3])/MARK.size[1],(r[0]+r[2])/MARK.size[0],r[1]/MARK.size[1]];
// a curved sheet: P(i,j) its points, N(i,j) which way it faces there; both=a darker inside
function sheet(m,ni,nj,P,N,mat,o={}){ const G=[...Array(ni+1)].map((_,i)=>[...Array(nj+1)].map((_,j)=>({p:P(i,j),n:V.norm(N(i,j))}))),q=(a,b,c,d,s,mt)=>{ const C=[a,b,c,d],nf=p=>{ let k=C[0],e=9; for(const v of C){ const l=V.len(V.sub(v.p,p)); if(l<e){ e=l; k=v; } } return V.mul(k.n,s); }; m.quad(a.p,V.sub(b.p,a.p),V.sub(d.p,a.p),mt,{w:V.add(V.sub(c.p,b.p),V.sub(a.p,d.p)),nf,...o}); };
  for(let i=0;i<ni;i++) for(let j=0;j<nj;j++){ const a=G[i][j],b=G[i+1][j],c=G[i+1][j+1],d=G[i][j+1]; q(a,b,c,d,1,mat); if(o.both!==undefined) q(b,a,d,c,-1,o.both); } }
// a white canvas slip-on with a green rubber toe, the kind that is only worn indoors. Toe towards +x
export function shoeMesh(){ const m=new Mesh('shoe'),L=.205,hw=t=>.0365*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,.055+t*.89))),.42)*(1+.13*Math.sin((t-.35)*4.2)),X=t=>(t-.5)*L,top=t=>t<.10?.058:t<.52?.056-.012*Math.sin((t-.1)/.42*Math.PI):.050-.021*Math.pow((t-.52)/.48,1.35),sole=.013,n=14;
  // the sole
  sheet(m,n,1,(i,j)=>[X(i/n),j*sole,hw(i/n)*1.05],(i)=>[0,0,1],M.PAPER); sheet(m,n,1,(i,j)=>[X(1-i/n),j*sole,-hw(1-i/n)*1.05],()=>[0,0,-1],M.PAPER); sheet(m,2,1,(i,j)=>[X(1)+.0015,j*sole,hw(1)*1.05*(1-i)],()=>[1,0,0],M.PAPER); sheet(m,2,1,(i,j)=>[X(0)-.0015,j*sole,-hw(0)*1.05*(1-i)],()=>[-1,0,0],M.PAPER);
  // the sides behind, up to an open rim
  const a=7,T=i=>.0+i/a*.56,side=s=>{ sheet(m,a,3,(i,j)=>{ const t=T(s>0?i:a-i),k=j/3; return [X(t),sole+(top(t)-sole)*k,s*hw(t)*(1-.17*k*k)]; },(i,j)=>[0,.2,s],M.PAPER,{both:M.NOSING}); }; side(1); side(-1); sheet(m,4,3,(i,j)=>{ const k=j/3; return [X(0)-.001+.006*k*k,sole+(top(0)-sole)*k,-hw(0)*(1-.17*k*k)*(1-i/2)]; },()=>[-1,.1,0],M.PAPER,{both:M.NOSING}); sheet(m,8,1,(i,j)=>{ const t=.01+i/8*.62; return [X(t),sole+.004,(j?-1:1)*hw(t)*.97]; },()=>[0,1,0],M.CLOTH,{tint:.2});
  // the front: canvas over the instep, rubber over the toes
  for(const [t0,t1,k,mt] of [[.52,.80,4,M.PAPER],[.78,1.0,7,M.DOOR]]) sheet(m,k,10,(i,j)=>{ const t=t0+(t1-t0)*i/k,g=Math.PI*(j/10),w=hw(t)*(mt===M.DOOR?1.03:1),h=(top(t)-sole)*(t>.80?Math.sqrt(Math.max(0,1-Math.pow((t-.80)/.2,2.6))):1)+(mt===M.DOOR&&t<.99?.0012:0); return [X(t),sole+h*Math.pow(Math.sin(g),.62),w*Math.cos(g)]; },(i,j)=>{ const g=Math.PI*(j/10),t=t0+(t1-t0)*i/k; return [t>.8?(t-.8)*5:.25,Math.sin(g),Math.cos(g)]; },mt); m.tube([X(.535),top(.535)-.003,-.019],[X(.535),top(.535)-.003,.019],.0022,M.PAPER,5); return m; }
// a boat folded from a page of somebody's homework
export function boatMesh(){ const m=new Mesh('boat'),k=1.35,B=[.078*k,.040*k,0],S=[-.078*k,.040*k,0],f=[.036*k,0,0],b=[-.036*k,0,0],l=[0,.026*k,.031*k],r=[0,.026*k,-.031*k],A=[0,.072*k,0],p=[.040*k,.018*k,0],q=[-.040*k,.018*k,0]; const tri=(a,b,c,u)=>{ for(const [x,y,z] of [[a,b,c],[a,c,b]]) m.quad(x,V.sub(y,x),V.sub(z,x),M.PAPER,{half:1,tint:.5,uvr:u}); };
  tri(f,B,l,[.1,.2,.5,.5]); tri(b,f,l,[.3,.5,.8,.8]); tri(S,b,l,[.5,.2,.9,.5]); tri(f,r,B,[.1,.8,.5,.4]); tri(b,r,f,[.3,.9,.7,.6]); tri(S,r,b,[.5,.7,.9,.4]); tri(q,p,A,[.2,.3,.6,.1]); return m; }
// an umbrella left open to dry: it stands on its rim and the end of its handle. Its top towards +x
export function umbrellaMesh(){ const m=new Mesh('umb'),R=.47,D=.19,LEN=.80,ph=Math.atan2(R*.98,LEN-D),c=Math.cos(ph),s=Math.sin(ph),h=R*c,W=([a,y,z])=>{ const x=D-a; return [x*c-y*s,h+x*s+y*c,z]; },dir=([a,y,z])=>[-a*c-y*s,-a*s+y*c,z]; // a: along the shaft from the top; y,z: across it
  for(let g=0;g<8;g++){ const t0=g*Math.PI/4+Math.PI/8,t1=t0+Math.PI/4,pt=(i,j)=>{ const r=i/5,k=j/3,x=Math.cos(t0)*(1-k)+Math.cos(t1)*k,y=Math.sin(t0)*(1-k)+Math.sin(t1)*k,sag=.018*Math.sin(Math.PI*k)*r*r; return [D*(1-Math.sqrt(Math.max(0,1-r*r*.93)))/(1-Math.sqrt(.07))+sag,x*R*r,y*R*r]; }; const tm=(t0+t1)/2; sheet(m,5,3,(i,j)=>W(pt(i,j)),(i,j)=>{ const r=i/5; return dir([-(1.05-r*.62),Math.cos(tm)*r,Math.sin(tm)*r]); },M.CABINET,{tint:.90,both:M.CABINET});
    for(let i=0;i<5;i++) m.tube(W(pt(i,0).map((v,k)=>k?v*.99:v+.006)),W(pt(i+1,0).map((v,k)=>k?v*.99:v+.006)),.0021,M.ALU,4); m.tube(W([.33,0,0]),W([D*.45,Math.cos(t0)*R*.62,Math.sin(t0)*R*.62]),.0018,M.ALU,4); }
  m.tube(W([-.045,0,0]),W([LEN-.09,0,0]),.0052,M.ALU,8); m.tube(W([.31,0,0]),W([.35,0,0]),.011,M.NOSING,8); for(let i=0;i<8;i++){ const g=a=>W([LEN-.09+.055*Math.sin(a)+.02*(a>1.5),-.0+.040*(1-Math.cos(a)),0]); m.tube(g(i*.42),g(i*.42+.42),.0105,M.HANDRAIL,8); } return m; }
export function photoMesh(){ const m=new Mesh('photo'),w=.62,h=.457,f=.028; m.quad([-w/2,0,.010],[w,0,0],[0,h,0],M.PAPER,{tint:.6,uvr:at(MARK.photo)}); for(const [a,b,c,d] of [[-w/2-f,-f,w/2+f,0],[-w/2-f,h,w/2+f,h+f],[-w/2-f,0,-w/2,h],[w/2,0,w/2+f,h]]) m.box([a,b,0],[c,d,.022],M.WOOD,{tint:.55,skip:'z'}); return m; }
export const TYPES={shoe:shoeMesh,boat:boatMesh,umb:umbrellaMesh,photo:photoMesh};
// ---- where they are. put(B,n,nd): called once, when the place has just been laid out and cannot be seen yet. back: called when one returns to it
const still={mode:'sunk'},B0=-3.72;
export const ODD={
  // somebody came up out of the water, walked to a wall with nothing on it, and stopped there
  main:{p:1,put(W){ const L=[[12.62,7.72],[11.75,7.25],[10.45,6.62],[9.72,5.72],[9.08,5.08]],S=[]; let left=0; for(let i=0;i+1<L.length;i++){ const [a,b]=[L[i],L[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]); while(left<l-(i===3?.35:0)){ S.push([a[0]+(b[0]-a[0])*left/l,a[1]+(b[1]-a[1])*left/l,Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))]); left+=.60; } left-=l; }
      const T=S.slice(-8); T.forEach(([x,z,y],i)=>{ const s=(i&1?.09:-.09); W.print('main',x+Math.cos(y)*s,.24,z-Math.sin(y)*s,y,!(i&1),1,true); }); const y=Math.atan2(.593,.805); for(const s of [-.085,.085]) W.print('main',9.115+Math.cos(y)*s,.24,5.125-Math.sin(y)*s,y,s<0,1,true); }},
  // chairs, each on the one below, from the drowned floor up out of the water
  k2:{p:.9,put(W,B,n){ for(let i=0;i<15;i++) B.add(n,'chair',7.0+.016*Math.sin(i*2.1),8.3+.016*Math.cos(i*1.7),.5+.05*Math.sin(i*3.3)+(i===14?Math.PI:0),{...still,y:B0+i*.42,floor:B0,v:(i*.37)%1}); }},
  // one desk that faces the back wall. Its chair is wet
  k3:{p:.9,light:1.1,put(W,B,n){ const y=-.38,c=Math.cos(y),s=Math.sin(y),g=(a,b)=>[4.0+a*c-b*s,10.2+a*s+b*c],[x,z]=g(-2.35,2.84); for(let i=B.list.length;i--;){ const b=B.list[i]; if(b.area===n&&Math.hypot(b.x-x,b.z-z)<1.15&&Math.abs(b.y-1.23)<.2) B.list.splice(i,1); } const a=-y-Math.PI/2,ch=[x-.50*Math.cos(a),z+.50*Math.sin(a)]; const d=B.add(n,'desk',x,z,a,{y:1.23,floor:1.23,v:.62}),e=B.add(n,'chair',ch[0],ch[1],a,{y:1.23,floor:1.23,v:2.3}); d.turned=e.turned=1; return {pool:[ch[0]-.03,1.23,ch[1]+.02,.34]}; }},
  k4:{p:.9,put(W,B,n){ B.add(n,'photo',10.1,15.89,Math.atan2(.93,-.38),{...still,y:.94,v:.5}); }},
  // indoor shoes, toes to the water, where the steps go down into it
  s1:{p:1,put(W,B,n){ for(let i=0;i<7;i++) for(const s of [-1,1]) B.add(n,'shoe',1.905+.006*Math.sin(i*5+s),1.27+i*.212+s*.043,.02*Math.sin(i*3+s*2),{...still,y:.2405,floor:.24,v:.5}); }},
  // just round the corner, and only once
  'k3 umbrella':{p:.6,put(W,B,n){ for(let i=B.list.length;i--;){ const b=B.list[i]; if(b.area===n&&Math.hypot(b.x-5.75,b.z-2.85)<1&&Math.abs(b.y-.24)<.3) B.list.splice(i,1); } B.add(n,'umb',5.78,2.80,Math.atan2(.80,-.60),{y:.241,floor:.24,v:0}); },back(W,B,n,nd){ for(let i=B.list.length;i--;) if(B.list[i].area===n&&B.list[i].type==='umb') B.list.splice(i,1); }},
  s5:{p:.9,put(){ return {tall:{o:[2.075,.82,2.432],u:[.998,0,-.063],s:[.27,.86]}}; }},
  // paper boats. All of them point at the door one has come in by
  s2:{p:1,put(W,B,n,nd,Y){ [[2.9,2.5],[3.7,2.3],[4.6,2.6],[5.6,2.3],[3.0,3.5],[3.6,4.4],[2.95,5.9],[3.5,6.6],[6.4,3.1],[6.2,4.3],[6.5,5.6]].forEach(([x,z],i)=>B.add(n,'boat',x+.12*Math.sin(i*7),z+.12*Math.cos(i*5),0,{mode:'float',y:-.006,v:(i*.29+.07)%1})); this.back(W,B,n,nd,Y); },back(W,B,n,nd,Y){ if(Y) for(const b of B.list) if(b.area===n&&b.type==='boat') b.yaw=Math.atan2(-(Y.p[1]-b.z),Y.p[0]-b.x); }},
};
export function makeStrange(W,R,B){ const S={at:{}}; S.arrive=(n,nd,Y,back)=>{ const X=R.areas[n],k=nd.what||Object.keys(ODD).find(k=>k.split(' ')[0]===n&&!S.at[k]&&!back&&Math.random()<ODD[k].p),O=ODD[k]; if(O&&!S.at[k]&&!back){ S.at[k]=nd; nd.what=k; nd.odd=O.put(W,B,n,nd,Y)||{}; if(O.light) R.setDim(X,nd.dim=Math.max(nd.dim||0,O.light)); } else if(back&&nd.odd) O.back?.(W,B,n,nd,Y); X.pool=nd.odd?.pool||null; X.tall=nd.odd?.tall||null; W.stays(n,!!nd.odd); B.changed.add(n); }; return S; }
