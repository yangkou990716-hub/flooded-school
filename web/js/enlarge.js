// The picture is worked out smaller than the screen. The browser used to stretch it, which only blurs. Here it is enlarged along the edges it has, the way AMD's FSR 1 does it
// (EASU: twelve pixels, weighed by a narrow Lanczos turned and stretched along the edge), and what the enlarging softened is given back, never beyond the brightest and darkest pixel around.
import {HEAD} from './shaders.js';
export const ENLARGE=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uS;uniform vec2 uIn;uniform float uCrisp;
float lu(vec3 c){return c.g+.5*(c.r+c.b);}
void way(inout vec2 dir,inout float len,float w,float a,float b,float c,float d,float e){float x=d-b,m=max(abs(d-c),abs(c-b)),s=m>0.?min(abs(x)/m,1.):0.;dir.x+=x*w;len+=s*s*w;float y=e-a;m=max(abs(e-c),abs(c-a));s=m>0.?min(abs(y)/m,1.):0.;dir.y+=y*w;len+=s*s*w;}
void add(inout vec4 sum,vec2 off,vec2 dir,vec2 len,float lob,float clp,vec3 c){vec2 v=vec2(dot(off,dir),dot(off,vec2(-dir.y,dir.x)))*len;float d=min(dot(v,v),clp),b=.4*d-1.,a=lob*d-1.;b=1.5625*b*b-.5625;float w=b*a*a;sum+=vec4(c*w,w);}
void main(){vec2 p=vUv*uIn-.5,f=floor(p);p-=f;ivec2 i=ivec2(f),M=ivec2(uIn)-1;
#define T(x,y) texelFetch(uS,clamp(i+ivec2(x,y),ivec2(0),M),0).rgb
vec3 b=T(0,-1),c=T(1,-1),e=T(-1,0),m=T(0,0),g=T(1,0),h=T(2,0),q=T(-1,1),j=T(0,1),k=T(1,1),l=T(2,1),n=T(0,2),r=T(1,2);
float B=lu(b),C=lu(c),E=lu(e),F=lu(m),G=lu(g),H=lu(h),I=lu(q),J=lu(j),K=lu(k),L=lu(l),N=lu(n),R=lu(r);
vec2 dir=vec2(0);float len=0.;way(dir,len,(1.-p.x)*(1.-p.y),B,E,F,G,J);way(dir,len,p.x*(1.-p.y),C,F,G,H,K);way(dir,len,(1.-p.x)*p.y,F,I,J,K,N);way(dir,len,p.x*p.y,G,J,K,L,R);
float z=dot(dir,dir);dir=z<3e-5?vec2(1,0):dir*inversesqrt(z);len*=.5;len*=len;float st=1./max(abs(dir.x),abs(dir.y));vec2 L2=vec2(1.+(st-1.)*len,1.-.5*len);float lob=.5-.29*len,clp=1./lob;vec4 s=vec4(0);
add(s,vec2(0,-1)-p,dir,L2,lob,clp,b);add(s,vec2(1,-1)-p,dir,L2,lob,clp,c);add(s,vec2(-1,1)-p,dir,L2,lob,clp,q);add(s,vec2(0,1)-p,dir,L2,lob,clp,j);add(s,-p,dir,L2,lob,clp,m);add(s,vec2(-1,0)-p,dir,L2,lob,clp,e);add(s,vec2(1,1)-p,dir,L2,lob,clp,k);add(s,vec2(2,1)-p,dir,L2,lob,clp,l);add(s,vec2(2,0)-p,dir,L2,lob,clp,h);add(s,vec2(1,0)-p,dir,L2,lob,clp,g);add(s,vec2(1,2)-p,dir,L2,lob,clp,r);add(s,vec2(0,2)-p,dir,L2,lob,clp,n);
vec3 lo=min(min(m,g),min(j,k)),hi=max(max(m,g),max(j,k)),x=clamp(s.rgb/s.w,lo,hi);
vec3 soft=mix(mix(b+e+g+j,c+m+h+k,p.x),mix(m+q+k+n,g+j+l+r,p.x),p.y)*.25;vec3 lo2=min(lo,min(min(b,c),min(e,h))),hi2=max(hi,max(max(b,c),max(e,h)));lo2=min(lo2,min(min(q,l),min(n,r)));hi2=max(hi2,max(max(q,l),max(n,r)));
vec3 room=clamp(min(lo2,1.-hi2)/max(hi2,1e-3),0.,1.);float a=uCrisp*sqrt(max(room.r,max(room.g,room.b)));o=vec4(clamp(x+(x-soft)*a,lo2,hi2),1.);}`;
