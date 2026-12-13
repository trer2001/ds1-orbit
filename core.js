import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {buildHull} from './hull.js';
import {space} from './space.js';
import {buildShaft} from './shaft.js';
import {buildHangar} from './hangar.js';
import {buildCorridor} from './corridor.js';
import {aoShader,makeGate} from './ambient.js';
import {makeSection} from './section.js';
export const vec=a=>new T.Vector3(...a);
function seedgen(a){return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}}
export async function makeView(canvas,record=false){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,preserveDrawingBuffer:record});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 const spaceView=new T.Scene(),decks=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,1600);
 const sky=space(spaceView,seedgen(1801));
 const otherSky=space(decks,seedgen(1801));
 const ship=new T.Group();spaceView.add(ship);
 const sun=await buildHull(ship,seedgen(28));
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
 decks.environment=pmrem.fromScene(room,.035).texture;pmrem.dispose();room.dispose();
 decks.environmentIntensity=.30;decks.fog=new T.FogExp2(0x152033,.004);
 decks.add(new T.HemisphereLight(0xc9d9ff,0x69728a,1.0));
 const parts=[],anim=[];
 for(const fn of [buildHangar,buildCorridor,buildShaft]){
  const g=new T.Group();parts.push(g);decks.add(g);
  anim.push(fn(T,g,seedgen(327+anim.length)));
 }
 let detail=true;
 const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:960,textureHeight:540,multisample:0,clipBias:.001});
 mirror.rotation.x=-Math.PI*.5;mirror.updateMatrixWorld();
 const mirrorMat=new T.Matrix4(),reflectStrength={value:1},floors=[];
 const refl=mirror.getRenderTarget();refl.texture.minFilter=T.LinearMipmapLinearFilter;refl.texture.generateMipmaps=true;
 for(let name of ['hangarFloor','corridorFloor','councilFloor']){
  const f=decks.getObjectByName(name);if(!f)continue;
  floors.push(f);
  f.material=f.material.clone();
  f.material.onBeforeCompile=shader=>{
   shader.uniforms.reflectMap={value:refl.texture};shader.uniforms.reflMat={value:mirrorMat};shader.uniforms.reflStrength=reflectStrength;
   shader.vertexShader='varying vec4 suv;uniform mat4 reflMat;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n suv=reflMat*modelMatrix*vec4(transformed,1.);');
   shader.fragmentShader='varying vec4 suv;uniform sampler2D reflectMap;uniform float reflStrength;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    vec2 uvR=suv.xy/suv.w;
    vec3 shine=textureLod(reflectMap,uvR,1.3+1.6*(1.-fres)).rgb;
    float polish=(.115+fres*.25)*reflStrength;
    outgoingLight=outgoingLight*(1.-polish)+min(vec3(2.),shine)*polish;
    #include <opaque_fragment>`);
  };
 }
 const gate=makeGate(spaceView,decks);
 const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(1,1)});
 const ao=aoShader(rt,cam);
 const bloom=new UnrealBloomPass(new T.Vector2(10,10),.28,.45,.83);bloom.renderToScreen=false;
 const final=new FullScreenQuad(new T.ShaderMaterial({
  uniforms:{source:{value:rt.texture},time:{value:0},fade:{value:1.0},inner:{value:0.},useAO:{value:0},ao:{value:ao.tex},pitch:ao.pitch},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D source,ao;uniform float time,fade,inner,useAO;uniform vec2 pitch;varying vec2 v;
  void main(){
   vec2 xy=v-.5;
   vec3 col=texture2D(source,v).rgb;
   if(useAO>.5){
    float sum=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) sum+=texture2D(ao,v+pitch*vec2(float(i),float(j))*1.36).r;
    col*=pow(sum/9.,1.24);
   }
   col*=mix(1.,.69,inner);
   col*=1.-.72*dot(xy,xy);
   col*=mix(vec3(1.02,1.006,1.),vec3(.98,.996,1.01),inner);
   gl_FragColor=vec4(max(vec3(.0),col),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy+fract(time)*61.5,vec2(.06711,.005837))))-.5;
   gl_FragColor.rgb=(gl_FragColor.rgb+grain*.011)*fade;
  }`
 }));
 function resize(w,h,quality=2){
  detail=quality!==0;renderer.setSize(w,h,false);cam.aspect=w/h;
  cam.updateProjectionMatrix();const msaa=quality===2?4:quality===1?2:0;
  if(rt.samples!==msaa){rt.dispose();rt.samples=msaa}
  rt.setSize(w,h);ao.resize(w,h);bloom.setSize(Math.ceil(w*.62),Math.ceil(h*.62));refl.setSize(Math.ceil(w*.7),Math.ceil(h*.7));
  sky.scale.value=otherSky.scale.value=Math.max(.74,Math.min(1.65,h/1020));
 }
 function draw(inside,t,fade=1){
  const scene=inside?decks:spaceView;
  if(inside){
   anim.forEach(fn=>fn?.(t));
   const z=cam.position.z;
   parts[0].visible=z>-94;parts[2].visible=z<20;
   if(detail&&cam.position.y>.004&&z>-145){
    floors.forEach(f=>f.visible=false);
    mirror.onBeforeRender(renderer,scene,cam);
    mirrorMat.copy(mirror.material.uniforms.textureMatrix.value).multiply(mirror.matrixWorld.clone().invert());
    floors.forEach(f=>f.visible=true);reflectStrength.value=1;
   }else reflectStrength.value=0;
  }
  if(!inside){parts[0].visible=true;gate(renderer,cam)}
  renderer.setRenderTarget(rt);renderer.render(scene,cam);
  final.material.uniforms.useAO.value=detail&&inside?1:0;
  if(detail&&inside)ao.apply(renderer);
  if(detail){
   bloom.strength=inside?.145:.32;bloom.threshold=inside?.95:.66;
   bloom.render(renderer,null,rt,.016,false)
  }
  renderer.setRenderTarget(null);
  final.material.uniforms.time.value=t;
  final.material.uniforms.fade.value=fade;final.material.uniforms.inner.value=inside?1:0;
  final.render(renderer);
 }
 function place(pos,aim,fov,inside,roll=0){
  cam.position.fromArray(pos);cam.up.set(0,1,0);cam.lookAt(...aim);cam.rotateZ(roll);
  cam.fov=fov;cam.near=inside?.04:Math.max(.003,Math.min(.5,(cam.position.length()-100)*.01));cam.far=inside?850:1900;
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function daylight(offset=0,fill=1){
  const dir=vec([-.88,.5,.32]).normalize().applyAxisAngle(vec([0,1,0]),offset);
  sun.sun.value.copy(dir);sky.sun.value.copy(dir);sun.fill.value=fill;sun.keyLight.position.copy(dir)
 }
 let exposed=null;
 function section(enabled){
  if(enabled&&!exposed){
   exposed=makeSection(seedgen(619),sun.micro.value);spaceView.add(exposed)
  }
  if(exposed)exposed.visible=enabled;
  sun.cut.value=enabled?1:0;
 }
 return {cam,draw,place,resize,renderer,spaceView,decks,daylight,parts,section};
}
