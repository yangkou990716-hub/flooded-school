// What is drawn differently on a phone. Not a word of shaders.js or night-shaders.js is changed: the text of a program is looked at on its way to the graphics chip.
// 1 By night a small screen, held at arm's length in a lit room, swallows what a monitor still shows. So at the very end what is dark, but not black, is lifted: the darker, the more, up to `lift` times. Black stays black, so no grey veil
//   comes over it, and whatever is brighter than a third is left alone. By day nothing is done. night: how far the eye has got used to the night, 0 to 1
// 2 The six materials (terrazzo, paint, wood…) are kept half as fine. Each point is then the mean of four, or the chips of stone would flicker
const LIFT=1.15, TONED='c=tone(c);', PAINTED='void main(){vec2 p=vUv;vec3 c;float a=.5;';
export function patch(gl){ const S={night:0,missed:[]},src=gl.shaderSource,seen={}; const swap=(s,a,b,n)=>{ if(!s.includes(a)){ S.missed.push(n); return s; } seen[n]=1; return s.replace(a,()=>b); };
  gl.shaderSource=(h,s)=>{ if(s.includes('uniform float uExp,uStir,uVig,uGlare;')) s=swap(swap(s,'uniform float uExp,uStir,uVig,uGlare;','uniform float uExp,uStir,uVig,uGlare,uLift;','lift'),TONED,TONED+'{float y=dot(c,vec3(.299,.587,.114));c*=1.+uLift*exp(-y*8.5)*smoothstep(.0,.014,y);}','tone');
    if(s.includes('uniform int uLayer;')) s=swap(swap(s,PAINTED,'vec4 made(vec2 p){vec3 c;float a=.5;','paint'),' o=vec4(c,a);}',' return vec4(c,a);}void main(){float e=.375/512.,k=.125/512.;o=.25*(made(vUv+vec2(e,k))+made(vUv+vec2(-k,e))+made(vUv+vec2(-e,-k))+made(vUv+vec2(k,-e)));}','mean of four'); src.call(gl,h,s); };
  // the last step is told how much, whenever it is taken up
  S.watch=G=>{ const use=G.use; G.use=(P,v)=>{ use(P,v); if(P.u.uLift) gl.uniform1f(P.u.uLift.l,LIFT*S.night); }; }; return S; }
