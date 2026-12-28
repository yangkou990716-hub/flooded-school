// The game on a phone. index.html starts this instead of main.js where the pointer is a finger. It is main.js once more, with everything in it that a phone needs otherwise; the school, its light, the water and the walking are the same files.
// When main.js gets something new, see whether it belongs here too: tools/phone/check.mjs tells when main.js has changed since the two were last laid side by side.
import {createRenderer,begin} from './render.js'; import {makePlayer} from './player.js'; import {START} from './layout.js'; import {makeAudio} from './audio.js'; import {makeWorld} from './world.js'; import {deepen} from './stairwell-sound.js'; import {makeDusk} from './dusk.js';
import {makeTouch} from './phone-touch.js'; import {patch,opening} from './phone-look.js'; import {ledger,diary,readout,afterimage,MB} from './phone-meter.js'; import {makeNear,mirrors,build,nightOf,picture,sheet,hang,file,files,keep as fetchAll,awake,hostOf,LIMIT} from './phone-near.js';
const nothing=()=>{},$=i=>document.getElementById(i),veil=$('veil'),word=$('word')||veil,hint=$('hint'),meter=$('meter'),sleep=ms=>new Promise(r=>setTimeout(r,ms)),say=t=>{ word.textContent=t; veil.hidden=false; veil.style.opacity=1; };
const retryText='網路不太穩，正在重試。',doorText='這扇門後面還在載入';
const retryLine=document.createElement('span');
retryLine.style.display='block'; retryLine.setAttribute('role','status'); retryLine.textContent=retryText;
const BEAT=1000/30, STEPS=[.42,.5,.58,.66,.73,.8,.9], BIG=1.1e6; // thirty pictures a second are enough, and leave the phone cool. How large they are, as a part of the canvas; how many points the canvas has at most
const SPECIAL=['stairwell','library','nightdoors'],SHORT={stairwell:'well',library:'lib',nightdoors:'nd'}; // places that need a world around them before they can be made
let cur=null; const log=diary(),note=e=>{ if(!cur?.isContextLost()) log.note(e); }; files.note=note; addEventListener('error',note); addEventListener('unhandledrejection',note); // cur: the graphics chip as it is held just now. What goes wrong because it has been taken away is no error, see again()
// the two printed sheets that library.js and nightdoors-live.js fetch for themselves: here the small copies, and from memory when they are wanted again
{ const f=self.fetch; self.fetch=(u,...o)=>{ const m=typeof u==='string'&&/\/data\/(library|nightdoors)\.jpg$/.exec(u); return m?sheet(m[1]).then(a=>f(a)):f(u,...o); }; }
// what has already been started before the first line of live() runs
const early={main:build('main',false),signs:picture('signs')}; early.main.catch(()=>{}); early.signs.catch(()=>{});
const NEXT=['s4']; Promise.all([file('main.js'),early.signs]).then(()=>{ for(const n of NEXT){ file(n+'.js'); file(n+'-n.js'); } },()=>{}); // prepare the closest exit now, the first classroom follows after the first picture
const S=makeAudio(),deep=deepen(S); let AC=null; { const make=S.start; S.start=()=>{ const K=self.AudioContext?'AudioContext':'webkitAudioContext',X=self[K]; if(!AC&&X) self[K]=function(...a){ return AC=new X(...a); }; try{ make(); }finally{ if(X) self[K]=X; } if(AC&&AC.state!=='running'&&!document.hidden) AC.resume?.().catch?.(()=>{}); }; } // one voice for as long as the page lives, whatever happens to the picture
const voice=Object.fromEntries(Object.entries(S).filter(([,f])=>typeof f==='function')); // nightdoors-live.js puts itself before S.update, for as long as its world lasts. The next world gets the voice as it was: otherwise the old one would stay in memory, and go on deciding what is heard
const meters=readout(meter),last=afterimage(veil); let lives=0,losses=[],qi=3,look=0,asked=0,took=0,first1=0; // qi, look: how large and how rich the picture is; kept when it has to begin anew. took: how long that took the last time

// one life of the picture: from nothing to walking about, until the graphics chip is taken away. from: where one was
async function live(from=null){ const n=lives+1; try{ await lead(from); }catch(e){ if(lives===n&&!cur?.isContextLost()) throw e; } } // taken away in the middle of getting ready: again() has been told, or will be in a moment
async function lead(from){ const life=++lives,gone=()=>life!==lives,told=e=>{ if(!gone()) note(e); },ctl=new AbortController(),{signal}=ctl; let cv=$('view'); if(life>1){ const c=cv.cloneNode(false); cv.replaceWith(c); cv=c; }
  const marks=[],mark=n=>marks.push([n,Math.round(performance.now())]); let gl=null; for(let k=0;!gl;k++){ await awake(); gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'}); if(gl?.isContextLost()) gl=null; if(!gl){ if(k>7) return say('這支手機的瀏覽器畫不出水（沒有 WebGL2）。'); await sleep(250*(k+1)); const c=cv.cloneNode(false); cv.replaceWith(c); cv=c; } } if(gone()) return; cur=gl;
  // the graphics chip has been taken away: iOS does that to pages one has left for a while. Nothing is said. Everything is made anew, from what is still in memory, and one stands where one stood
  const again=why=>{ if(gone()) return; const now=performance.now(); losses=losses.filter(t=>now-t<120000); losses.push(now); log.lost++; console.info('phone:',why); const spot=at?.()||from; ctl.abort(); lives++; if(hand) for(const k in hand) if(typeof hand[k]==='function') hand[k]=nothing; for(const k of Object.keys(gl)) delete gl[k]; /* input.js listens for as long as the page lives, and through its canvas all of this life would stay in memory */ Object.assign(S,voice); asked=now; veil.style.background=self.__fs?.R.time?'#0b1012':'#8f918a'; last.show(); say(''); if(losses.length>2){ LIMIT.places=5; LIMIT.mb=70; qi=Math.max(0,qi-1); } if(losses.length>5) return say('顯示晶片一直中斷。關掉其他 App，再重新整理一次。'); awake().then(()=>sleep(300)).then(()=>live(spot)).catch(broken); }; let at=null,hand=null;
  cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); again('顯示晶片中斷'); },{signal});
  const books=ledger(gl),pv=gl.getExtension('WEBGL_provoking_vertex'); pv?.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL); // Metal takes what is `flat` from a triangle's first corner. Left at the last, every list of corners would be written anew for every single thing drawn
  const tint=patch(gl),opt={ms:2,msb:0,msc:0,shadow:2048,texSize:512,water:{cg:160,sg:144,cau:640}}; opt.begun=begin(gl); mark('asked'); const G=opt.begun.G; tint.watch(G);
  // shadows are kept with sixteen bits a point and not thirty-two, and can be thrown away again
  let begun=0; { const b=G.begin; G.begin=(...a)=>{ begun++; return b(...a); }; } G.shadow=n=>{ const t=gl.createTexture(),f=gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D,t); gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,n,n); for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D,k,v); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return {t,f,n,bind(){ gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.viewport(0,0,n,n); }}; };
  const first=from&&!SPECIAL.includes(from.here)?hostOf(from.here):'main',coming=first==='main'&&early.main?early.main:build(first,false); early.main=null; const signs=early.signs||picture('signs'); early.signs=null; signs.catch(()=>{}); const ahead=new Map(); coming.then(()=>{ mark('school'); if(first==='main') for(const n of NEXT){ const b=build(n); b.catch(()=>{}); ahead.set(n,b); } },()=>{}); // while the first picture is being made the worker is already busy with what lies next door
  // from here on the chip is asked things and has to answer. While it makes programs some phones do not answer until it is done, and all of the page stands still for seconds (WebKit bug 251514). So first the worker gets its work, and builds the school meanwhile
  files.onRetry=()=>{
    if(gone()) return;
    if(files.retrying.has(first+'.js')||files.retrying.has('signs.jpg')) word.append(retryLine);
    else retryLine.remove();
  };
  files.onRetry();
  await file(first+'.js'); await sleep(0); while(!opt.begun.done()&&!gone()) await sleep(15); if(gone()) return; mark('programs'); const R=createRenderer(gl,opt); R.sunless(); /* asked for now and not after the first picture, or the first steps would stumble over it */ let {r,plan}=await coming; if(gone()) return; const s0=from?.p||START.p;
  // of all the mirrors of this place only the one that is looked at first is made before the first picture
  r.D.env?.sort((a,b)=>Math.hypot(a.p[0]-s0[0],a.p[2]-s0[2])-Math.hypot(b.p[0]-s0[0],b.p[2]-s0[2])); const others=mirrors(r); others(await R.addArea(r)); R.sign=await hang(R,await signs,async()=>{}); if(gone()) return;
  // world.js expects the main building to be there when it begins. Where one comes back to another place, that place stands in for it for a moment
  if(first!=='main') R.areas.main={...R.areas[first],name:'main',m:{...R.areas[first].m,exits:[]},loose:{},patches:[]}; const world=makeWorld(R); world.init(); if(first!=='main') delete R.areas.main; world.fill(first);
  const P=makePlayer(world,START),I=makeTouch(cv,{signal,wake:()=>S.start()}); I.any=()=>S.start(); hand=I;
  const nights=new Map(),dusk=makeDusk(R,world,async n=>{ let x=nights.get(n); nights.delete(n); if(!x&&n===first&&plan){ x=await nightOf(n,plan); plan=null; } return x||(await build(n)).n; }); const fs=self.__fs={R,P,I,S,world,opt,dusk,marks,books,log,tint,files}; self.__night=t=>dusk.now(t);
  let resting=[],quick=true; const rest=()=>quick?Promise.resolve():new Promise(r=>{ let done=false; const go=()=>{ if(!done){ done=true; r(); } }; resting.push(go); setTimeout(async()=>{ await awake(); go(); },300); });
  const near=fs.near=makeNear({R,world,P,dusk,fs,rest,gone,ahead,note:told}); near.nights=nights; near.start(first);

  // resolution: the canvas stays as large as the window; the renderer draws smaller and enlarges, see enlarge.js
  let W=0,H=0,w=0,h=0,q=STEPS[qi]; const fit=()=>{ q=STEPS[qi]; R.scale=q; w=Math.max(16,Math.round(W*q)); h=Math.max(16,Math.round(H*q)); R.screen=[W,H]; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } }, size=()=>{ const d=Math.min(devicePixelRatio||1,2),x=Math.max(1,innerWidth)*d,y=Math.max(1,innerHeight)*d,k=Math.min(1,Math.sqrt(BIG/(x*y)))*(self.__small||1); const a=Math.max(16,Math.round(x*k)),b=Math.max(16,Math.round(y*k)); if(a!==W||b!==H){ W=a; H=b; fit(); } }; size(); addEventListener('resize',()=>{ size(); setTimeout(()=>gone()||size(),350); },{signal});

  // coming back to where one was
  if(from){ if(from.time){ while(!R.nightPrograms(true)&&!gone()) await sleep(10); dusk.set=true; } if(gone()) return; if(first!==hostOf(from.here)) await near.raise(hostOf(from.here)); const n=hostOf(from.here); if(R.areas[n]){ world.put(n,P,from.p); P.yaw=from.yaw; P.pitch=from.pitch; P.swim=from.swim||0; const A=R.areas[n],nd=world.node(); nd.dim=from.dim??nd.dim; R.setDim(A,nd.dim); nd.v=A.var=from.v||0; if(from.lv){ nd.lv=from.lv; world.behind.setLevel(n,from.lv); } near.start(n); }
    if(from.time){ await dusk.fetch(n,async()=>{}); dusk.now(1); R.eye=from.eye??1; } dusk.since=from.since||0; world.update(1/60,P); }
  const place=()=>({here:world.here,p:P.p.map((v,i)=>+(i===1?v-P.air:v).toFixed(3)),yaw:+P.yaw.toFixed(3),pitch:+P.pitch.toFixed(3),swim:P.swim>.5?1:0,time:R.time,eye:R.eye,lv:R.area?.lv||0,dim:R.area?.dim,v:R.area?.var||0,since:Math.round(dusk.since)});
  // while one is in a classroom of the main building, what is remembered is the spot before its door
  let spot=place(),kept=0; const where=()=>{ if(world.here===hostOf(world.here)) spot=place(); return spot; },keep=now=>{ const t=performance.now(); if(!now&&t-kept<2000) return; kept=t; log.keep({state:where(),mb:+MB(books.now),most:+MB(books.most),hid:document.hidden?1:0,pic:last.url},true); }; at=where;

  // the rest: first the places next door, then the pictures and the light of the night, all while one is walking
  const background=async()=>{ if(gone()) return; const get=async(f,k)=>{ for(;;){ try{ const s=await picture(f); await rest(); if(gone()) return; R[k]=await hang(R,s,rest); return; }catch(e){ told(e); await sleep(4000); if(gone()) return; } } };
    near.run(); await get('marks','mark'); await get('boards','board'); while(!near.done()&&performance.now()-t00<25000&&!R.time&&!gone()) await sleep(300); (async()=>{ for(let k=0;k<20&&!gone();k++){ if(fs.kept=await fetchAll(gone)) break; await sleep(15000); } })().catch(told); if(!dusk.have.has(first)) await dusk.fetch(first,rest).catch(told); plan=null; // the light of the night of the first place. Nobody needs it for the first quarter of an hour
    while(performance.now()-t00<40000&&!R.time&&!gone()) await sleep(500);
    // then the programs of the night, sixteen large ones. Some phones draw nothing while one is being made. So they are made one at a time, while one stands still and looks nowhere; if one never does, they are made after three minutes all the same, with a good while in between
    while(!gone()){ await awake(); const late=()=>performance.now()-t00>180000; while(calm<.6&&!R.time&&!late()&&!gone()) await sleep(80); if(gone()) return; const k=begun; dusk.make(); if(dusk.set) break; if(begun>k&&!R.time) await sleep(calm<.6?2000:350); else await rest(); } }; const t00=performance.now(); let calm=0;

  let hintT=0; const tell=(t,ms)=>{ if(hint.textContent!==t) hint.textContent=t; hint.style.opacity=1; clearTimeout(hintT); if(ms) hintT=setTimeout(()=>{ hint.style.opacity=0; },ms); };

  // the eye, as in main.js
  let exp=1.6,used=null; const eye=dt=>{ const s=Math.log(R.lum(R.area,P.cam)); used??=s; used+=(s-used)*Math.min(1,dt*(s>used?.5:.2)); const d=s-used,g=d>0?Math.min(2.2,Math.exp(d*.3)):Math.max(.5,Math.exp(d*.16)); exp+=(R.meter(R.area,P.cam,P.under)*g-exp)*Math.min(1,dt*3); wide.tick(dt); R.exposure=exp*wide.k; R.glare=.1*Math.max(1,g); };

  // how long the graphics chip is at work on one picture. Safari does not tell, so now and then a mark is put after the last command and waited for
  let chip=0,asking=false,n=0; const ask=()=>{ if(R.gpu!==undefined){ chip=R.gpu; return; } if(asking||++n%30) return; const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0); if(!s) return; gl.flush(); asking=true; const t=performance.now(),see=()=>{ if(gone()) return; const ms=performance.now()-t,r=gl.clientWaitSync(s,0,0); if(r===gl.TIMEOUT_EXPIRED&&ms<150){ setTimeout(see,1); return; } gl.deleteSync(s); asking=false; if(ms<150) chip=chip?chip+(ms-chip)*.3:ms; }; setTimeout(see,1); };
  // too slow, or so hard at work that the phone gets hot: first the picture gets smaller, and only when it cannot get any smaller are edges left unsmoothed. Larger again only with a good deal to spare, and each time that was a mistake it waits longer
  let ema=BEAT,held=0,shy=0,warm=0; const adapt=raw=>{ if(raw>180) return; warm+=raw; if(warm<6000) return; ema+=(raw-ema)*.05; held+=raw; if(held<1200) return; const late=ema>BEAT*1.13,hot=chip>27; let to=qi; if(late||hot) to=Math.max(0,qi-(ema>BEAT*1.6?2:1)); else if(look&&held>9000*(1+shy)&&chip>0&&chip<13&&ema<BEAT*1.05){ look=0; held=0; return; } /* the look comes back before the size does */ else if(!look&&held>9000*(1+shy)&&qi<STEPS.length-1&&chip>0&&chip*(STEPS[qi+1]/q)**2<17&&ema<BEAT*1.05) to=qi+1;
    if(to===qi){ if((late||hot)&&!qi&&!look&&held>4000){ look=1; held=0; } return; } if(to<qi&&held<20000) shy=Math.min(8,shy+1); qi=to; fit(); held=0; ema=BEAT; chip=0; };

  // whoever has just come into the water floats beside the rim of the floor, and whoever wants to go down there is put back upon it (player.js, `under`). With an arrow to press that would look broken: so one slips off the rim first, and then goes down
  const depth=(x,z,y)=>{ let g=world.q.floor(x,z,y); for(const [a,b] of [[.13,0],[-.13,0],[0,.13],[0,-.13]]) g=Math.max(g,world.q.floor(x+a,z+b,y)); return g; },slip=dt=>{ if(!I.down||P.swim<=.5) return; const [x,y,z]=P.p,a=y+P.eye-.62; if(depth(x,z,a+.2)<a-.1) return;
    for(const r of [.08,.16,.24,.32,.4,.5]) for(let i=0;i<16;i++){ const c=Math.cos(i*.3927),s=Math.sin(i*.3927),u=x+c*r,v=z+s*r; if(depth(u,v,a+.2)>a-.6||![0,1,2,3,4,5,6,7].every(k=>[0,.35,.7].every(h=>world.q.in(u+.23*Math.cos(k*.7854),a+h,v+.23*Math.sin(k*.7854))))) continue; const d=Math.min(r,dt*.9); P.p=[x+c*d,y,z+s*d]; P.v[1]=0; I.down=false; return; } };
  const clock=ms=>{ const s=Math.floor(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); },name=n=>SHORT[n]||n;
  // the night is drawn once, unseen, long before it comes (dusk.js), for the chip finishes a program only when it first draws with it. That can take a phone most of a second: so it waits until one stands still and looks nowhere, and nobody notices
  dusk.tried=true; const rehearse=()=>{ if(!R.rehearse||!dusk.set||R.time||R.hold) return; if(calm<1&&dusk.since<600||!dusk.have.has(hostOf(world.here))||world.here!==hostOf(world.here)) return; R.rehearse(P.cam); R.rehearse=null; };
  const report=({fps,slow})=>`${fps} fps  最慢 5% ${slow} ms  晶片 ${chip?chip.toFixed(0)+' ms':'—'}\n${w}×${h} → ${W}×${H}${look?'  邊緣不修':''}\n記憶體：圖形 ${MB(books.now)} MB（最多 ${MB(books.most)}）  檔案 ${MB(files.bytes)} MB\n在 ${name(world.here)}  手上 ${Object.keys(R.areas).map(name).join(' ')}\n跑了 ${clock(performance.now()-t00)}  來回 ${world.crossed||0}  載入 ${near.made} 放掉 ${near.left}\n第一張圖 ${(first1/1000).toFixed(1)} 秒  晶片中斷 ${log.lost} 次${took?`（${(took/1000).toFixed(1)} 秒回來）`:''}\n被 Safari 關掉 ${log.killed} 次${log.was&&!log.was.hid?`（上次在 ${name(log.was.state?.here)}，圖形 ${log.was.mb} MB）`:''}  在背景 ${log.away} 次\n錯誤 ${log.errs}${log.err?'：'+log.err:''}`;

  const wide=opening(tint),after=last.taker(gl,cv,()=>R.time?600:3000,(u,w,h)=>wide.seen(u,w,h,R.time&&R.eye>.4)); fs.wide=wide; let t0=performance.now(); const loop=t=>{ if(gone()) return; requestAnimationFrame(loop); if(t-t0<BEAT-4) return; const raw=t-t0; t0=t; const dt=Math.min(.05,raw/1000); if(document.hidden) return;
    I.poll(); slip(dt); P.update(dt,I); world.well?.tick(P,dt); if(I.used) world.use(P); world.bump(P,I.z); I.done();
    if(world.waiting){
      const delayed=near.retrying(world.waiting);
      if(delayed) hint.style.whiteSpace='pre-line';
      tell(delayed?doorText+'\n'+retryText:doorText,delayed?0:1800);
    } else if(hint.textContent.endsWith(retryText)) tell(doorText,1800);
    near.tick(dt); world.update(dt,P); P.events.push(...world.events.splice(0)); for(const e of P.events){ if(e.t==='step') world.step(P,e); S.event(e,P); }
    S.room=world.here==='r3'?'hall':world.here[0]==='r'?'class':world.size(P); S.night=R.time?R.eye:0; if(R.time) S.lamp=dusk.lamp(P); S.update(dt,P); deep.update(dt,P,world.here==='stairwell'?Math.max(0,-P.cam[1]):null); dusk.tick(P,dt); calm=P.sp<.03&&!I.lx&&!I.ly&&!I.x&&!I.z?calm+dt:0; rehearse(); I.swim(P.swim>.5,(R.area.lv||0)-P.cam[1],P.swim>.5&&world.q.in(P.cam[0],P.cam[1]-1.7,P.cam[2]),P.swim<.3&&P.imm<.75);
    eye(dt); tint.night=R.time?R.eye:0; opt.ms=look?0:2;
    const fov=innerWidth<innerHeight?1.35:1.13; R.frame({see:world.well&&world.here==='stairwell'?world.well.see(P.cam,P.pitch,fov):world.see(),sheets:world.sheets(),lens:world.lens(P),p:P.cam,yaw:P.yaw,pitch:P.pitch,roll:P.roll,fov},look?w+1:w,h,dt,null,w,h); after(t); ask();
    const next=resting.shift(); if(next) next(); for(let k=next?2:0,t1=performance.now();k<3&&performance.now()-t1<5&&near.step();k++); // a bite of loading, or a few small pieces of getting ready
    adapt(raw); meters.frame(raw); meters.draw(t,report); keep(); };
  // away and back
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ keep(true); AC?.suspend?.(); } else { t0=performance.now(); if(gl.isContextLost()) again('回來時顯示晶片已經中斷'); else if(AC&&S.on) AC.resume?.().catch?.(()=>{}); } },{signal}); addEventListener('pagehide',e=>{ e.persisted?keep(true):log.close({}); },{signal});
  files.onRetry=nothing; retryLine.remove();
  near.now1(); if(gone()) return; mark('ready');
  quick=false; requestAnimationFrame(t=>{ if(gone()) return; t0=t-BEAT; loop(t); mark('first picture'); requestAnimationFrame(()=>background().catch(told)); first1||=performance.now(); if(asked) took=performance.now()-asked; veil.style.opacity=0; setTimeout(()=>{ if(!gone()){ veil.hidden=true; veil.style.background=''; last.hide(); $('still')?.closest('picture').remove(); } },1600); if(!from) tell('左手走，右手看，按右下角小跳。',6000); }); }
const broken=e=>{ log.note(e); say('載入失敗：'+String(e?.message||e).slice(0,160)); };
// a visit that Safari ended begins where it was ended. Ended twice within a minute, it begins at the stairs, and with less in hand
const was=log.was; if(was&&!was.hid&&was.t-was.since<60000){ LIMIT.places=5; LIMIT.mb=70; qi=2; } const spot=was?.state&&!(was.t-was.since<60000&&!was.hid)?was.state:null; if(spot) last.show(was.pic); live(spot).catch(broken);
