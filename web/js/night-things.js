// What is only there at night: at most one thing in a place, none of them moves, nothing explains them. The shapes, where they stand, and what glows on them (the offline bake reads the same list).
import {Mesh,MAT as M} from './geom.js';
import {boatMesh} from './strange.js';
// a frame's own axes: x to the right, y up, z out towards whoever looks at it
const R=(v,a)=>{ const c=Math.cos(a),s=Math.sin(a); return [v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]; };
// seven strokes a figure
const SEG={0:'abcdef',3:'abcdg',7:'abc'},BAR={a:[0,1,1],b:[1,.5,0],c:[1,0,0],d:[0,0,1],e:[0,0,0],f:[0,.5,0],g:[0,.5,1]},FW=.46,FH=.92,ST=.085;
const figures=(t)=>{ const Q=[]; let x=-(t.length*.68-.22-.34)/2; for(const c of t){ if(c===':'){ for(const y of [.3,.62]) Q.push([x+.02,y-ST/2,ST,ST]); x+=.34; continue; } for(const s of SEG[c]){ const [i,j,flat]=BAR[s]; Q.push(flat?[x+ST*.6,j*FH-ST/2,FW-ST*1.2,ST]:[x+i*FW-ST/2,j*FH+ST*.6,ST,FH/2-ST*1.2]); } x+=.68; } return Q; };
const TIME=figures('03:07');
// glow: panes [o,u,v] in the frame's axes with their light, for the bake
export const GLOW={
  flame:[[[-.013,.062,0],[.026,0,0],[0,.05,0],[24,10.5,2.6]],[[.013,.062,0],[-.026,0,0],[0,.05,0],[24,10.5,2.6]],[[0,.062,-.013],[0,0,.026],[0,.05,0],[24,10.5,2.6]],[[0,.062,.013],[0,0,-.026],[0,.05,0],[24,10.5,2.6]]],
  stray:[[[-.013,.066,0],[.026,0,0],[0,.05,0],[80,35,8.6]],[[.013,.066,0],[-.026,0,0],[0,.05,0],[80,35,8.6]],[[0,.066,-.013],[0,0,.026],[0,.05,0],[80,35,8.6]],[[0,.066,.013],[0,0,-.026],[0,.05,0],[80,35,8.6]]],
  under:[[[-.42,.004,.024],[.84,0,0],[0,.020,0],[23,17,9]]],
  picture:[[[-.95,-.71,.012],[1.9,0,0],[0,1.42,0],[.74,.80,.90]]],
  tv:[[[-.20,.09,.205],[.40,0,0],[0,.30,0],[.75,1.25,2.3]]],
  alarm:[[[-.05,.02,.056],[.10,0,0],[0,.07,0],[60,2,.8]]],
  floorlamp:[[[-.055,.085,.062],[.11,0,0],[0,.07,0],[70,62,50]]],
  sunk:[[[-.58,.079,.095],[1.16,0,0],[0,0,-.19],[9.5,10,9.2]]],
  piano:[[[-.13,.128,.13],[.26,0,0],[0,0,.10],[50,37,16]]],
  time:TIME.map(([x,y,w,h])=>[[x,y,.012],[w,0,0],[0,h,0],[6.5,.42,.14]]),
};
export const glowing=(kind,x,y,z,yaw=0)=>GLOW[kind].map(([o,u,v,c])=>{ const p=R(o,yaw); return {o:[p[0]+x,p[1]+y,p[2]+z],u:R(u,yaw),v:R(v,yaw),c}; });
const F=M.FROST;
const shapes={
  nflame(m){ m.tube([0,.030,0],[0,.058,0],.011,M.PAPER,8); for(const [a,b] of [[1,0],[0,1]]) for(const s of [1,-1]) m.quad([-.010*a*s,.060,-.010*b*s],[.020*a*s,0,.020*b*s],[0,.052,0],F,{tint:.705,uvr:[0,1,1,0]}); },
  nstray(m){ boatMesh(m); shapes.nflame(m); },
  nunder(m){ m.box([-.46,0,-.05],[.46,2.06,0],M.DOOR,{tint:.5,skip:'z'}); m.quad([-.43,.026,.004],[.86,0,0],[0,2.0,0],M.DOOR,{tint:.5}); m.box([-.52,0,-.05],[-.46,2.12,.03],M.ALU,{skip:'z'}); m.box([.46,0,-.05],[.52,2.12,.03],M.ALU,{skip:'z'}); m.box([-.52,2.06,-.05],[.52,2.12,.03],M.ALU,{skip:'z'}); m.box([.34,1.0,.004],[.40,1.03,.06],M.ALU); m.box([.24,1.0,.045],[.40,1.03,.06],M.ALU); m.quad([-.44,.003,.006],[.88,0,0],[0,.020,0],F,{tint:.715}); },
  npicture(m){ m.quad([-.95,-.71,.010],[1.9,0,0],[0,1.42,0],F,{tint:.735,uvr:[0,1,1,0]}); },
  ncart(m){ for(const x of [-.17,.15]) for(const z of [-.17,.15]) m.box([x,0,z],[x+.02,.86,z+.02],M.ALU); m.box([-.18,.86,-.18],[.18,.88,.18],M.WOOD); m.box([-.18,.30,-.18],[.18,.32,.18],M.WOOD); m.box([-.15,.89,-.14],[.15,1.0,.12],M.CABINET,{tint:.3}); m.quad([-.03,.925,.123],[.06,0,0],[0,.05,0],F,{tint:.985}); },
  ntv(m){ m.box([-.27,0,-.21],[.27,.44,.20],M.CABINET,{tint:.7}); m.quad([-.20,.09,.203],[.40,0,0],[0,.30,0],F,{tint:.755,uvr:[0,1,1,0]}); },
  nalarm(m){ m.box([-.08,-.03,0],[.08,.13,.045],M.CABINET,{tint:.3}); m.box([-.05,.02,.045],[.05,.09,.075],F,{tint:.775}); },
  nfloorlamp(m){ m.box([-.10,0,-.06],[.10,.02,.06],M.IRON,{tint:.5}); m.box([-.08,.06,-.02],[.08,.18,.058],M.IRON,{tint:.95}); for(const x of [-.095,.083]) m.box([x,.02,.01],[x+.012,.13,.03],M.IRON,{tint:.5}); m.quad([-.055,.085,.060],[.11,0,0],[0,.07,0],F,{tint:.985}); },
  nsunk(m){ m.box([-.6,0,-.11],[.6,.075,.11],M.CABINET); m.quad([-.58,.078,.095],[1.16,0,0],[0,0,-.19],F,{tint:.985}); },
  npiano(m){ m.box([-.05,0,-.05],[.05,.014,.05],M.IRON,{tint:.5}); m.tube([0,.01,0],[0,.15,0],.006,M.HANDRAIL,8); m.tube([0,.15,0],[0,.15,.14],.006,M.HANDRAIL,8); m.box([-.15,.130,.115],[.15,.165,.245],M.DOOR,{skip:'y'}); m.quad([-.13,.129,.13],[.26,0,0],[0,0,.10],F,{tint:.715}); },
  ntime(m){ for(const [x,y,w,h] of TIME) m.quad([x,y,.010],[w,0,0],[0,h,0],F,{tint:.775}); },
  // over the dial that is there by day: the same dial, another time
  nclock(m){ const r=.152,n=20; for(let i=0;i<n;i++){ const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI; m.quad([0,0,.012],[r*Math.cos(a),r*Math.sin(a),0],[r*Math.cos(b),r*Math.sin(b),0],M.PAPER,{half:1,tint:.2}); } const bar=(a,l,w,z,b=0)=>{ const d=[Math.sin(a),Math.cos(a),0],s=[d[1],-d[0],0]; m.quad([0,1,2].map(i=>d[i]*b-s[i]*w/2+(i===2?z:0)),s.map(v=>v*w),d.map(v=>v*l),M.NOSING); }; for(let i=0;i<12;i++) bar(i*Math.PI/6,i%3?.014:.024,i%3?.005:.008,.0135,i%3?.130:.120); bar((3+7/60)/12*2*Math.PI,.092,.0105,.015,-.012); bar(7/60*2*Math.PI,.126,.007,.0165,-.016); },
};
export const NIGHT_TYPES=Object.fromEntries(Object.entries(shapes).map(([k,f])=>[k,()=>{ const m=new Mesh(k); f(m); return m; }]));
// where they stand. show: drawn; glow: what of it gives light; solid: what one cannot walk through; ghost: a chair that casts its shadow and is not there (the lamp, the chair); odd: only where the still thing of the day (strange.js) is
const PIANO=[14.92,.83,-6.80],Y1=Math.atan2(.593,.805),YB=Math.atan2(-.371,-.929),YT=Math.atan2(.996,.085),YL=Math.atan2(.199,-.98);
const BOATS=[[2.9,2.5],[3.7,2.3],[4.6,2.6],[5.6,2.3],[3.0,3.5],[3.6,4.4],[2.95,5.9],[3.5,6.6],[6.4,3.1],[6.2,4.3],[6.5,5.6]].map(([x,z],i)=>[x+.12*Math.sin(i*7),-.006,z+.12*Math.cos(i*5),0]);
// and four that have left the water: up the last step, over the floor, to the door
const STRAY=[[4.66,.075,6.97,-1.35],[4.72,.24,7.66,-1.75],[4.60,.24,8.36,-1.5],[4.66,.24,9.02,-1.62]];
export const THINGS={
  main:{odd:1,show:[['nunder',9.003+.050*.593,.24,4.973+.050*.805,Y1]],glow:[['under',9.003+.050*.593,.24,4.973+.050*.805,Y1]]},
  k2:{show:[['nalarm',15.452,2.45,2.958,Math.atan2(-.655,.756)]],glow:[['alarm',15.452,2.45,2.958,Math.atan2(-.655,.756)]]},
  k3:{odd:1,show:[['npicture',2.585,2.98,14.749,YB],['ncart',3.30,1.23,11.20,Math.atan2(-.197,.98)]],glow:[['picture',2.585,2.98,14.749,YB]],solid:[[[3.12,1.23,11.02],[3.48,2.23,11.38]]]},
  s2:{odd:1,flames:1,show:STRAY.map(b=>['nstray',...b]),glow:[...BOATS.map(b=>['flame',...b]),...STRAY.map(b=>['stray',...b])]},
  s3:{show:[['ntv',5.93,.24,3.36,YT]],glow:[['tv',5.93,.24,3.36,YT]],solid:[[[5.70,.24,3.08],[6.16,.68,3.64]]]},
  s4:{show:[['nfloorlamp',.084,.24,-.411,YL]],glow:[['floorlamp',.084,.24,-.411,YL]],ghost:[[.108,.36,-.532,1],[.23,.24,-1.12,YL-.30]]},
  s6:{show:[['nsunk',4.2,-3.72,3.7,.35]],glow:[['sunk',4.2,-3.72,3.7,.35]]},
  r1:{show:[['nclock',3.945,2.16,-4.25,Math.PI/2]]},
  r2:{show:[['npiano',PIANO[0],PIANO[1],PIANO[2],0]],glow:[['piano',PIANO[0],PIANO[1],PIANO[2],0]]},
  r3:{show:[['ntime',51.893,4.11,-17.2,-Math.PI/2]],glow:[['time',51.893,4.11,-17.2,-Math.PI/2]]},
};
// what is already there and lies otherwise at night. Each undoes itself
const turn=(b,a=Math.PI)=>{ b.yaw+=b.nt?-a:a; };
export const MOVED={
  s1:(L)=>{ for(const b of L) if(b.type==='shoe') turn(b); }, // seven pairs of shoes, toes away from the water
  k2:(L)=>{ for(const b of L) if(b.type==='chair'&&b.mode==='sunk'&&b.floor===-3.72&&Math.hypot(b.x-7,b.z-8.3)<.2&&b.y<1.9) turn(b); }, // all of them the way only the top one looks by day
  s5:(L)=>{ for(const b of L) if((b.type==='desk'||b.type==='chair')&&b.y<-.3){ const c=4.6,d=3.62,s=b.nt?-1:1,x=b.x-c,z=b.z-d; b.x=c+(s>0?z:-z)*1.0; b.z=d+(s>0?-x:x)*1.0; b.yaw+=s*Math.PI/2; } }, // the whole class faces the windows
};
export const GONE={ s4:b=>b.type==='chair' };
