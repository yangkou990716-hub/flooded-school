// Keeps the books on what the page has asked the graphics chip to hold: every texture, buffer and picture to draw into, in bytes. Put in before the page starts (see measure.mjs). Nothing is changed by it.
// window.__gl: {now, most, tex, rbo, buf, at (what the most was made of), n}
(()=>{ const P=self.WebGL2RenderingContext?.prototype; if(!P||self.__gl) return; const B={now:0,most:0,tex:0,rbo:0,buf:0,at:null,n:{tex:0,rbo:0,buf:0}},size=new WeakMap(),bound=new WeakMap(); self.__gl=B;
  const F={0x8058:4,0x8C43:4,0x8229:1,0x822B:2,0x822F:4,0x8230:8,0x881A:8,0x8814:16,0x8C3A:4,0x8C3D:4,0x81A5:2,0x81A6:4,0x8CAC:4,0x88F0:4,0x8051:4,0x8D62:2,0x1908:4,0x1907:4,0x1903:1,0x822D:2,0x822E:4,0x8056:2,0x8057:2,0x8D7C:4};
  const put=(k,o,b)=>{ if(!o) return; const was=size.get(o)||0; if(!was&&b) B.n[k]++; if(was&&!b) B.n[k]--; size.set(o,b); B[k]+=b-was; B.now+=b-was; if(B.now>B.most){ B.most=B.now; B.at={tex:B.tex,rbo:B.rbo,buf:B.buf,ms:Math.round(performance.now())}; } };
  const of=(gl)=>{ let m=bound.get(gl); if(!m) bound.set(gl,m={unit:0,t:new Map(),b:new Map(),r:null,vao:null,e:new Map()}); return m; }, wrap=(n,f)=>{ const g=P[n]; P[n]=function(...a){ const r=g.apply(this,a); f(this,a,r); return r; }; }, target=t=>t>=0x8515&&t<=0x851A?0x8513:t, tex=(gl,t)=>of(gl).t.get(of(gl).unit+':'+target(t));
  wrap('activeTexture',(gl,[u])=>{ of(gl).unit=u; }); wrap('bindTexture',(gl,[t,o])=>{ of(gl).t.set(of(gl).unit+':'+t,o); }); wrap('bindRenderbuffer',(gl,[,o])=>{ of(gl).r=o; }); wrap('bindVertexArray',(gl,[v])=>{ of(gl).vao=v; });
  wrap('bindBuffer',(gl,[t,o])=>{ const m=of(gl); t===0x8893?m.e.set(m.vao,o):m.b.set(t,o); }); const buf=(gl,t)=>t===0x8893?of(gl).e.get(of(gl).vao):of(gl).b.get(t);
  wrap('bufferData',(gl,[t,d])=>put('buf',buf(gl,t),typeof d==='number'?d:d?.byteLength||0)); wrap('deleteBuffer',(gl,[o])=>put('buf',o,0));
  const dims=a=>{ const s=a[a.length-1]; if(typeof a[3]==='number'&&typeof a[4]==='number'&&a.length>=9) return [a[3],a[4]]; return [s.width||s.videoWidth||0,s.height||s.videoHeight||0]; }, one=new WeakMap();
  wrap('texImage2D',(gl,a)=>{ if(a[1]!==0) return; const o=tex(gl,a[0]),[w,h]=dims(a),b=w*h*(F[a[2]]||4)*(target(a[0])===0x8513?6:1); one.set(o,b); put('tex',o,b); }); wrap('texImage3D',(gl,a)=>{ if(a[1]!==0) return; const o=tex(gl,a[0]),b=a[3]*a[4]*a[5]*(F[a[2]]||4); one.set(o,b); put('tex',o,b); });
  const mips=(w,h,d,l,flat)=>{ let s=0; for(let i=0;i<l;i++) s+=Math.max(1,w>>i)*Math.max(1,h>>i)*(flat?d:Math.max(1,d>>i)); return s; };
  wrap('texStorage2D',(gl,[t,l,f,w,h])=>{ const o=tex(gl,t); one.set(o,-1); put('tex',o,mips(w,h,1,l)*(F[f]||4)*(t===0x8513?6:1)); }); wrap('texStorage3D',(gl,[t,l,f,w,h,d])=>{ const o=tex(gl,t); one.set(o,-1); put('tex',o,mips(w,h,d,l,t===0x8C1A)*(F[f]||4)); });
  wrap('generateMipmap',(gl,[t])=>{ const o=tex(gl,t),b=one.get(o); if(b>0) put('tex',o,Math.round(b*4/3)); }); wrap('deleteTexture',(gl,[o])=>put('tex',o,0));
  wrap('renderbufferStorage',(gl,[,f,w,h])=>put('rbo',of(gl).r,w*h*(F[f]||4))); wrap('renderbufferStorageMultisample',(gl,[,s,f,w,h])=>put('rbo',of(gl).r,Math.max(1,s)*w*h*(F[f]||4))); wrap('deleteRenderbuffer',(gl,[o])=>put('rbo',o,0));
})();
