// node tools/phone/touch.mjs [folder for pictures] : two thumbs, played through Chrome's own touch input, upright and sideways, with the notch and the home bar of an iPhone. What it cannot tell: how it feels, and what Safari itself does with a finger
import fs from 'fs'; import {open} from './open.mjs'; const to=process.argv[2]||'/tmp/touch'; fs.mkdirSync(to,{recursive:true}); const wait=ms=>new Promise(r=>setTimeout(r,ms)); let bad=0; const see=(ok,...t)=>{ if(!ok) bad++; console.log(ok?'  ok ':'  NO ',...t); };
for(const [name,w,h,safe] of [['upright',390,844,{top:47,bottom:34,left:0,right:0}],['sideways',844,390,{top:0,bottom:21,left:47,right:47}]]){ console.log(name); const {pg,cdp,close,say}=await open({w,h,dpr:1,raf:'step',ledger:false}); await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{...safe,topMax:safe.top,bottomMax:safe.bottom,leftMax:safe.left,rightMax:safe.right}}).catch(e=>console.log('  no safe areas in this Chrome:',e.message));
  await pg.waitForFunction(()=>globalThis.__fs?.marks?.some(m=>m[0]==='ready'),{timeout:600000,polling:100}); // Keep the touch viewport at CSS resolution. Skip intermediate draws during long input-only loops.
  await pg.evaluate(()=>{ const {R}=__fs,draw=R.frame; R.frame=(...args)=>{ if(self.paint) draw(...args); }; });
  const step=(n=1)=>pg.evaluate(n=>{ for(let i=0;i<n;i++){ self.paint=i===n-1; __step(33.4); } self.paint=false; const {P,I,R}=__fs; return {p:[...P.p],yaw:P.yaw,pitch:P.pitch,swim:P.swim,cam:[...P.cam],under:P.under,sp:P.sp,air:P.air,hop:document.getElementById('hop').className,on:__fs.S.on,ring:document.querySelector('.ring').className,rise:document.getElementById('rise').className,dive:document.getElementById('dive').className}; },n);
  const pts=new Map(),send=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[...pts.values()]:[...pts.values()]}),down=async(id,x,y)=>{ pts.set(id,{id,x,y,radiusX:12,radiusY:12,force:.5}); await send('touchStart'); await wait(40); },move=async(id,x,y,n=6)=>{ const p=pts.get(id),x0=p.x,y0=p.y; for(let i=1;i<=n;i++){ p.x=x0+(x-x0)*i/n; p.y=y0+(y-y0)*i/n; await send('touchMove'); await wait(4); } },up=async id=>{ pts.delete(id); await send(pts.size?'touchMove':'touchEnd'); await wait(40); }; // Chrome takes a finger that is no longer in the list for lifted
  // the first touch: sound
  await pg.evaluate(()=>{ self.__ac=[]; const A=self.AudioContext; self.AudioContext=class extends A{ constructor(...a){ super(...a); __ac.push(this); } }; self.__ev=[]; for(const t of ['click','contextmenu','selectstart','dblclick','scroll']) addEventListener(t,e=>__ev.push(t+(e.defaultPrevented?' stopped':'')),{capture:false}); });
  let a=await step(4); await wait(1700); const LX=w<h?95:170,LY=h-(w<h?190:130),RX=w-(w<h?110:200),RY=LY-40; await down(1,LX,LY); await wait(60); let b=await step(1); const early=await pg.evaluate(()=>__ac.map(c=>c.state).join()); see(b.ring.includes('on'),'a ring under the left thumb'); await move(1,LX,LY-50); b=await step(45); const went=Math.hypot(b.p[0]-a.p[0],b.p[2]-a.p[2]); see(went>.8,`left thumb up: walked ${went.toFixed(2)} m in a second and a half`); await pg.screenshot({path:`${to}/${name}-walk.png`});
  // the right one at the same time
  const y0=b.yaw,p0=b.pitch; await down(2,RX,RY); await move(2,RX+65,RY+30); b=await step(20); see(Math.abs(b.yaw-y0)>.3&&Math.abs(b.pitch-p0)>.05&&b.sp>.1,`right thumb at the same time: turned ${((b.yaw-y0)*57.3).toFixed(0)}°, tilted ${((b.pitch-p0)*57.3).toFixed(0)}°, still walking ${b.sp.toFixed(1)} m/s`); await up(2); await step(20); await up(1); await wait(30); b=await step(40); see(!b.ring.includes('on')&&b.sp<.06,'thumb lifted: stands still, the ring is gone'); const later=await pg.evaluate(()=>__ac.map(c=>c.state).join()); see(later.includes('running'),`sound: ${early||'none'} while the first finger was down, ${later} once it was lifted`);
  await pg.screenshot({path:to+'/'+name+'-look.png'});
  // Return to the dry starting landing for a full-height hop.
  await pg.evaluate(()=>{ const {P,world}=__fs; world.put('main',P,[2.75,1.23,-5]); P.yaw=Math.PI; P.pitch=-.22; });
  await step(20);
  // Hold the button through landing, then tap it between two frames.
  const jump=await pg.evaluate(()=>{ const r=document.getElementById('hop').getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]; });
  await down(7,...jump); const peak=await step(7); await pg.screenshot({path:to+'/'+name+'-hop.png'});
  const landed=await step(16); await up(7);
  see(peak.air>.28&&!landed.air,'a single hop when held, metres:',peak.air,landed.air);
  await down(8,...jump); await up(8); see((await step(7)).air>.28,'a quick tap between frames hops again'); await step(20);
  await pg.evaluate(()=>{ const {P,world}=__fs; world.put('main',P,[8.6,-.42,10]); });
  await step(20); await down(8,...jump); await up(8); const wet=await step(5);
  see(wet.air>.1&&wet.air<.18,'smaller hop while wading',wet.air); await step(20);
  // Start on the landing just outside the unlit passage. Only the thumbs move the player from here.
  const door=await pg.evaluate(()=>{
    const {P,R,world}=__fs,exit=R.area.m.exits.find(e=>e.kind==='dark'),{p,y,yaw}=exit;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    world.put('main',P,[p[0]-.75*c-.2*s,y,p[1]-.75*s+.2*c]);
    P.yaw=Math.atan2(-c,-s); P.pitch=-.15;
    return {p,c,s};
  });
  await step(10);
  const distance=b=>(b.p[0]-door.p[0])*door.c+(b.p[2]-door.p[1])*door.s;
  const start=distance(await step());
  await down(9,LX,LY); await move(9,LX,LY-56);
  const inside=distance(await step(52)); await up(9); await step(8);
  see(start<0&&inside>2,'walked through dark entrance',start,inside);
  const meter=()=>pg.evaluate(()=>{ const {R,P,world}=__fs; return {q:R.gloom.q,black:R.gloom.black,p:P.p,here:world.here}; });
  const before=await meter(); await pg.screenshot({path:to+'/'+name+'-enter.png'});
  for(let i=0;i<90;i++) await step();
  const after=await meter(); await pg.screenshot({path:to+'/'+name+'-adapted.png'});
  see(after.black>.4&&after.q>before.q,'daylight adaptation',before,after);
  // running, creeping
  const speed=async d=>{ await pg.evaluate(()=>{ const {P}=__fs; P.p=[2.75,1.23,-5]; P.v=[0,0,0]; P.yaw=Math.PI/2; }); await down(1,LX,LY); await move(1,LX,LY-d); const r=(await step(12)).sp; await up(1); await step(20); return r; }; const v=[]; for(const d of [5,14,30,56,95]) v.push(+(await speed(d)).toFixed(2)); see(v[0]<.05&&v[1]<v[2]&&v[2]<v[3]&&v[4]>v[3]*1.3,'5, 14, 30, 56, 95 points from the middle:',v.join(', '),'m/s');
  // a tap uses, a drag does not
  await pg.evaluate(()=>{ self.__used=0; const u=__fs.world.use; __fs.world.use=P=>{ __used++; return u(P); }; }); // Give the tap a known duration even if the software renderer stalls between CDP calls.
  const stamp=Date.now()/1000;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:3,x:RX,y:RY}],timestamp:stamp});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:stamp+.08});
  await step(2); const t1=await pg.evaluate(()=>__used); await down(3,RX,RY); await move(3,RX+60,RY); await up(3); await step(2); const t2=await pg.evaluate(()=>__used); see(t1===1&&t2===1,'80 ms tap, then drag: use counts',t1,t2);
  // in deep water
  const swim=p=>pg.evaluate(p=>{ const {P}=__fs; P.p=[p[0],-1.5,p[2]]; P.v=[0,0,0]; P.camY=.06; P.pitch=0; P.swim=1; },p),deep=await pg.evaluate(()=>{ const {world:w}=__fs,round=(x,z,r)=>[...Array(12)].every((_,i)=>[-.3,-1,-1.9].every(y=>w.q.in(x+r*Math.cos(i*.5236),y,z+r*Math.sin(i*.5236)))&&w.q.floor(x+r*Math.cos(i*.5236),z+r*Math.sin(i*.5236),0)<-2.6); for(let x=1;x<34;x+=.5) for(let z=3;z<18;z+=.5) if(w.q.in(x,.4,z)&&[.4,.9,1.5,2.1].every(r=>round(x,z,r))) return [x,-3,z]; return null; }); if(deep) await swim(deep);
  if(deep){ b=await step(60); see(b.swim>.5&&!b.hop.includes('on')&&b.dive.includes('on')&&!b.rise.includes('on'),`afloat, eyes ${b.cam[1].toFixed(2)} m over the water: the arrow down is there, the one up is not`); await pg.screenshot({path:`${to}/${name}-afloat.png`}); const box=id=>pg.evaluate(id=>{ const r=document.getElementById(id).getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; },id),mid=r=>[r[0]+r[2]/2,r[1]+r[3]/2]; const D=mid(await box('dive')),U=mid(await box('rise'));
    await down(4,...D); b=await step(60); see(b.under&&b.cam[1]<-.6,`arrow down held two seconds: eyes at ${b.cam[1].toFixed(2)} m`); see(b.rise.includes('on'),'the arrow up has appeared'); await pg.screenshot({path:`${to}/${name}-under.png`}); const y1=b.yaw; await move(4,D[0]-70,D[1]-8); b=await step(4); see(Math.abs(b.yaw-y1)>.2,'the thumb on the arrow can look about as well'); await up(4); const y2=(await step(1)).cam[1]; b=await step(60); see(Math.abs(b.cam[1]-y2)<.6,`let go: hangs there, ${y2.toFixed(2)} → ${b.cam[1].toFixed(2)} m`); await down(5,...U); b=await step(75); await up(5); see(!b.under,`arrow up held: eyes at ${b.cam[1].toFixed(2)} m`); b=await step(60);
    // without the arrows: looking down and swimming, looking up and swimming
    await down(2,RX,RY); await move(2,RX,RY+130); await up(2); await down(1,LX,LY); await move(1,LX,LY-56); b=await step(75); see(b.under&&b.cam[1]<-.5,`looking down (${(b.pitch*57.3).toFixed(0)}°) and swimming on: eyes at ${b.cam[1].toFixed(2)} m`); await pg.evaluate(p=>{ const {P}=__fs; P.p=[p[0],-3.4,p[2]]; P.v=[0,0,0]; P.pitch=0; },deep); const y3=(await step(1)).cam[1]; await down(2,RX,RY); await move(2,RX,RY-220); await up(2); b=await step(75); see(b.cam[1]>y3+.3,`looking up (${(b.pitch*57.3).toFixed(0)}°) and swimming on: ${y3.toFixed(2)} → ${b.cam[1].toFixed(2)} m`); await up(1); await step(20); }
  else see(false,'no deep water found');
  // beside the rim of a floor with a railing on it: there the feet find the floor and cannot stand on it
  const rims=await pg.evaluate(()=>{ const {world:w,P,I}=__fs,out=[]; for(let x=1;x<34&&out.length<60;x+=.35) for(let z=3;z<18;z+=.35){ if(!w.q.in(x,-.3,z)||!w.q.in(x,.3,z)||w.q.floor(x,z,-.4)>-2.6) continue; let g=-9; for(const [a,b] of [[.13,0],[-.13,0],[0,.13],[0,-.13]]) g=Math.max(g,w.q.floor(x+a,z+b,-.33)); if(g>-.6&&g<-.33) out.push([x,-3,z]); } return out; }); let worst=null,tried=0; for(const p of rims){ const r=await pg.evaluate(p=>{ const {P,I}=__fs; P.p=[p[0],-1.5,p[2]]; P.v=[0,0,0]; P.camY=.06; P.pitch=0; P.swim=1; for(let i=0;i<25;i++) __step(33.4); if(P.swim<.5) return null; const poll=I.poll; I.poll=()=>{ poll(); I.down=true; }; for(let i=0;i<70;i++) __step(33.4); I.poll=poll; return [P.cam[1],Math.hypot(P.p[0]-p[0],P.p[2]-p[2])]; },p); if(!r) continue; tried++; if(!worst||r[0]>worst[0]) worst=[...r,p]; } see(tried&&worst[0]<-.5,`beside a rim, arrow down, ${tried} spots of ${rims.length}: the worst has its eyes at ${worst?.[0].toFixed(2)} m`,JSON.stringify(worst));
  // the edges
  await pg.evaluate(()=>{location.hash='phone';}); await step();
  const E=await pg.evaluate(()=>[...document.querySelectorAll('.swim,#meter')].map(e=>{ const r=e.getBoundingClientRect(); return [e.id,r.left,r.top,r.right,r.bottom].map(v=>typeof v==='number'?Math.round(v):v); })); for(const [id,l,t,r,bt] of E) see(l>=safe.left&&t>=safe.top&&r<=w-safe.right&&bt<=h-safe.bottom,`${id} ${r-l}×${bt-t} keeps clear of the notch and the home bar`,[l,t,r,bt].join()); await down(6,w/2,h-6); b=await step(3); see(!b.ring.includes('on'),'a thumb on the home bar does nothing'); await up(6);
  // nothing the browser does by itself
  await down(1,LX,LY); await wait(700); await move(1,LX+3,LY); await up(1); for(let i=0;i<2;i++){ await down(1,RX,RY); await up(1); await wait(60); } await down(1,w*.4,h*.5); await down(2,w*.6,h*.5); await move(1,w*.2,h*.3); await move(2,w*.8,h*.7); await up(1); await up(2); await wait(200); const s=await pg.evaluate(()=>({scale:visualViewport.scale,x:scrollX,y:scrollY,sel:String(getSelection()),ev:[...new Set(__ev)]})); see(s.scale===1&&!s.x&&!s.y&&!s.sel&&!s.ev.some(e=>/contextmenu$|selectstart$|dblclick$|scroll/.test(e)),'long press, double tap, two fingers apart: size',s.scale,'moved',s.x,s.y,'marked "'+s.sel+'"',s.ev.join(' ')||'nothing');
  // turned over while a thumb is down
  await down(1,LX,LY); await move(1,LX,LY-50); await step(5); await pg.setViewport({width:h,height:w,deviceScaleFactor:1,isMobile:true,hasTouch:true}); await wait(500); b=await step(30); const c=await pg.evaluate(()=>{ const c=document.getElementById('view'); return [c.width,c.height,innerWidth,innerHeight]; }); see(!b.ring.includes('on')&&Math.abs(c[0]/c[1]-c[2]/c[3])<.01,`turned over: the picture is ${c[0]}×${c[1]} for ${c[2]}×${c[3]}, nobody walks on alone`); pts.clear();
  if(say.length) see(false,'the page said',say.slice(0,3)); await close(); }
console.log(bad?bad+' wrong':'all well'); process.exit(bad?1:0);
