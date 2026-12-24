// The eye by day, in the parts that hardly any daylight comes to. After a few seconds it makes out what is there.
// Nothing is added for that, no lamp and no glow: the bake knows how much light finds its way round every corner, down to a ten-thousandth of what falls into a sunny room, only a screen cannot show both at once.
// So the light on a wall, before it meets the colour of that wall, is drawn together in the dark end: twice as much light is still more light, one paint still stands out from another, and corners are where they are because less light gets into them.
// How far, the eye tells from the picture itself. A view that is not mostly black is left alone to the last dot, and so are the night, what is under water, and the stairwell.
import {FS as WALLS,FSQ,HEAD,POST} from './shaders.js';
const SUNNY='if(!outd&&!shade){L+=sunlight(bP,N);}', AMB='vec3(.0005,.0007,.0009)';
// uGloom: how strongly the dark end is drawn together (0: not at all), the light below which it is, how much of its colour the faintest light loses, how much is taken away of the even trace of light that is otherwise added everywhere: it has no shape
// uWays: halfway through a way one is handed over from one place's copy of it to another's (world.js), and so faint a light has not come out the same in all of them: the large places were baked too coarsely to find the small green lamps, and in the narrow way there is no lamp at all, only what comes in at the end that belongs to the place.
// So from a little behind the mouth on it is worked out here instead, the same everywhere: in the dark way from its own two lamps, in the narrow one from both ends. Each of the two looks the same turned half round. Where the sun does come in it stays as it is, only right after the handing over it comes up slowly (the third number of the second four). Two fours of numbers a way: the mouth and which way it leads, the height of its floor and its kind
const WAYS=`uniform vec4 uWays[12];
vec3 ways(vec3 p,vec3 n,vec3 a){for(int i=0;i<12;i+=2){vec4 q=uWays[i],r=uWays[i+1];if(r.y<.5)break;vec2 d=p.xz-q.xy;vec3 P=vec3(dot(d,q.zw),p.y-r.x,d.y*q.z-d.x*q.w);bool k=r.y<1.5;vec2 m=k?vec2(5.,1.5):vec2(2.4,.9);if(P.x<.3||P.x>2.*m.x+.05||abs(P.z-m.y)>m.y+(k?.66:.46)||P.y<-.05||P.y>(k?2.2:2.35))continue;
 vec3 M=vec3(dot(n.xz,q.zw),n.y,n.z*q.z-n.x*q.w),c=vec3(0);for(int j=0;j<2;j++){
  if(k){vec3 v=vec3(5.563,.385,0.)-P;float e=dot(v,v),l=sqrt(e);v/=l;c+=vec3(.42,2.1,1.15)*(.009*max(0.,dot(M,v))*max(0.,v.x)/max(e,.03)+.0045*exp(-l/1.1)*(1.-.3*P.y/2.15));}
  else{float z=clamp(1.-P.z/1.3,0.,1.);c+=vec3(.0021,.0020,.0018)*z*z*(.55+.8*max(0.,-M.x)*smoothstep(.9,.3,P.z)+.25*abs(M.y));}
  P=vec3(2.*m.x-P.x,P.y,2.*m.y-P.z);M.xz=-M.xz;}
 return exp(mix(log(max(a,vec3(1e-7))),log(c+1e-6),smoothstep(.3,k?2.5:1.8,dot(d,q.zw))*uGloom.w*mix(1.,smoothstep(.05,.012,dot(a,vec3(.3,.55,.15))),r.z)));}return a;}
`;
export const FS=WALLS.replace('uniform vec3 uCl;void main(){','uniform vec4 uGloom;'+WAYS+'uniform vec3 uCl;void main(){').replace(SUNNY,SUNNY+`
 if(uGloom.x>0.&&!outd){L=ways(bP,N,L-${AMB}*uGloom.w);float b=dot(L,vec3(.3,.55,.15))+1e-7,k=b*uGloom.z,g=uGloom.x/((1.+b*uGloom.y)*(1.+k*k));L+=mix(L,vec3(b),.35)*g*(way?1.:N.y>.5?1.12:N.y<-.5?.78:1.12-.36*abs(N.z));}`);
if(!FS.includes('uniform vec4 uGloom')||!FS.includes('uGloom.w')||!WALLS.includes('ind+'+AMB)) throw new Error('gloom.js does not fit shaders.js');
// what the eye looks at: some points of the picture, as they will be on the screen, and how much light that is, as the finish works it out
const TONE=POST.match(/vec3 tone\(vec3 c\)\{.*?\n/)[0];
export const METER=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uA,uBl;uniform float uExp,uGlare,uVig;uniform vec2 uKs,uKb;
${TONE}void main(){vec3 c=textureLod(uA,vUv*uKs,0.).rgb+textureLod(uBl,vUv*uKb,0.).rgb*uGlare;vec2 q=vUv-.5;float v=1.-uVig*dot(q,q);o=vec4(dot(tone(c),vec3(.2126,.7152,.0722))*v*4.,clamp((log2(dot(c,vec3(.2126,.7152,.0722))*uExp*v+1e-7)+20.)/20.,0.,1.),0.,1.);}`;
// edge: light times exposure below which a wall counts as dark. most: as far as it goes. fair: the share of black up to which a view is left alone, and a little later the eye does all it can. low, at: so much of a view may stay darker than this (light times exposure on the screen; .0134 is 19 of 255)
export const EYE={edge:.15,most:1500,full:.08,fair:[.40,.50],low:.30,at:.018,up:1.3,down:.6,W:64,H:36};
const waysOf=A=>{ if(A.gw) return A.gw; const o=A.gw=new Float32Array(48); (A.m.exits||[]).filter(x=>x.kind==='dark'||x.kind==='slit').slice(0,6).forEach((x,i)=>o.set([x.p[0],x.p[1],Math.cos(x.yaw),Math.sin(x.yaw),x.y,x.kind==='dark'?1:2,1,0],i*8)); return o; };
export function makeGloom(R,G,fsq){ const gl=G.gl,E=EYE,N=E.W*E.H; let P=null,T=null,q=0,want=0,wait=null,last=0,was=null,here=1; const u8=new Uint8Array(N*4),X=new Float64Array(N);
  const S={on:true,get q(){ return q; },set q(v){ q=want=v; },get want(){ return want; },black:0,first:0,ways:A=>{ const o=waysOf(A); for(let i=6;i<48;i+=8) o[i]=A!==R.area?1:was&&A!==was?0:here; return o; },uniform:off=>[off||!S.on?0:q,q*R.exposure/E.full,R.exposure/E.edge,Math.min(1,q*.5)]};
  const leave=(A,y)=>!S.on||R.time||A.name==='stairwell'||y<0;
  // how much light a point had before it was drawn together, if its paint throws back half of it: paint that throws back more or less is a little off, but only while the eye is open
  const lift=e=>e*(1+q/((1+e*q/E.full)*(1+(e/E.edge)**2))),unlift=x=>{ let lo=0,hi=x*2; for(let i=0;i<22;i++){ const m=(lo+hi)/2; if(lift(m)>x*2) hi=m; else lo=m; } return lo/2; };
  const judge=()=>{ let n=0; const lut=q>0?Array.from({length:256},(_,i)=>unlift(2**(i/255*20-20))):null; for(let i=0;i<N;i++){ const v=u8[i*4+1],x=X[i]=lut?lut[v]:2**(v/255*20-20); if(lut?x<.00837:u8[i*4]<48) n++; } S.black=n/N; const o=Math.min(1,Math.max(0,(S.black-E.fair[0])/(E.fair[1]-E.fair[0]))); if(!o) return 0; const x=X.sort()[Math.floor(N*E.low)],t=E.at-x; return t>0?o*Math.min(E.most,t/(1-2*t/E.full)/Math.max(x,1e-6)):0; };
  const look=(t,w)=>{ P??=G.prog(fsq,METER); T??=G.rt(E.W,E.H,gl.RGBA8); T.bind(); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); G.use(P,{uA:t.t,uKs:t.k,uBl:w.t,uKb:w.k,uExp:R.exposure,uGlare:R.glare??.1,uVig:.22}); gl.drawArrays(gl.TRIANGLES,0,3); };
  // once a picture, when it is there. t: the picture before the finish, w: its glare. now: wait for the answer, for the tools
  S.see=(A,y,t,w,dt,now)=>{ if(A!==was){ here=was?0:1; was=A; } here=Math.min(1,here+dt/2); if(leave(A,y)){ want=0; if(wait){ gl.deleteSync(wait.s); gl.deleteBuffer(wait.b); wait=null; } }
    else if(now){ look(t,w); gl.bindFramebuffer(gl.FRAMEBUFFER,T.f); gl.readPixels(0,0,E.W,E.H,gl.RGBA,gl.UNSIGNED_BYTE,u8); want=judge(); }
    else if(wait){ if(gl.clientWaitSync(wait.s,0,0)!==gl.TIMEOUT_EXPIRED){ gl.bindBuffer(gl.PIXEL_PACK_BUFFER,wait.b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,u8); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); gl.deleteSync(wait.s); gl.deleteBuffer(wait.b); wait=null; want=judge(); } }
    else if((last+=dt)>.09){ last=0; look(t,w); const b=gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b); gl.bufferData(gl.PIXEL_PACK_BUFFER,N*4,gl.STREAM_READ); gl.bindFramebuffer(gl.FRAMEBUFFER,T.f); gl.readPixels(0,0,E.W,E.H,gl.RGBA,gl.UNSIGNED_BYTE,0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); wait={b,s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}; }
    const a=Math.log1p(q),b=Math.log1p(want); q=Math.expm1(a+(b-a)*(1-Math.exp(-dt/(b>a?E.up:E.down)))); if(q<.02&&!want) q=0; };
  // for the tools: what the eye comes to when it has all the time it wants. draw: draws the picture
  S.settle=draw=>{ q=want=0; R.gloomNow=true; try{ for(let i=0;i<9;i++){ draw(); if(!i) S.first=S.black; const d=Math.abs(want-q); q=want; if(d<.01*q+.004) break; } draw(); }finally{ R.gloomNow=false; } return q; };
  return S; }
