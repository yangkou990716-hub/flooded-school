// node tools/reach.mjs [areas...] : floods a place on foot and afloat; every way on must be reachable, and nowhere may be a trap
import {flood,mid} from './nav.mjs'; import {PLANS,extend} from '../web/js/areas.js'; import {CON} from '../web/js/kit.js';
const want=process.argv.slice(2); let bad=0;
for(const n of want.length?want:Object.keys(PLANS)){ await extend(n); const k=PLANS[n](),x0=k.exits[0],c0=Math.cos(x0.yaw),s0=Math.sin(x0.yaw),{cells:L,g}=flood(k,[[x0.p[0]+.6*c0,x0.y,x0.p[1]+.6*s0]]);
  const inn=L.map(()=>[]); for(const c of L) for(const o of c.o) inn[o.n].push(c.n); const ok=new Uint8Array(L.length),st=[0]; ok[0]=1; while(st.length) for(const p of inn[st.pop()]) if(!ok[p]){ ok[p]=1; st.push(p); } const trap=L.filter(c=>!ok[c.n]);
  const miss=k.exits.filter(x=>{ const [X,Z]=mid(x,CON[x.kind]); return !L.some(c=>Math.hypot(c.x-X,c.z-Z)<.6&&Math.abs(c.y-x.y)<2.4); }); bad+=(trap.length>2?trap.length:0)+miss.length;
  const doors=n==='main'?[[5,0],[11.6,0],[14,0],[20.6,0],[23,0],[29.6,0]].filter(([a])=>!L.some(c=>Math.hypot(c.x-a,c.z-.35)<.45&&Math.abs(c.y+.42)<.3)):[]; bad+=doors.length;
  console.log(n.padEnd(5),'cells',L.length,'ways on',k.exits.map(x=>x.kind+(CON[x.kind].rise?'/'+x.to:'')).join(' '),miss.length?'| NOT REACHED: '+miss.map(x=>x.kind+' '+x.p.map(v=>v.toFixed(1))).join('; '):'| all reached',trap.length>2?'| CANNOT COME BACK '+trap.length+': '+[...new Set(trap.map(c=>[Math.round(c.x),c.y.toFixed(1),Math.round(c.z)].join('/')))].slice(0,10).join('  '):'',doors.length?'| DOORS NOT REACHED '+doors.map(d=>d[0]):''); }
process.exit(bad?1:0);
