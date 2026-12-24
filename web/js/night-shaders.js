// The programs of the night. They are made from those of the day by changing a few lines, so that the day's stay exactly what they are.
import * as S from './shaders.js'; import {SUN} from './light.js'; import {MOON,MOON_RGB,NDEEP,SCALE,HUE} from './night.js';
const v3=a=>`vec3(${a.map(x=>x.toFixed(6)).join(',')})`;
const s=Math.hypot(MOON[0],MOON[2])/1.33,ct=Math.sqrt(1-s*s); export const NREFR=[MOON[0]/1.33,ct,MOON[2]/1.33];
const fr=(ci,n1,n2)=>{ const q=n1/n2*Math.sqrt(1-ci*ci),c=Math.sqrt(1-q*q),a=(n1*ci-n2*c)/(n1*ci+n2*c),b=(n1*c-n2*ci)/(n1*c+n2*ci); return .5*(a*a+b*b); }, RS=fr(MOON[1],1,1.33),TS=(1-RS)*MOON[1]/ct, fx=MOON[0]/1.33,fy=MOON[1]/1.33,FULL=[fx,fy,-Math.sqrt(1-fx*fx-fy*fy)];
// the shadow of a chair that is not there: along the line to the lamp, how much wood of it lies in the way
const GHOST=`uniform vec4 uGhL,uGhC;const vec3 CA[12]=vec3[12](vec3(-.18,.40,-.18),vec3(-.18,0.,-.18),vec3(-.18,0.,.15),vec3(.15,0.,-.18),vec3(.15,0.,.15),vec3(-.15,.17,-.174),vec3(-.15,.17,.156),vec3(-.15,.36,-.176),vec3(-.15,.36,.154),vec3(-.176,.60,-.15),vec3(-.176,.47,-.15),vec3(.16,.20,-.15)),CB[12]=vec3[12](vec3(.18,.418,.18),vec3(-.15,.78,-.15),vec3(-.15,.78,.18),vec3(.18,.40,-.15),vec3(.18,.40,.18),vec3(.15,.19,-.156),vec3(.15,.19,.174),vec3(.15,.40,-.154),vec3(.15,.40,.176),vec3(-.160,.76,.15),vec3(-.162,.52,.15),vec3(.174,.22,.15));
float absent(vec3 p){float c=cos(uGhC.w),s=sin(uGhC.w);vec3 a=p-uGhC.xyz,b=uGhL.xyz-uGhC.xyz;a=vec3(a.x*c-a.z*s,a.y,a.x*s+a.z*c);b=vec3(b.x*c-b.z*s,b.y,b.x*s+b.z*c);vec3 d=b-a;float L=length(d);d=mix(d,vec3(1e-4),lessThan(abs(d),vec3(1e-4)))/L;vec3 id=1./d;float w=0.;for(int i=0;i<12;i++){vec3 e=(CA[i]-.004-a)*id,f=(CB[i]+.004-a)*id,l=min(e,f),h=max(e,f);float n=max(max(l.x,max(l.y,l.z)),0.),x=min(h.x,min(h.y,h.z));w=max(w,smoothstep(.0,.026,x-n));}return w;}
`;
export const missed=[]; const swap=(t,L)=>{ for(const [a,b,must=true] of L){ const u=t.replace(a,b); if(u===t&&must) missed.push(String(a).slice(0,90)); t=u; } return t; };
// what every program begins with: the moon in the sun's place, a night sky, black water outside
const SKY=`const float MR=.0105; // the moon is drawn a little larger than it is, as it is remembered
vec3 skyCol(vec3 d){float y=max(0.,d.y),t=pow(1.-y,5.);vec3 c=mix(vec3(.00045,.0008,.0017),vec3(.0013,.0019,.0029),t);float g=max(0.,dot(d,SUN));c+=vec3(.62,.80,1.)*(pow(g,18.)*.0030+pow(g,160.)*.016+pow(g,1500.)*.05);return c;}`;
const head=t=>swap(t,[[/const vec3 SUN=vec3\([^)]*\),SUNC=vec3\([^)]*\),SIG=(vec3\([^)]*\)),DEEP=vec3\([^)]*\),SF=vec3\([^)]*\),RUP=vec3\([^)]*\);/,(m,sig)=>`#define NIGHT\nconst vec3 SUN=${v3(MOON)},SUNC=${v3(MOON_RGB)},SIG=${sig},DEEP=${v3(NDEEP)},SF=${v3(FULL)},RUP=${v3(NREFR)};`],
  [/const float RSUN=[\d.]+,TSUN=[\d.]+,/,`const float RSUN=${RS.toFixed(6)},TSUN=${TS.toFixed(6)},`],[/vec3 skyCol\(vec3 d\)\{.*?return c;\}/,()=>SKY]]);
export const HEAD=head(S.HEAD), nightOf=t=>t.replace(S.HEAD,()=>HEAD);
// the light on the walls: four numbers a spot, each the cube root of one kind of light. uT: how far the night has come; 1 but for the few seconds in which it takes over
// nightAt: in the stairwell the deep looks the same by day and by night, and the night only comes in above it, over uDeepT metres
const KINDS=`uniform sampler3D uNP;uniform float uT;uniform vec2 uDeepT;float nightAt(float y){return uDeepT.x<0.?uT*smoothstep(uDeepT.x,uDeepT.y,y):uT;}uniform vec3 uG0,uG1,uG2,uG3;vec3 kinds(vec4 g,float sp){g*=g*g;vec3 k=uG2*g.b;return uG0*g.r+uG1*g.g+k/(1.+k.g*30.)+uG3*(g.a*sp);}
`;
const light=t=>swap(t,[[/uniform float uDim;uniform sampler3D uLamp3;/,m=>KINDS+m],[/vec3 probe\(vec3 p\)\{.*?\}\n/,()=>`vec3 probe(vec3 p){vec3 g=(p+vec3(0.,uLv,0.)-uPrO.xyz)/uPrO.w;g=(g+.5)/uPrS;vec3 c=kinds(textureLod(uNP,g,0.),uDim);float t=nightAt(p.y);if(t<1.){float l=textureLod(uLamp3,g,0.).r;c=mix(textureLod(uProbe,g,0.).rgb+LAMPC*(l*l*l),c,t);}return c;}\n`]]);
export const VS=swap(nightOf(S.VS),[['layout(location=5)in vec2 aM;','layout(location=5)in vec2 aM;\n#ifndef INST\nlayout(location=9)in vec4 aNt;\n#endif\nout vec4 vNt;'],['vV=0.;vP=aP;','vV=0.;vNt=vec4(1.);\n#ifndef INST\nvNt=aNt;\n#endif\nvP=aP;']]);
export const FS=swap(light(nightOf(S.FS)),[['flat in float vV;out vec4 o;','flat in float vV;in vec4 vNt;out vec4 o;uniform sampler2D uNL;uniform float uDD;float nT;vec3 gS=vec3(0.);\n'+GHOST+'// one clear night: the moon falls evenly on a wall. (There was a drifting cloud shadow here once; on a white wall it read as dirt)\nfloat veil(vec3 p){return .78;}'],
  // what glows by itself: a tube as brightly as it burns tonight; a pane the day shone through is only dark glass
  [/if\(tint>\.99\)\{tube=emi\*1\.15;emi\*=min\(uDim\*1\.15,1\.6\);\}/,`
#ifndef INST
if(tint<.9)emi*=mix(1.,.0006,nT);else if(tint>.99){float k=min(uDD*1.15,1.6),q=vNt.g*2.;if(vNt.a>.5){tube=emi*q;emi*=mix(k,q*uDim,nT);}else emi*=mix(k,q,nT);}else emi*=vNt.g*2.;
#else
if(tint>.69&&tint<.79){vec2 q=clamp(vUv,0.,1.)-.5;emi=tint<.71?mix(vec3(9.,3.6,.8),vec3(3.2,1.,.25),clamp(vUv.y,0.,1.))*smoothstep(.5,.2,abs(q.x)*(1.+1.6*max(q.y,0.))):tint<.72?vec3(9.,6.6,3.6):tint<.74?vec3(.74,.80,.90)*(1.08-.5*dot(q,q))*(.97+.03*step(.02,fract(vUv.x*4.))):tint<.76?vec3(.75,1.25,2.3)*(1.1-1.2*dot(q,q)):vec3(6.,.30,.10);tube=emi;}else if(tint<.9)emi*=.004;if(tint>.986){tube=emi;emi*=uDim;}
#endif
`],
  [/vec3 ind;float own;if\(vLm\.x>=0\.\).*?ind\+=LAMPC\*\(own\*uDim\);vec3 L=ind\+vec3\(\.0005,\.0007,\.0009\);/,`vec3 ind;float own=0.;
#ifdef INST
ind=vC;gS=vC*.4;
#else
{vec4 g=vLm.x>=0.?textureLod(uNL,vLm,0.):vNt;if(uGhL.w>0.&&dot(uGhL.xyz-bP,uGhL.xyz-bP)<36.)g.a*=pow(1.-.94*absent(bP),.3333);own=g.a*g.a*g.a;gS=uG2*(g.b*g.b*g.b);ind=kinds(g,uDim);if(vLm.x<0.)ind=min(ind,kinds(textureLod(uNP,((bP-uPrO.xyz)/uPrO.w+.5)/uPrS,0.),uDim)*2.2+.0004);} // a long pipe is lit by what is near each bit of it, not by what is near its ends
if(nT<1.){vec3 d;if(vLm.x>=0.){float l=textureLod(uLL,vLm,0.).r;d=textureLod(uLM,vLm,0.).rgb+LAMPC*(l*l*l);}else d=vC+LAMPC*(.25*max(vLm.y,0.));ind=mix(d,ind,nT);}
#endif
vec3 L=ind+mix(vec3(.0005,.0007,.0009),vec3(.00010,.00014,.00020),nT);`],
  ['if(!outd&&!shade){L+=sunlight(bP,N);}',`
#ifdef INST
if(!outd){vec3 s=sunlight(bP,N);if(s.b>0.)L+=s*veil(bP);}
#else
if(!outd&&(vLm.x<0.||vNt.r>.5)){vec3 s=sunlight(bP,N);if(s.b>0.)L+=s*veil(bP);}
#endif
`],
  ['sunAt(q,.006+.0035*max(0.,p.y+1.))','sunAt(q,.020+.007*max(0.,p.y+1.))'],['sunAt(vec3(q.x,min(q.y,-1e-4),q.z),.006+.004*t)','sunAt(vec3(q.x,min(q.y,-1e-4),q.z),.014+.012*t)'],
  ['er*=clamp(dot(ind,vec3(.33))*2.2,0.15,1.);','er=min(er*mix(clamp(dot(ind,vec3(.33))*2.2,.15,1.),clamp(dot(ind,vec3(.33))*16.,.70,1.),nT),vec3(mix(99.,1.2,nT)));'],
  // the dark has edges: what is polished or wet throws the little light there is toward the eye when one looks along it. Rails and pipes on the side of the moon, damp floors into the distance, and a thin line where the water stands against a wall
  [/ float al=dist;/,` if(nT>0.&&uFull==0&&uEnvK>=0.&&!outd){int wm=int(vM.x+.5);if(wm>=512)wm-=512;bool between=wm>=256;/* nothing of it in the ways: their other half may belong to a place that is drawn as by day */float cs=abs(dot(N,V));vec3 li=ind+gS*2.;li/=1.+dot(li,vec3(83.));
  if(!between&&(mat==13||mat==4||mat==5||mat==7)){float up=smoothstep(-.35,.9,dot(N,normalize(vec3(SUN.x,.62,SUN.z)))),e=pow(1.-cs,1.7);c+=li*nT*(.10+.45*up+1.5*up*e+.35*e);}
  else if(!between&&N.y>.7){float e=pow(1.-cs,3.);c+=li*nT*e*(mat==0||mat==16?1.3:.7);}
  if(abs(N.y)<.6&&vP.y>-.03&&vP.y<.05){float w=.007+fw.y*.6+dist*.0009;c+=(li*2.2+vec3(.0010,.0013,.0017))*nT*exp(-vP.y*vP.y/(w*w));}}
 float al=dist;`],
  [/if\(uEnvK<0\.\)al=.*?;/,'if(uEnvK<0.)al=dot(alb*(1.-met)*uG3*own+tube,vec3(.337));'],
  ['void main(){','void main(){nT=nightAt(vP.y);'],
]);
// the sky: a moon with its seas, thin cloud where it shines through, a few stars; the hills are a shade, the water outside is black and carries the moon to the sill
export const SKYMAP=swap(nightOf(S.SKYMAP),[[/vec3 painted\(vec3 d\)\{[\s\S]*?\n return c;\}/,()=>`vec3 painted(vec3 d){vec3 c=skyCol(d);float g=max(0.,dot(d,SUN));if(d.y>.004){vec2 p=d.xz/(d.y+.16)*.9+vec2(7.1,2.4);float f=fbm(p*vec2(.8,2.6)+fbm(p*.7)*1.4);float k=smoothstep(.44,.80,f)*smoothstep(.0,.10,d.y);c=mix(c,c*.62+vec3(.75,.86,1.)*(pow(g,14.)*.0058+pow(g,110.)*.036),k*.8);}
 if(d.y>-.01&&d.y<.2){float az=atan(d.x,d.z);for(int i=0;i<3;i++){float f=float(i);float rr=(.012+.05*fbm(vec2(az*(3.2-f*.5)+f*7.7,f*3.))*(1.4-f*.35)+.012*fbm(vec2(az*22.+f*3.,1.)))*(1.05-f*.12);rr*=.55+.45*sin(az*1.3+f*2.1+.8);float k=smoothstep(.0012,-.0012,d.y-rr);c=mix(c,mix(vec3(.0006,.0009,.0013),skyCol(d),.50-f*.17),k);}}
 return c;}`]]);
export const SKYFS=swap(nightOf(S.SKYFS),[['uniform sampler2D uSky;',`uniform sampler2D uSky;uniform float uTime,uT,uSkyK,uLone;
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 stars(vec3 d){if(d.y<.10)return vec3(0.);vec3 q=d*85.,i=floor(q);float h=hash3(i);if(h<.965)return vec3(0.);vec3 c=i+.25+.5*vec3(hash3(i+7.),hash3(i+13.),hash3(i+29.));float r=length(q-c),w=max(fwidth(q.x)+fwidth(q.y)+fwidth(q.z),.02);return mix(vec3(.8,.9,1.2),vec3(1.2,1.,.8),h*30.-floor(h*30.))*smoothstep(w*1.1,0.,r)*(h-.965)*2.4*smoothstep(.10,.30,d.y)*min(1.,.05/w);}
vec3 moon(vec3 d){float a=acos(min(1.,dot(d,SUN)))/MR,w=max(fwidth(a),.02);if(a>1.5)return vec3(0.);vec3 u=normalize(cross(SUN,vec3(0.,1.,0.))),v=cross(u,SUN);vec2 p=vec2(dot(d,u),dot(d,v))/MR;float m=.62+.38*smoothstep(.28,.62,fbm(p*1.7+vec2(3.7,1.2)));return vec3(1.,.93,.78)*1.55*m*(.80+.20*sqrt(max(0.,1.-a*a)))*smoothstep(1.+w,1.-w,a);}
vec3 path(vec3 d){ // the moon on small waves far out: every one of them that is tilted just so throws it here
 vec3 n=normalize(SUN-d);vec2 s=n.xz/n.y;float t=max(uEye.y,.6)/max(-d.y,.004);vec2 p=(uEye.xz+d.xz*t);float near=smoothstep(60.,6.,t);float k=exp(-dot(s,s)/(.0065+.010*near));vec2 q=vec2(p.x*1.3,p.y*.42);float f=1.+2.4*near;float r=vn(q*2.3*f+vec2(uTime*.21,uTime*.35))*.46+vn(q*6.1*f-vec2(uTime*.33,-uTime*.2))*.32+vn(q*14.3*f+vec2(uTime*.5,uTime*.4))*.22;r=mix(.55,pow(smoothstep(.34,.92,r),1.5)*2.1*mix(1.,.34,near),clamp(near*1.4+.25,0.,1.));return vec3(1.,.93,.80)*k*r;}
const vec3 FAR=vec3(-.170006,.0045,-.985433); // someone's light on the other shore, only ever seen from the windows of the stairwell
vec3 lone(vec3 d){if(uLone<.5||uTime<0.||d.y<0.)return vec3(0.);float a=length(d-FAR),w=max(length(fwidth(d))*.7,.0006);return vec3(1.,.72,.40)*(uMode==2?.16:2.2)*smoothstep(w*2.1,w*.6,a);}`],
  [/float a=dot\(d,SUN\);c\+=vec3\(1\.,\.86,\.62\)\*900\.\*smoothstep\(\.99996,\.99999,a\);return c;/,'c*=uSkyK;if(d.y>0.&&uTime>=0.){vec3 m=moon(d);c=m.r>.001?m+c:c+stars(d);c+=lone(d);}return c;'],
  ['vec3 openAir(vec3 r){if(r.y>=0.)return cloudy(r);float F=fres(-r.y,1.,1.33);return mix(deepCol(-1.)*1.8,cloudy(vec3(r.x,-r.y,r.z)),F);}','vec3 openAir(vec3 r){if(r.y>=0.)return cloudy(r);float F=fres(-r.y,1.,1.33);vec3 m=normalize(vec3(r.x,-r.y+.025,r.z));return mix(deepCol(-1.)*1.8,textureLod(uSky,vec2(atan(m.x,m.z)/(2.*PI)+.5,sqrt(max(m.y,0.))),1.).rgb*(.85*uSkyK),F)+path(r)*min(1.,F*3.)*.60;}'],
  [/vec3\(\.05,\.16,\.19\)/g,'vec3(.0002,.0008,.0011)'],[/vec3\(\.05,\.17,\.20\)/g,'vec3(.0002,.0008,.0011)']]);
export const CURVS=nightOf(S.CURVS), SHVS=nightOf(S.SHVS), LITFS=nightOf(S.LITFS), CAUVS=nightOf(S.CAUVS), WATVS=nightOf(S.WATVS), DOORVS=nightOf(S.DOORVS);
// water: what it mirrors is drawn out toward the eye, as ripples too small to be waves do it
export const WATFS=swap(light(nightOf(S.WATFS)),[['in vec3 vP;out vec4 o;','in vec3 vP;out vec4 o;uniform float uTw;'],['vec3 R=ct(uc).rgb;',`vec3 R=vec3(0.);{ // brightest where a still mirror would show it, with long tails up and down that break into dashes
float g0=clamp(1.-abs(V.y)*1.6,0.,1.),sp=mix(.02,.26,g0)*Lr*Lr/(1.+Lr*.10),wt=0.;vec3 a=vP+V*Lr+vec3(1,-1,1)*(m1-m0)*Lr;vec2 qa=scr(a+vec3(0.,sp,0.),uc),qb=scr(a-vec3(0.,sp,0.),uc);float px=abs(qa.y-qb.y)*.5*float(textureSize(uC,0).y)*uCk.y;
vec2 g=vP.xz*3.1;float r=vn(g+vec2(uTw,-uTw*.7))*.6+vn(g*2.7-vec2(uTw*.6,uTw))*.4;
for(int i=0;i<17;i++){float k=(float(i)-8.+(r-.5)*1.6)/8.,ak=abs(k),x=k*ak,dx=ak*.25+.02,w=dx*max(0.,1.-ak*.9)/(1.+30.*x*x);vec2 q=scr(a-vec3(0.,x*sp,0.),uc);q.y=clamp(q.y,uYr.x+.003,uYr.y-.003);R+=min(textureLod(uC,q*uCk,clamp(log2(max(px*dx,1.))-.5,0.,3.)).rgb,vec3(2.4))*w;wt+=w;}R/=wt;
float lum=max(R.r,max(R.g,R.b));if(lum>.002){float th=mix(.60,.22,smoothstep(.01,.55,lum));R*=mix(1.,mix(.25,1.9,smoothstep(th,th+.25,r)),g0*smoothstep(.002,.03,lum));}}`]]);
export const DOORFS=swap(light(nightOf(S.DOORFS)),[['vec3(.02,.07,.08)','vec3(.0001,.0004,.0005)']]);
// a window at night is a mirror first: what is lit inside hangs in the black outside
export const GLASSFS=swap(nightOf(S.GLASSFS),[['vP.z>-5.75&&V.z<0.?mirrored(textureLod(uEnv,reflect(V,N),1.),uDim)*uEnvK:skyCol(reflect(V,N))','mirrored(textureLod(uEnv,reflect(V,N),1.),uDim)*max(uEnvK,0.)*1.5'],['vec3(.9,.85,.75)*d*.35','r*d*.8']]);
// a single burning point seen through a hairline between two walls must not grow a halo
export const DOWNFS=swap(S.DOWN,[['c+=t;}c*=.25;if(uTh>0.){','float w=uTh>0.?1./(1.+4.*uT*max(t.r,max(t.g,t.b))):1.;c+=t*w;W+=w;}c/=W;if(uTh>0.){'],['vec3 c=vec3(0);for','vec3 c=vec3(0);float W=0.;for'],['in vec2 vUv;out vec4 o;','in vec2 vUv;out vec4 o;uniform float uT;']]);
export const MOONLIT=/#ifdef INST\nif\(!outd\)\{vec3 s=sunlight[\s\S]*?#endif/; if(!MOONLIT.test(FS)) missed.push('moonlit');
