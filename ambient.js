import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
export function aoShader(target,cam){
 const occ=new T.WebGLRenderTarget(1,1,{depthBuffer:false,format:T.RedFormat});
 const pitch={value:new T.Vector2()};
 const ao=new FullScreenQuad(new T.ShaderMaterial({
  uniforms:{depthMap:{value:target.depthTexture},pitch,invProjection:{value:cam.projectionMatrixInverse},projection:{value:cam.projectionMatrix}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D depthMap;uniform mat4 invProjection,projection;uniform vec2 pitch;
  vec3 unproject(vec2 uv){
   float z=texture2D(depthMap,uv).r;
   vec4 p=invProjection*vec4(uv*2.-1.,z*2.-1.,1.);
   return p.xyz/p.w;
  }
  void main(){
   vec3 p=unproject(v);
   if(p.z < -145.){gl_FragColor=vec4(1.);return;}
   vec3 x1=unproject(v+vec2(pitch.x,0.))-p,x0=p-unproject(v-vec2(pitch.x,0.));
   vec3 y1=unproject(v+vec2(0.,pitch.y))-p,y0=p-unproject(v-vec2(0.,pitch.y));
   vec3 n=normalize(cross(abs(x1.z)<abs(x0.z)?x1:x0,abs(y1.z)<abs(y0.z)?y1:y0));
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   float angle=jitter*6.283185;
   vec2 dir=vec2(cos(angle),sin(angle));
   float occ=0.;
   float radius=clamp(-p.z*.07,.45,2.);
   vec2 extent=vec2(projection[0][0],projection[1][1])*.5*radius/max(.05,-p.z);
   for(int i=0;i<24;i++){
    float s=(float(i)+.5+.45*jitter)/24.;
    vec2 sampleUV=v+dir*extent*(s*s*.92+.018);
    vec3 dp=unproject(sampleUV)-p;
    float dist=max(.00001,length(dp));
    occ+=max(0.,dot(dp,n)/dist-.08)*max(0.,1.-dist/radius);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   gl_FragColor=vec4(exp(-occ*.163));
  }`
 }));
 return {tex:occ.texture,pitch,resize(w,h){occ.setSize(w,h);pitch.value.set(1/w,1/h)},apply(renderer){
  renderer.setRenderTarget(occ);ao.render(renderer)
 }}
}
export function makeGate(scene,decks){
 const tex=new T.WebGLRenderTarget(896,384,{type:T.HalfFloatType,samples:2});
 const doorway=new T.Mesh(new T.PlaneGeometry(.6,.25714286),new T.MeshBasicMaterial({map:tex.texture,color:0xbec5ce}));
 doorway.position.z=99.51;doorway.name='327';scene.add(doorway);
 const eye=new T.PerspectiveCamera();
 return (renderer,cam)=>{
  const {x,y,z}=cam.position;
  if(z<=99.51||z>119||Math.abs(x)>8||Math.abs(y)>3){doorway.visible=false;return}
  doorway.visible=true;
  const scale=56/.6,d=(z-99.51)*scale;
  eye.position.set(x*scale,12+y*scale,48+d);
  const a=eye.position.x,b=eye.position.y-12;
  eye.near=Math.max(.01,d-.025);eye.far=d+320;eye.updateMatrixWorld();
  eye.projectionMatrix.makePerspective(-28-a,28-a,12-b,-12-b,eye.near,eye.far);
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  renderer.setRenderTarget(tex);renderer.render(decks,eye)
 };
}
