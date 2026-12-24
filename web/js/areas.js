// Registry of areas. A place is a plan: see README, 接一個新地方. Everything else about it is worked out from the plan.
import { plan1, plan2, plan3, plan4, done } from './places.js'; import { small1, small2, small3, small4, small5, small6 } from './small.js';
// a carved place says for itself how large it is
const place=(plan,step)=>{ let m=null; const get=()=>m??=done(plan()); return { build:()=>{ const r=get(); m=null; return r; }, get probes(){ const b=get().box3; return {min:[b.x[0],-3.6,b.z[0]],max:[b.x[1],b.top-.1,b.z[1]],step}; }, get sun(){ const b=get().box3.in,s=Math.max(b.x[1]-b.x[0]+.5*b.top,b.z[1]-b.z[0]+1.23*b.top)+4; return {x0:b.x[0]-2,z0:b.z[0]-2,size:s}; }, get sunY(){ return [-4.2,get().box3.top+.4]; } }; };
import { buildR1, buildR2, buildR3 } from './rooms.js';
export const AREAS={
  main:place(plan1,.95), k2:place(plan2,1.0), k3:place(plan3,1.0), k4:place(plan4,1.0),
  s1:place(small1,.8), s2:place(small2,.8), s3:place(small3,.8), s4:place(small4,.8), s5:place(small5,.8), s6:place(small6,.8),
  r1:{ build:buildR1, probes:{min:[4.1,-.3,-7.8],max:[12.6,2.6,-.4],step:.6}, sun:{x0:2.5,z0:-10,size:13}, env:[{p:[8.3,1.2,-4.1],a:[3.9,-.42,-8],b:[12.7,2.72,-.2]}] },
  r2:{ build:buildR2, full:true, probes:{min:[13.1,-.3,-7.8],max:[21.6,2.6,-.4],step:.6}, sun:{x0:11.5,z0:-11,size:14} },
  r3:{ build:buildR3, edge:.9, probes:{min:[2.4,.2,-34],max:[51.6,11.4,-.6],step:1.9}, sun:{x0:0,z0:-37,size:58}, sunY:[-1,13.4], env:[{p:[14,3,-16],a:[2,-.15,-34.2],b:[52,12,-.2]},{p:[38,3,-16],a:[2,-.15,-34.2],b:[52,12,-.2]}] },
};
// the plans themselves, for the offline tools
export const PLANS={main:plan1,k2:plan2,k3:plan3,k4:plan4,s1:small1,s2:small2,s3:small3,s4:small4,s5:small5,s6:small6};
// the order in which they are fetched after main; a slope down (ramp/lo) should not arrive before a slope up (ramp/hi), nor a stair before its other half. A place that lives in a file of its own is added here by name, once: web/js/<name>.js
export const ORDER=['s4','s2','s1','library','k4','s5','k2','s3','r2','k3','s6','r1','r3','stairwell','nightdoors'];
// a place in a file of its own exports plan(), which returns its Kit; step, optional, is how far apart its light probes are
export async function extend(name){ if(AREAS[name]||!/^[a-z][a-z0-9_-]*$/.test(name)) return; const m=await import('./'+name+'.js'); PLANS[name]=m.plan; AREAS[name]=place(m.plan,m.step||.9); }
