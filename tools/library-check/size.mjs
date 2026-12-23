// the same view with the renderer's pictures at full size and made as small as what is used: must look the same. node size.mjs <port>   prints for each view: points that differ by more than 8 of 255, by more than 40, the largest difference
import fs from 'fs'; const port=process.argv[2]||9444;
const post=async j=>{ const r=await fetch(`http://127.0.0.1:${port}/`,{method:'POST',body:JSON.stringify(j)}); return r.text(); };
const V={nave:[5.2,1.14,12.7,-.3,.08],stairs:[4.6,4.44,20.7,-.02,-.08],deep:[6.6,-2.04,11.4,.35,.02],float3:[4,.085,5,3.89,-.11],float1:[6.6,.085,9,-.3,.05]};
console.log(await post({reload:1,eval:`(()=>{ const {R,world}=__fs,cv=document.getElementById('view'),gl=R.G.gl; const n='library'; world.here=n; R.area=R.areas[n]; world.init(); R.ready(R.area,true); R.water.first=true; R.water.stir=0; const W=1280,H=960,w=640,h=480; cv.width=w; cv.height=h; R.scale=.5; const V=${JSON.stringify(V)};
 const shot=(v,dt)=>{ const p=v.slice(0,3),cam={p,yaw:v[3],pitch:v[4],roll:0,fov:1.13,see:world.see(),sheets:world.sheets(),lens:world.lens({cam:p})}; R.exposure=R.meter(R.area,p,p[1]<0); R.frame(cam,W,H,dt,null,w,h); const o=new Uint8Array(w*h*4); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,o); return o; };
 let sizes=[]; const rt=R.G.rt; R.G.rt=(a,b,...c)=>{ sizes.push([a,b]); return rt(a,b,...c); };
 const A={}; for(const k in V){ shot(V[k],1/60); A[k]=shot(V[k],0); } const big=sizes.splice(0);
 for(let i=0;i<60;i++) shot(V.deep,.05); const small=sizes.splice(0); const out={big,small};
 for(const k in V){ shot(V[k],0); const b=shot(V[k],0),a=A[k]; let n8=0,n40=0,m=0; for(let i=0;i<a.length;i+=4){ const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2])); if(d>8) n8++; if(d>40) n40++; m=Math.max(m,d); } out[k]=[n8,n40,m]; }
 cv.width=704; cv.height=528; R.scale=.55; { const p=V.deep.slice(0,3),cam={p,yaw:.35,pitch:0,roll:0,fov:1.13,see:world.see()}; R.frame(cam,W,H,.016,null,704,528); } out.up=sizes.splice(0); out.err=gl.getError(); return out; })()`}));
