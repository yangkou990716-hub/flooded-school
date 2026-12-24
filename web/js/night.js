// The one fixed night. What the moon and the sky are like, and which of the lamps still burn in every place. Read by the offline bake and by the page.
import {SUN,SUN_RGB,SIGMA,DEEP} from './light.js';
const el=17*Math.PI/180,az=15*Math.PI/180;
export const MOON=[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)]; // low, and on the other side of the windows from the afternoon sun
export const MOON_RGB=[.082,.120,.192];
export const NDEEP=DEEP.map((v,i)=>v*[.0030,.0036,.0050][i]);
// the light of a night is kept as four numbers a spot, each the cube root of how much of one kind falls there: white tubes and the ways between, small green lamps, moon and sky, and what is special to the place
export const SCALE=[4,4,.5,4];
export const HUE=[[.976,1.04,.945],[.343,1.717,.94],[.40,.55,.80],[.976,1.04,.945]];
// asday: the fourth kind burns as it does by day. on: which tubes burn at night, by their number in the plan (also ones that are dead by day), and how strongly. add: a lamp the plan does not have. sp: the ones that belong to the fourth number, with their colour
// sky: how much of the sky's own light the eye takes in through the windows there, next to the lamps inside
// catch: a patch of lamplit shelves (corner, two sides, facing, how bright) whose glow the floor in the box over (from and to y, x, z) takes on top of the baked light, and nothing else does: the edge of the upper floor of the library, to see where to put a foot
// gain: how much of each of the four kinds is taken. The first two have to stay 1: they light the ways between, and halfway through a way one passes from one place to another
export const AT={
  main:{ on:{15:.9,10:.6,6:.5,8:.8,37:1,7:.7,12:.35,16:.35}, spHue:[1.38,1.05,.57], gain:[1,1,2.8,1] },
  k2:{ on:{12:.8,6:.6,4:.7,10:.45,9:.4,8:.3}, spHue:[2.80,.14,.06], gain:[1,1,3,2.8] },
  k3:{ on:{30:.5,10:.5,27:.4,3:.35,18:.35}, gain:[1,1,2,1], spHue:[.91,.99,1.10] },
  s2:{ on:{0:.42}, gain:[1,1,2.8,1], spHue:[1.93,.86,.21] },
  s3:{ on:{}, spHue:[.52,.87,1.61] },
  s4:{ on:{}, spHue:[1.15,1.02,.83] },
  s5:{ on:{}, gain:[1,1,1.8,1] },
  s6:{ on:{}, gain:[1,1,9,3.2] },
  r1:{ on:{}, gain:[1,1,2.4,1] },
  r2:{ on:{}, spHue:[1.45,1.08,.47] },
  r3:{ on:{}, spHue:[2.72,.21,.07], gain:[1,1,2.2,1] },
  stairwell:{ on:{5:.85,21:1}, sp:{27:1,28:1,43:1,44:1,59:1,60:1}, gain:[1,1,1.9,1], asday:1 },
  k4:{ on:{15:.6,14:.5,10:.5,20:.4}, sp:{18:3}, spHue:[1.12,1.03,.79], gain:[1,1,2.3,2.2], always:1 },
  library:{ on:{}, catch:{ o:[4.9,3.22,17.7], u:[1.9,0,0], v:[0,.2,0], n:[0,0,1], c:.72, over:[2.87,2.89,0,12.9,18.6,25.3] }, sky:.32, spHue:[1.545,1.008,.444], gain:[1,1,3.2,.9], always:1 },
};
export const cfg=n=>AT[n]||{on:{}};
export {SUN,SUN_RGB,SIGMA,DEEP};
// what a glowing face of the plan gives off at night. returns [group, colour] or null
export function shines(q,name){ if(q.lamp) return [3,[230,150,66]]; if(!q.emit||q.cast) return null; const c=cfg(name),t=q.tint||0; if(q.li!==undefined){ if(!q.tube) return [0,q.emit]; const s=c.sp?.[q.li],k=s??c.on[q.li]; return k?[s?3:0,q.emit.map(v=>v/(q.k||1)*k)]:null; } if(t>.92&&t<.94) return [1,q.emit]; return null; } // panes that the day shone through are dark
// tubes that are dead by day, and lamps that only the night has: where they hang
export function lit(name,lampList=[]){ const c=cfg(name),L=[]; for(const g of ['on','sp']) for(const i in c[g]||{}){ const l=lampList[i]; if(l&&!l[3]) L.push({p:[l[0],l[1],l[2]],yaw:l[4],len:l[5],k:c[g][i],g:g==='sp'?3:0}); } for(const a of c.add||[]) L.push({len:1.2,k:1,box:1,...a,g:a.sp?3:0}); return L; }
