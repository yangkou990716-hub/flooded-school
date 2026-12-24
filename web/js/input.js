// mouse (locked or dragged), keyboard, touch: left thumb walks, right thumb looks, a tap uses
export function makeInput(el){
  const I={x:0,z:0,lx:0,ly:0,run:false,up:false,down:false,used:false,hop:false}, K=new Set(), T=new Map(); let ax=0,ay=0,drag=null,locked=false,moved=0; I.touch=false;
  const map={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r',ShiftLeft:'run',ShiftRight:'run',Space:'up',KeyC:'down',ControlLeft:'down'};
  addEventListener('keydown',e=>{ if(map[e.code]){ if(e.code==='Space'&&!e.repeat) I.hop=true; K.add(map[e.code]); e.preventDefault(); I.any?.(); } if((e.code==='KeyE'||e.code==='Enter')&&!e.repeat){ I.used=true; I.any?.(); } });
  addEventListener('keyup',e=>K.delete(map[e.code])); addEventListener('blur',()=>{ K.clear(); T.clear(); drag=null; });
  document.addEventListener('pointerlockchange',()=>{ locked=document.pointerLockElement===el; });
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{ I.any?.(); e.preventDefault(); if(e.pointerType==='touch'){ I.touch=true; el.setPointerCapture?.(e.pointerId); T.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,walk:e.clientX<innerWidth*.45&&![...T.values()].some(t=>t.walk),m:0}); return; }
    if(locked){ I.used=true; return; } drag={x:e.clientX,y:e.clientY}; moved=0; el.setPointerCapture?.(e.pointerId); try{ const p=el.requestPointerLock?.(); p?.catch?.(()=>{}); }catch{} });
  el.addEventListener('pointermove',e=>{ const t=T.get(e.pointerId); if(t){ const dx=e.clientX-t.x,dy=e.clientY-t.y; t.m+=Math.abs(dx)+Math.abs(dy); t.x=e.clientX; t.y=e.clientY; if(!t.walk){ const k=2.6/Math.min(innerWidth,innerHeight); ax+=dx*k; ay+=dy*k; } return; }
    if(locked){ ax+=e.movementX*.0021; ay+=e.movementY*.0021; } else if(drag){ const dx=e.clientX-drag.x,dy=e.clientY-drag.y; moved+=Math.abs(dx)+Math.abs(dy); ax-=-dx*.0042; ay+=dy*.0042; drag={x:e.clientX,y:e.clientY}; } });
  const end=e=>{ const t=T.get(e.pointerId); if(t){ if(t.m<14&&e.timeStamp-t.t<320) I.used=true; T.delete(e.pointerId); } else if(drag){ if(moved<5&&!locked) I.used=true; drag=null; } }; el.addEventListener('pointerup',end); el.addEventListener('pointercancel',e=>{ T.delete(e.pointerId); drag=null; });
  I.poll=()=>{ I.x=(K.has('r')?1:0)-(K.has('l')?1:0); I.z=(K.has('f')?1:0)-(K.has('b')?1:0); I.run=K.has('run'); I.up=K.has('up'); I.down=K.has('down'); for(const t of T.values()) if(t.walk){ const R=Math.min(innerWidth,innerHeight)*.16; I.x+=Math.max(-1,Math.min(1,(t.x-t.x0)/R)); I.z-=Math.max(-1,Math.min(1,(t.y-t.y0)/R)); } I.lx=ax; I.ly=ay; ax=ay=0; };
  I.done=()=>{ I.used=I.hop=false; }; // hop: pressed since the last picture, however briefly; held down it comes once
  return I;
}
