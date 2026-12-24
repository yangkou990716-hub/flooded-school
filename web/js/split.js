// With the eyes just at the surface two pictures are needed, one from above it and one from below, and the last step takes each pixel from one of them.
// Drawing both whole costs twice as much as any other view, and that is how one floats. Here what the last step will not take from the one below is closed off first,
// right at the lens, by the very same sum over the very same waves, so that nothing behind it has to be worked out. The one from above stays whole: the glare is taken from all of it.
import {HEAD} from './shaders.js';
export const SHUTVS=HEAD+'out vec2 vUv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vUv=p*.5+.5;gl_Position=vec4(p,-1.,1.);}';
// uWant 1: the picture from above, -1: from below. uMar: how far past the edge it is still looked at, in metres on the lens, where the whole picture is 0.14 high
export const SHUTFS=HEAD+`in vec2 vUv;out vec4 o;uniform float uWant,uMar;uniform vec4 uSim;uniform float uStir;uniform sampler2D uH;uniform mat4 uIVP;uniform vec3 uEye,uFwd;
void main(){vec4 a=uIVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);vec3 p=uEye+d*(.11/max(dot(d,uFwd),.2));if((p.y-textureLod(uH,(p.xz-uSim.xy)/uSim.z,0.).x*uStir)*uWant>-uMar)discard;o=vec4(0.,0.,0.,40.);}`;
