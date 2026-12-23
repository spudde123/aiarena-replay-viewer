import * as THREE from 'three';
import { SUN_DIRECTION } from './terrain-shade.js';

/* Flat painted markers for things you can walk over: lowered depots, burrowed
   units, creep tumors and unbuildable ground. All relief is drawn, not modeled. */

const sun = new THREE.Vector2(SUN_DIRECTION[0], SUN_DIRECTION[2]).normalize();
const SUN = `vec2(${sun.x.toFixed(4)},${sun.y.toFixed(4)})`;

const HELPERS = `
varying vec2 decalLocal; varying vec2 decalRound; varying vec2 decalSeed;
float decalHash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float decalNoise(vec2 p){
vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.-2.*f);
return mix(mix(decalHash(i),decalHash(i+vec2(1.,0.)),f.x),
mix(decalHash(i+vec2(0.,1.)),decalHash(i+vec2(1.,1.)),f.x),f.y); }
float decalLine(float distance,float width){
float aa=max(fwidth(distance),1e-4); return 1.-smoothstep(width-aa,width+aa,distance); }
// Churned rim around a hollow, shared by lighting samples.
float dirtHeight(vec2 q){
float r=length(q); float lumps=decalNoise(q*4.5+decalSeed);
return exp(-pow((r-1.2)/.3,2.))*(.45+.9*lumps)+.25*decalNoise(q*11.+decalSeed); }
float tumorRadius(vec2 q){
float a=atan(q.y,q.x)+decalSeed.x;
return length(q)/(1.+.13*sin(a*5.)+.06*sin(a*11.+2.)); }
float tumorHeight(vec2 q){
float r=tumorRadius(q); return .9*exp(-r*r*2.2)+.16*decalNoise(q*6.+decalSeed); }
`;

// Each pattern sets \`paint\` (linear rgb), \`cover\` (alpha) and \`glow\` (emissive).
const HATCH = (frame) => `
vec2 p=decalLocal; vec2 a=abs(p); float edge=max(a.x,a.y);
vec2 side=a.x>a.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
vec3 steel=vec3(.17,.20,.24);
float grain=.9+.2*decalNoise(p*9.+decalSeed);
vec3 rim=${frame};
rim*=1.+.45*dot(side,${SUN});
// Sunken doors: the sunny walls throw a shadow onto them.
float shade=mix(.35,1.,smoothstep(0.,.24,p.x+.80))*mix(.6,1.,smoothstep(0.,.14,.80-p.y));
vec3 door=mix(steel*.55,team*.44,.88)*shade;
door*=1.-.45*decalLine(abs(a.y-.27),.022);
door=mix(door,steel*1.5*shade,decalLine(abs(a.x-.40),.045)*.55);
door=mix(door,vec3(.012,.015,.02),decalLine(a.x,.045));
paint=mix(door,rim,step(.80,edge))*grain;
paint=mix(paint,vec3(.012,.015,.02),max(decalLine(abs(edge-.80),.022),step(.965,edge)));
cover=1.;`;

const PATTERNS = {
  hatch: HATCH('mix(steel*1.25,vec3(.62,.36,.05),step(.60,min(a.x,a.y)))'),
  // Active or unreported state: amber frame, since passability is not known.
  hatchActive: HATCH('vec3(.72,.40,.05)'),
  burrow: `
vec2 q=decalRound; float r=length(q); float angle=atan(q.y,q.x);
float ragged=1.72+.5*(decalNoise(q*2.6+decalSeed)-.5);
cover=(1.-smoothstep(ragged-.34,ragged,r))*.95;
float relief=dirtHeight(q)-dirtHeight(q+${SUN}*.09);
paint=mix(vec3(.022,.017,.014),vec3(.135,.098,.066),smoothstep(.45,1.2,r));
paint*=clamp(1.+2.6*relief,.35,2.1);
float crack=abs(fract(angle*1.114+.35*decalNoise(q*3.+decalSeed))-.5)*r;
paint*=1.-.6*decalLine(crack,.035)*smoothstep(.75,1.05,r);
float arc=decalLine(abs(r-1.02),.055)*smoothstep(-.55,-.25,cos(angle*4.));
paint=mix(paint,team*.9,arc*.95); glow=team*arc*.22; cover=max(cover,arc*.95);`,
  tumor: `
vec2 q=decalRound; float r=tumorRadius(q);
cover=1.-smoothstep(1.16,1.28,r);
float relief=tumorHeight(q)-tumorHeight(q+${SUN}*.12);
float veins=abs(sin((atan(q.y,q.x)+decalSeed.x)*2.5+1.2*decalNoise(q*2.+decalSeed)));
paint=mix(vec3(.20,.06,.15),vec3(.055,.016,.06),smoothstep(.2,1.15,r));
paint*=clamp(1.+2.2*relief,.4,2.);
float vein=decalLine(veins*max(r,.2),.10)*smoothstep(.34,.5,r)*(1.-smoothstep(.95,1.1,r));
float ring=decalLine(abs(r-1.05),.06);
paint=mix(paint,team*.9,max(vein,ring)*.92); glow=team*max(vein,ring)*.2;
float core=1.-smoothstep(.26,.36,r);
paint=mix(paint,vec3(.75,.16,.55),core); glow+=vec3(.55,.10,.38)*(1.-smoothstep(.0,.55,r))*.8;`,
  slab: `
vec2 p=decalLocal; float edge=max(abs(p.x),abs(p.y));
paint=vec3(.115,.125,.125)*(.75+.5*decalNoise(p*7.+decalSeed));
float stripe=abs(fract((p.x+p.y)*1.5)-.5);
paint*=1.-.35*decalLine(stripe,.09);
float border=decalLine(abs(edge-.92),.035);
paint=mix(paint,vec3(.26,.28,.28),border*.7);
cover=mix(.46,.8,border);`,
};

/* A quad per marker; round patterns bleed past radius 1 for their ragged edge. */
export function decalGeometry(pattern) {
  const extent = { burrow: 2, tumor: 1.45 }[pattern] || 1;
  const geometry = new THREE.PlaneGeometry(extent * 2, extent * 2);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function decalMaterial(pattern) {
  const body = PATTERNS[pattern];
  if (!body) {
    throw new Error(`Unknown ground decal: ${pattern}`);
  }
  const material = new THREE.MeshLambertMaterial({
    transparent: true,
    depthWrite: false,
    // Ground bends where ramps start, and a flat quad cannot follow it. Pull the
    // markers toward the camera (about 0.4 or 0.2 units) so no corner is buried.
    polygonOffset: true,
    polygonOffsetFactor: 0,
    polygonOffsetUnits:
      { slab: -3500, burrow: -1700, tumor: -1700 }[pattern] || 0,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 decalLocal; varying vec2 decalRound; varying vec2 decalSeed;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
decalLocal=position.xz;
// Unrotated offset, so painted lighting always matches the sun.
decalRound=(mat3(instanceMatrix)*position).xz/length(instanceMatrix[0].xz);
decalSeed=fract(instanceMatrix[3].xz*vec2(.137,.291))*40.;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${HELPERS}`)
      .replace(
        '#include <color_fragment>',
        `vec3 team=vColor.rgb; vec3 paint=vec3(0.); vec3 glow=vec3(0.); float cover=1.;
${body}
diffuseColor=vec4(paint,cover*opacity);`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;',
      );
  };
  material.customProgramCacheKey = () => `sc2-ground-decal-${pattern}-v1`;
  return material;
}
