// With the eye in the surface itself everything is drawn twice, above and below, and that is by far the slowest picture there is. Crossing is worth it;
// someone who lies there, or swims along in it, is kept a hand above it, or a hand below, whichever is nearer: eased in and out so that nothing jumps.
// For the two heaviest places with deep water, the stairwell and the library; call it after the player has moved
export const afloat=(P,A)=>{ let rise=0,lie=0,near=1; return dt=>{ const y=P.cam[1]-(A.lv||0) /* on a later visit the water can stand higher */,on=P.swim>.5&&Math.abs(y)<.15&&Math.abs(P.v[1])<.3&&(P.pitch>-.6||y<0);
  if(!lie||Math.abs(y)>.05) near=y>-.03?1:-1; lie=on?lie+dt:Math.max(0,lie-4*dt); const to=on&&lie>.3?near*.15-y:0; rise+=Math.max(-.3*dt,Math.min(.3*dt,to-rise)); if(Math.abs(rise)>1e-4) P.cam[1]+=rise; }; };
