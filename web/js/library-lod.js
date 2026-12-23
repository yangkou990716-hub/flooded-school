// Draws less of the library, without changing what is seen. Forty thousand faces, most of them books, are too many for a small graphics chip.
// split() cuts the place into small pieces, each facing one way. choose() picks, for one picture, those that can matter: not the ones that face away, not the ones
// behind a whole row of shelves, and of the far ones not the sides and top edges of books. thin() hands them to the renderer as one list of triangles, nearest first.
// The shadows are still drawn from everything.
import {VS,FS} from './shaders.js';
export const DETAIL=.0019; // added to a tint: this face is only for looking at close up
export const LOD={all:3.2,none:7,back:5}; // nearer than all metres every detail is drawn, farther than none metres no detail, in between fewer and fewer. back: see choose()
const far=1e9, isDetail=t=>Math.abs(t*100%1-.19)<.02;
// q: {ix, parts} as prep.js hands it over; it is left as it is. A door leaf that can stand open stays a piece of its own
export async function split(q,v,rest,sd=15){ const {ix}=q,n=ix.length/3,key=new Int32Array(n),at=new Map(),L=[];
  for(const from of q.parts) for(let t=from.off/12,e=t+from.n/3;t<e;t++){ if(t%12000===11999) await rest(); const a=ix[t*3]*sd,b=ix[t*3+1]*sd,c=ix[t*3+2]*sd; let lo0=v[a],hi0=lo0,lo1=v[a+1],hi1=lo1,lo2=v[a+2],hi2=lo2; for(const p of [b,c]){ const x=v[p],y=v[p+1],z=v[p+2]; if(x<lo0) lo0=x; else if(x>hi0) hi0=x; if(y<lo1) lo1=y; else if(y>hi1) hi1=y; if(z<lo2) lo2=z; else if(z>hi2) hi2=z; }
    const nx=v[a+3],ny=v[a+4],nz=v[a+5],flat=nx===v[b+3]&&ny===v[b+4]&&nz===v[b+5]&&nx===v[c+3]&&nz===v[c+5],k=!flat?6:nx>.9999?0:nx<-.9999?1:ny>.9999?2:ny<-.9999?3:nz>.9999?4:nz<-.9999?5:6;
    const x=(v[a]+v[b]+v[c])/3,y=(v[a+1]+v[b+1]+v[c+1])/3,z=(v[a+2]+v[b+2]+v[c+2])/3,long=Math.max(hi0-lo0,hi1-lo1,hi2-lo2)>3.1,h=y<0?0:lo1<.2?1:y<2.05?2:y<4.05?3:4,dark=v[a+13]&192?1:0; const cell=(long?`L${Math.floor(x/4)},${Math.floor(z/6)}`:`${Math.floor(x/2.6)},${Math.floor(z/3.2)}`)+`,${h},${k},${from.leaf||0},${dark}`;
    let i=at.get(cell); if(i===undefined){ i=L.length; at.set(cell,i); L.push({k,long,dark,leaf:from.leaf||0,n:0,base:0,off:0,c:[0,0,0,0,0],lo:[far,far,far],hi:[-far,-far,-far]}); } const p=L[i],j=isDetail(v[a+14])?1+((ix[t*3]*2654435761>>>7)&3):0; key[t]=i*5+j; p.n+=3; p.c[j]+=3; if(!j) p.base+=3; if(lo0<p.lo[0]) p.lo[0]=lo0; if(lo1<p.lo[1]) p.lo[1]=lo1; if(lo2<p.lo[2]) p.lo[2]=lo2; if(hi0>p.hi[0]) p.hi[0]=hi0; if(hi1>p.hi[1]) p.hi[1]=hi1; if(hi2>p.hi[2]) p.hi[2]=hi2; }
  await rest(); const out=new Uint32Array(ix.length),pos=new Int32Array(L.length*5); let o=0; L.forEach((p,i)=>{ p.off=o; for(let j=0;j<5;j++){ pos[i*5+j]=o; o+=p.c[j]; } delete p.c; }); for(let t=0;t<n;t++){ const w=pos[key[t]]; pos[key[t]]+=3; out[w]=ix[t*3]; out[w+1]=ix[t*3+1]; out[w+2]=ix[t*3+2]; } return {ix:out,parts:L}; }
// From under the water a line of sight climbs steeply to the surface and goes on flatter from there, above the straight line. So then only a wall counts that reaches from the depth of the eye
// to the top of the box, and only by where it stands.
// is the box lo..hi, seen from e, wholly behind the slab w: does the line to each of its corners go through it?
const hid=(w,e,lo,hi)=>{ for(let c=0;c<8;c++){ let t0=0,t1=.999; for(let i=0;i<3;i++){ const p=c>>i&1?hi[i]:lo[i],d=p-e[i],a=w[i],b=w[i+3]; if(d<1e-9&&d>-1e-9){ if(e[i]<a||e[i]>b) return false; continue; } let s=(a-e[i])/d,r=(b-e[i])/d; if(s>r){ const q=s; s=r; r=q; } if(s>t0) t0=s; if(r<t1) t1=r; if(t0>t1) return false; } } return true; };
const lo=[0,0,0],hi=[0,0,0],V=new Float64Array(20);
// water bends a line of sight down or up, never sideways. So through the water only what lies outside the two upright planes beside the view can be left out: [nx,nz,nx,nz], or null where the view is too steep
const beside=()=>{ const R=[],f=[V[0]+V[4],V[1]+V[5],V[2]+V[6]]; let c=0,s=0; for(const i of [0,4]) for(const j of [8,12]){ let x=V[i+1]*V[j+2]-V[i+2]*V[j+1],y=V[i+2]*V[j]-V[i]*V[j+2],z=V[i]*V[j+1]-V[i+1]*V[j]; if(x*f[0]+y*f[1]+z*f[2]<0){ x=-x; y=-y; z=-z; } const l=Math.hypot(x,z); if(l<.35*Math.hypot(x,y,z)) return null; R.push([x/l,z/l]); c+=x/l; s+=z/l; }
  const L=Math.hypot(c,s); if(L<1.2) return null; c/=L; s/=L; const m=Math.min(...R.map(r=>r[0]*c+r[1]*s)); if(m<.05) return null; const a=Math.acos(m)+.06; if(a>1.45) return null; const C=Math.cos(a),D=Math.sin(a); return [s*C-c*D,-c*C-s*D,-s*C-c*D,c*C-s*D].map(v=>-v); };
// parts: from split(). walls: [x0,y0,z0,x1,y1,z1] of what nobody can see through. mode 0 straight, 1 through the water, 2 mirrored in it. eye and its matrix vp as the renderer has them,
// lv how much the water has risen, ajar the leaves that stand open. Gives back the chosen pieces, nearest first, with p.m the number of indices to draw of each
export function choose(parts,walls,mode,eye,vp,lv=0,ajar=null){ const ey=eye[1]+lv,wet=ey<lv,E=[eye[0],mode===2?2*lv-ey:ey,eye[2]],O=[],W=[];
  for(const w of walls){ const y0=mode===2&&!wet?Math.max(w[1],lv):w[1],y1=mode===2&&wet?Math.min(w[4],lv):w[4]; if(y1<=y0||E[0]>w[0]&&E[0]<w[3]&&E[1]>y0&&E[1]<y1&&E[2]>w[2]&&E[2]<w[5]) continue; if(mode===1&&wet){ if(w[1]<=E[1]) W.push([w[0],-far,w[2],w[3],far,w[5],w[4]]); } else W.push([w[0],y0,w[2],w[3],y1,w[5],far]); }
  for(let i=0;i<5;i++){ const r=i>>1,s=i&1?-1:1; for(let k=0;k<4;k++) V[i*4+k]=vp[k*4+3]+s*vp[k*4+r]; } // the sides of the view
  const N=mode===1?beside():null;
  next: for(const p of parts){ const {k}=p,a=p.lo,b=p.hi; if(k<6){ const i=k>>1; if(i===1&&mode===1){ if((k===3)!==wet) continue; } else if(k&1?E[i]>=b[i]:E[i]<=a[i]) continue; } if(p.leaf&&ajar?.has(p.leaf)) continue;
    if(N){ const x0=a[0]-E[0],x1=b[0]-E[0],z0=a[2]-E[2],z1=b[2]-E[2]; if(N[0]*(N[0]>0?x1:x0)+N[1]*(N[1]>0?z1:z0)<=0||N[2]*(N[2]>0?x1:x0)+N[3]*(N[3]>0?z1:z0)<=0) continue; }
    else if(mode!==1){ const y0=mode===2?lv-b[1]:a[1]-lv,y1=mode===2?lv-a[1]:b[1]-lv; for(let i=0;i<20;i+=4) if(V[i]*(V[i]>0?b[0]:a[0])+V[i+1]*(V[i+1]>0?y1:y0)+V[i+2]*(V[i+2]>0?b[2]:a[2])+V[i+3]<-.05) continue next; }
    let d=0,c=0; for(let i=0;i<3;i++){ const q=Math.max(a[i]-E[i],E[i]-b[i],0),m=(a[i]+b[i])*.5-E[i]; d+=q*q; c+=m*m; } d=Math.sqrt(d); let n=p.n; if(p.base<n){ const f=(LOD.none-d)/(LOD.none-LOD.all); n=f>=1?n:f<=0?p.base:p.base+Math.floor((n-p.base)/6*f)*6; if(!n) continue; }
    if(d>.6){ let l=a,h=b; if(mode===1){ l=lo; h=hi; for(let i=0;i<3;i++){ lo[i]=a[i]; hi[i]=b[i]; } if(lo[1]>lv) lo[1]=lv; if(hi[1]<lv) hi[1]=lv; } for(const w of W) if(h[1]<=w[6]&&hid(w,E,l,h)) continue next; }
    p.m=n; p.d=p.long?d+LOD.back:Math.sqrt(c); O.push(p); } // the large faces are mostly what stands behind everything else, so they come later
  return O.sort((a,b)=>a.d-b.d); }
// The sun is the dearest part of the wall shader, even for a wall that is told to skip it: it takes up more than half of the time. The bake has marked what the sun never reaches (material
// +128), so those walls are drawn with a copy of the program that has no sun in it, and look exactly the same. The copy is compiled in the background: until it is ready, or where that
// cannot be done without a halt, the usual program draws everything
function sunless(G){ const gl=G.gl,par=gl.getExtension('KHR_parallel_shader_compile'),fs=FS.replace(/if\(!outd&&!shade\)\{L\+=sunlight\(\w+,N\);\}/,''); if(!par||fs===FS) return ()=>null; const p=gl.createProgram(); for(const [t,c] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){ const h=gl.createShader(t); gl.shaderSource(h,c); gl.compileShader(h); gl.attachShader(p,h); } gl.linkProgram(p); let P=null,bad=false;
  return like=>{ if(P||bad||!gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR)) return P; if(!gl.getProgramParameter(p,gl.LINK_STATUS)){ bad=true; return null; } const u={}; gl.useProgram(p); // its textures sit where those of the usual program do, so that changing over costs nothing
    for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){ const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]',''),l=gl.getUniformLocation(p,a.name),unit=like.u[k]?.unit; u[k]={l,t:a.type,n:a.size,unit}; if(unit!==undefined) gl.uniform1i(l,unit); } return P={p,u}; }; }
// lists: what split() made of above, below, aboveC and belowC
export function thin(R,A,walls,lists){ const G=R.G,gl=G.gl,use=G.use,buf=new Uint32Array(Math.max(...Object.values(lists).map(q=>q.ix.length))),EL=gl.ELEMENT_ARRAY_BUFFER,noSun=sunless(G),usual=new Map(); let S=null,Q=null,turn=0; // S: the picture being drawn, Q its program; S is null while it is the sun's map
  G.use=(P,v)=>{ if(v){ if(v.uMode!==undefined&&v.uLM===A.lm){ S=v; Q=P; turn++; } else if(v.uMir!==undefined) S=null; } use(P,v); };
  const plain=P=>{ if(!usual.has(P)) usual.set(P,gl.getAttachedShaders(P.p).some(h=>gl.getShaderSource(h)===FS)); return usual.get(P); };
  for(const name in lists){ const M=A[name],all=M.parts,{ix,parts}=lists[name],up=name[0]==='a',B={}; gl.bindVertexArray(M.v); const whole=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindVertexArray(null); let was=-1,now=null;
    const part=()=>({off:0,n:0,lo:[-far,-far,-far],hi:[far,far,far]});
    const fill=()=>{ const {uMode:mode,uEye:e,uVP:vp}=S,lv=A.lv||0,ajar=A.ajar||null; let b=B[mode]; if(b) gl.bindBuffer(EL,b.e); else { b=B[mode]={e:gl.createBuffer(),at:new Float64Array(20),who:'',dark:part(),lit:part(),dry:part(),cut:part()}; gl.bindBuffer(EL,b.e); gl.bufferData(EL,ix.length*4,gl.DYNAMIC_DRAW); }
      const at=b.at,who=ajar?.size?[...ajar.keys()].join():''; let same=at[19]===lv+1&&who===b.who; for(let i=0;i<19&&same;i++) same=at[i]===(i<3?e[i]:vp[i-3]); if(same) return b; for(let i=0;i<19;i++) at[i]=i<3?e[i]:vp[i-3]; at[19]=lv+1; b.who=who;
      // where the water has risen, the renderer cuts what crosses its new level and draws that in a second go, with another program. It tells the two apart by how low they reach
      const L=choose(parts,walls,mode,e,vp,lv,ajar),wet=lv>0&&up; let n=0; const put=(q,want)=>{ q.off=n*4; for(const p of L) if(want(p)){ buf.set(ix.subarray(p.off,p.off+p.m),n); n+=p.m; } q.n=n-q.off/4; }; put(b.dark,p=>p.dark&&!(wet&&p.lo[1]<lv)); put(b.lit,p=>!p.dark&&!(wet&&p.lo[1]<lv)); put(b.cut,p=>wet&&p.lo[1]<lv);
      b.dry.off=b.dark.off; b.dry.n=b.dark.n+b.lit.n; b.lit.lo[1]=b.dry.lo[1]=wet?lv:-far; if(n) gl.bufferSubData(EL,0,buf,0,n); return b; };
    const draw=()=>{ const b=fill(),N=b.dark.n&&plain(Q)?noSun(Q):null; if(N){ use(N,S); gl.drawElements(gl.TRIANGLES,b.dark.n,gl.UNSIGNED_INT,b.dark.off); R.stats.tris+=b.dark.n/3; gl.useProgram(Q.p); G.cur=Q; } return [N?b.lit:b.dry,b.cut].filter(q=>q.n); };
    Object.defineProperty(M,'parts',{configurable:true,get:()=>{ if(!S){ gl.bindBuffer(EL,whole); return all; } if(was!==turn){ was=turn; now=draw(); } return now; }}); } }
