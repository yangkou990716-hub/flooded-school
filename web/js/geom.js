// Geometry builder. Everything is parallelograms (lightmapped) and thin tubes (lit per vertex).
// The same code runs in the page and in the offline light bake, so layout is the only source of truth.
export const WATER = 0;
export const MAT = { TERRAZZO:0, WALL:1, CEIL:2, WOOD:3, ALU:4, IRON:5, TILE:6, NOSING:7, FROST:8, DOOR:9, BOARD:10, CLOTH:11, CONCRETE:12, HANDRAIL:13, CABINET:14, DECAL:15, SPORT:16, DARKGLASS:17, PAPER:18 };
export const ALBEDO = { 0:[.50,.49,.45], 1:[.72,.72,.66], 2:[.78,.78,.75], 3:[.42,.27,.15], 4:[.6,.61,.62], 5:[.42,.50,.46], 6:[.62,.56,.47], 7:[.2,.17,.13], 8:[.7,.7,.7], 9:[.36,.47,.45], 10:[.07,.16,.12], 11:[.4,.38,.34], 12:[.5,.49,.46], 13:[.33,.14,.09], 14:[.5,.53,.52], 15:[.7,.7,.66], 16:[.55,.36,.2], 17:[.06,.08,.09], 18:[.8,.79,.74], 19:[.55,.46,.38] };
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>mul(a,1/(len(a)||1));
export const V={sub,add,mul,cross,len,norm};
const inside=(P,x,y,e)=>{ let s=0; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(l<1e-6) continue; const c=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/l; if(Math.abs(c)<e) continue; if(!s) s=Math.sign(c); else if(s*c<0) return false; } return true; };
const nearest=(PP,x,y,r)=>{ for(const P of PP) if(inside(P,x,y,1e-5)) return pull(P,x,y); let b=r,o=null,h=null; for(const P of PP) for(let i=0;i<P.length;i++){ const a=P[i],c=P[(i+1)%P.length],dx=c[0]-a[0],dy=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(px-x,py-y); if(d<b){ b=d; o=[px,py]; h=P; } } return o&&pull(h,...o); };
const pull=(P,x,y)=>{ let cx=0,cy=0; for(const p of P){ cx+=p[0]/P.length; cy+=p[1]/P.length; } const d=Math.hypot(cx-x,cy-y),k=Math.min(.02,d*.3)/(d||1); return [x+(cx-x)*k,y+(cy-y)*k]; };
const swell=(P,U,W,e)=>{ let A=0; const Q=P.map(p=>[p[0]*U,p[1]*W]); Q.forEach((p,i)=>{ const q=Q[(i+1)%Q.length]; A+=p[0]*q[1]-q[0]*p[1]; }); const s=A<0?-1:1; return Q.map((p,i)=>{ const a=Q[(i+Q.length-1)%Q.length],b=Q[(i+1)%Q.length],n=(u,v)=>{ const l=Math.hypot(v[0]-u[0],v[1]-u[1])||1; return [(v[1]-u[1])/l*s,-(v[0]-u[0])/l*s]; },m=n(a,p),k=n(p,b),x=m[0]+k[0],y=m[1]+k[1],l=x*x+y*y; const g=l>.1?2*e/l:e; return [(p[0]+x*g)/U,(p[1]+y*g)/W]; }); };

export class Mesh {
  constructor(name){ this.name=name; this.quads=[]; this.tubes=[]; this.colliders=[]; this.glass=[]; this.seed=1; }
  rnd(){ this.seed=(this.seed*16807)%2147483647; return this.seed/2147483647; }
  // o origin, u and v edges; normal is u x v
  quad(o,u,v,mat,opt={}){ this.quads.push({o,u,v,n:norm(cross(u,v)),mat,...opt}); return this; }
  // axis aligned box; skip = string of faces to leave out, among x X y Y z Z (lower = min side)
  box(a,b,mat,opt={}){
    const s=opt.skip||'', [x0,y0,z0]=a,[x1,y1,z1]=b, X=x1-x0,Y=y1-y0,Z=z1-z0;
    if(!s.includes('X')) this.quad([x1,y0,z1],[0,0,-Z],[0,Y,0],mat,opt);
    if(!s.includes('x')) this.quad([x0,y0,z0],[0,0,Z],[0,Y,0],mat,opt);
    if(!s.includes('Y')) this.quad([x0,y1,z1],[X,0,0],[0,0,-Z],opt.top??mat,opt);
    if(!s.includes('y')) this.quad([x0,y0,z0],[X,0,0],[0,0,Z],opt.bottom??mat,opt);
    if(!s.includes('Z')) this.quad([x0,y0,z1],[X,0,0],[0,Y,0],mat,opt);
    if(!s.includes('z')) this.quad([x1,y0,z0],[-X,0,0],[0,Y,0],mat,opt);
    if(opt.solid) this.solid(a,b);
    return this;
  }
  tube(a,b,r,mat,seg=6,opt={}){ if(a[1]*b[1]<-1e-6){ const t=a[1]/(a[1]-b[1]),c=[a[0]+(b[0]-a[0])*t,0,a[2]+(b[2]-a[2])*t]; this.tube(a,c,r,mat,seg,opt); return this.tube(c,b,r,mat,seg,opt); } this.tubes.push({a,b,r,mat,seg,...opt}); return this; }
  solid(a,b,tag){ this.colliders.push({a,b,tag}); return this; }
  pane(o,u,v,opt={}){ this.glass.push({o,u,v,n:norm(cross(u,v)),...opt}); return this; }
  // wall slab with rectangular holes. axis 'x': plane x=pos, spans z; axis 'z': plane z=pos, spans x.
  // side0 is the face at pos (normal negative), side1 the face at pos+th.
  wall(axis,pos,th,a0,a1,y0,y1,holes,m0,m1,opt={}){
    const cut=(lo,hi,ks)=>[...new Set([lo,hi,...ks.filter(k=>k>lo+1e-6&&k<hi-1e-6)])].sort((p,q)=>p-q);
    const A=cut(a0,a1,holes.flatMap(h=>[h[0],h[1]]));
    const P=(a,y,t)=>axis==='z'?[a,y,pos+t]:[pos+t,y,a], dir=axis==='z'?[1,0,0]:[0,0,1];
    for(let i=0;i+1<A.length;i++){
      const p=A[i],q=A[i+1],hs=holes.filter(h=>h[0]<q-1e-6&&h[1]>p+1e-6).sort((s,t)=>s[2]-t[2]);
      let y=y0; const spans=[]; for(const h of hs){ if(h[2]>y+1e-6) spans.push([y,h[2]]); y=Math.max(y,h[3]); } if(y<y1-1e-6) spans.push([y,y1]);
      for(const [b,t] of spans){
        const w=q-p,h=t-b;
        if(m0!=null) axis==='z'?this.quad(P(q,b,0),mul(dir,-w),[0,h,0],m0,opt):this.quad(P(p,b,0),mul(dir,w),[0,h,0],m0,opt);
        if(m1!=null) axis==='z'?this.quad(P(p,b,th),mul(dir,w),[0,h,0],m1,opt):this.quad(P(q,b,th),mul(dir,-w),[0,h,0],m1,opt);
        this.solid(P(p,b,0),P(q,t,th),'wall');
      }
    }
    const rm=opt.reveal??m0??m1;
    for(const h of holes){ // reveals
      const [p,q,b,t]=h,d=axis==='z'?[0,0,th]:[th,0,0], D=mul(d,1);
      const f=(o,u,v)=>this.quad(o,u,v,rm,{...opt,small:1});
      if(axis==='z'){ f(P(p,b,th),mul(D,-1).map(x=>x),[0,t-b,0]); f(P(q,b,0),D,[0,t-b,0]);
        if(b>y0+1e-6) f(P(p,b,th),[q-p,0,0],mul(D,-1)); if(t<y1-1e-6) f(P(p,t,0),[q-p,0,0],D); }
      else { f(P(p,b,0),D,[0,t-b,0]); f(P(q,b,th),mul(D,-1),[0,t-b,0]);
        if(b>y0+1e-6) f(P(p,b,0),[0,0,q-p],D); if(t<y1-1e-6) f(P(q,t,0),[0,0,p-q],D); }
    }
    return this;
  }

  // lightmap layout: shelf packing, texel centres sit on the quad edges
  pack(size=1024,texel=.05){
    const items=[];
    for(const q of this.quads){ if(q.live||q.cast){ q.rects=[]; continue; }
      const d=q.texel||texel, U=len(q.u),W=Math.max(len(q.v),q.w?len(add(q.v,q.w)):0);
      q.lw=Math.max(2,Math.min(size-2,Math.ceil(U/d-1e-3)+1)); q.lh=Math.max(2,Math.min(size-2,Math.ceil(W/d-1e-3)+1)); 
      // a face that crosses the water gets its own light above and below, so the waterline stays razor sharp
      const ys=[q.o[1],q.o[1]+q.u[1],q.o[1]+q.v[1],q.o[1]+q.u[1]+q.v[1]+(q.w?q.w[1]:0)]; q.rects=(Math.min(...ys)<-.02&&Math.max(...ys)>.02&&Math.abs(q.v[1])>1e-3?[1,-1]:[0]).map(side=>({q,side,lw:q.lw,lh:q.lh})); items.push(...q.rects);
    }
    items.sort((a,b)=>b.lh-a.lh||b.lw-a.lw);
    let x=1,y=1,h=0; for(const q of items){ if(x+q.lw+1>size){ x=1; y+=h+1; h=0; } q.lx=x; q.ly=y; x+=q.lw+1; h=Math.max(h,q.lh); }
    this.lmW=size; this.lmH=y+h+1; return this;
  }
  // samples the bake must light: every texel, then every tube vertex
  bakeSamples(){
    const out=[],at=[];
    for(const q of this.quads) if(q.polys) for(const R of q.rects){ // only where there is wall; the rest of the rectangle is filled in from its neighbours
      const U=len(q.u),W=len(q.v),PP=q.polys.map(P=>P.map(([a,b])=>[a*U,b*W])),r=1.7*Math.max(U/(q.lw-1),W/(q.lh-1)); R.map=new Int32Array(q.lw*q.lh).fill(-1);
      for(let j=0;j<q.lh;j++) for(let i=0;i<q.lw;i++){ const c=nearest(PP,i/(q.lw-1)*U,j/(q.lh-1)*W,r); if(!c) continue; const p=[0,1,2].map(k=>q.o[k]+q.u[k]*c[0]/U+q.v[k]*c[1]/W+q.n[k]*.002); if(R.side&&p[1]*R.side<.008){ const t=(.008*R.side-p[1])/q.v[1]; for(let k=0;k<3;k++) p[k]+=q.v[k]*t; } R.map[j*q.lw+i]=at.length; out.push(...p,...q.n,0); at.push(1); } }
    for(const q of this.quads) if(!q.polys) for(const R of q.rects) for(let j=0;j<q.lh;j++) for(let i=0;i<q.lw;i++){
      let a=i/(q.lw-1),b=j/(q.lh-1); const U=len(q.u),W=len(q.v),eu=Math.min(.06,U*.2)/U,ew=Math.min(.06,W*.2)/W; // light is gathered a little inside the edges, which overlap their neighbours
      a=Math.min(1-eu,Math.max(eu,a)); b=Math.min(1-ew,Math.max(ew,b)); if(q.half&&a+b>1){const s=(a+b);a/=s;b/=s;} if(!i&&!j) R.off=at.length;
      const p=[0,1,2].map(k=>q.o[k]+q.u[k]*a+q.v[k]*b+(q.w?q.w[k]*a*b:0)+q.n[k]*.002);
      if(R.side&&p[1]*R.side<.008){ const vy=q.v[1]+(q.w?q.w[1]*a:0),t=(.008*R.side-p[1])/vy; for(let k=0;k<3;k++) p[k]+=q.v[k]*t; }
      out.push(...p,...q.n,q.outdoor?1:0); at.push(1);
    }
    const nq=at.length; for(const t of this.tubes) for(const v of this.tubeVerts(t)) out.push(...add(v.p,mul(v.n,.004)),...v.n,t.outdoor?1:0);
    return {data:new Float32Array(out),at,nq};
  }
  tubeVerts(t){
    const ax=norm(sub(t.b,t.a)), s=Math.abs(ax[1])>.9?[1,0,0]:[0,1,0], u=norm(cross(ax,s)), w=cross(ax,u), L=len(sub(t.b,t.a)), n=Math.max(1,Math.ceil(L/(t.step||.45))), vs=[];
    t.rings=n+1; const flat=t.flat||1;
    for(let k=0;k<=n;k++) for(let i=0;i<t.seg;i++){ const a=i/t.seg*Math.PI*2, d=add(mul(u,Math.cos(a)),mul(w,Math.sin(a)*flat)); vs.push({p:add(add(t.a,mul(sub(t.b,t.a),k/n)),mul(d,t.r)),n:norm(add(mul(u,Math.cos(a)),mul(w,Math.sin(a)/flat))),uv:[i/t.seg*t.r*6.28,k/n*L]}); }
    return vs;
  }
  // map, if given, is filled with where each triangle lies on its face: six numbers (three corners) and the face's index, -1 for what has no lightmap
  // lamps: null everything that shines, false all but the place's own tubes, true those alone
  bakeTris(map=null,lamps=null){
    const T=[],lit=q=>lamps===null||!!q.tube===lamps?q.emit:null; const tri=(a,b,c,m,em)=>T.push(...a,...b,...c,...(ALBEDO[m]),...(em||[0,0,0])), on=(q,...c)=>{ if(map){ map.uv.push(...c.flat()); map.q.push(q.rects?.length&&!q.live&&!q.cast?this.quads.indexOf(q,map.at):-1); } }; let qi=-1;
    for(const q of this.quads){ qi++; if(map) map.at=qi; if(q.nobake||q.cast&&q.half) continue; if(q.polys){ const U=len(q.u),W=len(q.v); for(const P of q.polys){ const S=swell(P,U,W,.004),L=S.map(([a,b])=>add(q.o,add(mul(q.u,a),mul(q.v,b)))); for(let k=1;k+1<L.length;k++) on(q,S[0],S[k],S[k+1]),tri(L[0],L[k],L[k+1],q.mat===1&&q.tint===.165?19:q.mat,lit(q)); } continue; } const a=q.o,b=add(a,q.u),d=add(a,q.v),c=add(add(b,q.v),q.w||[0,0,0]); if(q.half) on(q,[0,0],[1,0],[0,1]),tri(a,b,d,q.mat===1&&q.tint===.165?19:q.mat,lit(q)); else { on(q,[0,0],[1,0],[1,1]); on(q,[0,0],[1,1],[0,1]); tri(a,b,c,q.mat===1&&q.tint===.165?19:q.mat,lit(q)); tri(a,c,d,q.mat===1&&q.tint===.165?19:q.mat,lit(q)); } }
    for(const t of [...this.tubes,...(this.liveTubes||[])]){ if(t.r<.012) continue; const vs=this.tubeVerts(t),s=t.seg,k=(t.rings-1)*s; for(let i=0;i<s;i++){ const j=(i+1)%s; if(map){ map.uv.push(0,0,0,0,0,0,0,0,0,0,0,0); map.q.push(-1,-1); } tri(vs[i].p,vs[j].p,vs[k+j].p,t.mat); tri(vs[i].p,vs[k+j].p,vs[k+i].p,t.mat); } }
    return new Float32Array(T);
  }
  // render buffers, split exactly at the water plane so each half can be bent by refraction on its own
  build(vcol,maxEdge=.42,tube=null){
    // coarse sets hold each flat face in as few triangles as it needs; only refraction bends faces and needs the fine ones
    const vb=[],ia=[],ib=[],ca=[],cb=[],cast=[]; let nv=0,qi=-1; const F=[],QA=this.quadAt=[]; // floats: pos3 n3 uv2 lm2 col3 mat tint
    const push=(p,n,uv,lm,col,mat,tint)=>{ F.push(p[0],p[1],p[2],n[0],n[1],n[2],uv[0],uv[1],lm[0],lm[1],col[0],col[1],col[2],mat,tint); return nv++; };
    const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
    for(const fine of [true,false]) for(const q of this.quads){ if(++qi===this.quads.length) qi=0; if(q.live||q.hide||(!fine&&q.cast)) continue; QA.push(nv,qi); if(q.cast){ const L=(q.half?[[0,0],[1,0],[0,1]]:[[0,0],[1,0],[1,1],[0,1]]).map(([a,b])=>[0,1,2].map(k=>q.o[k]+q.u[k]*a+q.v[k]*b)); // cut at the water, where sunlight bends
        for(const s of [1,-1]){ const o=[]; for(let i=0;i<L.length;i++){ const a=L[i],b=L[(i+1)%L.length],p=a[1]*s,r=b[1]*s; if(p>=0) o.push(a); if((p>0&&r<0)||(p<0&&r>0)) o.push(lerp(a,b,p/(p-r)).map((v,k)=>k===1?0:v)); } if(o.length>2&&(s>0||o.some(v=>v[1]<-1e-6))){ const id=o.map(v=>push(s<0&&v[1]>-1e-6?[v[0],-1e-5,v[2]]:v,q.n,[0,0],[0,0],[0,0,0],0,0)); for(let k=1;k+1<id.length;k++) cast.push(id[0],id[k],id[k+1]); } } continue; }
      if(q.leaf) (this.leafAt??=[]).push([nv,q.leaf]); else if(this.leafAt?.length&&this.leafAt.at(-1)[1]) this.leafAt.push([nv,0]); const U=len(q.u),W=Math.max(len(q.v),q.w?len(add(q.v,q.w)):0),far=q.coarse||1, one=!fine&&!q.w&&!q.nf, nu=one?1:Math.max(1,Math.ceil(U/(maxEdge*far))),nw=one||q.half?1:Math.max(1,Math.ceil(W/(maxEdge*far)));
      const uo=q.uv||[0,0], tint=q.tint||0, mat=q.mat+(q.outdoor?64:0)+(q.way||q.face?.way?256:0)+(q.face?.ref&&q.face.ref(q.o[0],q.o[2])-q.face.f(q.o[0],q.o[2])>.5?512:0), eu=norm(q.u), sk=(q.v[0]*eu[0]+q.v[1]*eu[1]+q.v[2]*eu[2]);
      const at=(a,b)=>{ const p=[0,1,2].map(k=>q.o[k]+q.u[k]*a+q.v[k]*b+(q.w?q.w[k]*a*b:0)); return {p,uv:q.uvr?[q.uvr[0]+(q.uvr[2]-q.uvr[0])*a,q.uvr[1]+(q.uvr[3]-q.uvr[1])*b]:q.uvw?q.uvw(p):[uo[0]+a*U+b*sk,uo[1]+b*Math.sqrt(Math.max(0,W*W-sk*sk))],lm:[a,b]}; };
      const emit=(poly,below)=>{ const R=q.rects[below&&q.rects[1]?1:0]; const id=poly.map(v=>push(v.p,q.nf?q.nf(v.p):q.n,v.uv,[(R.lx+.5+v.lm[0]*(q.lw-1))/this.lmW,(R.ly+.5+v.lm[1]*(q.lh-1))/this.lmH],[0,0,0],R.dark&&(mat&255)<64?mat+128:mat,tint)); const I=fine?(below?ib:ia):(below?cb:ca); for(let k=1;k+1<id.length;k++) I.push(id[0],id[k],id[k+1]); };
      const clip=(poly,sgn)=>{ const o=[]; for(let i=0;i<poly.length;i++){ const a=poly[i],b=poly[(i+1)%poly.length],da=a.p[1]*sgn,db=b.p[1]*sgn; if(da>=0)o.push(a); if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db);o.push({p:lerp(a.p,b.p,t),uv:lerp(a.uv,b.uv,t),lm:lerp(a.lm,b.lm,t)});} } return o; };
      if(q.polys){ const cut=(P,k,s,c)=>{ const o=[]; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length],p=(a[k]-c)*s,r=(b[k]-c)*s; if(p<=0)o.push(a); if((p<0&&r>0)||(p>0&&r<0)){ const t=p/(p-r),v=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; v[k]=c; o.push(v); } } return o; };
        for(const P0 of q.polys){ const P=swell(P0,U,W,.0035); let a0=9,a1=-9,b0=9,b1=-9; for(const [a,b] of P){ a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b); }
          const i0=Math.max(0,Math.floor(a0*nu)),i1=Math.min(nu-1,Math.floor(a1*nu)),j0=Math.max(0,Math.floor(b0*nw)),j1=Math.min(nw-1,Math.floor(b1*nw));
          for(let i=i0;i<=i1;i++){ let A=P; if(i>i0) A=cut(A,0,-1,i/nu); if(i<i1) A=cut(A,0,1,(i+1)/nu); if(A.length<3) continue; for(let j=j0;j<=j1;j++){ let B=A; if(j>j0) B=cut(B,1,-1,j/nw); if(j<j1) B=cut(B,1,1,(j+1)/nw); if(B.length<3) continue; const poly=B.map(([a,b])=>at(a,b)),ys=poly.map(v=>v.p[1]),mn=Math.min(...ys),mx=Math.max(...ys); if(mn>=-1e-5) emit(poly,false); else if(mx<=1e-5) emit(poly,true); else { emit(clip(poly,1),false); emit(clip(poly,-1),true); } } } } continue; }
      for(let j=0;j<nw;j++)for(let i=0;i<nu;i++){
        if(q.half&&nu>1){} const a0=i/nu,a1=(i+1)/nu,b0=j/nw,b1=(j+1)/nw;
        const poly=q.half?[at(0,0),at(1,0),at(0,1)]:[at(a0,b0),at(a1,b0),at(a1,b1),at(a0,b1)];
        const ys=poly.map(v=>v.p[1]),mn=Math.min(...ys),mx=Math.max(...ys);
        if(mn>=-1e-5) emit(poly,false); else if(mx<=1e-5) emit(poly,true); else { emit(clip(poly,1),false); emit(clip(poly,-1),true); }
        if(q.half) { i=nu; j=nw; }
      }
    }
    let vi=0; this.leafAt?.push([nv,0]); QA.push(nv,-1); for(const t of this.tubes){ const vs=this.tubeVerts(t),s=t.seg,base=nv; for(const v of vs){ const c=vcol?[vcol[vi],vcol[vi+1],vcol[vi+2]]:[.3,.3,.3],l=tube?tube(vi/3):0; vi+=3; push(v.p,v.n,v.uv,[-1,l],c,t.mat+(t.outdoor?64:0),t.tint||0); }
      for(let k=0;k+1<t.rings;k++) for(let i=0;i<s;i++){ const j=(i+1)%s,a=base+k*s+i,b=base+k*s+j,c=a+s,d=b+s; const y0=Math.min(vs[k*s].p[1],vs[(k+1)*s].p[1]),y1=Math.max(vs[k*s].p[1],vs[(k+1)*s].p[1]); const tr=[a,b,d,a,d,c]; if(y0+y1>=0){ ia.push(...tr); ca.push(...tr); } else { ib.push(...tr); cb.push(...tr); } } }
    return {verts:new Float32Array(F),stride:15,above:new Uint32Array(ia),below:new Uint32Array(ib),aboveC:new Uint32Array(ca),belowC:new Uint32Array(cb),cast:new Uint32Array(cast),nv};
  }
  buildLoose(maxEdge=.36){
    for(const q of this.quads){ q.rects=[{lx:0,ly:0}]; q.lw=q.lh=2; } this.lmW=this.lmH=1; const flat=this.quads.map(q=>q.live), y=this.build(null,maxEdge), v=y.verts, sd=y.stride; this.quads.forEach((q,i)=>q.live=flat[i]);
    for(let i=0;i<v.length;i+=sd){ v[i+8]=-1; v[i+9]=0; const n=v[i+4],k=n>0?.78+.27*n:.78+.36*n; v[i+10]=v[i+11]=v[i+12]=k; }
    const all=new Uint32Array(y.above.length+y.below.length); all.set(y.above); all.set(y.below,y.above.length); return {verts:v,stride:sd,index:all};
  }
}
