import * as THREE from 'three';
import { SUN_DIRECTION } from './terrain-shade.js';

const vertexShader = `attribute vec2 gridCell; varying vec2 cellPosition;
varying vec3 ground; varying vec3 facing;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
ground=vec3(position.x,-position.z,position.y);
facing=normal; cellPosition=gridCell; }`;

const fragmentShader = `uniform bool showFog;
uniform sampler2D creepMap; uniform sampler2D visibilityMap;
uniform sampler2D groundMap; uniform sampler2D shadeMap;
uniform vec2 groundSize; uniform vec3 sunDirection; uniform float floorHeight;
varying vec3 ground; varying vec3 facing; varying vec2 cellPosition;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float spread(sampler2D map,vec2 uv,vec2 cell){
return texture2D(map,uv).r*.2+(texture2D(map,uv+cell*vec2(.7,.35)).r+texture2D(map,uv+cell*vec2(-.35,.7)).r
+texture2D(map,uv+cell*vec2(-.7,-.35)).r+texture2D(map,uv+cell*vec2(.35,-.7)).r)*.2; }
void main(){
vec2 uv=ground.xy/groundSize; vec2 cell=1./groundSize;
vec3 normal=normalize(facing);
float cliff=smoothstep(.3,.65,1.-abs(normal.y));
vec4 grain=texture2D(groundMap,uv);
vec4 broad=texture2D(groundMap,uv*.37+.21);
vec2 own=cellPosition*cell;
vec4 shade=texture2D(shadeMap,own);
// Height tiers run from cool low ground to warm high ground.
vec3 floorColor=shade.b<.5?mix(vec3(.150,.205,.240),vec3(.215,.255,.245),shade.b*2.)
:mix(vec3(.215,.255,.245),vec3(.315,.300,.245),shade.b*2.-1.);
floorColor*=.80+.40*grain.r; floorColor+=(grain.g-.5)*.035;
floorColor*=mix(vec3(.96,.99,1.04),vec3(1.05,1.01,.94),grain.b);
// Paving seams give scale up close and fade before they can shimmer.
vec2 tile=abs(fract(ground.xy*.25)-.5);
float pixel=fwidth(ground.x)*.25;
float seam=smoothstep(.5-.012-pixel,.5-.004,max(tile.x,tile.y))*(1.-smoothstep(.02,.06,pixel));
floorColor*=1.-.16*seam*(1.-broad.r*.6);
// Blocked plateaus: darker broken rock with a soft rim at the walkable edge.
float walk=smoothstep(.42,.58,shade.a);
vec3 rockColor=floorColor*vec3(.60,.60,.64)*(.75+.5*smoothstep(.35,.65,broad.r+(grain.g-.5)*.5));
vec3 base=mix(rockColor,floorColor,walk);
base*=1.-.22*(1.-smoothstep(0.,.35,abs(shade.a-.5)));
base+=vec3(.075,.070,.055)*shade.g*(1.-cliff);
// Reported creep only; its edge is softened within the boundary cell.
float creep=spread(creepMap,uv,cell)+(grain.r-.5)*.28;
float covered=smoothstep(.44,.54,creep)*(1.-cliff);
float vein=1.-smoothstep(.0,.07,abs(broad.r-.5+(grain.r-.5)*.35));
vec3 creepColor=vec3(.235,.105,.255)*(.72+.56*grain.r)+vec3(.12,.035,.10)*vein;
creepColor+=vec3(.10,.035,.09)*(1.-smoothstep(.5,.72,creep));
base=mix(base,creepColor*(.7+.3*walk),covered*.9);
// Cliff faces: layered strata, brighter toward the lip.
float strata=texture2D(groundMap,vec2((ground.x+ground.y)*.011,ground.z*.085)).r;
vec3 cliffColor=mix(vec3(.155,.165,.185),vec3(.275,.255,.225),shade.b)*(.55+.9*strata);
base=mix(base,cliffColor,cliff);
// Decorative outer low ground, not a visibility/fog or navigability claim.
float exterior=1.-(texture2D(groundMap,own+cell).a+texture2D(groundMap,own-cell).a
+texture2D(groundMap,own+cell*vec2(1.,-1.)).a+texture2D(groundMap,own+cell*vec2(-1.,1.)).a)*.25;
exterior=smoothstep(.2,.95,exterior)*(1.-walk);
// Everything far below the lowest playable tier sinks into the background.
exterior=max(exterior,smoothstep(1.5,6.,floorHeight-ground.z));
float sun=max(0.,dot(normal,sunDirection));
float direct=min(getShadowMask(),mix(shade.r,1.,cliff));
float light=mix(.50,.60,normal.y)+.50*sun*direct;
light*=mix(1.,.55+.45*shade.r,1.-cliff);
vec3 color=mix(base*light*1.12,vec3(.031,.055,.086),exterior);
if(showFog){ float v=texture2D(visibilityMap,uv).r*255.; color*=v<.5?.15:(v<1.5?.42:1.); }
gl_FragColor=vec4(color,1.); }`;

export function terrainMaterial(textures, width, height, floorHeight) {
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    lights: true,
    side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.lights,
      {
        showFog: { value: false },
        floorHeight: { value: floorHeight },
        groundSize: { value: new THREE.Vector2(width, height) },
        sunDirection: {
          value: new THREE.Vector3(...SUN_DIRECTION).normalize(),
        },
      },
    ]),
  });
  // Assigned after the merge, which would otherwise clone the live textures.
  for (const [name, texture] of Object.entries({
    creepMap: textures.creep,
    visibilityMap: textures.visibility,
    groundMap: textures.ground,
    shadeMap: textures.shade,
  })) {
    material.uniforms[name] = { value: texture };
  }
  return material;
}
