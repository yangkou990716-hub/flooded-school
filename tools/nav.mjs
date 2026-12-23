// Where a body can get to in a place, on foot and afloat: used by reach.mjs and ways.mjs
import {query} from '../web/js/carve.js';
export function flood(k,S,g=.25){ const q=query(k.c.v,k.c.blocks),R=.225,ring=[...Array(8)].map((_,i)=>[Math.cos(i*.7854)*R,Math.sin(i*.7854)*R]);
  const clear=(x,a,b,z)=>{ for(const y of [a+.03,(a+b)/2,b]){ if(!q.in(x,y,z)) return false; for(const [u,v] of ring) if(!q.in(x+u,y,z+v)) return false; } return true; }, floor=(x,z,y)=>{ let f=q.floor(x,z,y); for(let i=0;i<8;i+=2) f=Math.max(f,q.floor(x+ring[i][0]*.55,z+ring[i][1]*.55,y)); return f; };
  const N=new Map(),key=(i,j,y)=>i+','+j+','+Math.round(y/.12),Q=[]; const add=(i,j,y,m)=>{ const K=key(i,j,y); if(!N.has(K)){ N.set(K,{i,j,y,x:i*g,z:j*g,m,n:N.size,o:[]}); Q.push(N.get(K)); } return N.get(K); }; for(const s of S) add(Math.round(s[0]/g),Math.round(s[2]/g),s[1],'w');
  while(Q.length&&N.size<400000){ const c=Q.pop(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const i=c.i+a,j=c.j+b,x=i*g,z=j*g; if(c.m==='w'){ for(const h of [0,.06,.12,.18,.24,.5,.8]) if(clear(x,c.y+h,c.y+h+1.68,z)){ let y=floor(x,z,c.y+h+.02); if(y<-50) break; if(y<-1.24) c.o.push(add(i,j,-1.47,'s')); else c.o.push(add(i,j,y,'w')); break; } } else { const ey=c.y+1.56; if(clear(x,ey-.62,ey+.13,z)) c.o.push(add(i,j,c.y,'s')); if(c.y>-1.6){ const y=floor(x,z,.6); if(y>-1.05&&clear(x,y+.01,y+1.68,z)) c.o.push(add(i,j,y,'w')); } } }
    if(c.m==='s') for(const d of [-.24,.24]){ const y=c.y+d,ey=y+1.56; if(y<=-1.46&&clear(c.i*g,ey-.62,ey+.13,c.j*g)) c.o.push(add(c.i,c.j,y,'s')); } }
  return {q,cells:[...N.values()],g}; }
export const mid=(x,C)=>{ const m=C.mid,c=Math.cos(x.yaw),t=Math.sin(x.yaw); return [x.p[0]+m[0]*c-m[1]*t,x.p[1]+m[0]*t+m[1]*c]; };
