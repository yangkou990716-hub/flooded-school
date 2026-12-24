// What a phone does not tell: how much the page has asked the graphics chip to hold, how fast it runs, and what went wrong. The page can only be ended without a word, so a little of this is written down as it goes along,
// and read again by whoever comes after. With #phone at the end of the address it stands in the corner, small enough for one photograph of the screen.
const MB=v=>(v/1048576).toFixed(0);
// ---- the books: every texture, buffer and picture to draw into, in bytes. Only what makes and unmakes them is listened to, never what draws
export function ledger(gl){ const L={now:0,most:0,n:0},size=new WeakMap(),one=new WeakMap(),B={[gl.TEXTURE_2D]:gl.TEXTURE_BINDING_2D,[gl.TEXTURE_3D]:gl.TEXTURE_BINDING_3D,[gl.TEXTURE_CUBE_MAP]:gl.TEXTURE_BINDING_CUBE_MAP,[gl.TEXTURE_2D_ARRAY]:gl.TEXTURE_BINDING_2D_ARRAY,[gl.ARRAY_BUFFER]:gl.ARRAY_BUFFER_BINDING,[gl.ELEMENT_ARRAY_BUFFER]:gl.ELEMENT_ARRAY_BUFFER_BINDING,[gl.PIXEL_PACK_BUFFER]:gl.PIXEL_PACK_BUFFER_BINDING,[gl.RENDERBUFFER]:gl.RENDERBUFFER_BINDING};
  const F={[gl.R8]:1,[gl.RG8]:2,[gl.RG16F]:4,[gl.RGBA16F]:8,[gl.RGBA32F]:16,[gl.DEPTH_COMPONENT16]:2,[gl.RGB565]:2},each=f=>F[f]||4,put=(o,b)=>{ if(!o) return; const was=size.get(o)||0; if(!was&&b) L.n++; if(was&&!b) L.n--; size.set(o,b); L.now+=b-was; if(L.now>L.most) L.most=L.now; },at=t=>gl.getParameter(B[t]);
  const after=(k,f)=>{ const g=gl[k]; gl[k]=function(...a){ const r=g.apply(gl,a); f(...a); return r; }; },mips=(w,h,d,l,flat)=>{ let s=0; for(let i=0;i<l;i++) s+=Math.max(1,w>>i)*Math.max(1,h>>i)*(flat?d:Math.max(1,d>>i)); return s; };
  after('texImage2D',(t,l,f,...a)=>{ if(l||!B[t]) return; const s=a[a.length-1],[w,h]=a.length>=6?a:[s.width,s.height],o=at(t),b=w*h*each(f); one.set(o,b); put(o,b); }); after('texImage3D',(t,l,f,w,h,d)=>{ if(l) return; const o=at(t),b=w*h*d*each(f); one.set(o,b); put(o,b); });
  after('texStorage2D',(t,l,f,w,h)=>put(at(t),mips(w,h,1,l)*each(f)*(t===gl.TEXTURE_CUBE_MAP?6:1))); after('texStorage3D',(t,l,f,w,h,d)=>put(at(t),mips(w,h,d,l,t===gl.TEXTURE_2D_ARRAY)*each(f))); after('generateMipmap',t=>{ const o=at(t),b=one.get(o); if(b) put(o,Math.round(b*4/3)); });
  after('bufferData',(t,d)=>put(at(t),typeof d==='number'?d:d?.byteLength||0)); after('renderbufferStorage',(t,f,w,h)=>put(at(t),w*h*each(f))); after('renderbufferStorageMultisample',(t,s,f,w,h)=>put(at(t),Math.max(1,s)*w*h*each(f)));
  for(const k of ['deleteTexture','deleteBuffer','deleteRenderbuffer']) after(k,o=>put(o,0)); return L; }
// ---- the diary. It outlives the page: a visit that never said goodbye was ended by Safari
const KEY='flooded-phone'; const read=()=>{ try{ return JSON.parse(localStorage.getItem(KEY))||{}; }catch{ return {}; } },write=o=>{ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch{} };
export function diary(){ const was=read(),cut=was.open&&Date.now()-was.t<6*3600e3?was:null,D={was:cut,killed:(was.killed||0)+(cut?1:0),lost:0,err:'',errs:0,since:Date.now()}; let last=0;
  D.note=e=>{ const s=String(e?.message||e?.reason?.message||e?.reason||e).slice(0,180); D.errs++; D.err=s; console.warn('phone:',s); }; D.keep=(o,now)=>{ const t=Date.now(); if(!now&&t-last<2000) return; last=t; write({...o,open:1,t,since:D.since,killed:D.killed,err:D.err}); }; D.close=o=>{ last=Date.now(); write({...o,open:0,t:last,killed:D.killed}); }; return D; }
// ---- the readout
export function readout(el){ const T=[]; let shown=0; const M={on:false,frame(ms){ T.push(ms); if(T.length>90) T.shift(); }};
  const look=()=>{ M.on=/phone/.test(location.hash); el.hidden=!M.on; }; look(); addEventListener('hashchange',look);
  M.draw=(t,f)=>{ if(!M.on||t-shown<500||!T.length) return; shown=t; const s=[...T].sort((a,b)=>a-b),mean=s.reduce((a,b)=>a+b,0)/s.length; el.textContent=f({fps:(1000/mean).toFixed(1),slow:s[Math.floor(s.length*.95)].toFixed(0)}); }; return M; }
export {MB};
