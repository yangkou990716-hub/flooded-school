// Draws less of the library, without changing what is seen. Forty thousand faces, most of them books, are too many for a small graphics chip.
// split() cuts the place into small pieces, each facing one way. thin() then answers the renderer, pass by pass, with only those pieces that can matter:
// not the ones that face away, not the ones behind a whole row of shelves, and of the far ones not the sides and top edges of books.
// The shadows are still drawn from everything.
export const DETAIL=.0019; // added to a tint: this face is only for looking at close up
const far=1e9, isDetail=t=>Math.abs(t*100%1-.19)<.02;
// q: {ix, parts} as prep.js hands it over. The triangles stay the same ones, in another order
export async function split(q,v,rest,sd=15){ const ix=q.ix,n=ix.length/3,key=new Int32Array(n),at=new Map(),L=[];
  for(let t=0;t<n;t++){ if(t%12000===11999) await rest(); const a=ix[t*3]*sd,b=ix[t*3+1]*sd,c=ix[t*3+2]*sd; let lo0=v[a],hi0=lo0,lo1=v[a+1],hi1=lo1,lo2=v[a+2],hi2=lo2; for(const p of [b,c]){ const x=v[p],y=v[p+1],z=v[p+2]; if(x<lo0) lo0=x; else if(x>hi0) hi0=x; if(y<lo1) lo1=y; else if(y>hi1) hi1=y; if(z<lo2) lo2=z; else if(z>hi2) hi2=z; }
    const nx=v[a+3],ny=v[a+4],nz=v[a+5],flat=nx===v[b+3]&&ny===v[b+4]&&nz===v[b+5]&&nx===v[c+3]&&nz===v[c+5],k=!flat?6:nx>.9999?0:nx<-.9999?1:ny>.9999?2:ny<-.9999?3:nz>.9999?4:nz<-.9999?5:6;
    const x=(v[a]+v[b]+v[c])/3,y=(v[a+1]+v[b+1]+v[c+1])/3,z=(v[a+2]+v[b+2]+v[c+2])/3,long=Math.max(hi0-lo0,hi1-lo1,hi2-lo2)>3.1; const cell=long?`L${Math.floor(x/4)},${Math.floor(z/6)},${y<0?0:y<4.05?1:2},${k}`:`${Math.floor(x/2.6)},${Math.floor(z/3.2)},${y<0?0:y<2.05?1:y<4.05?2:3},${k}`;
    let i=at.get(cell); if(i===undefined){ i=L.length; at.set(cell,i); L.push({k,n:0,base:0,off:0,c:[0,0,0,0,0],lo:[far,far,far],hi:[-far,-far,-far]}); } const p=L[i],d=isDetail(v[a+14]); key[t]=i*5+(d?1+((ix[t*3]*2654435761>>>7)&3):0); p.n++; p.c[key[t]-i*5]++; if(!d) p.base++; if(lo0<p.lo[0]) p.lo[0]=lo0; if(lo1<p.lo[1]) p.lo[1]=lo1; if(lo2<p.lo[2]) p.lo[2]=lo2; if(hi0>p.hi[0]) p.hi[0]=hi0; if(hi1>p.hi[1]) p.hi[1]=hi1; if(hi2>p.hi[2]) p.hi[2]=hi2; }
  await rest(); const out=new Uint32Array(ix.length),pos=new Int32Array(L.length*5); let o=0; L.forEach((p,i)=>{ p.off=o*12; for(let j=0;j<5;j++){ pos[i*5+j]=o; o+=p.c[j]; } p.n*=3; p.base*=3; delete p.c; }); for(let t=0;t<n;t++){ const w=pos[key[t]]++*3; out[w]=ix[t*3]; out[w+1]=ix[t*3+1]; out[w+2]=ix[t*3+2]; } return {ix:out,parts:L}; }
// walls: [x0,y0,z0,x1,y1,z1] of what nobody can see through. on(): is this the picture that is being made ready for the eye (and not a mirror's)?
export function thin(R,A,walls){ const G=R.G,use=G.use; let S=null,turn=0; // S: the pass being drawn, null while it is the sun's map
  G.use=(P,v)=>{ if(v){ if(v.uLM!==undefined&&v.uLM===A.lm) { S={mode:v.uMode,e:v.uEye}; turn++; } else if(v.uMir!==undefined) S=null; } use(P,v); };
  const EPS=.999, hid=(w,e,lo,hi)=>{ for(let c=0;c<8;c++){ let t0=0,t1=EPS; for(let i=0;i<3;i++){ const p=c>>i&1?hi[i]:lo[i],d=p-e[i],a=w[i],b=w[i+3]; if(Math.abs(d)<1e-9){ if(e[i]<a||e[i]>b) return false; continue; } let s=(a-e[i])/d,r=(b-e[i])/d; if(s>r){ const q=s; s=r; r=q; } if(s>t0) t0=s; if(r<t1) t1=r; if(t0>t1) return false; } } return true; };
  const pick=(all)=>{ const {mode,e}=S,lv=A.lv||0,ey=e[1]+lv,wet=ey<lv,E=[e[0],mode===2?2*lv-ey:ey,e[2]],O=[],W=walls.map(w=>mode===2?wet?[w[0],w[1],w[2],w[3],Math.min(w[4],lv),w[5]]:[w[0],Math.max(w[1],lv),w[2],w[3],w[4],w[5]]:w).filter(w=>w[4]>w[1]&&!(E[0]>w[0]&&E[0]<w[3]&&E[1]>w[1]&&E[1]<w[4]&&E[2]>w[2]&&E[2]<w[5]));
    for(const p of all){ const {k,lo,hi}=p; if(k<6){ const i=k>>1; if(i===1&&mode===1){ if((k===3)!==wet) continue; } else if(k&1?E[i]>=hi[i]:E[i]<=lo[i]) continue; }
      let d=0; for(let i=0;i<3;i++){ const q=Math.max(lo[i]-E[i],E[i]-hi[i],0); d+=q*q; } d=Math.sqrt(d); let n=p.n; if(p.base<n){ const f=(thin.none-d)/(thin.none-thin.all); n=f>=1?n:f<=0?p.base:p.base+Math.floor((n-p.base)/6*f)*6; if(!n) continue; }
      if(d>.6){ let l=lo,h=hi; if(mode===1){ l=[lo[0],Math.min(lo[1],lv),lo[2]]; h=[hi[0],Math.max(hi[1],lv),hi[2]]; } let out=false; for(const w of W) if(hid(w,E,l,h)){ out=true; break; } if(out) continue; }
      p.v.n=n; p.v.d=d; O.push(p.v); } return O.sort((a,b)=>a.d-b.d); };
  for(const name of ['above','below','aboveC','belowC']){ const M=A[name],all=M.parts; for(const p of all) p.v={off:p.off,n:p.n,lo:p.lo,hi:p.hi,sh:p.sh}; let was=-1,list=all; Object.defineProperty(M,'parts',{configurable:true,get:()=>{ if(!S) return all; if(was!==turn){ was=turn; list=pick(all); } return list; }}); } }
thin.all=3.2; thin.none=7; // up to here everything, from here on only what counts; in between a few less with every step
