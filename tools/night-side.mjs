// The checks by night: put NIGHT=1 in front of fit, reach, ways, stairwell-check. What only stands there at night is then in the way, and ways.mjs only counts what the light of the night lets one make out
import fs from 'fs'; import {THINGS} from '../web/js/night-things.js'; import {HUE,SCALE,cfg} from '../web/js/night.js';
export const NIGHT=!!process.env.NIGHT;
export const solids=n=>(THINGS[n]?.solid||[]).map(([lo,hi])=>({lo,hi,tag:'prop',pl:[0,1,2].flatMap(i=>[{n:[0,1,2].map(j=>j===i?1:0),d:hi[i]},{n:[0,1,2].map(j=>j===i?-1:0),d:-lo[i]}]),poly:[[lo[0],lo[2]],[hi[0],lo[2]],[hi[0],hi[2]],[lo[0],hi[2]]]}));
// how light it is at a point at night, as the renderer sees it: the four kinds of light out of the grid of probes
export async function light(n){ const {load,night}=await import('../web/js/prep.js'),day=await load(n),r=await night(n),[x0,y0,z0,s]=day.prO,[X,Y,Z]=day.prS,c=cfg(n),hue=[HUE[0],HUE[1],HUE[2],c.spHue||HUE[3]],gain=c.gain||[1,1,1,1],lum=hue.map((h,g)=>(h[0]*.3+h[1]*.55+h[2]*.15)*SCALE[g]*gain[g]);
  return p=>{ const i=[(p[0]-x0)/s,(p[1]-y0)/s,(p[2]-z0)/s].map((v,k)=>Math.max(0,Math.min([X,Y,Z][k]-1,Math.round(v)))),at=i[0]+X*(i[1]+Y*i[2]); let v=0; for(let g=0;g<4;g++) v+=(r.np[at*4+g]/255)**3*lum[g]; return v; }; }
