// node tools/phone/retry.mjs <screenshot directory>
import {open} from './open.mjs';
import {strict as assert} from 'node:assert';
import {mkdirSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
const dir=process.argv[2];
if(dir) mkdirSync(dir,{recursive:true});
const message='網路不太穩，正在重試。', opening='水正在靜下來';
const head="self.changes=[];new MutationObserver(()=>{ const s=document.querySelector('#word')?.textContent; if(s&&s!==changes.at(-1)?.[1]) changes.push([Math.round(performance.now()),s]); }).observe(document,{childList:true,subtree:true})";

async function test(name,w,h,mode){
  let offline=mode!=='normal',blockRoom=mode==='recover';
  const lose=url=>offline&&url.endsWith('/phone/main.js')||blockRoom&&url.endsWith('/phone/r1.js');
  const {pg,cdp,srv,close,say}=await open({w,h,head,dpr:1,lose,raf:'step',quiet:true,ledger:false});
  const shot=label=>dir&&pg.screenshot({path:dir+'/'+name+'-'+label+'.png'});
  const until=f=>pg.waitForFunction(f,{timeout:180000,polling:150});
  const texts=()=>pg.evaluate(()=>({word:document.querySelector('#word').textContent,hint:document.querySelector('#hint').textContent,changes}));
  try{
    console.log(name,mode);
    await until(()=>document.querySelector('#still')?.naturalWidth&&self.PHONE);
    if(offline){
      await until(()=>document.querySelector('#word span'));
      const {changes,word}=await texts();
      const elapsed=changes[1][0]-changes[0][0];
      console.log('opening ms',elapsed);
      assert.ok(elapsed>=9900);
      assert.equal(word,opening+message);
      assert.ok(await pg.evaluate(()=>{const el=document.querySelector('#word span');return getComputedStyle(el).font===getComputedStyle(el.parentNode).font&&getComputedStyle(el).display==='block'&&el.getBoundingClientRect().bottom<=innerHeight;}));
      if(mode==='blocked'){
        await until(()=>performance.now()-changes[0][0]>=45000);
        assert.equal((await texts()).word,opening+message);
        const attempts=srv.log.filter(q=>q.lost).length;
        console.log('45s, blocked requests',attempts);
        assert.ok(attempts>2);
        await shot('blocked');
        return;
      }
      await shot('retry');
      offline=false;
      await until(()=>!document.querySelector('#word span'));
      assert.equal((await texts()).word,opening);
      await shot('cleared');
    }
    await until(()=>globalThis.__fs?.marks.some(m=>m[0]==='ready'));
    if(mode==='normal') await shot('normal');
    await pg.evaluate(()=>__step(33.4)); await wait(1800);
    await until(()=>document.querySelector('#veil').hidden);
    const t=await texts();
    assert.equal(t.word,opening);
    assert.equal(t.changes.length,mode==='normal'?1:3);
    assert.ok(!t.hint.includes(message));
    await shot(mode==='normal'?'play':'recovered');
    if(blockRoom){
      // Start the background queue and give it actual wall time to retry.
      await pg.evaluate(()=>__step(33.4));
      await until(()=>__fs.files.retrying.has('r1.js'));
      await pg.evaluate(()=>__step(33.4));
      assert.ok(!(await texts()).hint.includes(message));
      await pg.evaluate(()=>{
        const {world,P}=__fs,d=world.rooms().find(d=>d.room==='r1');
        world.put('main',P,[(d.x0+d.x1)/2,-.42,.56]); P.yaw=0; P.pitch=0;
      });
      const press=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:60,y,id:1}]:[]});
      await press('touchStart',h-110); await press('touchMove',h-165);
      await pg.evaluate(()=>__step(33.4));
      assert.equal(await pg.evaluate(()=>__fs.world.waiting),'r1');
      // Hold longer than the ordinary door hint, even on a slow frame.
      await wait(2400);
      assert.ok(await pg.evaluate(()=>+getComputedStyle(document.querySelector('#hint')).opacity>.98));
      console.log('at door',await pg.evaluate(()=>[__fs.world.waiting,__fs.P.p,document.querySelector('#hint').textContent]));
      assert.equal((await texts()).hint,'這扇門後面還在載入\n'+message);
      await shot('door');
      blockRoom=false;
      await until(()=>!__fs.files.retrying.has('r1.js'));
      await pg.evaluate(()=>__step(33.4));
      assert.ok(!(await texts()).hint.includes(message));
      await shot('door-cleared');
      await press('touchEnd');
    }
    console.log('ok',name,mode,(await texts()).changes);
    assert.ok(!say.some(s=>s.startsWith('PAGE ERROR')),say.join(' '));
  }finally{await close();}
}
for(const [name,w,h] of [['upright',390,844],['sideways',844,390]])
  for(const mode of ['blocked','recover','normal']) await test(name,w,h,mode);
console.log('all well');
