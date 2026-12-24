import {createRenderer,begin} from './render.js'; import {makePlayer} from './player.js'; import {makeInput} from './input.js'; import {START} from './layout.js'; import {makeAudio} from './audio.js'; import {makeWorld} from './world.js'; import {ORDER} from './areas.js'; import {stairwell} from './stairwell-run.js'; import {deepen} from './stairwell-sound.js'; import {makeDusk} from './dusk.js';
const cv=document.getElementById('view'),veil=document.getElementById('veil'),hint=document.getElementById('hint'),meter=document.getElementById('meter');
const word=document.getElementById('word')||veil; const say=t=>{ word.textContent=t; veil.hidden=false; veil.style.opacity=1; };
const phone=matchMedia('(pointer:coarse)').matches;
let bad=0; addEventListener('error',e=>{ if(!bad++) say('出錯了：'+String(e.message).slice(0,200)); });

// Areas are read and built in a worker. Where a worker is refused the page does it itself.
const prepare=(()=>{ let w=null,id=0; const wait=new Map(); const here=async(n,u)=>(await import('./prep.js'))[u===1?'night':'load'](n);
  try{ w=new Worker(new URL('./prep.js',import.meta.url),{type:'module'}); w.onmessage=e=>{ const p=wait.get(e.data.id); wait.delete(e.data.id); e.data.err?p.no(new Error(e.data.err)):p.ok(e.data.r); }; w.onerror=e=>{ e.preventDefault?.(); w=null; for(const p of wait.values()) p.n?here(p.n,p.u).then(p.ok,p.no):p.no(new Error('no worker')); wait.clear(); }; }catch{ w=null; }
  return (n,url)=>w?new Promise((ok,no)=>{ wait.set(++id,{ok,no,u:url,n:url&&url!==1?null:n}); w.postMessage({id,name:n,url}); }):url&&url!==1?Promise.reject(new Error('no worker')):here(n,url); })();
const picture=async n=>{ const i=new Image(); i.crossOrigin='anonymous'; i.src=new URL('../data/'+n,import.meta.url).href; await i.decode(); return i; };
const again=async(f,k=3)=>{ for(;;) try{ return await f(); }catch(e){ if(--k<=0) throw e; await new Promise(r=>setTimeout(r,1500)); } };

// The heaviest places, on a computer that already draws as small as it may: there edges are smoothed twice and not four times, and those of what is mirrored in the water or seen through it not at all,
// which nobody can tell in moving water. On a Ryzen 5 3500U that is five to seven milliseconds a picture. render.js makes its pictures anew when their size changes, so in these places it is asked for one pixel more than is drawn
const LEAN={ms:2,msb:0,msc:0}, HEAVY=new Set(['stairwell','library','main']);

async function boot(){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'}); if(!gl) return say('這台裝置的瀏覽器沒有 WebGL2，畫不出水。');
  cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); say('顯示卡中斷了，重新整理就能回來。'); });
  const opt={ms:phone?2:4,shadow:phone?2048:4096,water:phone?{cg:176,sg:160,cau:640}:{}},mark=n=>marks.push([n,Math.round(performance.now())]),marks=[];
  // the programs, the school and the signs are all asked for at once. Until they are here index.html shows a still picture of the first staircase, taken by this very program from where one starts
  opt.begun=begin(gl); mark('asked'); const coming=Promise.all([prepare('main').then(r=>{ mark('school'); return r; }),picture('signs.jpg')]); coming.catch(()=>{}); for(let i=0;i<1500&&!opt.begun.done();i++) await new Promise(r=>setTimeout(r,20));
  mark('programs'); const R=createRenderer(gl,opt); const [first,sign]=await coming; await R.addArea(first); R.sign=R.setSign(0,0,sign);
  const later=async()=>{ try{ R.mark=await R.setStrips(await prepare('',new URL('../data/marks.jpg',import.meta.url).href),rest); }catch{ try{ R.mark=R.setSign(0,0,await again(()=>picture('marks.jpg'))); }catch(e){ console.error(e); } } };
  const world=makeWorld(R); world.init(); world.fill('main');
  const P=makePlayer(world,START),I=makeInput(cv),S=makeAudio(),deep=deepen(S); let well=null; I.any=()=>S.start(); const dusk=makeDusk(R,world,prepare); window.__fs={R,P,I,S,world,opt,dusk,marks}; window.__night=t=>dusk.now(t);

  // the rest of the school arrives while the stairs are being walked, a bite in every frame
  const fail={}; let resting=[]; const rest=()=>new Promise(r=>{ let done=false; const go=()=>{ if(!done){ done=true; r(); } }; resting.push(go); setTimeout(go,400); });
  (async()=>{ try{ const s=await prepare('',new URL('../data/boards.jpg',import.meta.url).href); R.board=await R.setStrips(s,rest); }catch{ try{ R.board=R.setSign(0,0,await again(()=>picture('boards.jpg'))); }catch(e){ console.error(e); } }
    await later(); const more=new URLSearchParams(location.search).get('with'); for(const n of [...new Set([...(more?[more]:[]),...ORDER])]) try{ // ?with=name tries out a place that is not in the order yet
      const r=await again(()=>prepare(n)); await rest(); if(r.m.more?.live) await (await import('./'+r.m.more.live+'.js')).live(window.__fs,r,rest); await R.addArea(r,rest); await rest(); if(r.D.room!==1){ world.fill(n); if(n==='stairwell') world.well=well=stairwell(R,world,P); } else { world.furnish(n); world.ready(n); } }catch(e){ console.error(e); fail[n]=String(e.message||e).slice(0,120); }
    for(const n of ['main',...ORDER]) try{ await dusk.fetch(n,rest); }catch(e){ console.error('no night for '+n,e); } for(;;){ dusk.make(); if(dusk.set) break; await rest(); } })();

  let hintT=0; const tell=(t,ms)=>{ if(hint.textContent!==t) hint.textContent=t; hint.style.opacity=1; clearTimeout(hintT); hintT=setTimeout(()=>{ hint.style.opacity=0; },ms); };
  let auto=false; const gi=gl.getExtension('WEBGL_debug_renderer_info'),gpu=gi?String(gl.getParameter(gi.UNMASKED_RENDERER_WEBGL)):'';
  const showMeter=()=>{ meter.hidden=!['#fps','#wade'].includes(location.hash); auto=location.hash==='#wade'; if(auto&&world.here==='main'){ P.p=[8.6,-.42,10]; P.v=[0,0,0]; } }; showMeter(); addEventListener('hashchange',showMeter);

  // for trying things out only, never on in the game itself: open the page with #test, then N, or the word in the corner, turns day into night at once and back
  let want=null; if(window.__test||/test/.test(location.hash)){ const b=document.createElement('button'),show=()=>{ b.textContent=want!==null?'夜晚還在準備…':R.time?'夜晚 → 白天 (N)':'白天 → 夜晚 (N)'; },flip=()=>{ want=want===null?1-R.time:null; show(); }; b.style.cssText='position:fixed;right:10px;top:10px;padding:8px 12px;border:0;border-radius:4px;background:#0008;color:#fff;font:14px sans-serif;z-index:3'; b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); flip(); }); addEventListener('keydown',e=>{ if(e.code==='KeyN'&&!e.repeat) flip(); }); document.body.append(b); show();
    setInterval(()=>{ if(want!==null&&dusk.ready()){ dusk.now(want); want=null; } show(); },200); }

  // resolution follows the graphics chip, which slows down as it warms up. The canvas stays as large as the window and the renderer enlarges its picture to it, see enlarge.js. Its own pictures are made
  // exactly as large as is drawn: a multisampled one is copied out whole, however little of it is used. Making them anew takes a moment, so the size goes in steps
  const max=phone?1.1e6:1.3e6; const STEPS=[.5,.58,.66,.73,.8,.9,1]; let W=0,H=0,w=0,h=0,qi=phone?4:3,q=STEPS[qi];
  const size=()=>{ const d=Math.min(devicePixelRatio||1,phone?2:1.5),x=innerWidth*d,y=innerHeight*d,k=Math.min(1,Math.sqrt(max/(x*y))); W=Math.max(16,Math.round(x*k)); H=Math.max(16,Math.round(y*k)); fit(); };
  const fit=()=>{ R.scale=q; w=Math.max(16,Math.round(W*q)); h=Math.max(16,Math.round(H*q)); R.screen=[W,H]; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } }; size(); addEventListener('resize',size);
  // beat: the time from one picture of the screen to the next, 17 to 18 ms on most. A screen that is a little slower than sixty pictures a second must not be taken for a chip that is too slow.
  // Where the browser tells how long the chip was at work (R.gpu) that decides, otherwise the time between two pictures
  let ema=22,hold=0,shy=0,beat0=16.7,seen=[]; const adapt=raw=>{ if(raw>200) return; ema+=(Math.min(raw,70)-ema)*.05; hold+=raw; seen.push(raw); if(seen.length>=90){ const b=seen.sort((x,y)=>x-y)[9]; if(b>15.5&&b<21) beat0+=(b-beat0)*.5; seen=[]; } if(hold<900) return; let n=qi; const g=R.gpu,k=i=>.3+.7*(STEPS[i]/q)**2;
    if(g!==undefined){ if(g>beat0*1.02&&ema>beat0*1.1){ while(n>0&&g*k(n)>beat0*.92) n--; } else if(hold>5000*(1+shy)&&qi<STEPS.length-1&&g*k(qi+1)<beat0*.86&&ema<beat0*1.12) n=qi+1; }
    else if(ema>beat0*1.14) n=Math.max(0,qi-(ema>beat0*1.6?2:1)); else if(ema<beat0*1.045&&hold>5000*(1+shy)) n=Math.min(STEPS.length-1,qi+1); // each time a larger picture turned out too much, waits longer before it tries again
    if(n===qi) return; if(n<qi&&hold<15000) shy=Math.min(8,shy+1); qi=n; q=STEPS[qi]; fit(); hold=0; if(R.gpu!==undefined) R.gpu=undefined; };

  // #wade walks the same loop by itself, so the frame rate can be read while wading
  const path=[[7,9.8],[12.2,9.8],[12.2,10.3],[8.8,10.7],[7.1,10.3]]; let leg=0;
  const wade=dt=>{ const [x,z]=path[leg%path.length],dx=x-P.p[0],dz=z-P.p[2]; if(Math.hypot(dx,dz)<.35) leg++; const w=Math.atan2(-dx,-dz); let d=(w-P.yaw)%6.2832; if(d>Math.PI) d-=6.2832; if(d<-Math.PI) d+=6.2832; I.lx=-d*Math.min(1,dt*3); I.ly=(P.pitch+.35)*Math.min(1,dt*2); I.z=Math.abs(d)<.8?1:0; };
  const tail=(L,k)=>{ const s=[...L].sort((a,b)=>a-b); return s.length?s[Math.min(s.length-1,Math.floor(s.length*k))]:0; }, mean=L=>L.reduce((a,b)=>a+b,0)/Math.max(1,L.length);
  let log=[],shown=0,minute=[],minutes=[],t60=0; const measure=(t,raw)=>{ log.push(raw); if(log.length>150) log.shift(); minute.push(raw); t60+=raw; if(t60>=60000){ minutes.push([1000/mean(minute),tail(minute,.95),tail(minute,.99)]); window.__fs.minutes=minutes; minute=[]; t60=0; }
    if(t-shown>400){ shown=t; const m=mean(log); meter.textContent=`${(1000/m).toFixed(1)} fps  平均 ${m.toFixed(1)} ms  最慢5% ${tail(log,.95).toFixed(1)} ms${R.gpu?'  顯示晶片 '+R.gpu.toFixed(1)+' ms':''}\n解析度 ${w}×${h} → ${W}×${H}  三角形 ${(R.stats.tris/1000|0)}k  水深 ${P.imm.toFixed(2)} m\n${gpu}`+minutes.slice(-6).map((v,i)=>`\n第 ${Math.max(0,minutes.length-6)+i+1} 分鐘  ${v[0].toFixed(1)} fps  最慢5% ${v[1].toFixed(1)}  最慢1% ${v[2].toFixed(1)} ms`).join(''); } };

  // the eye: quick to be dazzled, slow to see in the dark. used: the light it has got used to
  let exp=1.6,used=null; const look=dt=>{ const s=Math.log(R.lum(R.area,P.cam)); used??=s; used+=(s-used)*Math.min(1,dt*(s>used?.5:.2)); const d=s-used,g=d>0?Math.min(2.2,Math.exp(d*.3)):Math.max(.5,Math.exp(d*.16)); exp+=(R.meter(R.area,P.cam,P.under)*g-exp)*Math.min(1,dt*3); R.exposure=exp; R.glare=.1*Math.max(1,g); };

  let t0=performance.now(),beat=0;
  const loop=t=>{ requestAnimationFrame(loop); const raw=t-t0; t0=t; const dt=Math.min(.05,raw/1000); if(document.hidden) return;
    I.poll(); if(auto) wade(dt); P.update(dt,I); well?.tick(P,dt); if(I.used) world.use(P); world.bump(P,I.z); if(world.waiting) tell(fail[world.waiting]?'這扇門後面載入失敗：'+fail[world.waiting]:'這扇門後面還在載入',1800); I.done();
    world.update(dt,P); P.events.push(...world.events.splice(0)); for(const e of P.events){ if(e.t==='step') world.step(P,e); S.event(e,P); }
    S.room=world.here==='r3'?'hall':world.here[0]==='r'?'class':world.size(P); S.night=R.time?R.eye:0; if(R.time) S.lamp=dusk.lamp(P); S.update(dt,P); deep.update(dt,P,world.here==='stairwell'?Math.max(0,-P.cam[1]):null); dusk.tick(P,dt);
    look(dt);
    const fov=innerWidth<innerHeight?1.35:1.13,lean=R.scale<.6&&HEAVY.has(world.here); Object.assign(opt,lean?LEAN:{ms:phone?2:4,msb:undefined,msc:undefined}); R.frame({see:well&&world.here==='stairwell'?well.see(P.cam,P.pitch,fov):world.see(),sheets:world.sheets(),lens:world.lens(P),p:P.cam,yaw:P.yaw,pitch:P.pitch,roll:P.roll,fov},lean?w+1:w,h,dt,null,w,h);
    const next=resting.shift(); if(next) next(); else if((beat=(beat+1)%(dusk.busy?2:3))===0) R.warm(); // one bite of loading, or one small piece of getting ready, never both
    adapt(raw); if(!meter.hidden) measure(t,raw); };
  R.ready(R.area,true); mark('ready');
  requestAnimationFrame(tt=>{ t0=tt; loop(tt); mark('first picture'); veil.style.opacity=0; setTimeout(()=>{ veil.hidden=true; },1600); tell(phone?'左手走，右手看。門走過去就會開。看著下面往前，就會潛下去。':'WASD 走，滑鼠看，空白鍵小跳。門走過去就會開。看著下面往前，就會潛下去。',7500); });
}
boot().catch(e=>{ console.error(e); say('載入失敗：'+String(e.message).slice(0,160)); });
