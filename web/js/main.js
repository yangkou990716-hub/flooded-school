import {createRenderer} from './render.js'; import {makePlayer} from './player.js'; import {makeInput} from './input.js'; import {START} from './layout.js'; import {makeAudio} from './audio.js'; import {makeWorld} from './world.js'; import {AREAS} from './areas.js';
const cv=document.getElementById('view'),veil=document.getElementById('veil'),hint=document.getElementById('hint'),meter=document.getElementById('meter');
const say=t=>{ veil.textContent=t; veil.hidden=false; veil.style.opacity=1; };
const phone=matchMedia('(pointer:coarse)').matches;
let bad=0; addEventListener('error',e=>{ if(!bad++) say('出錯了：'+String(e.message).slice(0,200)); });
async function boot(){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'}); if(!gl) return say('這台裝置的瀏覽器沒有 WebGL2，畫不出水。');
  cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); say('顯示卡中斷了，重新整理就能回來。'); });
  const get=async n=>{ const t=atob((await import('../data/'+n+'.js')).default),u=new Uint8Array(t.length); for(let i=0;i<t.length;i++) u[i]=t.charCodeAt(i); return u.buffer; }; const pic=async n=>{ const i=new Image(); i.src=new URL('../data/'+n,import.meta.url).href; await i.decode(); return i; }; const [buf,sign]=await Promise.all([get('main'),pic('signs.jpg')]);
  const R=createRenderer(gl,{ms:phone?2:4,shadow:phone?2048:4096,water:phone?{cg:176,sg:160,cau:640}:{}}); const A=R.addArea('main',buf); R.sign=R.setSign(0,0,sign);
  const world=makeWorld(R); world.init(); world.fill('main');
  const P=makePlayer(world,START),I=makeInput(cv),S=makeAudio(); I.any=()=>S.start(); window.__fs={R,P,I,S,world};
  // the rooms arrive while the stairs are being walked
  const fail={}; const again=async(f,k=3)=>{ for(;;) try{ return await f(k); }catch(e){ if(--k<=0) throw e; await new Promise(r=>setTimeout(r,1500)); } };
  (async()=>{ try{ R.board=R.setSign(0,0,await again(()=>pic('boards.jpg'))); }catch(e){ console.error(e); } for(const n of ['k4','k2','r2','k3','r1','r3']) try{ if(!AREAS[n]) continue; const b=await again(()=>get(n)); await new Promise(r=>setTimeout(r,60)); R.addArea(n,b); if(n[0]==='k') world.fill(n); else { world.furnish(n); world.ready(n); } }catch(e){ console.error(e); fail[n]=String(e.message||e).slice(0,120); } })();
  let hintT=0; const tell=(t,ms)=>{ if(hint.textContent!==t) hint.textContent=t; hint.style.opacity=1; clearTimeout(hintT); hintT=setTimeout(()=>{ hint.style.opacity=0; },ms); };
  let auto=false; const gi=gl.getExtension('WEBGL_debug_renderer_info'),gpu=gi?String(gl.getParameter(gi.UNMASKED_RENDERER_WEBGL)):''; const showMeter=()=>{ meter.hidden=!['#fps','#wade'].includes(location.hash); auto=location.hash==='#wade'; if(auto&&world.here==='main'){ P.p=[8.6,-.42,10]; P.v=[0,0,0]; } }; showMeter(); addEventListener('hashchange',showMeter);
  const max=phone?1.1e6:1.45e6; let W=0,H=0,q=.85; R.scale=q; const size=()=>{ const d=Math.min(devicePixelRatio||1,phone?2:1.5); let w=innerWidth*d,h=innerHeight*d; const k=Math.min(1,Math.sqrt(max/(w*h))); W=Math.max(2,Math.round(w*k)); H=Math.max(2,Math.round(h*k)); cv.width=W; cv.height=H; }; size(); addEventListener('resize',size);
  let beat=0,t0=performance.now(),ema=22,acc=0,hold=0,exp=1,log=[],shown=0;
  // #wade walks the same loop by itself, so the frame rate can be read while wading
  const path=[[7,9.8],[12.2,9.8],[12.2,10.3],[8.8,10.7],[7.1,10.3]]; let leg=0; const wade=dt=>{ const [x,z]=path[leg%path.length],dx=x-P.p[0],dz=z-P.p[2]; if(Math.hypot(dx,dz)<.35) leg++; const w=Math.atan2(-dx,-dz); let d=(w-P.yaw)%6.2832; if(d>Math.PI) d-=6.2832; if(d<-Math.PI) d+=6.2832; I.lx=-d*Math.min(1,dt*3); I.ly=(P.pitch+.35)*Math.min(1,dt*2); I.z=Math.abs(d)<.8?1:0; };
  const loop=t=>{ requestAnimationFrame(loop); const raw=t-t0; t0=t; const dt=Math.min(.05,raw/1000); if(document.hidden) return;
    I.poll(); if(auto) wade(dt); P.update(dt,I); if(I.used) world.use(P); world.bump(P,I.z); if(world.waiting) tell(fail[world.waiting]?'這扇門後面載入失敗：'+fail[world.waiting]:'這扇門後面還在載入',1800); I.done(); world.update(dt,P); P.events.push(...world.events.splice(0)); for(const e of P.events){ if(e.t==='step') world.step(P,e); S.event(e,P); }
    S.room=world.here==='r3'?'hall':world.here[0]==='r'?'class':world.size(P); S.update(dt,P);
    if((beat=(beat+1)%4)===0) R.warm(); const want=R.meter(R.area,P.cam,P.under); exp+=(want-exp)*Math.min(1,dt*1.2); R.exposure=exp;
    R.frame({see:world.see(),sheets:world.sheets(),lens:world.lens(P),p:P.cam,yaw:P.yaw,pitch:P.pitch,roll:P.roll,fov:innerWidth<innerHeight?1.35:1.13},W,H,dt);
    if(raw<200){ ema+=(raw-ema)*.06; hold+=raw; if(hold>900){ if(ema>30&&q>.5){ q=Math.max(.5,q*.88); hold=0; } else if(ema<19.5&&q<1){ q=Math.min(1,q*1.07); hold=0; } R.scale=q; } }
    if(!meter.hidden){ log.push(raw); if(log.length>150) log.shift(); if(t-shown>400){ shown=t; const s=[...log].sort((a,b)=>a-b),m=s.reduce((a,b)=>a+b,0)/s.length; meter.textContent=`${(1000/m).toFixed(1)} fps  平均 ${m.toFixed(1)} ms  最慢5% ${s[Math.floor(s.length*.95)].toFixed(1)} ms\n解析度 ${Math.round(W*q)}×${Math.round(H*q)}  三角形 ${(R.stats.tris/1000|0)}k  水深 ${P.imm.toFixed(2)} m\n${gpu}`; } } };
  requestAnimationFrame(tt=>{ t0=tt; loop(tt); veil.style.opacity=0; setTimeout(()=>{ veil.hidden=true; },1600); tell(phone?'左手走，右手看。門走過去就會開。看著下面往前，就會潛下去。':'WASD 走，滑鼠看。門走過去就會開。看著下面往前，就會潛下去。',7500); });
}
boot().catch(e=>{ console.error(e); say('載入失敗：'+String(e.message).slice(0,160)); });
