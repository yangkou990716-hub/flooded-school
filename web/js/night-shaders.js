// The programs of the night. They are made from those of the day by changing a few lines, so that the day's stay exactly what they are.
import * as S from './shaders.js'; import {SUN} from './light.js'; import {MOON,MOON_RGB,NDEEP,SCALE,HUE} from './night.js';
const v3=a=>`vec3(${a.map(x=>x.toFixed(6)).join(',')})`;
const s=Math.hypot(MOON[0],MOON[2])/1.33,ct=Math.sqrt(1-s*s); export const NREFR=[MOON[0]/1.33,ct,MOON[2]/1.33];
const fr=(ci,n1,n2)=>{ const q=n1/n2*Math.sqrt(1-ci*ci),c=Math.sqrt(1-q*q),a=(n1*ci-n2*c)/(n1*ci+n2*c),b=(n1*c-n2*ci)/(n1*c+n2*ci); return .5*(a*a+b*b); }, RS=fr(MOON[1],1,1.33),TS=(1-RS)*MOON[1]/ct, fx=MOON[0]/1.33,fy=MOON[1]/1.33,FULL=[fx,fy,-Math.sqrt(1-fx*fx-fy*fy)];
export const missed=[]; const swap=(t,L)=>{ for(const [a,b,must=true] of L){ const u=t.replace(a,b); if(u===t&&must) missed.push(String(a).slice(0,90)); t=u; } return t; };
// what every program begins with: the moon in the sun's place, a night sky, black water outside
const SKY=`const float MR=.0105; // the moon is drawn a little larger than it is, as it is remembered
vec3 skyCol(vec3 d){float y=max(0.,d.y),t=pow(1.-y,5.);vec3 c=mix(vec3(.0007,.0012,.0025),vec3(.0030,.0041,.0058),t);float g=max(0.,dot(d,SUN));c+=vec3(.62,.80,1.)*(pow(g,14.)*.0075+pow(g,120.)*.022+pow(g,1500.)*.05);return c;}`;
const head=t=>swap(t,[[/const vec3 SUN=vec3\([^)]*\),SUNC=vec3\([^)]*\),SIG=(vec3\([^)]*\)),DEEP=vec3\([^)]*\),SF=vec3\([^)]*\),RUP=vec3\([^)]*\);/,(m,sig)=>`#define NIGHT\nconst vec3 SUN=${v3(MOON)},SUNC=${v3(MOON_RGB)},SIG=${sig},DEEP=${v3(NDEEP)},SF=${v3(FULL)},RUP=${v3(NREFR)};`],
  [/const float RSUN=[\d.]+,TSUN=[\d.]+,/,`const float RSUN=${RS.toFixed(6)},TSUN=${TS.toFixed(6)},`],[/vec3 skyCol\(vec3 d\)\{.*?return c;\}/,()=>SKY]]);
export const HEAD=head(S.HEAD), nightOf=t=>t.replace(S.HEAD,()=>HEAD);
// the light on the walls: four numbers a spot, each the cube root of one kind of light. uT: how far the night has come; 1 but for the few seconds in which it takes over
const KINDS=`uniform sampler3D uNP;uniform float uT;uniform vec3 uG0,uG1,uG2,uG3;vec3 kinds(vec4 g,float sp){g*=g*g;return uG0*g.r+uG1*g.g+uG2*g.b+uG3*(g.a*sp);}
`;
const light=t=>swap(t,[[/uniform float uDim;uniform sampler3D uLamp3;/,m=>KINDS+m],[/vec3 probe\(vec3 p\)\{.*?\}\n/,()=>`vec3 probe(vec3 p){vec3 g=(p+vec3(0.,uLv,0.)-uPrO.xyz)/uPrO.w;g=(g+.5)/uPrS;vec3 c=kinds(textureLod(uNP,g,0.),uDim);if(uT<1.){float l=textureLod(uLamp3,g,0.).r;c=mix(textureLod(uProbe,g,0.).rgb+LAMPC*(l*l*l),c,uT);}return c;}\n`]]);
export const VS=swap(nightOf(S.VS),[['layout(location=5)in vec2 aM;','layout(location=5)in vec2 aM;\n#ifndef INST\nlayout(location=9)in vec4 aNt;\n#endif\nout vec4 vNt;'],['vV=0.;vP=aP;','vV=0.;vNt=vec4(1.);\n#ifndef INST\nvNt=aNt;\n#endif\nvP=aP;']]);
export const FS=swap(light(nightOf(S.FS)),[['flat in float vV;out vec4 o;','flat in float vV;in vec4 vNt;out vec4 o;uniform sampler2D uNL;'],
  // what glows by itself: a tube as brightly as it burns tonight; a pane the day shone through is only dark glass
  [/if\(tint>\.99\)\{tube=emi\*1\.15;emi\*=min\(uDim\*1\.15,1\.6\);\}/,`
#ifndef INST
if(tint<.9)emi*=.004;if(vNt.a>.5){tube=emi*(vNt.g*2.);emi*=vNt.g*2.*uDim;}else emi*=vNt.g*2.;
#else
if(tint<.9)emi*=.004;if(tint>.986){tube=emi;emi*=uDim;}
#endif
`],
  [/vec3 ind;float own;if\(vLm\.x>=0\.\).*?ind\+=LAMPC\*\(own\*uDim\);vec3 L=ind\+vec3\(\.0005,\.0007,\.0009\);/,`vec3 ind;float own=0.;
#ifdef INST
ind=vC;
#else
{vec4 g=vLm.x>=0.?textureLod(uNL,vLm,0.):vNt;own=g.a*g.a*g.a;ind=kinds(g,uDim);}
if(uT<1.){vec3 d;if(vLm.x>=0.){float l=textureLod(uLL,vLm,0.).r;d=textureLod(uLM,vLm,0.).rgb+LAMPC*(l*l*l);}else d=vC+LAMPC*(.25*max(vLm.y,0.));ind=mix(d,ind,uT);}
#endif
vec3 L=ind+vec3(.00010,.00014,.00020);`],
  ['if(!outd&&!shade){L+=sunlight(bP,N);}',`
#ifdef INST
if(!outd)L+=sunlight(bP,N);
#else
if(!outd&&(vLm.x<0.||vNt.r>.5))L+=sunlight(bP,N);
#endif
`],
  ['sunAt(q,.006+.0035*max(0.,p.y+1.))','sunAt(q,.020+.007*max(0.,p.y+1.))'],['sunAt(vec3(q.x,min(q.y,-1e-4),q.z),.006+.004*t)','sunAt(vec3(q.x,min(q.y,-1e-4),q.z),.014+.012*t)'],
  ['er*=clamp(dot(ind,vec3(.33))*2.2,0.15,1.);','er*=clamp(dot(ind,vec3(.33))*16.,.22,1.);'],
  [/if\(uEnvK<0\.\)al=.*?;/,'if(uEnvK<0.)al=dot(alb*(1.-met)*uG3*own+tube,vec3(.337));'],
]);
// the sky: a moon with its seas, thin cloud where it shines through, a few stars; the hills are a shade, the water outside is black and carries the moon to the sill
export const SKYMAP=swap(nightOf(S.SKYMAP),[[/vec3 painted\(vec3 d\)\{[\s\S]*?\n return c;\}/,()=>`vec3 painted(vec3 d){vec3 c=skyCol(d);float g=max(0.,dot(d,SUN));if(d.y>.004){vec2 p=d.xz/(d.y+.16)*.9+vec2(7.1,2.4);float f=fbm(p*vec2(.8,2.6)+fbm(p*.7)*1.4);float k=smoothstep(.44,.80,f)*smoothstep(.0,.10,d.y);c=mix(c,c*.62+vec3(.75,.86,1.)*(pow(g,10.)*.016+pow(g,90.)*.045),k*.8);}
 if(d.y>-.01&&d.y<.2){float az=atan(d.x,d.z);for(int i=0;i<3;i++){float f=float(i);float rr=(.012+.05*fbm(vec2(az*(3.2-f*.5)+f*7.7,f*3.))*(1.4-f*.35)+.012*fbm(vec2(az*22.+f*3.,1.)))*(1.05-f*.12);rr*=.55+.45*sin(az*1.3+f*2.1+.8);float k=smoothstep(.0012,-.0012,d.y-rr);c=mix(c,mix(vec3(.0011,.0016,.0022),skyCol(d),.50-f*.17),k);}}
 return c;}`]]);
export const SKYFS=swap(nightOf(S.SKYFS),[['uniform sampler2D uSky;',`uniform sampler2D uSky;uniform float uTime,uT;
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 stars(vec3 d){if(d.y<.10)return vec3(0.);vec3 q=d*85.,i=floor(q);float h=hash3(i);if(h<.965)return vec3(0.);vec3 c=i+.25+.5*vec3(hash3(i+7.),hash3(i+13.),hash3(i+29.));float r=length(q-c),w=max(fwidth(q.x)+fwidth(q.y)+fwidth(q.z),.02);return mix(vec3(.8,.9,1.2),vec3(1.2,1.,.8),h*30.-floor(h*30.))*smoothstep(w*1.1,0.,r)*(h-.965)*2.4*smoothstep(.10,.30,d.y)*min(1.,.05/w);}
vec3 moon(vec3 d){float a=acos(min(1.,dot(d,SUN)))/MR,w=max(fwidth(a),.02);if(a>1.5)return vec3(0.);vec3 u=normalize(cross(SUN,vec3(0.,1.,0.))),v=cross(u,SUN);vec2 p=vec2(dot(d,u),dot(d,v))/MR;float m=.62+.38*smoothstep(.28,.62,fbm(p*1.7+vec2(3.7,1.2)));return vec3(1.,.93,.78)*1.55*m*(.80+.20*sqrt(max(0.,1.-a*a)))*smoothstep(1.+w,1.-w,a);}
vec3 path(vec3 d){ // the moon on small waves far out: every one of them that is tilted just so throws it here
 vec3 n=normalize(SUN-d);vec2 s=n.xz/n.y;float t=max(uEye.y,.6)/max(-d.y,.004);vec2 p=(uEye.xz+d.xz*t);float near=smoothstep(60.,6.,t);float k=exp(-dot(s,s)/(.0065+.010*near));vec2 q=vec2(p.x*1.3,p.y*.42);float r=vn(q*2.3+vec2(uTime*.21,uTime*.35))*.6+vn(q*6.1-vec2(uTime*.33,-uTime*.2))*.4;r=mix(.55,smoothstep(.42,.80,r)*1.9,clamp(near*1.4+.25,0.,1.));return vec3(1.,.93,.80)*k*r;}`],
  [/float a=dot\(d,SUN\);c\+=vec3\(1\.,\.86,\.62\)\*900\.\*smoothstep\(\.99996,\.99999,a\);return c;/,'if(d.y>0.&&uTime>=0.){vec3 m=moon(d);c=m.r>.001?m+c:c+stars(d);}return c;'],
  ['vec3 openAir(vec3 r){if(r.y>=0.)return cloudy(r);float F=fres(-r.y,1.,1.33);return mix(deepCol(-1.)*1.8,cloudy(vec3(r.x,-r.y,r.z)),F);}','vec3 openAir(vec3 r){if(r.y>=0.)return cloudy(r);float F=fres(-r.y,1.,1.33);vec3 m=normalize(vec3(r.x,-r.y+.025,r.z));return mix(deepCol(-1.)*1.8,textureLod(uSky,vec2(atan(m.x,m.z)/(2.*PI)+.5,sqrt(max(m.y,0.))),1.).rgb*.85,F)+path(r)*min(1.,F*3.)*.60;}'],
  [/vec3\(\.05,\.16,\.19\)/g,'vec3(.0002,.0008,.0011)'],[/vec3\(\.05,\.17,\.20\)/g,'vec3(.0002,.0008,.0011)']]);
export const CURVS=nightOf(S.CURVS), SHVS=nightOf(S.SHVS), LITFS=nightOf(S.LITFS), CAUVS=nightOf(S.CAUVS), WATVS=nightOf(S.WATVS), DOORVS=nightOf(S.DOORVS);
// water: what it mirrors is drawn out toward the eye, as ripples too small to be waves do it
export const WATFS=swap(light(nightOf(S.WATFS)),[['vec3 R=ct(uc).rgb;',`vec3 R=vec3(0.);{float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5,g0=clamp(1.-abs(V.y)*1.6,0.,1.),sp=mix(.012,.110,g0)*Lr/(1.+Lr*.10),wt=0.;vec3 tw=normalize(vec3(V.x,0.,V.z)+1e-5);for(int i=0;i<9;i++){float k=(float(i)-4.+jt)/4.5,w=exp(-k*k*2.6);vec2 q=scr(vP+V*Lr+vec3(1,-1,1)*(m1-m0)*Lr+vec3(0.,-1.,0.)*(k*sp*Lr*.55),uc);R+=min(ct(q).rgb,vec3(30.))*w;wt+=w;}R/=wt;}`]]);
export const DOORFS=swap(light(nightOf(S.DOORFS)),[['vec3(.02,.07,.08)','vec3(.0001,.0004,.0005)']]);
// a window at night is a mirror first: what is lit inside hangs in the black outside
export const GLASSFS=swap(nightOf(S.GLASSFS),[['vP.z>-5.75&&V.z<0.?mirrored(textureLod(uEnv,reflect(V,N),1.),uDim)*uEnvK:skyCol(reflect(V,N))','mirrored(textureLod(uEnv,reflect(V,N),1.),uDim)*max(uEnvK,0.)*1.5'],['vec3(.9,.85,.75)*d*.35','r*d*.8']]);
