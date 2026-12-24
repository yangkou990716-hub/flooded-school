// Dust in the library's sunlight, and the same light going down through its water. Drawn after the picture, small (a third of its size, a quarter on a slow computer), then laid over it.
// Only the library uses it. It asks the sun's own map which stretches of the line of sight are lit, and stops at the shelves, which it knows as plain boxes.
import {HEAD,FSQ} from './shaders.js'; import {nightOf} from './night-shaders.js'; import {persp,mulM,view,inv} from './math.js';
const MAX=112;
const MARCH=HEAD+`in vec2 vUv;out vec4 o;uniform mat4 uIVP;uniform vec3 uEye;uniform vec4 uA[${MAX}],uB[${MAX}];uniform int uN;uniform sampler2DShadow uSunMap;uniform vec4 uSunWin,uRoom,uSim;uniform vec2 uSunY;uniform sampler2D uCau;uniform float uT,uStir,uLv; // uLv: how much higher than usual the water stands, from the third round on

float lit(vec3 p,vec2 q){return textureLod(uSunMap,vec3((q-uSunWin.xy)/uSunWin.z,1.-(p.y-uSunY.x)/(uSunY.y-uSunY.x)-.0005),0.);}
void main(){vec4 a=uIVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);d=mix(d,vec3(1e-4),lessThan(abs(d),vec3(1e-4)));vec3 id=1./d;bool wet=uEye.y<uLv;vec3 S=wet?RUP:SUN;vec2 m=S.xz/S.y;float t0=0.,t1=60.;
 // slide every point along the light down (or up) to the water: only what lands on the lit patch can be bright
 vec2 qo=uEye.xz-m*uEye.y,qd=d.xz-m*d.y;qd=mix(qd,vec2(1e-5),lessThan(abs(qd),vec2(1e-5)));vec2 u=(uRoom.xy-qo)/qd,v=(uRoom.zw-qo)/qd,lo=min(u,v),hi=max(u,v);t0=max(t0,max(lo.x,lo.y));t1=min(t1,min(hi.x,hi.y));
 float ya=(wet?-3.72:0.),yb=(wet?0.:9.2);float p=(ya-uEye.y)*id.y,q=(yb-uEye.y)*id.y;t0=max(t0,min(p,q));t1=min(t1,max(p,q));p=(0.-uEye.z)*id.z;if(d.z<0.)t1=min(t1,p);p=((d.x<0.?0.:12.9)-uEye.x)*id.x;t1=min(t1,p);
 if(t1<=t0+.01){o=vec4(0.);return;}
 for(int i=0;i<uN;i++){vec3 e=(uA[i].xyz-uEye)*id,f=(uB[i].xyz-uEye)*id,l=min(e,f),h=max(e,f);float n=max(l.x,max(l.y,l.z)),x=min(h.x,min(h.y,h.z));if(x>n&&n>0.)t1=min(t1,n);}
 if(t1<=t0+.01){o=vec4(0.);return;}
 const int N=14;float st=(t1-t0)/float(N),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);
 for(int i=0;i<N;i++){float t=t0+(float(i)+j)*st;vec3 w=uEye+d*t;vec2 s=w.xz-m*w.y;float k=lit(w,s);if(k<=0.)continue;
  if(wet){vec2 g=(s-uSim.xy)/uSim.z;float b=1.;if(all(greaterThan(g,vec2(.02)))&&all(lessThan(g,vec2(.98))))b=mix(1.,mix(textureLod(uCau,g,0.).x,textureLod(uCau,g,0.).y,clamp(-w.y*.5,0.,1.)),uStir);c+=k*min(b,3.)*exp(-SIG*(-w.y/S.y+t)*1.15)*mix(.30,1.55,smoothstep(.28,.74,vn(s*3.3+vec2(uT*.045,-uT*.03))*.65+vn(s*8.1-uT*.06)*.35));}
  else c+=k*(.55+.9*vn(vec2(w.x+w.z*.6,w.y*1.3)*.9+vec2(uT*.021,-uT*.013)))*exp(-.02*t);}
 float mu=dot(d,S),g=wet?.45:.55,ph=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*mu,1.5));o=vec4(c*st*ph*SUNC*(wet?.0165*TSUN:.0058),1.);}`;
const LAY=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx,uKs;uniform float uExp;vec3 tk(vec2 k){return texture(uS,min(vUv*uKs+k*uPx,uKs-.5*uPx)).rgb;}
void main(){vec3 c=(tk(vec2(0.))+tk(vec2(1.8,0.))+tk(vec2(-1.8,0.))+tk(vec2(0.,1.8))+tk(vec2(0.,-1.8)))*.2;c=1.-exp(-c*uExp);c=pow(c,vec3(.4545))*.80;c+=(h21(gl_FragCoord.xy)-.5)/255.*step(.004,c.g);o=vec4(max(c,0.),1.);}`;
// boxes: [lo,hi] of whatever is large enough to hide a beam. room: the patch of water the sun reaches, x0 z0 x1 z1
export function makeBeams(R,boxes,room,roomN=room){ const G=R.G,gl=G.gl,AD=G.prog(FSQ,MARCH),B=G.prog(FSQ,LAY),none=gl.createVertexArray(),a=new Float32Array(MAX*4),b=new Float32Array(MAX*4); let T=null,t=0,K=3,slow=0,k=1,AN=null; // where even the smallest picture cannot keep 30 a second, the beams fade, once, and stay away
  const V=[],seen=(l,h)=>{ for(const q of V) if(q[0]*(q[0]>0?h[0]:l[0])+q[1]*(q[1]>0?h[1]:l[1])+q[2]*(q[2]>0?h[2]:l[2])+q[3]<0) return false; return true; }; // is a box in the view at all?
  return (area,cam,W,H,dt,fbo,w,h)=>{ t+=dt; slow=dt>.034&&R.scale<.52?slow+dt:Math.max(0,slow-dt*.5); if(slow>3) k=Math.min(k,.999); if(k<1) k=Math.max(0,k-dt*.4); if(k<=0) return; K=R.scale<.56?4:R.scale>.64?3:K; const tw=Math.ceil(W/K),th=Math.ceil(H/K); if(!T||T.w!==tw||T.h!==th){ T?.free(); T=G.rt(tw,th,gl.RGBA16F); } T.vw=Math.max(2,Math.round(w/K)); T.vh=Math.max(2,Math.round(h/K)); T.k=[T.vw/T.w,T.vh/T.h];
    const vp=mulM(persp(cam.fov||1.13,W/H,.03,900),view(cam.p,cam.yaw,cam.pitch,cam.roll||0)),lv=area.lv||0; for(let i=0;i<5;i++) V[i]=[0,1,2,3].map(c=>vp[c*4+3]+(i&1?-1:1)*vp[c*4+(i>>1)]); const nt=R.time,A=nt?AN??=G.prog(FSQ,nightOf(MARCH).replace('.0165*TSUN:.0058','.0165*TSUN:.0030')):AD; if(!nt&&!(cam.p[1]<lv?seen([0,-3.72,3.5],[12.9,lv,13.6]):seen([0,lv,0],[12.9,9.2,10.9]))) return; // nothing of the lit air, or of the lit water, is in sight
    let n=0; const wet=cam.p[1]<lv; for(const [l,h] of boxes) if(n<MAX&&(wet?l[1]<lv:h[1]>lv)&&seen(l,h)){ a.set(l,n*4); b.set(h,n*4); n++; } gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindVertexArray(none); T.bind(); const S=R.water;
    G.use(A,{uIVP:inv(vp),uEye:cam.p,uA:a,uB:b,uN:n,uSunMap:area.sun.t,uSunWin:area.win,uSunY:area.sunY,uRoom:nt?roomN:room,uT:t,uSim:S.sim(),uCau:S.cau,uStir:S.stir,uLv:area.lv||0}); gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.viewport(0,0,w,h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR); G.use(B,{uS:T.t,uKs:T.k,uPx:[1/T.w,1/T.h],uExp:R.exposure*k}); gl.drawArrays(gl.TRIANGLES,0,3); gl.disable(gl.BLEND); }; }
