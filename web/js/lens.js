// While the eye is in the surface itself, render.js draws the world above it and the one below, and its last step takes for every point of the lens whichever that point is in.
// So of each of the two only the rows are worked out that can be seen, with waves of seven centimetres (swimming makes five); the lens is eleven centimetres before the eye, as it is there. The picture stays the same.
// library-draw.js does this for the library in its own way; this is for the stairwell. render.js is not changed
export function lens(R,A){ const G=R.G,gl=G.gl,use=G.use,frame=R.frame,bind=gl.bindFramebuffer; let rows=null,on=false; const off=()=>{ if(on){ gl.disable(gl.SCISSOR_TEST); on=false; } };
  gl.bindFramebuffer=(...a)=>{ off(); bind.apply(gl,a); }; // whatever is wiped or copied is wiped and copied whole
  G.use=(P,v)=>{ use(P,v); if(rows&&!on&&v&&v.uMode!==undefined&&v.uEye){ const [a,b]=rows[v.uEye[1]<0?1:0]; if(a>-1||b<1){ const [x,y,w,h]=gl.getParameter(gl.VIEWPORT),l=Math.floor((a+1)/2*h),t=Math.ceil((b+1)/2*h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x,y+l,w,Math.max(1,t-l)); on=true; } } };
  R.frame=(cam,W,H,dt,fbo=null,w=W,h=H)=>{ const y=cam.p[1]-(A.lv||0); if(R.area===A&&Math.abs(y)<.13&&!cam.lens){ const t=Math.tan((cam.fov||1.13)/2),at=s=>((s-y)/.11-Math.sin(cam.pitch))/Math.cos(cam.pitch)/t,m=.05+Math.abs(Math.sin(cam.roll||0))*W/H; rows=Math.cos(cam.pitch)<.2?null:[[Math.max(-1,Math.min(.98,at(-.07)-m)),1],[-1,Math.min(1,Math.max(-.98,at(.07)+m))]]; }
    try{ return frame(cam,W,H,dt,fbo,w,h); } finally { off(); rows=null; } }; }
