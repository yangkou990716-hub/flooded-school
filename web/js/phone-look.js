// What is drawn differently on a phone. Not a word of shaders.js or night-shaders.js is changed: the text of a program is looked at on its way to the graphics chip.
// 1 By night a small screen, held at arm's length in a lit room, swallows what a monitor still shows. So at the very end what is dark is lifted: the darker, the more. Black stays black, so no grey veil comes over it, and whatever is
//   brighter than a third is left alone. By day nothing is done. night: how far the eye has got used to the night, 0 to 1. And where the floor would still not be seen the eye opens wider, slowly, as eyes do: see opening()
// 2 The six materials (terrazzo, paint, wood…) are kept half as fine. Each point is then the mean of four, or the chips of stone would flicker
const LIFT=[1.15,.8], TONED='c=tone(c);', PAINTED='void main(){vec2 p=vUv;vec3 c;float a=.5;';
export function patch(gl){ const S={night:0,lift:LIFT,missed:[]},src=gl.shaderSource,seen={}; const swap=(s,a,b,n)=>{ if(!s.includes(a)){ S.missed.push(n); return s; } seen[n]=1; return s.replace(a,()=>b); };
  gl.shaderSource=(h,s)=>{ if(s.includes('uniform float uExp,uStir,uVig,uGlare;')) s=swap(swap(s,'uniform float uExp,uStir,uVig,uGlare;','uniform float uExp,uStir,uVig,uGlare;uniform vec2 uLift;','lift'),TONED,TONED+'{float y=dot(c,vec3(.299,.587,.114));c*=1.+uLift.x*exp(-y*8.5)+uLift.y*exp(-y*30.);}','tone');
    if(s.includes('uniform int uLayer;')) s=swap(swap(s,PAINTED,'vec4 made(vec2 p){vec3 c;float a=.5;','paint'),' o=vec4(c,a);}',' return vec4(c,a);}void main(){float e=.375/512.,k=.125/512.;o=.25*(made(vUv+vec2(e,k))+made(vUv+vec2(-k,e))+made(vUv+vec2(-e,-k))+made(vUv+vec2(k,-e)));}','mean of four'); src.call(gl,h,s); };
  // the last step is told how much, whenever it is taken up
  S.watch=G=>{ const use=G.use; G.use=(P,v)=>{ use(P,v); if(P.u.uLift) gl.uniform2f(P.u.uLift.l,S.lift[0]*S.night,S.lift[1]*S.night); }; }; return S; }
// How bright is what one sees of the floor and of the way on? The picture itself is looked at, small, about twice a second: where the lower two thirds of it lie, for the most part, below `ENOUGH` levels of 255, the eye opens, up to two and a half times,
// and the deepest dark is lifted more; where it is brighter it closes again, twice as fast
const ENOUGH=16; export function opening(tint){ const O={wide:0,open:0,low:0,
  // u: the pixels, the lowest row first
  seen(u,w,h,night){ const n=new Uint16Array(256); let all=0; for(let i=0,e=w*Math.floor(h*.66)*4;i<e;i+=4){ n[(u[i]*54+u[i+1]*183+u[i+2]*19)>>8]++; all++; } if(n[0]===all) return; /* nothing at all: the picture could not be read back here, so better leave the eye as it is */ let k=0; for(let s=0;k<255&&(s+=n[k])<all*.45;k++); O.low=k; const d=ENOUGH-k; O.wide=night?Math.min(1,Math.max(0,O.wide+(d>1?Math.min(.16,d*.022):d<-3?Math.max(-.32,d*.03):0))):0; },
  tick(dt){ O.open+=(O.wide-O.open)*Math.min(1,dt*1.6); if(!O.wide&&O.open<.002) O.open=0; O.set(); }, set(){ tint.lift=[LIFT[0],LIFT[1]+2.6*O.open]; return O.k=1+1.5*O.open*tint.night; },k:1}; return O; }
