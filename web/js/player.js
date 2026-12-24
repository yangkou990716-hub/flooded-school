// First person body: walks, wades, is lifted, swims, dives. Every push it gives the water is a real one.
import {fwd} from './math.js';
export function makePlayer(world,o={}){
  const P={p:[...o.p],v:[0,0,0],yaw:o.yaw,pitch:o.pitch,roll:0,eye:1.56,ey:0,ground:true,swim:0,under:false,wet:0,phase:0,events:[],camY:0,breath:0,lean:0}; const R=.24; P.camY=P.p[1]+P.eye;
  const push=(...a)=>{ if(!(P.lvl>1)) world.water.push(...a); }, ev=(t,d={})=>P.events.push({t,...d}); const trail=[]; let jam=0,hoist=0,last=[...P.p],drip=0,stroke=0,wasUnder=false,legs=[[...P.p],[...P.p]],side=0,strideFoot=0,pin=[...P.p],look=0,eye=null,tl=0,shut=0,hop=null,air=0,ask=0,quick=false,thud=0,even=1,drift=[0,0,0]; const tried=new Float32Array(8);
  const ring=[...Array(8)].map((_,i)=>[Math.cos(i*.7854)*R*.95,Math.sin(i*.7854)*R*.95]); // the body is a column of points that must stay in the open
  // feet, middle and head all round, and thinner looks in between: a flight of stairs from below is less than half a body thick, and one stood in it with the head out on top
  const blocked=(x,y0,y1,z)=>{ const q=world.q,n=y1-y0>1?6:4; for(const [y,s] of [[y0+.03,1],[(y0+y1)/2,1],[y1,1],...between[n].map(k=>[y0+(y1-y0)*k,2])]){ if(!q.in(x,y,z)) return true; for(let i=0;i<8;i+=s) if(!q.in(x+ring[i][0],y,z+ring[i][1])) return true; } return false; }, between={6:[1/6,2/6,4/6,5/6],4:[1/4,3/4]};
  const under=(x,z,y)=>{ let g=world.q.floor(x,z,y); for(let i=0;i<8;i+=2) g=Math.max(g,world.q.floor(x+ring[i][0]*.55,z+ring[i][1]*.55,y)); return g; };
  // nobody climbs up through what is over their head, nor onto a ledge too narrow to stand on beside its railing: one fell off it at once, and climbed, and fell
  const open=(x,a,b,z)=>{ for(let y=a;y<b;y+=.06) if(!world.q.in(x,y,z)) return false; return true; };
  // is there room to go at least a foot, some way or other?
  const roomy=p=>{ const a=P.swim>.5?p[1]+P.eye-.62:p[1],b=P.swim>.5?p[1]+P.eye+.13:p[1]+P.eye+.12; for(let i=0;i<8;i++) for(const h of P.swim>.5?[0,.2,-.2]:[0,.12,.24]) if([.1,.2,.3].every(d=>!blocked(p[0]+Math.cos(i*.7854)*d,a+h,b+h,p[2]+Math.sin(i*.7854)*d))) return true; return false; };
  // free: nothing within so far. astride: something thin stands inside the body, with open air again behind it, like a rail one has come down upon; from there every step off it is a step into it
  const at=(x,y,z,i,r)=>world.q.in(x+Math.cos(i*.2618)*r,y,z+Math.sin(i*.2618)*r), three=(a,b)=>b-a>1?[0,1,2,3,4,5,6].map(i=>i?a+(b-a)*i/6:a+.03):[a+.03,a+(b-a)/4,(a+b)/2,b-(b-a)/4,b];
  const free=(x,a,b,z,L)=>three(a,b).every(y=>{ for(const r of L) for(let i=0;i<24;i++) if(!at(x,y,z,i,r)) return false; return true; });
  const astride=(x,a,b,z)=>three(a,b).some(y=>{ for(let i=0;i<24;i++) if(at(x,y,z,i,.235)) for(let r=.04;r<.21;r+=.033) if(!at(x,y,z,i,r)) return true; return false; });
  // the nearest spot, a foot away at most, where nothing touches the body, and never on the other side of what is between. stuck: also when there is only a wall that leans and touches by a hair, or a corner; otherwise nothing is wrong with those
  const ease=(p,stuck)=>{ const u=P.swim>.5?P.eye-.62:0,v=P.eye+(P.swim>.5?.13:.12),[x,y,z]=p; if(!(stuck?blocked(x,y+u,y+v,z)||!free(x,y+u,y+v,z,[.1,.195]):astride(x,y+u,y+v,z))) return null;
    for(let r=.03;r<.34;r+=.03) for(let i=0;i<24;i++) for(const h of [0,.04,.1]){ const c=Math.cos(i*.2618),s=Math.sin(i*.2618),t=[x+c*r,y+h,z+s*r]; if(blocked(t[0],t[1]+u,t[1]+v,t[2])||!free(t[0],t[1]+u,t[1]+v,t[2],[.1,.2])) continue; let open=true; for(let d=.015;d<r&&open;d+=.015) open=three(u,v).every(e=>world.q.in(x+c*d,y+h+e,z+s*d)); if(open) return t; } return null; };
  // carried to the same spot of another place, turned by a and lifted by dy, without losing a step
  P.carry=(f,a,dy)=>{ trail.length=0; const c=Math.cos(a),s=Math.sin(a),mv=p=>{ const q=f([p[0],p[2]]); return [q[0],p[1]+dy,q[1]]; }; P.p=mv(P.p); last=mv(last); pin=mv(pin); legs=legs.map(mv); P.camY+=dy; P.v=[P.v[0]*c-P.v[2]*s,P.v[1],P.v[0]*s+P.v[2]*c]; P.yaw-=a; drift=[drift[0]*c-drift[2]*s,drift[1],drift[0]*s+drift[2]*c]; if(hop) hop.y+=dy; if(P.cam) P.cam=mv(P.cam); if(eye) eye=mv(eye); };
  // a hop: the feet leave the floor by a foot and come down again. The body that walks, bumps and climbs stays on the floor below them, so a hop gets nobody anywhere that walking does not; it only needs no push to go up onto what can be climbed
  P.settle=()=>{ hop=null; quick=false; ask=thud=0; P.p[1]-=air; air=P.air=0; }; P.air=0; const HOP=.30;
  P.depth=()=>Math.max(0,-P.p[1]);
  P.update=(dt,inp)=>{
    if(air){ P.p[1]-=air; if(hop) P.ground=hop.ground; } const b0=[...P.p]; P.events.length=0; P.yaw-=inp.lx; P.pitch=Math.max(-1.5,Math.min(1.5,P.pitch-inp.ly));
    const lvl=world.level?world.level(P.p):0, full=lvl>1; P.lvl=lvl; const imm=Math.max(0,lvl-P.p[1]), deep=Math.min(1,Math.max(0,(imm-1.12)/.22)); P.swim+=(deep-P.swim)*Math.min(1,dt*4); const swimming=imm>1.24;
    let mx=inp.x,mz=inp.z; const l=Math.hypot(mx,mz); if(l>1){ mx/=l; mz/=l; }
    const drag=Math.min(1,imm/1.15), top=(swimming?1.25:2.05*(1-.60*drag))*(inp.run?1.55-.25*drag:1);
    const F=fwd(P.yaw,0),S=[Math.cos(P.yaw),0,-Math.sin(P.yaw)]; let w=[F[0]*mz+S[0]*mx,0,F[2]*mz+S[2]*mx].map(v=>v*top);
    const headY=P.p[1]+P.eye-lvl, atTop=headY>-.16;
    if(swimming||P.swim>.5){ // buoyant: rest with the eyes just above the surface
      const f=fwd(P.yaw,P.pitch); let vy=0; if(mz&&(P.pitch<-.38||!atTop||P.pitch<0&&P.under)){ vy=f[1]*mz*top; const c=Math.cos(P.pitch); w=[F[0]*mz*c+S[0]*mx,0,F[2]*mz*c+S[2]*mx].map(v=>v*top); } if(inp.up) vy+=1.1; if(inp.down) vy-=1.1;
      const rest=.085; let want=vy; if(full&&!vy) want=0; else if(!vy){ const d=rest-headY; want=headY>-.5?Math.max(-.9,Math.min(.9,d*2.2)):.10; } if(headY>rest+.02&&want>0) want=Math.min(want,(rest+.04-headY)*3); P.v[1]+=(want-P.v[1])*Math.min(1,dt*2.6); P.ground=false;
    } else { P.v[1]-=9.8*dt*(1-.72*drag); P.v[1]*=1-Math.min(.9,drag*2.2*dt); }
    const k=swimming?1.9:P.ground?(9-6.2*drag):1.4; for(const i of [0,2]) P.v[i]+=(w[i]-P.v[i])*Math.min(1,dt*k);
    // body box: upright on land, short when afloat
    const dry=P.swim<.3&&!swimming&&!full&&!P.climb; ask=dry?inp.hop?.12:Math.max(0,ask-dt):0; if(ask&&!hop&&P.ground&&dry){ const h=HOP*(1-imm/.85); ask=0; if(h>.05){ hop={t:0,T:.5*Math.sqrt(h/HOP),h,y:P.p[1]}; if(imm>.02) for(const s of [-1,1]) push(P.p[0]+S[0]*.1*s,P.p[2]+S[2]*.1*s,.13,-.03*Math.min(1,imm/.3)); } }
    const box=()=>{ const s=P.swim>.5; return s?[P.p[1]+P.eye-.62,P.p[1]+P.eye+.13]:[P.p[1],P.p[1]+P.eye+.12]; };
    for(const i of [0,2]){ const d=P.v[i]*dt; if(!d) continue; const q=[...P.p]; q[i]+=d; const [a,b]=box(); let hit=blocked(q[0],a,b,q[2]);
      if(!hit) for(let n=Math.ceil(Math.abs(d)/.03),s=1;s<n;s++){ const m=[...P.p]; m[i]+=d*s/n; if(blocked(m[0],a,b,m[2])){ hit=true; q[i]=m[i]; break; } } // a rail is thinner than a step: without this look in between, half a body went into it and stayed there
      if(!hit){ P.p[i]=q[i]; continue; }
      if((P.ground||P.swim>.05)&&P.swim<=.5||P.swim>.5){ let up=0; for(let h=.03;h<=.24;h+=.03) if(!blocked(q[0],a+h,b+h,q[2])){ up=h; break; } if(up&&(P.swim<=.5||P.p[1]+up<=-1.0)){ P.p[i]=q[i]; P.p[1]+=up; continue; } if(P.swim>.5){ // feet find the stairs while floating in
            const top=under(q[0],q[2],b); if(top<-.9&&top>P.p[1]&&!blocked(q[0],top+.01,top+P.eye+.12,q[2])&&headY<.2){ P.p[1]=top; P.p[i]=q[i]; continue; }
            // and the head goes down a hand's breadth under a low lintel, never into it: what hangs lower than that has to be dived under
            let dn=0; for(let h=.03;h<=.24;h+=.03) if(!blocked(q[0],a-h,b-h,q[2])&&!blocked(P.p[0],a-h,b-h,P.p[2])){ dn=h; break; } if(dn){ P.p[i]=q[i]; P.p[1]-=dn; if(P.v[1]>0) P.v[1]=0; continue; } } }
      // which way round it there is, sideways, and how far
      const j=2-i,k=Math.min(.03,Math.abs(d)*.9); let go=0,far=9; for(let o=.05;o<=.45&&!go;o+=.05) for(const g of [1,-1]){ const t=[...q]; t[j]+=g*o; const m=[...P.p]; m[j]+=g*k; if(!blocked(t[0],a,b,t[2])&&!blocked(m[0],a,b,m[2])){ go=g; far=o; break; } }
      if(!P.climb&&(mx||mz)&&Math.abs(w[i])>.35*top&&(P.swim<=.5||headY>-.45)){ // a ledge up to the waist can be climbed, on land or out of the water, there only by one who is up at the surface
        hoist+=dt; const leap=hop&&P.ground&&P.p[1]>hop.y-.25&&far>.25; /* not in a fall, nor at a corner that one who walks is led round */ if(hoist>.28||leap){ const base=P.swim>.5?P.p[1]+P.eye-.62:P.p[1],Y=P.swim>.5?.62:P.p[1]+.80,fx=P.p[0]+(i===0?Math.sign(d)*.3:0),fz=P.p[2]+(i===2?Math.sign(d)*.3:0),g=under(fx,fz,Y); if(g>base+.1&&g<=Y&&(!leap||g<=hop.y+.80)&&!blocked(fx,g+.01,g+P.eye+.12,fz)&&free(fx,g+.01,g+P.eye+.12,fz,[.1,.195])&&open(P.p[0],P.p[1]+P.eye,g+P.eye,P.p[2])){ P.p=[fx,g,fz]; P.v=leap?[P.v[0]*.8,0,P.v[2]*.8]:[0,0,0]; P.swim=0; P.ground=true; P.rise=1; hoist=0; quick=!!leap; hop=null; if(leap) thud=.3; else ev('land',{v:1.2}); break; } } }
      if(go&&Math.abs(d)>.002) P.p[j]+=go*k; // caught on a door jamb or a corner: ease round it instead of stopping dead
      P.v[i]*=.6; if(Math.abs(P.v[i])<.05) P.v[i]=0; }
    { const d=P.v[1]*dt,[a,b]=box(); if(d<0){ const g=under(P.p[0],P.p[2],a+.2); if(g>a+d-1e-6){ const off=a-P.p[1]; const vy=P.v[1]; P.p[1]=g-off; if(!P.ground&&vy<-2.2) ev('land',{v:-vy}); P.v[1]=0; P.ground=P.swim<=.5; } else { P.p[1]+=d; P.ground=false; } }
      else { if(!blocked(P.p[0],a+d,b+d,P.p[2])) P.p[1]+=d; else P.v[1]=Math.min(0,P.v[1]); }
      if(!P.ground&&P.swim<=.5&&!swimming){ const g=under(P.p[0],P.p[2],P.p[1]+.02); if(g>P.p[1]-.21&&P.v[1]<=0&&P.v[1]>-1.6){ P.p[1]=g; P.ground=true; P.v[1]=0; } } }
    if(P.swim>.5&&headY>-.35&&!full){ // shallow enough to stand: find the floor under the chest and put the feet down
      const g=under(P.p[0],P.p[2],P.p[1]+P.eye-.5); if(g>-1.05&&!blocked(P.p[0],g+.01,g+P.eye+.12,P.p[2])){ P.p[1]=g; P.v[1]=0; P.swim=0; P.ground=true; P.rise=1; } }
    // never let the building keep anyone: wedged on every side, the body slips back the way it came. Swimming straight up or down is getting somewhere too
    const climbs=P.swim>.5?Math.abs(P.p[1]-last[1])/Math.max(dt,1e-3):0;
    if(Math.hypot(P.p[0]-(trail[0]?.[0]??9e9),P.p[2]-(trail[0]?.[2]??0))>.2){ trail.unshift([...P.p]); if(trail.length>40) trail.pop(); } if((mx||mz)&&Math.hypot(P.p[0]-last[0],P.p[2]-last[2])<.002&&climbs<.1){ jam+=dt; if(jam>1){ const [a,b]=box(); let free=false; for(let i=0;i<12&&!free;i++) for(const h of [0,.12,.24]) if(!blocked(P.p[0]+Math.cos(i*.524)*.05,a+h,b+h,P.p[2]+Math.sin(i*.524)*.05)){ free=true; break; } if(!free||jam>9){ const t=trail.splice(0,free?6:2).pop(); if(t){ P.p=[...t]; P.v=[0,0,0]; } jam=free?0:.8; } } } else jam=0;
    // the same for one who bobs or trembles on the spot, which the count above takes for getting somewhere: not a hand's breadth gained although four of the eight ways have been tried, or one of them where every side is shut
    if((mx||mz)&&!P.climb&&(look=(look+1)%12)===0){ const t=ease(P.p,tried.reduce((a,b)=>a+b,0)>1); if(t){ P.p=t; P.v[0]*=.3; P.v[2]*=.3; } }
    if(Math.hypot(P.p[0]-pin[0],P.p[2]-pin[2])>.12||Math.abs(P.p[1]-pin[1])>.3){ pin=[...P.p]; tried.fill(0); } else if((mx||mz)&&Math.hypot(P.p[0]-last[0],P.p[2]-last[2])<.05*dt+1e-4){ const o=((Math.round(Math.atan2(w[2],w[0])/.7854)%8)+8)%8; if((tried[o]+=dt)>1.2&&!roomy(P.p)||tried.filter(v=>v>.35).length>3){ const near=ease(P.p,true),i=near?-1:trail.findIndex(t=>Math.hypot(t[0]-P.p[0],t[2]-P.p[2])>.18&&roomy(t)); if(near||i>=0){ P.p=near||[...trail[i]]; trail.splice(0,i+1); P.v=[0,0,0]; hoist=0; } pin=[...P.p]; tried.fill(0); } }
    const sp=Math.hypot(P.p[0]-last[0],P.p[2]-last[2])/Math.max(dt,1e-3), dx=P.p[0]-last[0],dz=P.p[2]-last[2];
    // legs: a stance foot rests, the other swings forward and carries water with it
    const imm2=Math.max(0,lvl-P.p[1]); if(P.swim<.5&&P.ground&&!hop){ const stride=.66-.12*drag; P.phase+=Math.hypot(dx,dz)/stride; const st=Math.floor(P.phase); if(st!==strideFoot){ strideFoot=st; side=st&1; ev('step',{depth:imm2,wet:P.wet,run:!!inp.run,sp}); if(imm2>.005){ const e=legs[side]; for(let i=0;i<5;i++){ const a=Math.random()*6.28,r=.10+.22*Math.random(); push(e[0]+Math.cos(a)*r,e[2]+Math.sin(a)*r,.038+.03*Math.random(),(i&1?1:-1)*(.006+.012*Math.random())*Math.min(1,imm2/.15)*Math.min(1.3,.3+sp/1.6)); } push(e[0],e[2],.10,-.010-.012*Math.min(1,sp/2)); } }
      if(imm2>.01&&sp>.05){ const u=P.phase-st, ux=dx/(Math.hypot(dx,dz)||1),uz=dz/(Math.hypot(dx,dz)||1); for(const s of [0,1]){ const off=(s?1:-1)*.10,swing=s!==side; const k=swing?-.33+.66*u:.33-.66*u; const n=[P.p[0]+S[0]*off+ux*k,0,P.p[2]+S[2]*off+uz*k],o=legs[s],m=Math.hypot(n[0]-o[0],n[2]-o[2]); if(m<.4&&m>.002){ const a=Math.min(.026,.22*m)*(swing?1:.35)*Math.min(1,imm2/.2+.3); push(n[0]+ux*.05,n[2]+uz*.05,.075,a); push(o[0]-ux*.05,o[2]-uz*.05,.095,-a*.66); } legs[s]=n; } } }
    if(P.swim>.4){ const near=full?0:Math.max(0,1-Math.abs(P.p[1]+P.eye-.05)/.55); if(near>0&&sp>.08){ const a=.007*near*Math.min(1.4,sp); push(P.p[0]+dx/dt*.18,P.p[2]+dz/dt*.18,.17,a); push(P.p[0]-dx/dt*.25,P.p[2]-dz/dt*.25,.22,-a*.6); }
      stroke+=dt*(sp>.15||climbs>.15&&(mx||mz||inp.up||inp.down)?1:.0); if(stroke>1.15){ stroke=0; side^=1; ev('stroke',{under:P.under}); if(near>.2) for(const s of [-1,1]) push(P.p[0]+S[0]*.42*s+F[0]*.45,P.p[2]+S[2]*.42*s+F[2]*.45,.13,-.024*near); } }
    { const e=y=>world.q.in(P.p[0],y+P.eye,P.p[2]); if(!e(P.p[1])){ let k=0; if(P.swim>.3) for(let i=1;i<9&&!k;i++) k=e(P.p[1]-i*.05)?-i*.05:e(P.p[1]+i*.05)?i*.05:0; if(k){ P.p[1]+=k; if(P.v[1]*k<0) P.v[1]=0; } else if(e(last[1])&&world.q.in(last[0],last[1]+P.eye,last[2])){ P.p=[...last]; P.v[1]=Math.min(0,P.v[1]); } } } // the head needs room too
    const was=air; air=0; if(hop){ hop.t+=dt; const u=hop.t/hop.T; if(u>=1||P.swim>.5){ hop=null; if(P.ground){ ev('land',{v:1.2}); if(imm2>.02) for(let i=0;i<6;i++) push(P.p[0]+Math.cos(i*1.047)*.2,P.p[2]+Math.sin(i*1.047)*.2,.09,(i&1?.022:-.022)*Math.min(1,imm2/.3)); } } else { const want=4*hop.h*u*(1-u),room=()=>{ for(let k=want;k>0;k-=.02) if(!blocked(P.p[0],P.p[1]+k,P.p[1]+k+P.eye+.12,P.p[2])) return k; return 0; };
      air=room(); if(air<want-.02&&air<was-.05&&Math.abs(P.p[1]-b0[1])<.03&&(P.p[0]!==b0[0]||P.p[2]!==b0[2])){ P.p=[...b0]; P.v[0]*=.5; P.v[2]*=.5; air=room(); } } } P.air=air; // the head does not go under a beam that it would hit
    if(P.sp>.6) hoist=0; const camT=P.p[1]+P.eye+air, bob=P.swim<.5&&P.ground?Math.abs(Math.sin(P.phase*Math.PI))*.022*Math.min(1,sp/1.6)*(even=Math.max(0,Math.min(1,even+dt*(hop?-9:6)))):0; P.rise=Math.max(0,(P.rise||0)-dt*.7); P.camY+=(camT-P.camY)*Math.min(1,dt*(P.rise>0?3:P.swim>.3?14:11)); if(P.camY<P.p[1]+.25||P.camY!==camT&&!world.q.in(P.p[0],P.camY,P.p[2])&&world.q.in(P.p[0],camT,P.p[2])) P.camY=P.camY<P.p[1]+.25?P.p[1]+.25:camT; // the eye never lags inside a floor, nor in one that a long fall goes past
    // out of the water, onto a ledge, out of a wedge: the body is there at once, the eye climbs after it: gently off, up rather than along, round what is in between, gently in. A body set down somewhere else altogether takes its eye along
    let cy=P.camY-bob,cx=P.p[0],cz=P.p[2]; { const d=P.p.map((v,i)=>v-b0[i]),h=Math.hypot(d[0],d[2]),thrown=P.cam&&(h>3.4*dt+.03||d[1]>.26||d[1]<-.3-9*dt)&&h<1.6&&Math.abs(d[1])<4.5; if(thrown){ if(!eye){ eye=[...P.cam]; tl=0; } tl=Math.min(tl,.3); shut=0; P.camY=camT; P.rise=0; cy=camT-bob; }
      if(eye){ tl+=dt; const D=[cx-eye[0],cy-eye[1],cz-eye[2]],l=Math.hypot(...D),go=Math.min(l,dt*(quick?Math.min(3.4,9*l+.3):Math.min(2.2,.4+5*tl,6*l+.3))+(thrown?0:h)),near=(p,m)=>world.q.in(...p)&&(!m||[0,1,2].every(k=>[m,-m].every(o=>world.q.in(p[0]+(k===0?o:0),p[1]+(k===1?o:0),p[2]+(k===2?o:0)))));
        let to=null; if(quick){ // up with a hop: the eye keeps the speed it came with, is bent up onto the ledge and goes on with the body
          const dv=D.map((v,i)=>v/(l||1)*Math.min(4.2,9*l)+(i===1?0:P.v[i])-drift[i]),k=Math.min(1,45*dt/(Math.hypot(...dv)||1)),p=eye.map((e,i)=>e+(drift[i]+dv[i]*k)*dt); if(near(p,.07)) to=p; }
        const f=D[1]>.12&&!quick?.3:1; for(const m of [.07,0]) for(const [a,b] of [[f,1],[1,1],[0,1],[1,0]]){ if(to) break; const v=[D[0]*a,D[1]*b,D[2]*a],n=Math.hypot(...v); if(n<.004) continue; const k=Math.min(1,go/n),p=eye.map((e,i)=>e+v[i]*k); if(near(p,m)) to=p; }
        if(to) eye=to; else shut+=dt; if(Math.hypot(cx-eye[0],cy-eye[1],cz-eye[2])<.012||shut>.2||tl>4) eye=null; else [cx,cy,cz]=eye; } else quick=false; }
    if(thud&&((thud-=dt)<=0||!eye||Math.abs(P.p[1]+P.eye-cy)<.1)){ thud=0; ev('land',{v:1.2}); } // heard when the feet are up there
    P.under=cy<lvl; if(P.under!==wasUnder){ wasUnder=P.under; const s=Math.min(1.6,.5+Math.abs(P.v[1])); ev(P.under?'dive':'surface',{s}); if(world.sheetHit) world.sheetHit(P); else push(P.p[0],P.p[2],.24,(P.under?-.055:.045)*s); if(!world.sheetHit) push(P.p[0]+F[0]*.3,P.p[2]+F[2]*.3,.14,(P.under?.03:-.028)*s); }
    // water carried out drips back
    if(imm2>.05) P.wet=Math.min(1,Math.max(P.wet,Math.min(1,imm2/1.3+.12))); else P.wet=Math.max(0,P.wet-dt*.022);
    if(P.wet>.05&&cy>.1&&imm2<1.0){ drip-=dt*(P.wet*P.wet*9+.6); if(drip<0){ drip=.4+Math.random(); const a=Math.random()*6.28,r=.12+.16*Math.random(),x=P.p[0]+Math.cos(a)*r,z=P.p[2]+Math.sin(a)*r; ev('drip',{x,z,water:imm2>.01}); if(imm2>.01) push(x,z,.045,-.006-.004*Math.random()); } }
    P.roll+=((P.swim>.5?-mx*.03:0)-P.roll)*Math.min(1,dt*3); P.sp=sp; P.imm=imm2; last=[...P.p]; if(P.cam) drift=[(cx-P.cam[0])/dt,(cy-P.cam[1])/dt,(cz-P.cam[2])/dt]; P.cam=[cx,cy,cz]; if(air){ P.p[1]+=air; hop.ground=P.ground; P.ground=false; }
  };
  return P;
}
