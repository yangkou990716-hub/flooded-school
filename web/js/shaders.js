import {SUN,SUN_RGB,SIGMA,DEEP,FULLSUN,DOORPLANE,WINPLANE} from './light.js'; import {MARK} from './marks.js';
const v3=a=>`vec3(${a.map(x=>x.toFixed(6)).join(',')})`;
const s=Math.hypot(SUN[0],SUN[2])/1.33, ct=Math.sqrt(1-s*s);
export const REFR=[SUN[0]/1.33,ct,SUN[2]/1.33];
const fr=(ci,n1,n2)=>{const q=n1/n2*Math.sqrt(1-ci*ci),c=Math.sqrt(1-q*q),a=(n1*ci-n2*c)/(n1*ci+n2*c),b=(n1*c-n2*ci)/(n1*c+n2*ci);return .5*(a*a+b*b);};
const RS=fr(SUN[1],1,1.33), TS=(1-RS)*SUN[1]/ct;
export const LAMPC=[.976,1.04,.945];
export const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler2DArray;precision highp sampler3D;
const vec3 SUN=${v3(SUN)},SUNC=${v3(SUN_RGB)},SIG=${v3(SIGMA)},DEEP=${v3(DEEP)},SF=${v3(FULLSUN)},RUP=${v3(REFR)};
const float RSUN=${RS.toFixed(6)},TSUN=${TS.toFixed(6)},PI=3.14159265,ZD=${DOORPLANE.toFixed(3)},ZWIN=${WINPLANE.toFixed(3)};
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// what a mirror shows when the tubes burn at k: the picture drawn with them out, and their share, which takes its hue from that picture
vec3 mirrored(vec4 e,float k){return e.rgb+vec3(.976,1.04,.945)*(e.a*k)*clamp(e.rgb/(dot(e.rgb,vec3(.3333))+1e-5),.35,2.2);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
float fres(float ci,float n1,float n2){float s=n1/n2*sqrt(max(0.,1.-ci*ci));if(s>=1.)return 1.;float c=sqrt(1.-s*s),a=(n1*ci-n2*c)/(n1*ci+n2*c),b=(n1*c-n2*ci)/(n1*c+n2*ci);return .5*(a*a+b*b);}
vec3 skyCol(vec3 d){float y=max(0.,d.y),t=pow(1.-y,3.2);vec3 c=mix(vec3(.42,.72,1.25),vec3(1.28,1.22,1.12),t);float g=max(0.,dot(d,SUN));c+=vec3(1.,.78,.5)*(pow(g,6.)*.55+pow(g,60.)*1.6);return c;}
// flat interface: a = distance from it on the air side, w = on the water side, D = offset along it. returns tangents in air and water
vec2 snell(float a,float w,float D){float t=0.,g=0.;for(int i=0;i<8;i++){float r=1.7689+.7689*t*t,q=inversesqrt(r);g=t*q;t+=max(0.,(D-a*t-w*g)/(a+w*1.7689*q*q*q));}return vec2(t,t*inversesqrt(1.7689+.7689*t*t));}
float farLeg(float h,float d,float D){return min(D,h*snell(h,d,D).x);} // eye in air
vec3 deepCol(float y){return DEEP*exp(min(0.,y)*.16);}
`;
export const FSQ=HEAD+`out vec2 vUv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vUv=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;

// ---------- surface textures, drawn once at load, one metre across unless noted, no two panels use the same patch
export const TEXGEN=HEAD+`in vec2 vUv;out vec4 o;uniform int uLayer;
vec2 wr(vec2 p,float n){return mod(p,n);}
vec4 chips(vec2 p,float n,float seed,float sz){ // tileable irregular chips: distance to nearest edge, id
 vec2 g=floor(p*n),f=fract(p*n);float d1=9.,d2=9.;vec2 id=vec2(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=vec2(i,j),q=wr(g+c,n);vec2 r=h22(q+seed);vec2 v=c+.5+(r-.5)*.86-f;float a=r.x*6.3,k=mix(.55,1.6,h21(q+seed*3.));v=mat2(cos(a),-sin(a),sin(a),cos(a))*v;v.x*=k;float ang=atan(v.y,v.x);float d=length(v)*(1.+.13*cos(ang*3.+r.y*6.)+.1*cos(ang*5.+r.x*9.));float w=sz*mix(.35,1.,pow(h21(q+seed*7.),1.6));d-=w;if(d<d1){d2=d1;d1=d;id=q;}else d2=min(d2,d);}
 return vec4(d1/n,h21(id+seed*1.7),h21(id+seed*2.9),h21(id+seed*4.1));}
float tn(vec2 p,float n){vec2 i=floor(p*n),f=fract(p*n);f=f*f*(3.-2.*f);return mix(mix(h21(wr(i,n)),h21(wr(i+vec2(1,0),n)),f.x),mix(h21(wr(i+vec2(0,1),n)),h21(wr(i+1.,n)),f.x),f.y);}
float tf(vec2 p,float n){return tn(p,n)*.5+tn(p+.31,n*2.)*.25+tn(p+.57,n*4.)*.125+tn(p+.13,n*8.)*.0625+.03;}
void main(){vec2 p=vUv;vec3 c;float a=.5;
 if(uLayer==0){ // terrazzo: grey-green cement, white, grey, ochre, black and rust chips
  float m=tf(p,24.);c=mix(vec3(.50,.51,.47),vec3(.60,.60,.555),m);c*=.97+.06*tn(p,400.);a=.62;
  for(int k=0;k<4;k++){float n=k==0?230.:k==1?130.:k==2?84.:46.;float sz=k==0?.34:k==1?.36:k==2?.33:.26;vec4 q=chips(p,n,float(k)*13.7+2.,sz);float e=smoothstep(.00035,-.00035,q.x);
   vec3 b=q.y<.36?vec3(.80,.785,.73):q.y<.56?vec3(.43,.44,.425):q.y<.72?vec3(.63,.58,.47):q.y<.86?vec3(.17,.175,.17):q.y<.95?vec3(.50,.36,.27):vec3(.34,.42,.36);b*=.86+.28*q.z;b*=.94+.12*tn(p+q.zw,180.);c=mix(c,b,e*(k==0?.75:1.));a=mix(a,.80+.15*q.w,e);}
  float pit=smoothstep(.80,.9,tn(p+.2,210.)*tn(p,97.)*1.6);c*=1.-.35*pit;a*=1.-.5*pit;
 }else if(uLayer==1){ // brushed and rolled wall paint, value only
  float s=tn(vec2(p.x,p.y*.2),160.)*.5+tn(vec2(p.x+.3,p.y*.1),300.)*.5;float r=tf(p,40.);c=vec3(.93+.05*r+.035*(s-.5));float hair=smoothstep(.0012,.0,abs(p.y-.31-.03*sin(p.x*6.283)-.02*(tn(p,9.)-.5)))*smoothstep(.55,.7,tn(p,5.));c*=1.-.07*hair;a=.5+.5*(r-.5)+.25*(s-.5);
 }else if(uLayer==2){ // wood, grain along x
  vec2 q=vec2(p.x,p.y);float w=tf(q,3.)*.05+tn(vec2(q.x*2.,q.y),8.)*.012;float r=fract((q.y+w)*9.);float ring=smoothstep(0.,.75,r)*smoothstep(1.,.86,r);float fine=tn(vec2(q.x*.12,q.y),512.)*.6+tn(vec2(q.x*.25,q.y+.4),256.)*.4;c=mix(vec3(.50,.365,.225),vec3(.36,.245,.140),ring*.42+.3*fine);c*=.82+.34*fine;c*=.9+.2*tf(q,6.);a=.35+.4*fine;
 }else if(uLayer==3){ // cement render
  float r=tf(p,12.);c=vec3(.56,.55,.52)*(.8+.4*r);c*=.94+.12*tn(p,360.);a=.2+.3*r;
 }else if(uLayer==4){ // small glazed wall tiles 4.6 x 9.4 cm in 1 m
  vec2 n=vec2(10.,20.);vec2 g=p*n;g.x+=.5*mod(floor(g.y),2.);vec2 id=wr(floor(g),20.);id.x=mod(id.x,10.);vec2 f=abs(fract(g)-.5);vec2 e=(.5-f)/n;float gr=smoothstep(.0035,.0052,min(e.x,e.y));float h=h21(id+4.);c=mix(vec3(.70,.60,.475),vec3(.62,.50,.375),h);c*=.88+.2*h21(id+9.);c*=.95+.1*tn(p,64.);c=mix(vec3(.47,.45,.41)*(.85+.3*tn(p,200.)),c,gr);a=mix(.1,.75+.2*h,gr);
 }else{ // soft cloudy dirt and wear mask
  float r=tf(p,4.),q=tf(p+.4,9.);c=vec3(r,q,tn(p,64.));a=tf(p+.7,2.);}
 o=vec4(c,a);}`;

// ---------- geometry
export const WARP=`
uniform mat4 uVP;uniform vec3 uEye;uniform float uLv;uniform int uMode; // uLv: how much higher than usual the water stands here; the place is drawn that much lower. uMode 0 straight, 1 seen through the water plane, 2 mirrored in it
float upright=1.; // a slope that runs into the water must not have its edge lifted, or it turns its back to the eye
vec3 bend(vec3 P){ // where a point on the far side of the flat water appears to be (Snell, solved per vertex)
 float h=max(abs(uEye.y),.012),d=abs(P.y);bool air=uEye.y>0.;vec2 H=P.xz-uEye.xz;float D=length(H);if(P.y*uEye.y>1e-4)return P;if(d<1e-4){float k=(.02+.012*D)*upright;return P+vec3(0.,air?k:-k,0.);}if(D<1e-4)return P;
 vec2 t=snell(air?h:d,air?d:h,D);float x=air?h*t.x:h*t.y;float L=sqrt(x*x+h*h)+sqrt((D-x)*(D-x)+d*d);return uEye+normalize(vec3(H.x/D*x,air?-h:h,H.y/D*x))*L;}
vec3 bendZ(vec3 P){ // the same bend, through the upright water in a doorway
 float eh=uEye.z-ZD,pd=P.z-ZD;if(eh*pd>-1e-6)return P;float h=max(abs(eh),.012),d=abs(pd);bool air=eh>0.;vec2 H=P.xy-uEye.xy;float D=length(H);if(D<1e-4)return P;vec2 t=snell(air?h:d,air?d:h,D);float x=air?h*t.x:h*t.y;float L=sqrt(x*x+h*h)+sqrt((D-x)*(D-x)+d*d);return uEye+normalize(vec3(H/D*x,air?-h:h))*L;}
vec4 place(vec3 P){if(uMode==3)return uVP*vec4(bendZ(P),1.);if(uMode==0&&abs(P.y)<1e-4)P.y-=(uEye.y>0.?.04:-.04)*max(upright,.02);vec3 q=uMode==1?bend(P):uMode==2?vec3(P.x,abs(P.y)<1e-4?(uEye.y>0.?1.:-1.)*(.02+.012*distance(P.xz,uEye.xz)):-P.y,P.z):P;return uVP*vec4(q,1.);}
`;
export const VS=HEAD+WARP+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUv;layout(location=3)in vec2 aLm;layout(location=4)in vec3 aC;layout(location=5)in vec2 aM;
#ifdef INST
layout(location=6)in vec4 iA;layout(location=7)in vec4 iQ;layout(location=8)in vec3 iL;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
out vec3 vP,vN,vC;out vec2 vUv,vLm;flat out vec2 vM;flat out float vV;
void main(){vV=0.;vP=aP;vN=aN;vC=aC;
#ifdef INST
 vP=qr(iQ,aP)*1.+iA.xyz;vN=qr(iQ,aN);vC=iL*aC;vV=iA.w;
#endif
 vP.y-=uLv; vUv=aUv;vLm=aLm;vM=aM;upright=vN.y>.5?0.:1.;gl_Position=place(vP);}`;
export const LIGHT=`
uniform float uLv;
uniform sampler2DShadow uSunMap,uMirMap;uniform vec4 uSunWin;uniform vec2 uSunY; // window x0,z0,size,_ ; ymin,ymax
uniform sampler2D uCau;uniform vec4 uSim;uniform float uStir; // sim window x0,z0,size,cell
uniform float uDim;uniform sampler3D uLamp3;const vec3 LAMPC=${v3(LAMPC)}*4.; // the place's own tubes: a byte each, the cube root of their light
uniform int uFull;uniform sampler3D uProbe;uniform vec4 uPrO;uniform vec3 uPrS;
float pcf(sampler2DShadow m,vec2 q,float z,float r){vec2 u=(q-uSunWin.xy)/uSunWin.z;if(any(lessThan(u,vec2(.002)))||any(greaterThan(u,vec2(.998))))return 0.;r=max(r,uSunWin.z*.0009)/uSunWin.z;float s=0.;for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;s+=textureLod(m,vec3(u+k*r*vec2(1.,.37),z),0.);}if(s<=0.||s>=4.)return s*.25;for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;s+=textureLod(m,vec3(u+k.yx*r*vec2(-.42,1.)*.7,z),0.);}return s*.125;}
float sunAt(vec3 p,float r){vec2 q=p.y>=0.?p.xz-SUN.xz*(p.y/SUN.y):p.xz+RUP.xz*(-p.y/RUP.y);return pcf(uSunMap,q,1.-(p.y-uSunY.x)/(uSunY.y-uSunY.x)-.0007,r);}
vec4 cau(vec2 q){vec2 u=(q-uSim.xy)/uSim.z;vec2 e=min(u,1.-u);float k=smoothstep(.0,.06,min(e.x,e.y))*uStir;if(k<=0.)return vec4(1.);return mix(vec4(1.),textureLod(uCau,u,0.),k);}
vec3 probe(vec3 p){vec3 g=(p+vec3(0.,uLv,0.)-uPrO.xyz)/uPrO.w;g=(g+.5)/uPrS;float l=textureLod(uLamp3,g,0.).r;return textureLod(uProbe,g,0.).rgb+LAMPC*(l*l*l*uDim);}
vec3 sunlight(vec3 p,vec3 n){ // everything the fixed sun does, through the living water
 vec3 q=p+n*.012;vec3 c=vec3(0);
 if(uFull==1){float k=dot(n,SF);if(k>0.){float t=max(0.,(p.z-ZWIN)/-SF.z);vec2 w=q.xz-SF.xz*(q.y/SF.y);c+=SUNC*.93*k*exp(-SIG*t)*pcf(uSunMap,w,1.-(q.y-uSunY.x)/(uSunY.y-uSunY.x)-.0009,.008+.006*t);}return c/PI;}
 if(p.y>=0.){float k=dot(n,SUN);if(k>0.)c+=SUNC*k*sunAt(q,.006+.0035*max(0.,p.y+1.));
  vec3 m=vec3(SUN.x,-SUN.y,SUN.z);k=dot(n,m);if(k>0.){float t=q.y/SUN.y;vec2 w=q.xz+m.xz*t;float v=pcf(uSunMap,w,1.-(0.-uSunY.x)/(uSunY.y-uSunY.x)-.0007,.02+.01*t);if(v>0.){v*=pcf(uMirMap,w,q.y/uSunY.y-.0012,.02);vec4 a=cau(w);float s=clamp((q.y-1.2)/1.5,0.,1.);c+=SUNC*(k*RSUN*v)*mix(a.z,a.w,s);}}
 }else{float k=dot(n,RUP);if(k>0.){float t=max(0.,-q.y)/RUP.y;vec2 w=q.xz+RUP.xz*t;float v=sunAt(vec3(q.x,min(q.y,-1e-4),q.z),.006+.004*t);if(v>0.){vec4 a=cau(w);float d=-q.y;float f=d<.42?mix(1.,a.x,d/.42):mix(a.x,a.y,clamp((d-.42)/1.8,0.,1.));c+=SUNC*TSUN*(k*v*f)*exp(-SIG*t);}}}
 return c/PI;}
vec3 murk(vec3 a,vec3 b){vec3 m=(a+b)*.5;float o=0.;vec3 i=probe(m)*vec3(.26,.58,.70);return mix(i,deepCol(m.y)*2.1,o);}
vec3 throughWater(vec3 c,vec3 a,vec3 b,float s){vec3 t=exp(-SIG*s);return c*t+murk(a,b)*(1.-exp(-vec3(.052,.05,.048)*s));}
`;
export const FS=HEAD+LIGHT+`
in vec3 vP,vN,vC;in vec2 vUv,vLm;flat in vec2 vM;flat in float vV;out vec4 o;
uniform vec3 uEye;uniform int uMode,uWetEye;uniform float uSide,uVar;uniform sampler2D uBoard;uniform float uNum,uPlain;uniform sampler2D uMark;uniform vec4 uPool;uniform vec3 uDecO,uDecU;uniform vec2 uDecS;uniform sampler2D uLM,uLL;uniform sampler2DArray uTex;uniform sampler2D uSign;uniform samplerCube uEnv;uniform vec3 uEnvP;uniform vec3 uEnvA,uEnvB;uniform float uEnvK;uniform vec4 uPa[16];uniform float uPb[16];uniform int uPn;
const float LB[5]=float[5](${MARK.labels.map(v=>v.toFixed(1))}),DK[6]=float[6](${MARK.desks.map(v=>v.toFixed(1))}),SP[5]=float[5](${MARK.spots.map(v=>v.toFixed(1))});const vec2 MS=vec2(${MARK.size.map(v=>v.toFixed(1))});const vec4 NB[7]=vec4[7](${MARK.numBox.map(v=>'vec4('+v.map(x=>x.toFixed(1))+')')});const vec2 NA[7]=vec2[7](${MARK.numAt.map(v=>'vec2('+v.map(x=>x.toFixed(1))+')')});
vec2 gX,gY,fw; // taken once, outside every branch
vec4 tx(float l,vec2 u,vec2 s){return textureGrad(uTex,vec3(u,l),gX*s,gY*s);}
vec3 tile(vec2 u,vec2 s,vec3 a,vec3 gc,float vr,float gw,inout float g){vec2 q=u/s,id=floor(q),f=(abs(q-id-.5))*s,e=s*.5-f;float d=min(e.x,e.y),aa=max(fw.x,fw.y)*.6;float k=smoothstep(gw-aa,gw+aa+.0004,d);float h=h21(id+7.),fade=smoothstep(.35,.12,max(fw.x/s.x,fw.y/s.y));vec3 t=a*(1.+vr*(h-.5)*2.*mix(.35,1.,fade));t*=mix(1.,mix(.90,1.05,smoothstep(gw,gw+.004,d)),fade);t*=.97+.05*vn(u*41.);float w=clamp(gw*2.*(1./s.x+1./s.y),0.,1.);vec3 r=mix(mix(t,gc,w),mix(gc*(.85+.3*vn(u*9.)),t,k),fade);g=mix(.55,mix(.08,.62+.3*h,k),fade);return r;}
vec4 ty(float l,vec2 u,vec2 s){return textureGrad(uTex,vec3(u,l),gX.yx*s,gY.yx*s);}
vec4 txo(float l,vec2 u,vec2 off,float fl,float s){bool f=fl>.5;vec2 q=f?u.yx:u;return textureGrad(uTex,vec3(q+off,l),(f?gX.yx:gX)*s,(f?gY.yx:gY)*s);}
uniform vec3 uCl;void main(){
#ifdef CLIP
 if(uCl.x*(vP.z-uCl.y)<0.||uCl.z*vP.y*uSide<(abs(vN.y)>.5?0.:uMode==0?-.04:-.02-.012*distance(vP.xz,uEye.xz)))discard; // walls lap a little past the new waterline, as they do past the usual one
#endif
#ifdef INST
 if(vP.y*uSide<0.)discard;
#endif
 vec3 pX=dFdx(vP),pY=dFdy(vP);gX=dFdx(vUv);gY=dFdy(vUv);fw=abs(gX)+abs(gY);
 int mat=int(vM.x+.5);bool high=mat>=512;if(high)mat-=512;/* a wall whose foot is far below where one stands */bool way=mat>=256;if(way)mat-=256;if(uPlain>.5||mat==1&&vM.y>.162&&vM.y<.17)way=true;/* the music room, the hall and the yard stay as they were */bool shade=mat>=128;if(shade)mat-=128;bool outd=mat>=64;if(outd)mat-=64;float tint=vM.y;vec3 N=normalize(vN);vec3 alb=vec3(.6);float gl=.0,met=0.;vec3 emi=vec3(0),tube=vec3(0);
 vec3 bP=vP+vec3(0.,uLv,0.);vec3 E=uMode==2?vec3(uEye.x,-uEye.y,uEye.z):uEye;vec3 V=normalize(E-vP);float dist=length(E-vP);
 vec4 dirt=texture(uTex,vec3(bP.xz*.23+bP.y*.11+.37,5.));
 if(mat==0){ // terrazzo in poured panels with thin brass strips
  vec2 u=vUv;bool step_=tint>.1;vec2 P=step_?vec2(1e3):vec2(1.2);vec2 id=floor(u/P),f=u-id*P;vec2 off=h22(id+3.);vec4 t=txo(0.,u*1.2,step_?vec2(0):off,h21(id+8.),1.2);alb=t.rgb*(.95+.1*h21(id+5.));gl=t.a;
  if(!step_){vec2 e=min(f,P-f);float w=fw.x+fw.y;float ln=1.-smoothstep(.0022,.0022+max(w*.6,.0006),min(e.x,e.y));ln*=min(1.,.0044/max(w*.5,.0001));alb=mix(alb,vec3(.40,.33,.20),ln*.8);}
  alb*=mix(.86,1.05,smoothstep(.25,.7,dirt.r));gl*=mix(.55,1.,smoothstep(.3,.65,dirt.g));gl*=.9;
 }else if(mat==1){ // two-colour wall paint, glossy enamel below, white above
  float y=vUv.y;vec4 t=tx(1.,vUv*.55+vec2(0.,.13),vec2(.55));vec4 t2=ty(1.,vUv.yx*.23+.4,vec2(.23));float v=t.r*.6+t2.r*.4;vec3 up=vec3(.80,.795,.745),lo=vec3(.47,.60,.53);if(tint>.4){up=vec3(.74,.735,.69);lo=up;}
  float ed=1.2+.0015*(tx(1.,vUv*2.,vec2(2.)).a-.5);float k=smoothstep(ed-.001-fw.y*.5,ed+.001+fw.y*.5,y);alb=mix(lo,up,k)*v;float ln=smoothstep(.006+fw.y,.004,abs(y-1.2));if(tint<.1||tint>.25&&tint<.4)alb=mix(alb,vec3(.23,.34,.29),ln*.75);
  if(tint>.1&&tint<.25){float Y=y;vec3 pl=vec3(.80,.775,.70)*v;if(tint<.13){alb=pl;gl=.05*t.a;if(Y<1.25){alb=Y>1.15?tile(vUv-vec2(0.,1.15),vec2(.1),vec3(.50,.17,.10),vec3(.50,.47,.43),.10,.0017,gl):tile(vUv-vec2(0.,.05),vec2(.1),vec3(.72,.73,.70),vec3(.42,.41,.38),.045,.0017,gl);}}
   else if(tint<.17){alb=pl;gl=.05*t.a;if(Y<2.1||tint>.162){alb=tile(vUv-vec2(0.,.1),vec2(.108,.0635),vec3(.52,.405,.31),vec3(.50,.48,.44),.10,.0028,gl);gl*=.6;if(tint>.162)alb=mix(alb,alb*vec3(1.22,1.24,1.22)+.03,.8);}}
   else if(tint<.21){alb=pl;gl=.05*t.a;if(Y<.95){vec4 q=tx(0.,vUv*2.3+.3,vec2(2.3));alb=q.rgb*vec3(.80,.80,.79)*(.78+.3*vn(vUv*230.));gl=.05;float jt=min(fract(vUv.x/1.5),1.-fract(vUv.x/1.5))*1.5;alb*=mix(.6,1.,smoothstep(.003,.0045+fw.x,jt));}alb=mix(alb,vec3(.30,.30,.29),(1.-smoothstep(.0,.006+fw.y,abs(Y-.95)))*.6);}
   else{alb=pl*vec3(.97,1.,1.01);gl=.05*t.a;if(Y<1.32){alb=Y>1.22?tile(vUv,vec2(.05),vec3(.13,.21,.33),vec3(.5),.15,.0012,gl):tile(vUv,vec2(.0275),vec3(.47,.62,.68),vec3(.55,.56,.54),.17,.0011,gl);}}}
  if(!way&&!high&&!outd&&dist<11.&&N.y<.3){float cx=floor(vUv.x/1.9),sd=h21(vec2(cx,floor(dot(abs(N.xz),vec2(37.,91.)))+floor(bP.y-y+.5)*13.)),fx=vUv.x-cx*1.9,fd=smoothstep(11.,6.,dist);for(int i=0;i<2;i++){float a=h11(sd*71.+float(i)*3.1),b=h11(sd*133.+float(i)*7.7),c=h11(sd*17.+float(i)*5.3);float id=i==0?(a<.52?floor(b*3.999):-1.):(a<.17?4.+floor(b*2.999):a<.205?7.:-1.);if(id<0.)continue;vec2 o=vec2(.08+c*1.2,i==0?(id>1.5&&id<2.5?.50:.13+.16*b):id>6.5?.62:1.30+.30*b),q=(vec2(fx,y)-o)/.5;if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){float s=SP[2]/MS.x/.5;vec3 m=textureGrad(uMark,vec2(SP[0]+SP[4]*id+q.x*SP[2],SP[1]+(1.-q.y)*SP[3])/MS,gX*s,gY*s).rgb*1.275;vec2 ed=min(q,1.-q);alb*=mix(vec3(1.),pow(m,vec3(id<3.5?2.8:2.2)),fd*smoothstep(.012,.05,min(ed.x,ed.y)));}}}
  float foot=smoothstep(.13,.115,y);if(tint>.1&&tint<.25)foot=smoothstep(.105,.095,y);if(tint<.4){alb=mix(alb,vec3(.33,.32,.29)*(.9+.2*t.a),foot);}alb*=mix(.90,1.02,smoothstep(.25,.65,dirt.a));gl=mix(.42,.05,k)*(.6+.6*t.a);
 }else if(mat==2){vec4 t=tx(1.,vUv*.4,vec2(.4));alb=vec3(.80,.795,.76)*mix(.93,1.,t.r);alb*=mix(.93,1.02,dirt.a);
 }else if(mat==3){vec2 u=vUv+vec2(tint*7.3,tint*3.1);float jn=1.,hv=0.;if(tint>.385&&tint<.415){vec2 P=vec2(1.2,.61),id=floor(vUv/P),f=vUv-id*P,e=min(f,P-f);jn=mix(.45,1.,smoothstep(.0015,.0035+fw.x,min(e.x,e.y)));hv=h21(id+2.)-.5;u+=h22(id)*7.;}vec4 t=tx(2.,u*vec2(.9,1.),vec2(1.));alb=t.rgb*(.85+.35*fract(tint*13.7))*(1.+.22*hv)*jn;gl=.3*t.a+.1;if(tint>.79&&tint<.81&&N.y>.7){float i=floor(fract(vV*7.3)*3.999);vec2 u=vec2(1.-vUv.y/.6,1.-vUv.x/.42),s=vec2(DK[2],DK[3])/MS;vec3 q=textureGrad(uMark,(vec2(DK[0]+DK[4]*mod(i,2.),DK[1]+DK[5]*floor(i*.5)))/MS+clamp(u,.004,.996)*s,vec2(gX.y/.6,gX.x/.42)*s,vec2(gY.y/.6,gY.x/.42)*s).rgb*1.275;alb*=pow(q,vec3(2.2));gl*=mix(1.3,.7,clamp(2.-2.*q.g,0.,1.));}if(vV>=2.){alb*=vec3(.46,.42,.40);gl=.85;}
 }else if(mat==4){alb=vec3(.56,.57,.58)*(.94+.1*dirt.b);met=.75;gl=.35;
 }else if(mat==5){alb=tint>.9?vec3(.55,.06,.04):tint>.4?vec3(.50,.51,.49):vec3(.56,.65,.60);alb*=.92+.12*dirt.g;gl=.3;
 }else if(mat==6){vec4 t=tx(4.,vUv,vec2(1.));alb=t.rgb*mix(.86,1.05,dirt.a);gl=t.a*.4;
 }else if(mat==7){alb=vec3(.12,.115,.105);gl=.15;
 }else if(mat==8){ // patterned glass, lit from the room behind
  vec2 g=vUv*90.;float b=vn(g)*.5+vn(g*2.1)*.5;alb=vec3(.10);emi=vC;gl=.5;emi=vec3(0);float sh=smoothstep(.0,1.,fract(vUv.y));emi=tint>.97?vec3(3.3,3.5,3.2)/(.82+.36*b)/(.75+.35*vn(vUv*vec2(1.7,1.1)+vP.xz*.7)):(tint>.92&&tint<.94?vec3(.42,2.1,1.15):tint>.9?vec3(1.5,1.38,1.12):tint>.5?vec3(.16,.13,.10):tint>.4?vec3(.30,.33,.33):vec3(.52,.47,.37))*(.82+.36*b)*(.75+.35*vn(vUv*vec2(1.7,1.1)+vP.xz*.7));if(vP.y<-.6)emi*=vec3(.1,.27,.30);if(tint>.99){tube=emi*1.15;emi*=min(uDim*1.15,1.6);}
 }else if(mat==9){vec4 t=ty(1.,vUv.yx*.8,vec2(.8));alb=vec3(.33,.47,.44)*t.r;alb*=mix(.8,1.05,dirt.g);if(tint>.2)alb*=.94;gl=.32*t.a;if(tint<.2&&!way){alb*=1.-.34*smoothstep(.34,.02,vUv.y)*smoothstep(.25,.8,vn(vUv*vec2(7.,13.))*.6+vn(vUv*vec2(41.,9.))*.4);vec2 d=vUv-vec2(.79,1.04);alb*=1.-.26*exp(-dot(d,d)*70.)*(.5+vn(vUv*60.));}
 }else if(mat==12){alb=tx(3.,vUv*.5,vec2(.5)).rgb;
 }else if(mat==13){vec4 t=ty(1.,vUv.yx*vec2(.5,2.),vec2(.5,2.));alb=vec3(.36,.135,.075)*(.75+.4*dirt.g)*t.r;gl=.55;
 }else if(mat==14){alb=(tint>.6?vec3(.42,.47,.47):vec3(.70,.70,.66))*mix(.86,1.03,dirt.g);gl=.25;if(tint>.79&&vV<=0.){alb=(tint<.84?vec3(.06,.17,.36):tint<.88?vec3(.07,.26,.15):tint<.92?vec3(.62,.44,.07):tint<.96?vec3(.58,.20,.05):vec3(.07,.17,.045)*(.6+.8*dirt.r))*(.85+.2*dirt.g);gl=.3;}if(vV>0.)alb=.13+.26*vec3(h11(vV*91.),h11(vV*37.+2.),h11(vV*53.+5.));
 }else if(mat==15){vec2 su=vUv;if(tint>.4&&tint<.6)su.x=fract(su.x+.25*uVar);alb=pow(textureGrad(uSign,su,gX,gY).rgb,vec3(2.2))*.92;gl=.12;
 }else if(mat==18){alb=vec3(.82,.83,.80);gl=.3;if(vV>0.){alb=vec3(.80,.79,.73);gl=.0;if(tint>.45&&(uPlain<.5||tint>.55)){vec2 k=vec2(1.),o=vec2(0.);if(tint<.55){k=vec2(340.,480.)/MS;o=vec2(floor(fract(vV)*5.999)*k.x,0.);}else if(tint>.65){k=vec2(LB[2],LB[3])/MS;o=vec2(LB[0]+LB[4]*floor(fract(vV*3.7)*3.999),LB[1])/MS;}alb=pow(textureGrad(uMark,o+vUv*k,gX*k,gY*k).rgb,vec3(2.2))*(tint<.55?vec3(.74,.75,.73):vec3(.88));gl=tint<.55?.22:.30;}}
 }else if(mat==10){vec2 bu=vUv+vec2(0.,tint>.4?uVar*.129436:0.);float bk=1.;if(tint>.15&&tint<.3){float r=vUv.y*7.72581,n=mod(floor(r)*2.+uVar,6.);bu=vec2((mod(n,2.)+clamp(vUv.x,.002,.998))*.5,(3860.+(floor(n*.5)+clamp(fract(r),.004,.996))*310.)/4790.);bk=.5;}alb=textureGrad(uBoard,bu,gX*bk,gY*bk).rgb;if(uNum>.5){vec2 q=bu*vec2(2048.,4790.);if(q.y<1860.)q.y=mod(q.y,620.);for(int i=0;i<7;i++){vec2 p=q-NB[i].xy;if(all(greaterThan(p,vec2(0.)))&&all(lessThan(p,NB[i].zw))){vec2 k=vec2(2048.,4790.)/MS*bk;alb=textureGrad(uMark,(NA[i]+p+vec2(0.,72.*(uNum-1.)))/MS,gX*k,gY*k).rgb;}}}alb=pow(alb,vec3(2.2));{float gd=max(0.,alb.g-max(alb.r,alb.b));alb+=gd*vec3(.34,-.10,.26);}gl=.10;
 }else if(mat==16){ // strip maple with court lines, laid in random lengths
  vec2 u=vUv;float r=floor(u.x/.057);float q=u.y+h11(r*3.1)*7.;float k=floor(q/1.9);float id=h21(vec2(r,k));vec4 t=ty(2.,vec2(u.y*.8+id*9.,u.x+id*5.),vec2(.8,1.));alb=mix(vec3(.60,.43,.24),vec3(.70,.53,.32),id)*(.78+.5*t.r);float e=min(fract(u.x/.057),1.-fract(u.x/.057))*.057,e2=min(fract(q/1.9),1.-fract(q/1.9))*1.9;alb*=mix(.62,1.,smoothstep(.0004,.0012+fw.x,min(e,e2)))*.5+.5;gl=.55*(.6+.6*t.a);
  float cx=u.x-11.5;cx-=16.5*clamp(floor(cx/16.5+.5),0.,2.);vec2 p=vec2(abs(cx),abs(u.y+17.2));float w=.025,aa=max(fw.x,fw.y)*.7+.001;float d=min(max(abs(p.x-7.5),p.y-14.025),max(abs(p.y-14.),p.x-7.525));d=min(d,max(p.y,p.x-7.5));d=min(d,abs(length(p)-1.8));d=min(d,max(abs(p.x-2.45),max(8.2-p.y,p.y-14.)));d=min(d,max(abs(p.y-8.2),p.x-2.45));d=min(d,max(abs(length(p-vec2(0.,8.2))-1.8),p.y-8.2));d=min(d,max(abs(length(p-vec2(0.,12.425))-6.75),p.y-13.));d=min(d,max(abs(p.x-6.6),max(11.01-p.y,p.y-14.)));alb=mix(alb,vec3(.84,.84,.80)*(.9+.1*t.r),1.-smoothstep(w-aa,w+aa,d));
  float v=min(max(abs(p.x-4.5),p.y-9.025),max(abs(p.y-9.),p.x-4.525));v=min(v,max(abs(p.y-3.),p.x-4.5));alb=mix(alb,vec3(.16,.40,.30),(1.-smoothstep(w-aa,w+aa,v))*step(w,d));alb*=mix(.9,1.03,dirt.g);
 }else if(mat==11){vec4 t=tx(1.,vUv*vec2(2.,.5),vec2(1.));alb=(tint>.5?vec3(.235,.045,.048):vec3(.60,.62,.47))*(.85+.2*t.r);
 }else if(mat==17){alb=vec3(.035,.05,.06);gl=.9;if(tint>.72)alb=vec3(.30,.29,.25);}
 if(uDecS.x>0.&&mat==1){vec3 d=bP-uDecO;float a=dot(d,uDecU),k=dot(d,vec3(-uDecU.z,0.,uDecU.x));if(abs(k)<.03&&a>0.&&a<uDecS.x&&d.y>0.&&d.y<uDecS.y){const vec4 T=vec4(${MARK.tall.map(v=>v.toFixed(1))});vec2 s=T.zw/uDecS/MS;alb*=pow(textureGrad(uMark,(T.xy+T.zw*vec2(a/uDecS.x,1.-d.y/uDecS.y))/MS,vec2(dot(pX,uDecU),pX.y)*s,vec2(dot(pY,uDecU),pY.y)*s).rgb*1.275,vec3(2.2));}}
 if(abs(N.y)<.5&&vP.y>-.002&&mat!=8)alb*=mix(.70,1.,smoothstep(.012,.05,vP.y+.012*(dirt.b-.5)));// where the water has been
 if(!way&&!outd&&abs(N.y)<.5&&bP.y>-.01&&bP.y<.36&&(mat==1||mat==12||mat==6||mat==9)){float h=bP.y,x=dot(bP.xz,vec2(1.,.83)),wb=.016*(vn(vec2(x*1.3,3.))-.5)+.005*(vn(vec2(x*17.,h*9.))-.5),fd=smoothstep(12.,5.,dist);for(int i=0;i<4;i++){float y0=i==0?.052:i==1?.096:i==2?.153:.262,st=(i==2?.62:i==3?.34:.46)*(.45+.95*vn(vec2(x*2.7,float(i)*5.)));float d=h-y0-wb*(1.+float(i)*.4),e=max(.0022,fw.y*.7);alb*=1.-fd*st*exp(-d*d/(e*e))*min(1.,.0022/e+.35)*vec3(.70,.90,1.15);alb*=1.-fd*st*.40*smoothstep(.0,-.010,d)*smoothstep(-.10,-.005,d)*vec3(.55,.80,1.30);}}
 vec3 ind;float own;if(vLm.x>=0.){float l=textureLod(uLL,vLm,0.).r;own=l*l*l;ind=textureLod(uLM,vLm,0.).rgb;}else{own=.25*max(vLm.y,0.);ind=vC;}ind+=LAMPC*(own*uDim);vec3 L=ind+vec3(.0005,.0007,.0009);
 if(!outd&&!shade){L+=sunlight(bP,N);}
 // wet film where water has been carried
 if(uPn>0&&N.y>.7&&(mat==0||mat==3||mat==16)){float wt=0.;for(int i=0;i<uPn;i++){vec3 d=bP-uPa[i].xyz;if(abs(d.y)>.05||dot(d.xz,d.xz)>.04)continue;float c=cos(uPa[i].w),s=sin(uPa[i].w);vec2 q=-vec2(d.x*c-d.z*s,d.x*s+d.z*c);float sd=i%2==0?1.:-1.;q.x*=sd;
   float sole=length((q-vec2(.008,.055))/vec2(.044,.062)),heel=length((q-vec2(-.002,-.078))/vec2(.030,.036)),arch=length((q-vec2(.022,-.02))/vec2(.017,.062));float toe=9.;for(int k=0;k<5;k++){float f=float(k);toe=min(toe,length(q-vec2(-.026+f*.0165,.137-f*f*.0026))/(.0125-f*.0013));}float e=min(min(sole,heel),min(arch,toe));e+=.35*(dirt.b-.5);wt=max(wt,uPb[i]*smoothstep(1.12,.82,e));}alb*=mix(1.,.40,wt);gl=mix(gl,.95,wt);}
 if(uPool.w>0.&&N.y>.7&&abs(bP.y-uPool.y)<.05){vec2 d=bP.xz-uPool.xz;float w=smoothstep(.02,-.02,length(d)-uPool.w*(.55+.75*vn(d*5.+3.))-.10*vn(d*23.));alb*=mix(1.,.42,w);gl=mix(gl,1.,w);}
 vec3 c=alb*(1.-met)*L+emi;
 if(gl>.02&&vP.y>0.&&uFull==0){vec3 R=reflect(-V,N);float cs=max(0.,dot(N,V));float F=mix(.04,1.,pow(clamp(1.-cs,0.,1.),5.))*gl;if(met>0.)F=max(F,.35);vec3 er;
  if(outd)er=skyCol(R)*.8;else{vec3 Rk=mix(R,vec3(1e-3),lessThan(abs(R),vec3(1e-3))),a=(uEnvA-bP)/Rk,b=(uEnvB-bP)/Rk;vec3 mx=max(a,b);float t=min(mx.x,min(mx.y,mx.z));vec3 q=bP+R*max(t,0.)-uEnvP;er=mirrored(textureLod(uEnv,q,(1.-gl)*4.5+.8),uDim)*max(uEnvK,0.);er*=clamp(dot(ind,vec3(.33))*2.2,0.15,1.);}
  c+=er*F*(met>0.?vec3(1.):vec3(1.));}
 float al=dist;
 if(uMode==1&&uWetEye==0){ // seen from the air: only the leg below the surface is wet
  float h=abs(uEye.y),d=abs(vP.y);vec2 H=vP.xz-uEye.xz;float D=length(H),x=farLeg(h,d,D);al=sqrt((D-x)*(D-x)+d*d);c=throughWater(c,vP,vec3(uEye.xz+H*(D>0.?x/D:0.),0.).xzy,al);
 }else if(uMode==3&&uWetEye==0){float h=abs(uEye.z-ZD),d=abs(vP.z-ZD);vec2 H=vP.xy-uEye.xy;float D=length(H),x=farLeg(h,d,D);al=sqrt((D-x)*(D-x)+d*d);c=throughWater(c,vP,vec3(uEye.xy+H*(D>0.?x/D:0.),ZD),al);
 }else if(uWetEye==1&&uMode!=1&&uMode!=3)c=throughWater(c,vP,uFull==1?E:vec3(E.x,-abs(E.y),E.z),dist);
 if(uEnvK<0.)al=uDim>0.?0.:dot(alb*(1.-met)*LAMPC*own+tube,vec3(.337)); // for the mirrors: how much of this the place's own tubes would add
 o=vec4(c,al);}`;

const CLOUDS=`vec3 painted(vec3 d){vec3 c=skyCol(d);if(d.y>.004){vec2 p=d.xz/(d.y+.22)*1.15+vec2(3.1,.4);float f=fbm(p*vec2(1.,2.3)+fbm(p*.9)*1.3);float k=smoothstep(.50,.86,f)*smoothstep(.0,.16,d.y);float g=max(0.,dot(d,SUN));c=mix(c,vec3(1.35,1.28,1.17)*(1.+.8*pow(g,8.)),k*.62);}
 if(d.y>-.01&&d.y<.2){float az=atan(d.x,d.z);for(int i=0;i<3;i++){float f=float(i);float rr=(.012+.05*fbm(vec2(az*(3.2-f*.5)+f*7.7,f*3.))*(1.4-f*.35)+.012*fbm(vec2(az*22.+f*3.,1.)))*(1.05-f*.12);rr*=.55+.45*sin(az*1.3+f*2.1+.8);float k=smoothstep(.0012,-.0012,d.y-rr);c=mix(c,mix(vec3(.40,.52,.56),skyCol(d),.72-f*.17),k);}}
 return c;}`;
// across: all round the compass; up: the square root of the height, so that the hills keep their edge
export const SKYMAP=HEAD+CLOUDS+`in vec2 vUv;out vec4 o;void main(){float y=vUv.y*vUv.y,a=(vUv.x-.5)*2.*PI,r=sqrt(max(0.,1.-y*y));o=vec4(painted(vec3(sin(a)*r,y,cos(a)*r)),1.);}`;
export const CURVS=HEAD+WARP+`layout(location=0)in vec3 aP;void main(){gl_Position=place(aP-vec3(0.,uLv,0.));}`;
export const SKYFS=HEAD+`
#ifdef CURTAIN
uniform vec2 uVp;
#define vUv (gl_FragCoord.xy/uVp)
#else
in vec2 vUv;
#endif
out vec4 o;uniform mat4 uIVP;uniform vec3 uEye;uniform int uMode;uniform float uAmb;uniform sampler2D uSky;
vec3 cloudy(vec3 d){vec3 c=textureLod(uSky,vec2(atan(d.x,d.z)/(2.*PI)+.5,sqrt(max(d.y,0.))),0.).rgb;float a=dot(d,SUN);c+=vec3(1.,.86,.62)*900.*smoothstep(.99996,.99999,a);return c;}
vec3 openAir(vec3 r){if(r.y>=0.)return cloudy(r);float F=fres(-r.y,1.,1.33);return mix(deepCol(-1.)*1.8,cloudy(vec3(r.x,-r.y,r.z)),F);}
void main(){vec4 a=uIVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);
 if(uMode==4){vec3 r=vec3(d.xy*1.33,0.);float q=dot(r,r);float s=(uEye.z-ZWIN)/max(-d.z,.05);vec3 t=exp(-SIG*s);if(d.z<0.&&q<1.){r.z=-sqrt(1.-q);o=vec4(openAir(r)*t*.92+vec3(.05,.16,.19)*(1.-exp(-.05*s)),400.);}else o=vec4(vec3(.05,.17,.20),400.);return;}
 if(uMode==5){vec3 r=refract(d,vec3(0,0,1),.7519);float s=(ZD-ZWIN)/max(-r.z,.05);vec3 t=exp(-SIG*s);vec3 r2=vec3(d.x,d.y,-abs(d.z));o=vec4(openAir(r2)*t*.92+vec3(.05,.16,.19)*(1.-exp(-.05*s)),s);return;}
 if(uMode==3){vec3 r=vec3(d.xy*1.33,0.);float q=dot(r,r);if(q>=1.||d.z<=0.){o=vec4(0.,0.,0.,400.);return;}r.z=sqrt(1.-q);o=vec4(openAir(r),400.);return;}
 if(uMode==2)d.y=-d.y;
#ifdef CURTAIN
 if(uMode==0){o=vec4(openAir(d),400.);return;} // the water outside, to the hills
#endif
 if(uMode==0&&uEye.y>0.){o=vec4(cloudy(vec3(d.x,max(d.y,.0),d.z)),400.);return;}
 if(uMode==1&&uEye.y<0.){float s=1.33;vec3 r=vec3(d.x*s,0.,d.z*s);float q=dot(r,r);if(d.y<=0.||q>=1.){o=vec4(0.,0.,0.,400.);return;}r.y=sqrt(1.-q);o=vec4(cloudy(r),400.);return;}
 if(uMode==2&&uEye.y>0.){o=vec4(cloudy(vec3(d.x,max(d.y,.002),d.z)),400.);return;}
 // looking into open water
 float y=uEye.y>0.?-1.:-abs(uEye.y);vec3 dd=uEye.y>0.?refract(d,vec3(0,1,0),.7519):d;o=vec4(deepCol(y+dd.y*8.)*2.1*uAmb,40.);}`;

// ---------- water: wave equation after Evan Wallace's WebGL Water, extended with walls, bed depth and a moving window
/* WebGL Water, https://github.com/evanw/webgl-water  Copyright 2011 Evan Wallace  Released under the MIT license:
   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
export const SIM=HEAD+`out vec4 o;uniform sampler2D uA,uM;uniform ivec2 uShift;uniform float uDt,uDx,uDamp;uniform vec4 uB[24];uniform int uNB;uniform vec2 uOrg;
vec2 st(ivec2 p){ivec2 n=textureSize(uA,0);ivec2 q=p+uShift;if(any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,n)))return vec2(0);return texelFetch(uA,q,0).xy;}
vec2 mk(ivec2 p){ivec2 n=textureSize(uM,0);return texelFetch(uM,clamp(p,ivec2(0),n-1),0).xy;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec2 m=mk(p),s=st(p);ivec2 D[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
 if(m.y>.5){float a=0.,k=0.,b=0.;for(int i=0;i<4;i++){float q=st(p+D[i]).x;b+=q;if(mk(p+D[i]).y<.5){a+=q;k+=1.;}}o=vec4(k>0.?a/k:b*.247,0.,0.,0.);return;}
 float acc=0.,vv=0.,nb=0.;float gh=9.81*clamp(m.x,.004,.08);
 for(int i=0;i<4;i++){vec2 q=mk(p+D[i]);if(q.y>.5)continue;vec2 n=st(p+D[i]);float g2=9.81*clamp(q.x,.004,.08);acc+=.5*(gh+g2)*(n.x-s.x);vv+=n.y-s.y;nb+=1.;}
 float v=s.y+uDt*acc/(uDx*uDx);v+=.006*vv;v*=uDamp;v*=1.-.03*smoothstep(.02,.0,m.x);float h=s.x+uDt*v;
 vec2 w=uOrg+(vec2(p)+.5)*uDx;for(int i=0;i<uNB;i++){vec2 d=(w-uB[i].xy)/uB[i].z;h+=uB[i].w*exp(-dot(d,d));}
 h=clamp(h,-min(.09,m.x*.8+.003),.09);vec2 e=min(vec2(p),vec2(textureSize(uA,0)-1-p));float ed=smoothstep(26.,0.,min(e.x,e.y));v*=1.-.12*ed;h*=1.-.06*ed;h*=.99985;
 o=vec4(h,v,0.,0.);}`;
export const MASKVS=HEAD+`layout(location=0)in vec4 aR;layout(location=1)in vec4 aO;uniform vec4 uSim;out vec2 vM;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 l=mix(aR.xy,aR.zw,c);vec2 k=aO.zw;vec2 w=k.x*k.x+k.y*k.y>.0?vec2(l.x*k.x-l.y*k.y,l.x*k.y+l.y*k.x)+aO.xy:l;vec2 u=(w-uSim.xy)/uSim.z;vM=k.x*k.x+k.y*k.y>.0?vec2(.42,1.):aO.xy;gl_Position=vec4(u*2.-1.,0.,1.);}`;
export const CAUVS=HEAD+`uniform sampler2D uH;uniform vec4 uSim;uniform int uN,uI0;out vec2 vO;flat out vec4 vK;
float hh(vec2 u){return textureLod(uH,u,0.).x;}
void main(){int I=gl_InstanceID+uI0;int i=gl_VertexID;vec2 u=vec2(i%(uN+1),i/(uN+1))/float(uN);float e=1.25/float(textureSize(uH,0).x);vec2 g=vec2(hh(u+vec2(e,0))-hh(u-vec2(e,0)),hh(u+vec2(0,e))-hh(u-vec2(0,e)))/(2.*e*uSim.z);vec3 n=normalize(vec3(-g.x,1.,-g.y));
 vec2 a=u*uSim.z,d;if(I<2){float z=I==0?.42:2.2;vec3 r=refract(-SUN,n,.7519),f=-RUP;d=r.xz*(z/-r.y)-f.xz*(z/-f.y);}else{float z=I==2?1.2:2.7;vec3 r=reflect(-SUN,n),f=vec3(-SUN.x,SUN.y,-SUN.z);d=r.xz*(z/max(r.y,.12))-f.xz*(z/f.y);}
 vO=a;vK=vec4(I==0,I==1,I==2,I==3);gl_Position=vec4((a+d)/uSim.z*2.-1.,0.,1.);}`;
export const CAUFS=HEAD+`in vec2 vO;flat in vec4 vK;out vec4 o;uniform float uTexel;void main(){vec2 a=dFdx(vO),b=dFdy(vO);float k=abs(a.x*b.y-a.y*b.x)/(uTexel*uTexel);o=vK*min(k,14.);}`;
export const SHVS=HEAD+`layout(location=0)in vec3 aP;uniform int uMir,uFull;uniform vec4 uSunWin;uniform vec2 uSunY;
#ifdef INST
layout(location=6)in vec4 iA;layout(location=7)in vec4 iQ;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
void main(){vec3 p=aP;
#ifdef INST
 p=qr(iQ,aP)+iA.xyz;
#endif
 vec2 q;float z;if(uMir==1){q=p.xz+vec2(SUN.x,SUN.z)*(p.y/SUN.y);z=p.y/uSunY.y;}else if(uFull==1){q=p.xz-SF.xz*(p.y/SF.y);z=1.-(p.y-uSunY.x)/(uSunY.y-uSunY.x);}else{q=p.y>=0.?p.xz-SUN.xz*(p.y/SUN.y):p.xz+RUP.xz*(-p.y/RUP.y);z=1.-(p.y-uSunY.x)/(uSunY.y-uSunY.x);}
 vec2 u=(q-uSunWin.xy)/uSunWin.z;gl_Position=vec4(u*2.-1.,z*2.-1.,1.);}`;
export const LITFS=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2DShadow uSunMap;uniform vec2 uSunY;void main(){float z=1.-(0.-uSunY.x)/(uSunY.y-uSunY.x)-.0007,s=0.;vec2 d=1./vec2(96.);for(int j=0;j<12;j++)for(int i=0;i<12;i++)s+=textureLod(uSunMap,vec3(vUv+(vec2(i,j)+.5-6.)/12.*d,z),0.);o=vec4(s>0.?1.:0.);}`;
export const NULLFS=HEAD+`void main(){}`;
export const WATVS=HEAD+`uniform mat4 uVP;uniform vec4 uSim;uniform sampler2D uH;uniform int uN,uFar;uniform float uStir;out vec3 vP;
void main(){int i=gl_VertexID;if(uFar==1){ // ring from the window edge to the horizon
  vec2 k[8]=vec2[8](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,1),vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,1));vec2 a=i<4?uSim.xy+k[i]*uSim.z:uSim.xy+uSim.z*.5+k[i]*600.;vP=vec3(a.x,0.,a.y);}
 else{vec2 u=vec2(i%(uN+1),i/(uN+1))/float(uN);vec2 a=uSim.xy+u*uSim.z;vec2 e=min(u,1.-u);vP=vec3(a.x,textureLod(uH,u,0.).x*uStir*smoothstep(0.,.03,min(e.x,e.y)),a.y);}
 gl_Position=uVP*vec4(vP,1.);}`;
export const WATFS=HEAD+LIGHT+`in vec3 vP;out vec4 o;uniform mat4 uVP;uniform vec3 uEye;uniform sampler2D uH,uB,uC;uniform vec2 uRes,uBk,uCk,uYr;
vec4 bt(vec2 u){u.y=clamp(u.y,uYr.x+.002,uYr.y-.002);return textureLod(uB,u*uBk,0.);}vec4 ct(vec2 u){u.y=clamp(u.y,uYr.x+.003,uYr.y-.003);return textureLod(uC,u*uCk,0.);}
float hh(vec2 u){return textureLod(uH,u,0.).x;}
vec2 grad(vec2 w){vec2 u=(w-uSim.xy)/uSim.z;vec2 q=min(u,1.-u);float k=smoothstep(.0,.05,min(q.x,q.y))*uStir;if(k<=0.)return vec2(0);float e=1./float(textureSize(uH,0).x);
 vec2 g=vec2(hh(u+vec2(e,e*.5))+hh(u+vec2(e,-e*.5))-hh(u-vec2(e,e*.5))-hh(u-vec2(e,-e*.5)),hh(u+vec2(e*.5,e))+hh(u+vec2(-e*.5,e))-hh(u-vec2(e*.5,e))-hh(u-vec2(-e*.5,e)))/(4.*e*uSim.z);return g*k;}
vec2 scr(vec3 p,vec2 d){vec4 c=uVP*vec4(p,1.);return c.w>.01?clamp(c.xy/c.w*.5+.5,vec2(.001),vec2(.999)):d;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 g=grad(vP.xz);vec3 V=normalize(vP-uEye);float dist=length(vP-uEye);bool up=uEye.y>0.;g*=1./(1.+dist*.02);
 vec3 n=normalize(vec3(-g.x,1.,-g.y)),f=vec3(0,1,0);if(!up){n=-n;f=-f;}float ci=clamp(dot(-V,n),.02,1.);float n1=up?1.:1.33,n2=up?1.33:1.;float F=fres(ci,n1,n2);
 // refraction: the flat bend is already in uB, waves move the sample by the true deviation times the wet path
 vec3 r0=refract(V,f,n1/n2),r1=refract(V,n,n1/n2);vec2 ub=uv;if(dot(r1,r1)>.1&&dot(r0,r0)>.1){float L=min(bt(uv).a,up?6.:12.);for(int i=0;i<2;i++){ub=scr(vP+V*L+(r1-r0)*L,uv);L=mix(L,min(bt(ub).a,up?6.:12.),.6);}ub=scr(vP+V*L+(r1-r0)*L,uv);}
 vec3 T=dot(r1,r1)>.1?bt(ub).rgb:vec3(0);
 vec3 m0=reflect(V,f),m1=reflect(V,n);float Lr=min(max(ct(uv).a-dist,.3),7.);vec2 uc=scr(vP+V*Lr+vec3(1,-1,1)*(m1-m0)*Lr,uv);vec3 R=ct(uc).rgb;
 vec3 c;if(up)c=T*(1.-F)+min(R,vec3(60.))*F;else{T=throughWater(T,vP,uEye,dist);c=T*(1.-F)+R*F;}
 o=vec4(c,dist);}`;
export const DOORVS=HEAD+`uniform mat4 uVP;uniform vec4 uD;uniform float uFlip;out vec3 vP;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vP=vec3(mix(uD.x,uD.y,k.x),mix(uD.z,uD.w,k.y),ZD);gl_Position=uVP*vec4(vP.x,vP.y*uFlip,vP.z,1.);}`;
export const DOORFS=HEAD+LIGHT+`in vec3 vP;out vec4 o;uniform mat4 uVP;uniform vec3 uEye;uniform sampler2D uH,uB;uniform vec4 uWall;uniform float uWStir,uFlip,uEnvK;uniform vec2 uRes,uBk;uniform samplerCube uEnv;uniform vec3 uEnvP;
vec2 scr(vec3 p,vec2 d){vec4 c=uVP*vec4(p,1.);return c.w>.01?clamp(c.xy/c.w*.5+.5,vec2(.001),vec2(.999)):d;}float hh(vec2 u){return textureLod(uH,u,0.).x;}
void main(){vec2 uv=gl_FragCoord.xy/uRes;if(uFlip<0.){o=vec4(probe(vP-vec3(0,0,.6))*vec3(.45,.8,.85)+vec3(.02,.07,.08),2.);return;}
 vec2 u=(vP.xy-uWall.xy)/uWall.zw,e=1./vec2(textureSize(uH,0));vec2 g=vec2(hh(u+vec2(e.x,0))-hh(u-vec2(e.x,0)),hh(u+vec2(0,e.y))-hh(u-vec2(0,e.y)))/(2.*e*uWall.zw)*uWStir;bool air=uEye.z>ZD;vec3 V=normalize(vP-uEye);float dist=length(vP-uEye);
 vec3 f=vec3(0,0,air?1.:-1.),n=normalize(vec3(-g,1.))*(air?1.:-1.);float n1=air?1.:1.33,n2=air?1.33:1.,F=fres(clamp(dot(-V,n),.02,1.),n1,n2);vec3 r0=refract(V,f,n1/n2),r1=refract(V,n,n1/n2);vec2 ub=uv;if(dot(r1,r1)>.1&&dot(r0,r0)>.1){float L=min(textureLod(uB,uv*uBk,0.).a,8.);for(int i=0;i<2;i++){ub=scr(vP+V*L+(r1-r0)*L,uv);L=mix(L,min(textureLod(uB,ub*uBk,0.).a,8.),.6);}ub=scr(vP+V*L+(r1-r0)*L,uv);}
 vec3 T=dot(r1,r1)>.1?textureLod(uB,ub*uBk,0.).rgb:vec3(0);vec3 m=reflect(V,n),R=air?mirrored(textureLod(uEnv,m,1.),uDim)*uEnvK:probe(vP-vec3(0,0,.8))*vec3(.45,.8,.85);if(!air)T=throughWater(T,vP,uEye,dist);o=vec4(mix(T,R,F),dist);}`;
export const GLASSFS=HEAD+`in vec3 vP,vN,vC;in vec2 vUv,vLm;flat in vec2 vM;flat in float vV;out vec4 o;uniform vec3 uEye;uniform int uMode;uniform samplerCube uEnv;uniform vec3 uEnvP;uniform float uEnvK,uDim;void main(){vec3 E=uMode==2?vec3(uEye.x,-uEye.y,uEye.z):uEye;vec3 V=normalize(vP-E),N=normalize(vN);if(dot(V,N)>0.)N=-N;float F=min(1.,fres(abs(dot(V,N)),1.,1.5)*1.25);vec3 r=vP.z>-5.75&&V.z<0.?mirrored(textureLod(uEnv,reflect(V,N),1.),uDim)*uEnvK:skyCol(reflect(V,N));float d=.012+.02*fbm(vP.xy*3.);o=vec4(r*F+vec3(.9,.85,.75)*d*.35,F+d);}`;

// ---------- finish
export const DOWN=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx,uKs;uniform float uTh;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;vec3 t=texture(uS,min(vUv*uKs+k*uPx,uKs-.5*uPx)).rgb;t=min(t,vec3(24.));c+=t;}c*=.25;if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,uTh*3.,l);}o=vec4(c,1.);}`;
export const UPS=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx,uKs;uniform float uK;vec4 tk(vec2 o){return texture(uS,min(vUv*uKs+o*uPx,uKs-.5*uPx));}void main(){vec3 c=tk(vec2(0)).rgb*4.;for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;c+=tk(k).rgb*2.;c+=tk((i<2?vec2(k.x,0.):vec2(0.,i==2?-1.:1.))*2.).rgb;}o=vec4(c/16.*uK,1.);}`;
export const POST=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uA,uBv,uBl,uH;uniform vec4 uSim;uniform float uExp,uStir,uVig,uGlare;uniform int uSplit;uniform vec4 uWall;uniform float uWStir;uniform mat4 uIVP;uniform vec3 uEye,uFwd;uniform vec2 uPx,uKs,uKb;
vec3 tone(vec3 c){c*=uExp;c=mat3(.842479,.0423283,.0423756,.0784336,.878469,.0784336,.0792237,.0791661,.879142)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;c=pow(max(c,0.),vec3(1.24,1.24,1.25));float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*1.22;c=mat3(1.19687900,-.05289685,-.05297163,-.09802088,1.15190313,-.09804345,-.09902974,-.09896117,1.15107368)*c;return clamp(c,0.,1.);}
void main(){vec3 c;if(uSplit==0)c=texture(uA,vUv*uKs).rgb;else{vec4 a=uIVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);vec3 p=uEye+d*(.11/max(dot(d,uFwd),.2));vec2 u=(p.xz-uSim.xy)/uSim.z;float w=uSplit==2?texture(uH,(p.xy-uWall.xy)/uWall.zw).x*uWStir:texture(uH,u).x*uStir;float e=uSplit==2?p.z-ZD-w:p.y-w;float pxs=fwidth(e);float k=smoothstep(-pxs,pxs,e);float men=smoothstep(.007,.0,abs(e+.002));vec2 b=(uSplit==2?vec2(1.,0.):vec2(0.,1.))*(e>0.?1.:-1.)*men*.03;vec3 A=texture(uA,min(vUv+b,.999)*uKs).rgb,B=texture(uBv,min(vUv+b*.6,.999)*uKs).rgb;c=mix(B,A,k);c*=1.-.45*men*smoothstep(-.007,-.001,e)*(1.-k);c+=.06*men*k;}
 c+=texture(uBl,vUv*uKb).rgb*uGlare;c=tone(c);vec2 q=vUv-.5;c*=1.-uVig*dot(q,q);c+=(h21(gl_FragCoord.xy)-.5)/255.;o=vec4(c,1.);}`;
export const FXAA=HEAD+`in vec2 vUv;out vec4 o;uniform sampler2D uS;uniform vec2 uPx,uKs;vec3 tk(vec2 o){return texture(uS,min(vUv*uKs+o,uKs-.5*uPx)).rgb;}float L(vec3 c){return dot(c,vec3(.299,.587,.114));}void main(){vec3 m=tk(vec2(0));float a=L(tk(vec2(-1,-1)*uPx)),b=L(tk(vec2(1,-1)*uPx)),c=L(tk(vec2(-1,1)*uPx)),d=L(tk(vec2(1,1)*uPx)),e=L(m);float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.03,hi*.08)){o=vec4(m,1.);return;}vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078);D=clamp(D/(min(abs(D.x),abs(D.y))+r),-8.,8.)*uPx;vec3 A=.5*(tk(D*(1./3.-.5))+tk(D*(2./3.-.5))),B=A*.5+.25*(tk(-D*.5)+tk(D*.5));float l=L(B);o=vec4(l<lo||l>hi?A:B,1.);}`;
