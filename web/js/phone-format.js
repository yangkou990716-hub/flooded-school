// How the phone's small copies of the baked light are written down and read again. tools/phone/pack.mjs writes them, phone-prep.js reads them; both use this file, so they cannot disagree.
// The light itself is the baked one. It is kept at half as many points a metre, as steps of brightness (SY to a doubling) and of hue (SC), and every number as what it differs from what its neighbours lead one to expect.
export const DAY=0x31595044, NIGHT=0x31474e44, SY=40, SC=28, WIDE=1024; // WIDE: how wide the new light map is
const MAGIC=0x54434552; // as in prep.js: what follows is where each patch lies
export const half=v=>Math.max(2,Math.ceil((v-1)/2)+1);
// where the patches go: shelf after shelf, the tallest first, as in geom.js. s: [w,h] of each. Gives back [x,y] of each, and how high it all is
export function shelves(s){ const n=s.length,L=[...Array(n).keys()].sort((a,b)=>s[b][1]-s[a][1]||s[b][0]-s[a][0]||a-b),at=new Array(n); let x=1,y=1,h=0; for(const i of L){ const [w,t]=s[i]; if(x+w+1>WIDE){ x=1; y+=h+1; h=0; } at[i]=[x,y]; x+=w+1; h=Math.max(h,t); } return {at,H:y+h+1}; }
// what the neighbours lead one to expect: left, above, and the one above left
const guess=(l,u,q)=>q>=(l>u?l:u)?(l<u?l:u):q<=(l<u?l:u)?(l>u?l:u):l+u-q;
const zig=v=>v>=0?v*2:-v*2-1, zag=z=>z&1?-(z+1>>1):z>>1;
// ---- writing (only the tool does)
export class Pen{ constructor(){ this.L=[]; } put(a){ this.L.push(new Uint8Array(a.buffer?a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength):Uint8Array.from(a).buffer)); return this; } done(){ const n=this.L.reduce((a,b)=>a+b.length,0),u=new Uint8Array(n); let o=0; for(const b of this.L){ u.set(b,o); o+=b.length; } return u; }
  // whole numbers that lie in patches (s: their sizes) or, without s, in one row
  wide(v,s=null){ const n=v.length,lo=new Uint8Array(n),hi=new Uint8Array(n); walk(v,s,(i,p)=>{ const z=zig(v[i]-p); lo[i]=z&255; hi[i]=z>>8; if(z>65535) throw new Error('too far apart'); }); return this.put(lo).put(hi); }
  // the same for bytes
  bytes(v,s=null){ const o=new Uint8Array(v.length); walk(v,s,(i,p)=>{ o[i]=v[i]-p&255; }); return this.put(o); } }
function walk(v,s,f){ if(!s){ let p=0; for(let i=0;i<v.length;i++){ f(i,p); p=v[i]; } return; } let o=0,first=0; for(const [w,h] of s){ for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=o+y*w+x; f(i,x&&y?guess(v[i-1],v[i-w],v[i-w-1]):x?v[i-1]:y?v[i-w]:first); } first=v[o]; o+=w*h; } }
export const steps=(r,g,b)=>{ const L=v=>Math.log2(Math.max(v,2**-15)),k=L(g); return [Math.round(k*SY),Math.round((L(r)-k)*SC),Math.round((L(b)-k)*SC)]; };
// ---- reading
export class Reader{ constructor(u){ this.u=u; this.o=0; } take(n){ const r=this.u.subarray(this.o,this.o+n); if(r.length!==n) throw new Error('cut short'); this.o+=n; return r; } u32(n){ return new Uint32Array(this.u.slice(this.o,this.o+=n*4).buffer); } f32(n){ return new Float32Array(this.u.slice(this.o,this.o+=n*4).buffer); }
  wide(n,s=null){ const lo=this.take(n),hi=this.take(n),v=new Int32Array(n); if(!s){ let p=0; for(let i=0;i<n;i++) v[i]=p+=zag(lo[i]|hi[i]<<8); return v; }
    let o=0,first=0; for(let k=0;k<s.length;k+=2){ const w=s[k],h=s[k+1]; let i=o,p=first; v[i]=p+=zag(lo[i]|hi[i]<<8); first=p; for(let x=1;x<w;x++){ i++; v[i]=p+=zag(lo[i]|hi[i]<<8); } for(let y=1;y<h;y++){ i=o+y*w; let q=v[i-w]; p=v[i]=q+zag(lo[i]|hi[i]<<8); for(let x=1;x<w;x++){ i++; const a=v[i-w]; p=v[i]=guess(p,a,q)+zag(lo[i]|hi[i]<<8); q=a; } } o+=w*h; } return v; }
  bytes(n,s=null){ const b=this.take(n),v=new Uint8Array(n); if(!s){ let p=0; for(let i=0;i<n;i++) v[i]=p=p+b[i]&255; return v; }
    let o=0,first=0; for(let k=0;k<s.length;k+=2){ const w=s[k],h=s[k+1]; let i=o,p=first; v[i]=p=p+b[i]&255; first=p; for(let x=1;x<w;x++){ i++; v[i]=p=p+b[i]&255; } for(let y=1;y<h;y++){ i=o+y*w; let q=v[i-w]; p=v[i]=q+b[i]&255; for(let x=1;x<w;x++){ i++; const a=v[i-w]; p=v[i]=guess(p,a,q)+b[i]&255; q=a; } } o+=w*h; } return v; } }
// three step numbers back to one number of the graphics chip's own (RGB9_E5)
const TY=Float64Array.from({length:SY*32},(_,i)=>2**((i-SY*20)/SY)),TC=Float64Array.from({length:SC*48},(_,i)=>2**((i-SC*24)/SC));
export function colours(y,r,b){ const n=y.length,o=new Uint32Array(n),NY=TY.length-1,NC=TC.length-1; for(let i=0;i<n;i++){ const g=TY[Math.min(NY,Math.max(0,y[i]+SY*20))],R=g*TC[Math.min(NC,Math.max(0,r[i]+SC*24))],B=g*TC[Math.min(NC,Math.max(0,b[i]+SC*24))],m=R>g?R>B?R:B:g>B?g:B; let e=Math.max(-15,Math.ceil(Math.log2(m)*(1+1e-12))),k=2**(9-e); if(m*k>=511.5){ e++; k*=.5; } o[i]=(e+15<<27|Math.round(B*k)<<18|Math.round(g*k)<<9|Math.round(R*k))>>>0; } return o; }
// lays the patches out in one picture, each with a rim of its own edge. c: numbers for every point
export const spread=(v,s,at,H,c=1)=>{ const W=WIDE,o=new v.constructor(W*H*c); let from=0; for(let k=0,q=0;k<s.length;k+=2,q++){ const w=s[k],h=s[k+1],[X,Y]=at[q]; for(let y=-1;y<=h;y++){ const a=Y+y; if(a<0||a>=H) continue; const row=(from+(y<0?0:y>=h?h-1:y)*w)*c,to=(a*W+X)*c; if(X>0) for(let j=0;j<c;j++) o[to-c+j]=v[row+j]; o.set(v.subarray(row,row+w*c),to); if(X+w<W) for(let j=0;j<c;j++) o[to+w*c+j]=v[row+(w-1)*c+j]; } from+=w*h; } return o; };
// the day of one place, made into what prep.js reads: see tools/bake.mjs for its shape. sizes: kept for the night, which lies in the same patches
export function day(u){ const R=new Reader(u),[magic,nt,gx,gy,gz,nr,nf,own]=R.u32(8); if(magic!==DAY) throw new Error('not a day'); const f=R.f32(4),np=gx*gy*gz,a=R.take(nr),b=R.take(nr),c=R.take(nr),d=R.take(nr),s=new Uint16Array(nr*2),S=[]; let N=0; for(let i=0;i<nr;i++){ const w=a[i]|b[i]<<8,h=c[i]|d[i]<<8; s[i*2]=w; s[i*2+1]=h; S.push([w,h]); N+=w*h; }
  const {at,H}=shelves(S),W=WIDE,lm=spread(colours(R.wide(N,s),R.wide(N,s),R.wide(N,s)),s,at,H),ll=own?spread(R.bytes(N,s),s,at,H):null,tv=colours(R.wide(nt),R.wide(nt),R.wide(nt)),tl=own?R.bytes(nt):null,pr=colours(R.wide(np),R.wide(np),R.wide(np)),pl=own?R.bytes(np):null,fl=R.take(nf);
  const size=40+W*H*4+nt*4+np*4+nf+(own?W*H+nt+np:0),pad=0,out=new Uint8Array(size+pad+nr*8+8),dv=new DataView(out.buffer); [W,H,nt,gx,gy,gz].forEach((v,i)=>dv.setUint32(i*4,v,true)); f.forEach((v,i)=>dv.setFloat32(24+i*4,v,true)); let o=40; const put=x=>{ out.set(new Uint8Array(x.buffer,x.byteOffset,x.byteLength),o); o+=x.byteLength; };
  put(lm); put(tv); put(pr); put(fl); if(own){ put(ll); put(tl); put(pl); } for(let i=0;i<nr;i++){ dv.setUint16(o,at[i][0],true); dv.setUint16(o+2,at[i][1],true); dv.setUint16(o+4,s[i*2],true); dv.setUint16(o+6,s[i*2+1],true); o+=8; } dv.setUint32(o,nr,true); dv.setUint32(o+4,MAGIC,true); return {buf:out.buffer,layout:{s,at,H,N}}; }
// the night of the same place. Gives back what prep.js, night() has in hand before it goes on to the corners
export function night(u,layout){ const R=new Reader(u),[magic,nt,np,nr,nq]=R.u32(5); if(magic!==NIGHT) throw new Error('not a night'); const {s,at,H,N}=layout,W=WIDE,nl=new Uint8Array(W*H*4); if(s.length!==nr*2) throw new Error('this night belongs to another day'); for(let g=0;g<4;g++){ const p=spread(R.bytes(N,s),s,at,H); for(let i=0;i<p.length;i++) nl[i*4+g]=p[i]; }
  const four=n=>{ const o=new Uint8Array(n*4); for(let g=0;g<4;g++){ const p=R.bytes(n); for(let i=0;i<n;i++) o[i*4+g]=p[i]; } return o; },tubes=four(nt),probes=four(np); return {W,H,nl,tubes,probes,moon:R.take(nr),glow:R.take(nq*2)}; }
// how many megabytes of the graphics chip's memory a place takes: corners, lists, light, shadow maps (map: how large the sun's is), mirrors
export const weigh=(r,map)=>{ let b=r.verts.byteLength+r.W*r.H*(r.ll?9:8)+r.pr.byteLength*2+map*map*2.5; for(const k of ['above','below','aboveC','belowC','cast']) b+=r[k]?.ix.byteLength||0; return +(b/1048576+(r.D.env?.length||1)*.1).toFixed(1); };
