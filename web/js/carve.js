// Space is carved, not assembled: everything starts solid and convex hollows are taken out of it.
// Any angle, any height; a staircase is a row of thin hollows. Where hollows meet there is no wall.
import {V} from './geom.js';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], T=.0012, S=.004;
const clip=(P,n,d)=>{ const o=[]; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length],p=dot(n,a)-d,q=dot(n,b)-d; if(p<=1e-7) o.push(a); if((p<-1e-7&&q>1e-7)||(p>1e-7&&q<-1e-7)){ const t=p/(p-q); o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]); } } return o; };
const area=P=>{ let s=[0,0,0]; for(let i=1;i+1<P.length;i++) s=V.add(s,V.cross(V.sub(P[i],P[0]),V.sub(P[i+1],P[0]))); return V.len(s)/2; };
const slope=y=>typeof y==='number'?()=>y:(x,z)=>y[0]+y[1]*(x-y[3])+y[2]*(z-y[4]);
// what is left of polygon q outside hollow B, looking a little past the plane
const minus=(q,B,n,sh,t)=>{ const out=[]; let r=q; for(const G of B.pl){ const e=G.d+t-dot(G.n,n)*sh; const a=clip(r,V.mul(G.n,-1),-e); if(a.length>2&&area(a)>2e-5) out.push(a); r=clip(r,G.n,e); if(r.length<3) break; } return r.length<3||area(r)<2e-5?[q]:out; };
export class Carve{
  constructor(){ this.v=[]; this.blocks=[]; }
  // poly: convex outline seen from above; y0,y1: a height or [y,slope x,slope z,x0,z0]
  prism(poly,y0,y1,o={}){ let A=0; poly.forEach((p,i)=>{ const q=poly[(i+1)%poly.length]; A+=p[0]*q[1]-q[0]*p[1]; }); if(A<0) poly=[...poly].reverse();
    const f=slope(y0),c=slope(y1),pl=[]; const pn=(y,up)=>{ if(typeof y==='number') return [[0,up,0],up*y]; const n=V.norm([-y[1]*up,up,-y[2]*up]); return [n,dot(n,[y[3],y[0],y[4]])]; };
    poly.forEach((p,i)=>{ const q=poly[(i+1)%poly.length],n=V.norm([q[1]-p[1],0,p[0]-q[0]]); pl.push({n,d:dot(n,[p[0],0,p[1]]),k:'w'+i,...(o.wall||{}),...(o['w'+i]||{})}); });
    const [n0,d0]=pn(y0,-1),[n1,d1]=pn(y1,1); pl.push({n:n0,d:d0,k:'floor',...(o.floor||{})},{n:n1,d:d1,k:'ceil',...(o.ceil||{})});
    const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]),v={pl,poly,f,c,ref:o.ref?slope(o.ref):f,o,i:this.v.length,tag:o.tag,lo:[Math.min(...xs),Math.min(...poly.map(p=>f(...p))),Math.min(...zs)],hi:[Math.max(...xs),Math.max(...poly.map(p=>c(...p))),Math.max(...zs)]}; this.v.push(v); return v; }
  // something solid standing in the hollow
  block(poly,y0,y1,tag){ const c=new Carve(),v=c.prism(poly,y0,y1); v.tag=tag; this.blocks.push(v); return v; }
  faces(m,D={}){ const L=this.v; for(const A of L) for(const F of A.pl){ if(F.open) continue; const n=F.n,s=Math.abs(n[1])>.9?[1,0,0]:[0,1,0],u=V.norm(V.cross(s,n)),w=V.cross(n,u),c=V.mul(n,F.d),R=200, mid=[(A.lo[0]+A.hi[0])/2,(A.lo[1]+A.hi[1])/2,(A.lo[2]+A.hi[2])/2],k=dot(n,mid)-F.d,o=V.sub(mid,V.mul(n,k));
      let P=[[-R,-R],[R,-R],[R,R],[-R,R]].map(([a,b])=>V.add(o,V.add(V.mul(u,a),V.mul(w,b)))); for(const G of A.pl) if(G!==F) P=clip(P,G.n,G.d); if(P.length<3||area(P)<1e-4) continue; let Q=[P];
      if(D.skin){ // a second skin inside the solid, lapped past every edge, so that no sun creeps in at the corners
        const c0=P.reduce((s,p)=>V.add(s,V.mul(p,1/P.length)),[0,0,0]); let C=P.map((p,i)=>{ const a=V.norm(V.sub(p,P[(i+P.length-1)%P.length])),b=V.norm(V.sub(p,P[(i+1)%P.length])); let h=V.add(a,b); const sn=V.len(V.cross(a,V.mul(b,-1))); h=V.len(h)>.05?V.mul(h,Math.min(4,1/Math.max(.25,sn))):V.norm(V.cross(n,a)); if(dot(h,V.sub(p,c0))<0) h=V.mul(h,-1); return V.add(V.add(p,V.mul(h,.2)),V.mul(n,.1)); }); C=[C];
        for(const B of L){ if(B===A||!C.length||B.lo[0]>A.hi[0]+.3||B.hi[0]<A.lo[0]-.3||B.lo[1]>A.hi[1]+.3||B.hi[1]<A.lo[1]-.3||B.lo[2]>A.hi[2]+.3||B.hi[2]<A.lo[2]-.3) continue; C=C.flatMap(q=>minus(q,B,n,0,-.012)); } for(const q of C) for(let i=1;i+1<q.length;i++) m.quads.push({o:q[0],u:V.sub(q[i],q[0]),v:V.sub(q[i+1],q[0]),n,mat:1,cast:1,half:1}); }
      for(const B of L){ if(B===A||B.lo[0]>A.hi[0]+.01||B.hi[0]<A.lo[0]-.01||B.lo[1]>A.hi[1]+.01||B.hi[1]<A.lo[1]-.01||B.lo[2]>A.hi[2]+.01||B.hi[2]<A.lo[2]-.01) continue; let sh=S; const co=B.pl.find(G=>dot(G.n,n)>.9999&&Math.abs(G.d-F.d)<.002); if(co){ if(B.i<A.i) sh=-S; else continue; }
        Q=Q.flatMap(q=>minus(q,B,n,sh,T)); if(!Q.length) break; }
      if(!Q.length) continue; this.patch(m,A,F,Q,D); } }
  patch(m,A,F,Q,D){ const N=V.mul(F.n,-1),wall=Math.abs(N[1])<.3; let u,v; if(wall){ v=V.norm(V.sub([0,1,0],V.mul(N,N[1]))); u=V.cross(v,N); } else { let b=0; const p=A.poly; for(let i=0;i<p.length;i++){ const q=p[(i+1)%p.length],l=Math.hypot(q[0]-p[i][0],q[1]-p[i][1]); if(l>b+.01){ b=l; u=[q[0]-p[i][0],0,q[1]-p[i][1]]; } } u=V.norm(V.sub(u,V.mul(N,dot(N,u)))); v=V.cross(N,u); }
    const ccw=P=>{ let A=0; P.forEach((p,i)=>{ const q=P[(i+1)%P.length]; A+=p[0]*q[1]-q[0]*p[1]; }); return A<0?P.reverse():P; }, ab=Q.map(P=>ccw(P.map(p=>[dot(p,u),dot(p,v)]))); let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9; for(const P of ab) for(const [a,b] of P){ a0=Math.min(a0,a); a1=Math.max(a1,a); b0=Math.min(b0,b); b1=Math.max(b1,b); } if(a1-a0<.002||b1-b0<.002) return;
    const o=V.add(V.mul(N,dot(N,Q[0][0])),V.add(V.mul(u,a0),V.mul(v,b0))),U=a1-a0,W=b1-b0, kind=wall?'wall':F.k,def=D[kind]||{}, mat=F.mat??def.mat, ref=A.ref, y=(b0+b1)/2;
    const uvw=F.uvw||(wall?p=>[dot(p,u),p[1]-ref(p[0],p[2])]:p=>[p[0]+A.lo[1]*3.1,p[2]+A.lo[1]]);
    m.quads.push({o,u:V.mul(u,U),v:V.mul(v,W),n:N,mat,tint:F.tint??def.tint??0,texel:F.texel??def.texel??(U*W<.3?.05:.085),coarse:F.coarse??(Math.min(...Q.flat().map(p=>p[1]))>1.6?3:1),polys:ab.map(P=>P.map(([a,b])=>[(a-a0)/U,(b-b0)/W])),uvw,face:A}); }
}
const inP=(v,x,y,z,e)=>{ for(const G of v.pl) if(G.n[0]*x+G.n[1]*y+G.n[2]*z>G.d+e) return false; return true; };
// what a body needs to know: is this point in the open, and where is the floor under it
export function query(voids,blocks){ const C=1.5,H=new Map(),B=new Map(),key=(x,z)=>x*4099+z, put=(M,v)=>{ for(let i=Math.floor((v.lo[0]-.01)/C);i<=Math.floor((v.hi[0]+.01)/C);i++) for(let j=Math.floor((v.lo[2]-.01)/C);j<=Math.floor((v.hi[2]+.01)/C);j++){ const k=key(i,j); M.has(k)?M.get(k).push(v):M.set(k,[v]); } }; voids.forEach(v=>put(H,v)); blocks.forEach(v=>put(B,v)); const none=[],bars=new Map(),at=(M,x,z)=>M.get(key(Math.floor(x/C),Math.floor(z/C)))||none;
  const low=(v,x,z)=>{ let y=-1e9; for(const G of v.pl) if(G.n[1]<-1e-3) y=Math.max(y,(G.d-G.n[0]*x-G.n[2]*z)/G.n[1]); return y; }, top=(v,x,z)=>{ let y=1e9; for(const G of v.pl) if(G.n[1]>1e-3) y=Math.min(y,(G.d-G.n[0]*x-G.n[2]*z)/G.n[1]); return y; };
  const Q={ in(x,y,z,bare){ let k=false; for(const v of at(H,x,z)) if(inP(v,x,y,z,.004)){ k=true; break; } if(!k) return false; for(const b of at(B,x,z)) if(!b.off&&!(bare&&b.tag==='rail')&&inP(b,x,y,z,-.002)) return false; return true; },
    floor(x,z,y,bare){ const L=at(H,x,z); let c=y,k=0; for(;k<24;k++){ let g=1e9; for(const v of L) if(inP(v,x,c-.0005,z,.004)||inP(v,x,c-.006,z,.004)) g=Math.min(g,low(v,x,z)); if(g>=c-1e-3) break; c=g; } if(!k) return -1e9; for(const b of at(B,x,z)){ if(b.off||bare&&b.tag==='rail') continue; const t=top(b,x,z); if(t<=y+.002&&t>c&&inP(b,x,t-.004,z,.002)) c=t; } return c; },
    rails:(x,z)=>at(bars,x,z) }; // the railings no more than 60 cm away: nobody stands on one or is carried over it, see player.js. in() and floor() with bare leave them out
  const all=[],mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2]; for(const b of blocks) if(b.tag==='rail'){ const P=b.poly,d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),[a,c]=d(P[0],P[1])<d(P[1],P[2])?[mid(P[0],P[1]),mid(P[2],P[3])]:[mid(P[1],P[2]),mid(P[3],P[0])],l=d(a,c),u=[(c[0]-a[0])/l,(c[1]-a[1])/l],h=[low(b,...a),low(b,...c),top(b,...a),top(b,...c)];
    const r={a,u,l,foot:s=>h[0]+(h[1]-h[0])*s/l,top:s=>h[2]+(h[3]-h[2])*s/l}; all.push(r); put(bars,Object.assign(r,{lo:[b.lo[0]-.6,0,b.lo[2]-.6],hi:[b.hi[0]+.6,0,b.hi[2]+.6]})); }
  // wide: how far from its middle a body has to keep, k metres along it. Towards an end post that stands free it is less, for there are stairs whose foot one only gets to by squeezing past one. Where the next piece goes on there is no such end
  for(const r of all){ const free=[0,r.l].map(s=>{ const x=r.a[0]+r.u[0]*s,z=r.a[1]+r.u[1]*s,y=r.foot(s); return !all.some(o=>o!==r&&[0,o.l].some(t=>Math.hypot(o.a[0]+o.u[0]*t-x,o.a[1]+o.u[1]*t-z)<.15&&Math.abs(o.foot(t)-y)<.7)); }); r.wide=k=>Math.min(.24,free[0]?.14+.8*k:.24,free[1]?.14+.8*(r.l-k):.24); }
  return Q; }
