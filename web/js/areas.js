// Registry of areas. Add an entry to grow the school: its geometry, its light, its sun window.
import { plan1, plan2, plan3, plan4, done } from './places.js';
// a carved place says for itself how large it is
const place=(plan,step)=>{ let m=null; const get=()=>m??=done(plan()); return { build:()=>{ const r=get(); m=null; return r; }, get probes(){ const b=get().box3; return {min:[b.x[0],-3.6,b.z[0]],max:[b.x[1],b.top-.1,b.z[1]],step}; }, get sun(){ const b=get().box3,s=Math.max(b.x[1]-b.x[0],b.z[1]-b.z[0])+7; return {x0:b.x[0]-2,z0:b.z[0]-2,size:s}; }, get sunY(){ return [-4.2,get().box3.top+.4]; } }; };
import { buildR1, buildR2, buildR3 } from './rooms.js';
export const AREAS={
  main:place(plan1,.95), k2:place(plan2,1.0), k3:place(plan3,1.0), k4:place(plan4,1.0),
  r1:{ build:buildR1, probes:{min:[4.1,-.3,-7.8],max:[12.6,2.6,-.4],step:.6}, sun:{x0:2.5,z0:-10,size:13}, env:[{p:[8.3,1.2,-4.1],a:[3.9,-.42,-8],b:[12.7,2.72,-.2]}] },
  r2:{ build:buildR2, full:true, probes:{min:[13.1,-.3,-7.8],max:[21.6,2.6,-.4],step:.6}, sun:{x0:11.5,z0:-11,size:14} },
  r3:{ build:buildR3, edge:.9, probes:{min:[2.4,.2,-34],max:[51.6,11.4,-.6],step:1.9}, sun:{x0:0,z0:-37,size:58}, sunY:[-1,13.4], env:[{p:[14,3,-16],a:[2,-.15,-34.2],b:[52,12,-.2]},{p:[38,3,-16],a:[2,-.15,-34.2],b:[52,12,-.2]}] },
};
// the plans themselves, for the offline tools
export const PLANS={main:plan1,k2:plan2,k3:plan3,k4:plan4};
