// The one fixed afternoon. Shared by the bake and by the page.
const e=37*Math.PI/180,a=22*Math.PI/180;
export const SUN=[-Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)];
export const SUN_RGB=[19,15.2,10.4];
export const SIGMA=[.180,.044,.036];          // absorption of the water per metre
export const DEEP=[.07,.31,.35];            // light scattered back by open water just below the surface
// inside the room that is water up to its ceiling, sunlight has bent at the upright window glass instead of at a surface
export const FULLSUN=(()=>{ const x=SUN[0]/1.33,y=SUN[1]/1.33; return [x,y,-Math.sqrt(1-x*x-y*y)]; })();
export const DOORPLANE=-.2, WINPLANE=-8;
