// Under the school's own sound: the deeper, the less gets through, and a slow weight of water. audio.js keeps its filter to itself, so it is
// taken note of while it is being made (see STAIRWELL.md for the one line that would make this unnecessary).
export function deepen(S){ let C=null,muf=null,low=null,air=null; const D={ready:false,deepest:0};
  const start=S.start; S.start=()=>{ if(C) return start(); const K=self.AudioContext?'AudioContext':'webkitAudioContext',X=self[K]; if(!X) return start(); self[K]=function(...a){ const c=new X(...a),make=c.createBiquadFilter.bind(c); C=c; c.createBiquadFilter=()=>{ const f=make(); muf??=f; return f; }; return c; }; try{ start(); }finally{ self[K]=X; } if(!C) return; delete C.createBiquadFilter;
    const n=C.createBuffer(1,C.sampleRate*4,C.sampleRate),d=n.getChannelData(0); let b=0; for(let i=0;i<d.length;i++){ b=(b+.02*(Math.random()*2-1))/1.02; d[i]=b*3.2*Math.min(1,i/9e3,(d.length-i)/9e3); }
    const voice=(type,f,q)=>{ const s=C.createBufferSource(),l=C.createBiquadFilter(),g=C.createGain(); s.buffer=n; s.loop=true; l.type=type; l.frequency.value=f; l.Q.value=q; g.gain.value=0; s.connect(l); l.connect(g); g.connect(C.destination); s.start(0,Math.random()*3); return g; }; low=voice('lowpass',72,1.1); air=voice('highpass',900,.3); D.ready=true; };
  // call after S.update. depth: metres of water above the ear
  D.update=(dt,P,depth)=>{ if(!C||!muf) return; const t=C.currentTime,k=Math.min(1,depth/22); if(P.under){ D.deepest=Math.max(D.deepest,depth); muf.frequency.setTargetAtTime(420*Math.pow(.33,k),t,.25); } low.gain.setTargetAtTime(P.under?.05+.42*k:0,t,P.under?.8:.06);
    for(const e of P.events) if(e.t==='surface'){ const q=Math.min(1,D.deepest/14); D.deepest=0; if(q>.2){ air.gain.cancelScheduledValues(t); air.gain.setTargetAtTime(.16*q,t+.05,.12); air.gain.setTargetAtTime(0,t+1.2,2.6); } } };
  return D; }
