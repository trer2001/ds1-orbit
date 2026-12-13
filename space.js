import * as T from 'three';
export function space(scene,seed){
 const pixels=new Uint8Array(512*512);for(let i=0;i<pixels.length;i++)pixels[i]=Math.floor(seed()*256);
 const noise=new T.DataTexture(pixels,512,512,T.RedFormat);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.generateMipmaps=true;noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
 const uni={noiseTex:{value:noise},scale:{value:1},planet:{value:new T.Vector3(-.57,-.715,-.406).normalize()},sun:{value:new T.Vector3(-.88,.5,.32).normalize()}};
 const vert=`
 varying vec3 ray;
 void main(){
  ray=position;
  gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
 }`;
 const frag=`
 uniform sampler2D noiseTex;
 uniform vec3 planet,sun;varying vec3 ray;
 float random2(vec2 uv){return texture2D(noiseTex,uv/512.).r;}
 float fbm(vec2 xy){
  float n=0.,a=.5;
  for(int i=0;i<8;i++){
   n+=a*random2(xy);xy=mat2(1.71,1.12,-1.12,1.71)*xy+45.9;a*=.53;
  }return n;
 }
 void main(){
  vec3 d=normalize(ray);
  float neb=dot(d,normalize(vec3(.4,.96,-.055)));
  vec2 uv=vec2(dot(d,normalize(vec3(-.92,.38,.15))),neb);
  float cloud=fbm(uv*5.+4.);
  float dust=fbm(uv*39.+cloud*4.);
  float band=exp(-abs(neb+cloud*.275-.18)*8.);
  float wisp=band*pow(max(0.,cloud+.75*dust-.5),2.);
  vec3 color=vec3(.00034,.00056,.0012)+mix(vec3(.022,.037,.069),vec3(.063,.044,.035),smoothstep(.42,.64,dust))*wisp*.49;
  color+=vec3(.002,.003,.006)*cloud*cloud;
  color+=mix(vec3(.027,.039,.08),vec3(.062,.04,.034),smoothstep(.42,.64,dust))*wisp*.53;
  float separation=length(d-sun);
  color+=vec3(1.,.79,.62)*(.00015/(.0005+separation*separation)+7.*exp(-separation*85.)+28.*(1.-smoothstep(.011,.013,separation)));
  float center=dot(d,planet);
  const float rad=.595;
  float edge=sqrt(1.-rad*rad);
  float alt=edge-center;
  vec3 tangent=normalize(d*edge-planet);
  float key=clamp(dot(tangent,sun)*1.24+.15,0.,1.);
  vec3 blue=vec3(.12,.394,.91);
  color+=(.06+key)*blue*(.25*exp(-max(alt,0.)*280.)+.042*exp(-max(alt,0.)*55.));
  if(alt<0.){
   vec3 norm=normalize(d*(center-sqrt(max(0.,center*center-edge*edge)))-planet);
   vec2 st=(norm.xy+norm.z*.27)*6.;
   float swirls=fbm(st*2.);
   float weather=fbm(st*6.+vec2(swirls,fbm(st*1.1))*5.);
   float layer=fbm(st*67.+weather*2.);
   float clouds=smoothstep(.35,.76,weather*.72+layer*.28)*smoothstep(.39,.66,swirls)*1.1;
   float f=max(0.,dot(norm,sun));
   vec3 surface=mix(vec3(.002,.012,.027),vec3(.08,.14,.191),swirls*swirls);
   surface=mix(surface,vec3(.46,.51,.55)*(.48+layer),clouds);
   float haze=pow(1.-clamp(-dot(norm,d),0.,1.),5.);
   color=(surface*(.012+f*.42)+blue*(.01+.12*haze)*f+.48*haze*blue*(key+.02));
   color+=vec3(.71,.91,1.)*exp(alt*690.)*(key+.026);
  }
  gl_FragColor=vec4(color,1.);
 }`;
 const sky=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:uni,side:T.BackSide,depthWrite:false,depthTest:false}));
 sky.frustumCulled=false;sky.renderOrder=-200;scene.add(sky);
 const ps=[],cols=[],size=[];
 for(let i=0;i<49500;i++){
  const z=seed()*2-1,w=Math.sqrt(1-z*z),az=seed()*Math.PI*2;
  const x=w*Math.sin(az),y=w*Math.cos(az);
  if(uni.planet.value.dot(new T.Vector3(x,y,z))>.804)continue;
  const s=seed()**11,k=.64+seed()*.43;
  ps.push(x,y,z);cols.push(k,.85+seed()*.15,1.66-k*.72);size.push(s,seed());
 }
 const g=new T.BufferGeometry();
 for(const [name,array,n] of [['position',ps,3],['tint',cols,3],['lum',size,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,n));
 const stars=new T.Points(g,new T.ShaderMaterial({uniforms:uni,depthWrite:false,depthTest:false,transparent:false,blending:T.AdditiveBlending,vertexShader:`
 uniform float scale;
 attribute vec3 tint;attribute vec2 lum;varying vec3 rgb;varying float bright;
 void main(){bright=lum.x;rgb=tint*(.038+lum.y*.21+bright*1.37);
 gl_PointSize=(2.8+bright*3.+pow(bright,13.)*6.)*scale;
 gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
 }`,fragmentShader:`
 varying vec3 rgb;varying float bright;
 void main(){vec2 xy=gl_PointCoord-.5;float r=dot(xy,xy);
 gl_FragColor=vec4(rgb*(exp(-r*58.)+.08*bright*exp(-r*15.)),1.);
 }`}));
 stars.frustumCulled=false;stars.renderOrder=-190;scene.add(stars);
 return uni;
}
