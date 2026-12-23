// All sound is synthesised. Rooms answer with their own size; under water everything is muffled.
export function makeAudio(){
  const A={on:false,room:'stair'}; let C,dry,wetBus,conv,muf,master,noise,hum,humG,bell=0,tm=0; const IR={};
  // decay seconds, first echo spacing (s), brightness
  const SPACES={stair:[1.9,.011,.55],corridor:[1.3,.009,.5],class:[.85,.021,.4],hall:[4.2,.075,.35],water:[.5,.004,.15]};
  const rnd=()=>Math.random()*2-1;
  function ir(k){ if(IR[k]) return IR[k]; const [T,e,br]=SPACES[k],n=Math.floor(C.sampleRate*T),b=C.createBuffer(2,n,C.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); let lp=0; for(let i=0;i<n;i++){ const t=i/C.sampleRate,a=Math.pow(10,-3*t/T); lp+=(rnd()-lp)*(br*(1-.75*t/T)+.04); d[i]=t<e?0:lp*a; } for(let j=1;j<7;j++){ const i=Math.floor(C.sampleRate*e*(j*1.31+c*.17+.4*Math.random())); if(i<n) d[i]+=.7*rnd()/j; } } return IR[k]=b; }
  A.start=()=>{ if(C){ if(C.state==='suspended') C.resume(); return; } const X=self.AudioContext||self.webkitAudioContext; if(!X) return; C=new X(); C.resume?.();
    master=C.createDynamicsCompressor(); master.threshold.value=-14; master.ratio.value=3; master.connect(C.destination); muf=C.createBiquadFilter(); muf.type='lowpass'; muf.frequency.value=16000; muf.Q.value=.4; muf.connect(master);
    dry=C.createGain(); dry.gain.value=.8; dry.connect(muf); wetBus=C.createGain(); wetBus.gain.value=.5; conv=C.createConvolver(); conv.buffer=ir('stair'); wetBus.connect(conv); conv.connect(muf);
    noise=C.createBuffer(1,C.sampleRate*3,C.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=rnd();
    hum=C.createBufferSource(); hum.buffer=noise; hum.loop=true; const f=C.createBiquadFilter(); f.type='lowpass'; f.frequency.value=150; humG=C.createGain(); humG.gain.value=.012; hum.connect(f); f.connect(humG); humG.connect(master); hum.start(); A.on=true; };
  const out=(g,send=.6,pan=0)=>{ let n=g; if(pan&&C.createStereoPanner){ const p=C.createStereoPanner(); p.pan.value=pan; g.connect(p); n=p; } n.connect(dry); const s=C.createGain(); s.gain.value=send; n.connect(s); s.connect(wetBus); };
  function burst(t,{f=900,q=1,type='bandpass',a=.002,d=.08,g=.3,to,send,pan}){ const s=C.createBufferSource(); s.buffer=noise; const b=C.createBiquadFilter(); b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,t); if(to) b.frequency.exponentialRampToValueAtTime(to,t+a+d); const v=C.createGain(); v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+a); v.gain.exponentialRampToValueAtTime(1e-4,t+a+d); s.connect(b); b.connect(v); out(v,send,pan); s.start(t,Math.random()*2); s.stop(t+a+d+.05); }
  function tone(t,{f,to,d=.1,g=.2,type='sine',a=.002,send,pan}){ const o=C.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+d); const v=C.createGain(); v.gain.setValueAtTime(0,t); v.gain.linearRampToValueAtTime(g,t+a); v.gain.exponentialRampToValueAtTime(1e-4,t+a+d); o.connect(v); out(v,send,pan); o.start(t); o.stop(t+a+d+.05); }
  const bubble=(t,g=.06,pan)=>{ const f=380+900*Math.random(); tone(t,{f,to:f*(1.5+Math.random()),d:.03+.05*Math.random(),g,a:.004,pan}); };
  const splash=(t,k)=>{ burst(t,{f:700+300*Math.random(),to:260,q:.6,d:.20+.2*k,a:.012,g:.16+.2*k}); burst(t+.03,{f:2600,to:1100,q:.5,d:.22+.25*k,a:.03,g:.05+.09*k}); for(let i=0;i<3+7*k;i++) bubble(t+.03+Math.random()*(.2+.25*k),.018+.03*Math.random(),rnd()*.5); };
  A.event=(e,P)=>{ if(!A.on) return; const t=C.currentTime+.005,pan=rnd()*.12;
    if(e.t==='step'){ const v=.75+.35*Math.random(); if(e.depth>.02){ const k=Math.min(1,e.depth/.5); splash(t,.10+.45*k*Math.min(1.2,e.sp/1.2)); }
      else if(e.wet>.12){ burst(t,{f:1500,to:600,q:.8,d:.07,g:.16*v,pan}); burst(t+.05,{f:3200,to:1700,q:2.2,d:.05,a:.012,g:.06*v,pan}); tone(t,{f:120,to:70,d:.05,g:.16,pan}); }
      else { burst(t,{f:1900+500*Math.random(),q:.9,d:.022,g:.15*v,pan}); burst(t,{f:300,q:.8,d:.05,g:.30*v,pan}); burst(t+.07,{f:2500,q:1.2,d:.018,g:.06*v,pan}); } }
    else if(e.t==='land') splash(t,P.imm>.02?.6:.05); else if(e.t==='drip'){ if(e.water){ bubble(t,.05,rnd()*.4); } else { burst(t,{f:3600,q:3,d:.018,g:.04}); tone(t,{f:900+500*Math.random(),to:600,d:.02,g:.02}); } }
    else if(e.t==='stroke'){ if(e.under) burst(t,{f:260,to:120,q:.6,a:.12,d:.5,g:.14}); else splash(t,.32); } else if(e.t==='dive'){ splash(t,.9*e.s); for(let i=0;i<14;i++) bubble(t+.1+Math.random()*.9,.05); } else if(e.t==='surface') splash(t,.7*e.s);
    else if(e.t==='door'){ burst(t,{f:420,to:300,q:1.4,a:.05,d:e.d||.9,g:.10}); burst(t+(e.d||.9),{f:240,q:.9,d:.08,g:.35}); }
    else if(e.t==='hand'){ splash(t,.12); bubble(t+.08,.05); } else if(e.t==='knock'){ tone(t,{f:210,to:150,d:.06,g:.12*e.g}); burst(t,{f:900,q:1.5,d:.03,g:.12*e.g}); } };
  // the four quarters of the old school chime, heard once from very far away
  function ring(t){ const lp=C.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=760; const g=C.createGain(); g.gain.value=.055; lp.connect(g); g.connect(muf); const s=C.createGain(); s.gain.value=1.2; g.connect(s); s.connect(wetBus);
    const F=349.23*.97,Q=[F*1.2599,F*1.1225,F,F*.7492,0,F,F*1.1225,F*1.2599,F,0,F*1.2599,F,F*1.1225,F*.7492,0,F*.7492,F*1.1225,F*1.2599,F]; let k=0; for(const f of Q){ if(f) for(const [m,a,d] of [[1,1,2.6],[2.01,.45,1.7],[2.99,.2,1.1],[4.1,.1,.6]]){ const o=C.createOscillator(),v=C.createGain(),at=t+k*.82; o.frequency.value=f*m; v.gain.setValueAtTime(0,at); v.gain.linearRampToValueAtTime(a,at+.015); v.gain.exponentialRampToValueAtTime(1e-4,at+d); o.connect(v); v.connect(lp); o.start(at); o.stop(at+d+.1); } k++; } }
  A.update=(dt,P)=>{ if(!A.on) return; tm+=dt; const t=C.currentTime; const want=P.under?'water':A.room; if(A._r!==want){ A._r=want; conv.buffer=ir(want); } muf.frequency.setTargetAtTime(P.under?420:16000,t,.05); humG.gain.setTargetAtTime(P.under?.16:.010,t,.12); if(!bell&&tm>95){ bell=1; ring(t+.2); } };
  return A;
}
