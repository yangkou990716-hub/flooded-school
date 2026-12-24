// The one fixed night. What the moon and the sky are like, and which of the lamps still burn in every place. Read by the offline bake and by the page.
import {SUN,SUN_RGB,SIGMA,DEEP} from './light.js';
const el=17*Math.PI/180,az=15*Math.PI/180;
export const MOON=[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)]; // low, and on the other side of the windows from the afternoon sun
export const MOON_RGB=[.115,.163,.250];
export const NDEEP=DEEP.map((v,i)=>v*[.0030,.0036,.0050][i]);
// the light of a night is kept as four numbers a spot, each the cube root of how much of one kind falls there: white tubes and the ways between, small green lamps, moon and sky, and what is special to the place
export const SCALE=[4,4,.5,4];
export const HUE=[[.976,1.04,.945],[.343,1.717,.94],[.40,.55,.80],[.976,1.04,.945]];
// on: which tubes burn at night, by their number in the plan (also ones that are dead by day), and how strongly. add: a lamp the plan does not have. sp: the ones that belong to the fourth number, with their colour
export const AT={
  stairwell:{ on:{5:.85,21:1} },
  k4:{ on:{15:.6}, sp:{18:3}, spHue:[1.19,1.02,.72], gain:[1,1,1,1.7], always:1 },
  library:{ on:{}, spHue:[1.545,1.008,.444], gain:[1,1,1,.8], always:1 },
};
export const cfg=n=>AT[n]||{on:{}};
export {SUN,SUN_RGB,SIGMA,DEEP};
// what a glowing face of the plan gives off at night. returns [group, colour] or null
export function shines(q,name){ if(q.lamp) return [3,[230,150,66]]; if(!q.emit||q.cast) return null; const c=cfg(name),t=q.tint||0; if(q.li!==undefined){ if(!q.tube) return [0,q.emit]; const s=c.sp?.[q.li],k=s??c.on[q.li]; return k?[s?3:0,q.emit.map(v=>v/(q.k||1)*k)]:null; } if(t>.92&&t<.94) return [1,q.emit]; return null; } // panes that the day shone through are dark
// tubes that are dead by day, and lamps that only the night has: where they hang
export function lit(name,lampList=[]){ const c=cfg(name),L=[]; for(const g of ['on','sp']) for(const i in c[g]||{}){ const l=lampList[i]; if(l&&!l[3]) L.push({p:[l[0],l[1],l[2]],yaw:l[4],len:l[5],k:c[g][i],g:g==='sp'?3:0}); } for(const a of c.add||[]) L.push({len:1.2,k:1,box:1,...a,g:a.sp?3:0}); return L; }
