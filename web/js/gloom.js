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
 if(uGloom.x>0.&&!outd){L=ways(bP,N,L-${AMB}*uGloom.w);float b=dot(L,vec3(.3,.55,.15))+1e-7,k=b*uGloom.z,g=uGloom.x/((1.+b*uGloom.y)*(1.+k*k));L+=mix(L,vec3(b),.35)*g*(way?1.:N.y>.5?1.12:N.y<-.5?.78:1.16-.50*abs(N.z));}`);
if(!FS.includes('uniform vec4 uGloom')||!FS.includes('uGloom.w')||!WALLS.includes('ind+'+AMB)) throw new Error('gloom.js does not fit shaders.js');
// what the eye looks at: a very small copy of the picture as it is on the screen, and beside it how much light that is, for what is too dark for the screen
const TONE=POST.match(/vec3 tone\(vec3 c\)\{.*?\n/)[0];
export const METER=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uA,uBl;uniform float uExp,uGlare,uVig;uniform vec2 uKs,uKb;
${TONE}void main(){vec3 c=texelFetch(uA,ivec2(vUv*uKs*vec2(textureSize(uA,0))),0).rgb+textureLod(uBl,vUv*uKb,0.).rgb*uGlare;vec2 q=vUv-.5;float v=1.-uVig*dot(q,q);o=vec4(tone(c)*v,clamp((log2(dot(c,vec3(.2126,.7152,.0722))*uExp*v+1e-7)+20.)/20.,0.,1.));}`;
// edge: light times exposure from which a wall counts as light enough. full: how much light, times exposure, the faintest is lifted to at most. most: as far as the eye opens
// fair: the share of black up to which a view is left alone, and a little later the eye does all it can. low, at: so much of a view may stay darker than this (light times exposure on the screen; .018 is 24 of 255). up, down: seconds
export const EYE={edge:.15,full:.08,most:1500,fair:[.40,.50],low:.30,at:.018,up:1.15,down:.6,W:64,H:36};
const waysOf=A=>{ if(A.gw) return A.gw; const o=A.gw=new Float32Array(48); (A.m.exits||[]).filter(x=>x.kind==='dark'||x.kind==='slit').slice(0,6).forEach((x,i)=>o.set([x.p[0],x.p[1],Math.cos(x.yaw),Math.sin(x.yaw),x.y,x.kind==='dark'?1:2,1,0],i*8)); return o; };
export function makeGloom(R,G,fsq){ const gl=G.gl,E=EYE,N=E.W*E.H,u8=new Uint8Array(N*8),X=new Float64Array(N); let P=null,T=null,q=0,want=0,wait=null,t=9,was=null,here=1,cam0=null,moved=true,seen=0,still=0;
  // off: draw as if the eye had not opened. now: for the tools, wait for the answer
  const S={on:true,off:false,now:false,black:0,get q(){ return q; },set q(v){ q=want=v; },get want(){ return want; },
    ways:A=>{ const o=waysOf(A); for(let i=6;i<48;i+=8) o[i]=A!==R.area?1:was&&A!==was?0:here; return o; },
    uniform:off=>{ const k=off||S.off||!S.on||R.area?.name==='nightdoors'?0:q; return [k,k*R.exposure/E.full,R.exposure/E.edge,Math.min(1,k*.5)]; }};
  const leave=(A,y)=>!S.on||R.time||A.name==='stairwell'||A.name==='nightdoors'/* there it is always night, though it is drawn with the programs of the day */||y<0, drop=()=>{ gl.deleteSync(wait.s); gl.deleteBuffer(wait.b); wait=null; };
  // k: how far the eye was open when the picture was drawn. The lower half of what was looked at is the view as it would be with the eye shut: is it mostly black? The upper half is the view as it is: from that it learns how much further to open
  const room=x=>x/Math.max(.02,1-2*x/E.full),judge=k=>{ let n=0; for(let i=0,j=0;i<N;i++,j+=4){ X[i]=u8[(k>0?N*4:0)+j+3]; if(u8[j]*.2126+u8[j+1]*.7152+u8[j+2]*.0722<12.2) n++; } S.black=S.now||moved||!seen?n/N:S.black+(n/N-S.black)*.35; seen=1; /* standing still, waves on the water and drifting things must not make the eye waver */ const o=Math.min(1,Math.max(0,(S.black-E.fair[0])/(E.fair[1]-E.fair[0]))); if(!o) return 0;
    const x=2**(X.sort()[Math.floor(N*E.low)]/255*20-20); const all=k>0?Math.max(k,.3)*Math.min(20,room(E.at)/room(Math.max(x,1e-6))):x<E.at?room(E.at-x)/Math.max(x-.00034*R.exposure,x*.05,1e-6):0; return Math.expm1(o*Math.log1p(Math.min(E.most,all))); /* the first guess, without the even trace that will be taken away */ };
  const read=(y,m,g)=>{ T.bind(); gl.viewport(0,y,E.W,E.H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); G.use(P,{uA:m.t,uKs:m.k,uBl:g.t,uKb:g.k,uExp:R.exposure,uGlare:R.glare??.1,uVig:.22}); gl.drawArrays(gl.TRIANGLES,0,3); };
  // after every picture. again: draws it once more, very small, as it would be if the eye had not opened, only asked for while it has. m, g: the picture before the finish, and its glare. over: what is laid over it afterwards
  S.see=(A,cam,m,g,dt,again,over)=>{ if(A!==was){ here=was?0:1; was=A; } here=Math.min(1,here+dt/2); t+=dt; if(leave(A,cam.p[1])){ want=0; if(wait) drop(); }
    else if(wait){ if(gl.clientWaitSync(wait.s,0,0)!==gl.TIMEOUT_EXPIRED){ gl.bindBuffer(gl.PIXEL_PACK_BUFFER,wait.b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,u8); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); const k=wait.k; drop(); want=judge(k); } }
    else if(S.now||t>(q>0?.3:.1)){ const m0=!cam0||Math.abs(cam.yaw-cam0[3])+Math.abs(cam.pitch-cam0[4])>.02||[0,1,2].some(i=>Math.abs(cam.p[i]-cam0[i])>.02); if(!S.now&&!m0&&t<(still<8?.3:1.2)) { /* nothing new to see */ } else { moved=m0; still=m0?0:still+1; t=0; cam0=[...cam.p,cam.yaw,cam.pitch]; const k=q,h=E.H*(k>0?2:1); P??=G.prog(fsq,METER); T??=G.rt(E.W,E.H*2,gl.RGBA8); if(k>0){ read(E.H,m,g); S.off=true; try{ again(E.W,E.H); }finally{ S.off=false; } } read(0,m,g); if(over){ gl.colorMask(true,true,true,false); try{ over(T.f,E.W,E.H); }finally{ gl.colorMask(true,true,true,true); } }
      gl.bindFramebuffer(gl.FRAMEBUFFER,T.f); if(S.now){ gl.readPixels(0,0,E.W,h,gl.RGBA,gl.UNSIGNED_BYTE,u8); want=judge(k); } else { const b=gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,b); gl.bufferData(gl.PIXEL_PACK_BUFFER,N*8,gl.STREAM_READ); gl.readPixels(0,0,E.W,h,gl.RGBA,gl.UNSIGNED_BYTE,0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null); wait={b,k,s:gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}; } } }
    const a=Math.log1p(q),b=Math.log1p(want); q=Math.expm1(a+(b-a)*(1-Math.exp(-dt/(b>a?E.up:E.down)))); if(q<.02&&!want) q=0; };
  // for the tools: what the eye comes to when it has all the time it wants. draw: draws the picture
  S.settle=draw=>{ q=want=0; S.now=true; try{ for(let i=0;i<12;i++){ const k=q; draw(); q=want; if(Math.abs(Math.log1p(q)-Math.log1p(k))<.02) break; } }finally{ S.now=false; } const k=q; draw(); q=want=k; return q; };
  return S; }
