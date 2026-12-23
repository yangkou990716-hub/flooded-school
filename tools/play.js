// Plays by itself, so that five minutes of play can be measured the same way every time. After measure.js:
//   await import('../tools/play.js'); __play(300)   and later   __played
// It wanders, looks about, and every 15 seconds takes one of the ways on. Each entry: a minute's frame times. slow: frames over 50 ms, with where.
window.__play=(sec=300,seed=7)=>{ const {P,I,world:w,R}=__fs; let sd=seed; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; }; const t0=performance.now(),was=I.poll,C=__play.CON;
  let yaw=P.yaw,turn=0,last=[0,0,0],still=0,ways=0,go=null,next=15,lt=t0,minute=1; const S=window.__played={sec,done:false,minutes:[],slow:[],crossed:0,places:{}}; const all=[]; __stat();
  I.poll=()=>{ const now=performance.now(),t=(now-t0)/1000,dt=Math.min(.1,(now-lt)/1000); lt=now; all.push(now); const p=P.p; let look=0; S.places[w.here]=(S.places[w.here]||0)+dt;
    const n=all.length; if(n>1){ const ms=now-all[n-2]; if(ms>50) S.slow.push([+t.toFixed(1),Math.round(ms),w.here,...p.map(v=>+v.toFixed(1)),Object.keys(R.areas).length]); }
    if(t>minute*60){ minute++; S.minutes.push(__stat()); } if(t>sec){ S.done=true; S.crossed=(w.crossed||0); S.all=__sum(all); I.poll=was; I.x=I.z=I.lx=I.ly=0; return; }
    if(t>next&&!go){ const h=w.here[0]==='r'?'main':w.here,X=R.areas[h].m.exits; go={x:X[Math.floor(rnd()*X.length)],t,c:w.crossed||0}; const x=go.x,m=C[x.kind].mid[0]*.45,c=Math.cos(x.yaw),s=Math.sin(x.yaw); if(w.here!==h){ w.here=h; R.area=R.areas[h]; } P.p=[x.p[0]+m*c,x.y+.1,x.p[1]+m*s]; P.v=[0,0,0]; }
    if(go){ const x=go.x,m=C[x.kind].mid,c=Math.cos(x.yaw),s=Math.sin(x.yaw),u=(p[0]-x.p[0])*c+(p[2]-x.p[1])*s,g=u<m[0]-.35?[m[0],0]:[m[0],m[1]*2],v=-(p[0]-x.p[0])*s+(p[2]-x.p[1])*c,a=g[0]-u,b=g[1]-v; yaw=Math.atan2(-(a*c-b*s),-(a*s+b*c)); if((w.crossed||0)!==go.c||t-go.t>9){ if((w.crossed||0)!==go.c) ways++; go=null; next=t+15; yaw=P.yaw; turn=2.5; } }
    else { turn-=dt; if(Math.hypot(p[0]-last[0],p[2]-last[2])<.004) still+=dt; else still=0; if(still>.5){ yaw=P.yaw+(rnd()>.5?1:-1)*(1+rnd()*1.6); turn=1.5; still=0; } if(turn<=0){ turn=1.5+rnd()*4; yaw=P.yaw+(rnd()-.5)*2.6; } look=Math.sin(t*.6)*.5; }
    last=[...p]; let d=(yaw-P.yaw)%6.2832; if(d>Math.PI) d-=6.2832; if(d<-Math.PI) d+=6.2832; I.x=0; I.z=1; I.run=false; I.lx=-d*Math.min(1,dt*4); I.ly=(P.pitch-(P.swim>.5?-.1:look*.5))*Math.min(1,dt*2); }; return 'playing'; };
window.__sum=a=>{ const d=[]; for(let i=1;i<a.length;i++) d.push(a[i]-a[i-1]); const s=[...d].sort((x,y)=>x-y),n=s.length,r=v=>+v.toFixed(1); return {frames:n,fps:r(1000*n/(a[n]-a[0])),p50:r(s[n>>1]),p95:r(s[n*.95|0]),p99:r(s[n*.99|0]),max:r(s[n-1]),over33:+(100*s.filter(v=>v>34).length/n).toFixed(2),over50:s.filter(v=>v>50).length}; };
__play.CON=(await import('../web/js/kit.js')).CON;
