// The living part of the water: an 11 m window of waves that follows the player.
import * as S from './shaders.js';
export function makeWater(G,opt={}){
  const gl=G.gl,N=opt.n||448,DX=.025,SIZE=N*DX,CN=opt.cau||768,W={N,DX,SIZE,stir:0,energy:0,ox:0,oz:0,first:true,blobs:[]};
  const P={sim:G.prog(S.FSQ,S.SIM),mask:G.prog(S.MASKVS,S.HEAD+'in vec2 vM;out vec4 o;void main(){o=vec4(vM,0.,1.);}'),cau:G.prog(S.CAUVS,S.CAUFS)};
  let A=G.rt(N,N,gl.RGBA16F),B=G.rt(N,N,gl.RGBA16F); const M=G.rt(N,N,gl.RGBA16F,{filter:gl.NEAREST}),C=G.rt(CN,CN,gl.RGBA16F);
  const CG=opt.cg||224, TN=16, TL=CG/TN, ib=(n)=>{ const a=new Uint32Array(n*n*6); let k=0; for(let j=0;j<n;j++)for(let i=0;i<n;i++){ const v=j*(n+1)+i; a.set([v,v+1,v+n+2,v,v+n+2,v+n+1],k); k+=6; } const vao=gl.createVertexArray(); gl.bindVertexArray(vao); const b=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW); gl.bindVertexArray(null); return {vao,n:a.length,g:n}; };
  const cg=ib(CG), sg=ib(opt.sg||200);
  // the caustic grid again, laid out in square tiles, so that only sunlit water has to throw any
  const tiled=(()=>{ const a=new Uint32Array(CG*CG*6); let k=0; for(let ty=0;ty<TN;ty++) for(let tx=0;tx<TN;tx++) for(let j=0;j<TL;j++) for(let i=0;i<TL;i++){ const v=(ty*TL+j)*(CG+1)+tx*TL+i; a.set([v,v+1,v+CG+2,v,v+CG+2,v+CG+1],k); k+=6; } const vao=gl.createVertexArray(); gl.bindVertexArray(vao); const b=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW); gl.bindVertexArray(null); return vao; })(); let turn=0; const far=gl.createVertexArray(); gl.bindVertexArray(far); { const b=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b); const a=[]; for(let i=0;i<4;i++){const j=(i+1)%4;a.push(i,i+4,j+4,i,j+4,j);} gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.STATIC_DRAW); }
  const mv=gl.createVertexArray(),mb=gl.createBuffer(); gl.bindVertexArray(mv); gl.bindBuffer(gl.ARRAY_BUFFER,mb); for(const [i,o] of [[0,0],[1,16]]){ gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,o); gl.vertexAttribDivisor(i,1); } gl.bindVertexArray(null);
  W.simProg=P.sim; const none=gl.createVertexArray(); W.sim=()=>[W.ox*DX,W.oz*DX,SIZE,DX]; W.tex=()=>A.t; W.mask=()=>M.t; W.cau=C.t; W.grid=sg; W.far=far;
  // rects: {a:[x,y,z],b:[x,y,z]} colliders; quads: moving obstacles {r:[x0,z0,x1,z1],c:[x,z],q:[cos,sin],bed,solid}
  W.setBed=(cols)=>{ W.cols=cols.filter(c=>c.a[1]<-.005&&c.tag!=='railing'&&c.tag!=='rail-slope'&&c.tag!=='gate').map(c=>({r:[c.a[0],c.a[2],c.b[0],c.b[2]],solid:c.b[1]>-.004?1:0,bed:Math.max(.004,-c.b[1])})).sort((p,q)=>p.solid-q.solid||q.bed-p.bed); W.dirty=true; };
  let open=null,on=0; const ov=gl.createVertexArray(),ob=gl.createBuffer(); gl.bindVertexArray(ov); gl.bindBuffer(gl.ARRAY_BUFFER,ob); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0); gl.bindVertexArray(null); P.open=G.prog(S.HEAD+'layout(location=0)in vec4 aP;uniform vec4 uSim;out vec2 vM;void main(){vec2 u=(aP.xy-uSim.xy)/uSim.z;vM=aP.zw;gl_Position=vec4(u*2.-1.,0.,1.);}',S.HEAD+'in vec2 vM;out vec4 o;void main(){o=vec4(vM,0.,1.);}');
  // outlines at the water plane: open hollows with their depth, then what stands in them
  W.setOpen=(voids,blocks)=>{ const L=[]; const bed=(v,x,z,s)=>{ let y=s>0?-1e9:1e9; for(const g of v.pl) if(g.n[1]*s<-1e-3){ const h=(g.d-g.n[0]*x-g.n[2]*z)/g.n[1]; y=s>0?Math.max(y,h):Math.min(y,h); } return y; }; const put=(v,s,solid)=>{ const P=v.poly.map(([x,z])=>[x,z,Math.max(.004,(W.lv||0)-bed(v,x,z,s)),solid]); for(let i=1;i+1<P.length;i++) L.push(...P[0],...P[i],...P[i+1]); };
    const lv=W.lv||0; voids.filter(v=>v.lo[1]<lv-.005&&v.hi[1]>lv+.02).sort((a,b)=>b.lo[1]-a.lo[1]).forEach(v=>put(v,1,0)); blocks.filter(b=>!b.off&&b.lo[1]<lv-.005&&!['rail','railing','gate','glass'].includes(b.tag)).sort((a,b)=>a.hi[1]-b.hi[1]).forEach(b=>put(b,-1,b.hi[1]>lv-.004?1:0)); open=new Float32Array(L); on=L.length/4; W.cols=[]; gl.bindBuffer(gl.ARRAY_BUFFER,ob); gl.bufferData(gl.ARRAY_BUFFER,open,gl.STATIC_DRAW); W.dirty=true; };
  W.moving=[]; W.push=(x,z,r,a)=>{ if(W.blobs.length<96) W.blobs.push([x,z,r,a]); W.calm=0; W.onpush?.(x,z,r,a); };
  function mask(){ const s=W.sim(),L=[...W.cols,...W.moving],d=new Float32Array(L.length*8); L.forEach((c,i)=>d.set([...c.r,c.q?c.c[0]:c.bed,c.q?c.c[1]:c.solid,c.q?c.q[0]:0,c.q?c.q[1]:0],i*8));
    M.bind(); gl.clearColor(open?.004:12,open?1:0,0,1); gl.clear(gl.COLOR_BUFFER_BIT); if(open){ gl.bindVertexArray(ov); G.use(P.open,{uSim:s}); gl.drawArrays(gl.TRIANGLES,0,on); } gl.bindVertexArray(mv); gl.bindBuffer(gl.ARRAY_BUFFER,mb); gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW); G.use(P.mask,{uSim:s}); if(L.length) gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length);
    W.dirty=false; }
  let acc=0; W.calm=99;
  W.step=(dt,x,z,lit)=>{
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    const nx=Math.round((x-SIZE/2)/DX/8)*8,nz=Math.round((z-SIZE/2)/DX/8)*8; let sh=[0,0];
    if(W.first){ W.fresh=false; W.ox=nx; W.oz=nz; W.first=false; for(const R of [A,B]){ R.bind(); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); } W.dirty=true; }
    else if(Math.abs(nx-W.ox)>=32||Math.abs(nz-W.oz)>=32){ sh=[nx-W.ox,nz-W.oz]; W.fresh=false; W.ox=nx; W.oz=nz; W.dirty=true; }
    if(W.dirty) mask();
    W.calm+=dt; W.stir=W.calm<13?Math.min(1,W.stir+dt*6):Math.max(0,W.stir-dt*.4); W.live=W.stir>0||W.blobs.length>0;
    acc=Math.min(acc+dt,.05); if(!W.live){ acc=0; if(sh[0]||sh[1]){ } W.wiped=true; return; }
    const h=1/60; let n=0; if(W.wiped){ for(const R of [A,B]){ R.bind(); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); } W.wiped=false; sh=[0,0]; W.stir=Math.max(W.stir,.02); }
    gl.bindVertexArray(none);
    while(acc>=h||(n===0&&(sh[0]||sh[1]||W.blobs.length))){ const b=W.blobs.splice(0,24),f=new Float32Array(96); b.forEach((v,i)=>f.set(v,i*4)); B.bind(); G.use(P.sim,{uA:A.t,uM:M.t,uShift:sh,uDt:h,uDx:DX,uDamp:.9972,uB:f,uNB:b.length,uOrg:[W.ox*DX,W.oz*DX]}); gl.drawArrays(gl.TRIANGLES,0,3); [A,B]=[B,A]; sh=[0,0]; acc-=h; if(++n>=4) break; } if(acc<0) acc=0;
    // caustics: every facet of the real surface carries its sunlight to four depths
    // only the tiles the sun reaches; in full sun the pair for what lies under water and the pair for what is above take turns
    const s=SIZE/TN,runs=[]; let sum=0; for(let ty=0;ty<TN;ty++){ let from=-1; for(let tx=0;tx<=TN;tx++){ const x0=W.ox*DX+tx*s,z0=W.oz*DX+ty*s,on=tx<TN&&(!lit?.any||lit.any(x0,z0,x0+s,z0+s)); if(on&&from<0) from=tx; if(!on&&from>=0){ const L=runs[runs.length-1]; if(L&&L[1]===ty*TN+from) L[1]=ty*TN+tx; else runs.push([ty*TN+from,ty*TN+tx]); sum+=tx-from; from=-1; } } }
    const both=sum<24||W.fresh!==true; turn^=1; W.fresh=true; W.tiles=sum; C.bind(); if(!both) gl.colorMask(!turn,!turn,!!turn,!!turn); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    if(sum){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); gl.bindVertexArray(tiled); G.use(W.isNight?.()&&W.night||P.cau,{uH:A.t,uSim:W.sim(),uN:cg.g,uTexel:SIZE/CN,uI0:both||!turn?0:2}); for(const [a,b] of runs) gl.drawElementsInstanced(gl.TRIANGLES,(b-a)*TL*TL*6,gl.UNSIGNED_INT,a*TL*TL*24,both?4:2); gl.disable(gl.BLEND); gl.bindVertexArray(null); } if(!both) gl.colorMask(true,true,true,true);
  };
  return W;
}

// The upright water that stands in a doorway: the same waves on a small sheet, 1 by 2.2 metres
export function makeSheet(G,simProg){
  const gl=G.gl,NX=80,NY=176,DX=.0125,W={stir:0,calm:99,x:0,blobs:[],size:[NX*DX,NY*DX]}; let A=G.rt(NX,NY,gl.RGBA16F),B=G.rt(NX,NY,gl.RGBA16F); const none=gl.createVertexArray();
  const d=new Float32Array(NX*NY*4); for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){ const x=(i+.5)*DX,y=(j+.5)*DX-.04; d[(j*NX+i)*4]=.02; d[(j*NX+i)*4+1]=x<.02||x>.97||y<0||y>1.68?1:0; } const M=G.tex(NX,NY,gl.RGBA32F,gl.RGBA,gl.FLOAT,gl.NEAREST,d);
  W.tex=()=>A.t; W.rect=()=>[W.x-.02,-.04,...W.size]; W.push=(x,y,r,a)=>{ if(W.blobs.length<48) W.blobs.push([x-W.x+.02,y+.04,r,a]); W.calm=0; }; let acc=0,clean=false;
  W.step=dt=>{ W.calm+=dt; W.stir=W.calm<11?Math.min(1,W.stir+dt*8):Math.max(0,W.stir-dt*.5); if(W.stir<=0&&!W.blobs.length){ if(!clean){ clean=true; for(const R of [A,B]){ R.bind(); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); } } return; } clean=false; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.bindVertexArray(none); acc=Math.min(acc+dt,.05); let n=0;
    while(acc>1/60||(!n&&W.blobs.length)){ const b=W.blobs.splice(0,24),f=new Float32Array(96); b.forEach((v,i)=>f.set(v,i*4)); B.bind(); G.use(simProg,{uA:A.t,uM:M,uShift:[0,0],uDt:1/60,uDx:DX,uDamp:.994,uB:f,uNB:b.length,uOrg:[0,0]}); gl.drawArrays(gl.TRIANGLES,0,3); [A,B]=[B,A]; acc-=1/60; if(++n>=4) break; } acc=Math.max(0,acc); };
  return W;
}
