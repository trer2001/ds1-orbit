import * as T from 'three';
import {detail,hull,lights,mesh} from './assets.js';
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,S=Math.sin,C=Math.cos;
export async function buildHull(group,seed){
 const angle=.417,axis=V(0,S(angle),C(angle)),up=V(0,C(angle),-S(angle)),sun=V(-.88,.5,.32).normalize();
 const load=async path=>{const tex=await new T.TextureLoader().loadAsync(path);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;return tex};
 const extract=async()=>{
  let bytes=Uint8Array.from(atob(mesh),v=>v.charCodeAt(0));
  return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 };
 const [base,windows,diff,source]=await Promise.all([load(hull),load(lights),load(detail),extract()]);
 const uniforms={axis:{value:axis},up:{value:up},sun:{value:sun},map0:{value:base},vent:{value:windows},micro:{value:diff},fill:{value:1}};
 uniforms.cut={value:0};
 let p=0;
 while(p<source.byteLength){
  const [kind,count,n]=new Uint32Array(source,p,3);p+=12;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(source,p,count*3),3));p+=count*12;
  geo.setIndex(new T.BufferAttribute(new Uint32Array(source,p,n),1));p+=n*4;
  geo.computeVertexNormals();
  let mat=new T.ShaderMaterial({uniforms,defines:{KIND:kind},side:T.DoubleSide,
  vertexShader:`
    varying vec3 P;varying vec3 N;
    void main(){P=position;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
  uniform vec3 axis,up,sun;uniform float fill,cut;
  uniform sampler2D map0,vent,micro;
  varying vec3 P;varying vec3 N;
  const float TAU=6.28318530718;
  float grid(float x,float w){
    float fw=max(0.00001,fwidth(x));
    return (1.-smoothstep(w-.48*fw,w+.48*fw,abs(fract(x+.5)-.5)))*(1.-smoothstep(.45,1.1,fw));
  }
  void main(){
   if(cut>.5 && P.x*.932327-P.z*.361615>0. && P.x*.361615+P.z*.932327>0.)discard;
   if(cut>.5 && !gl_FrontFacing){gl_FragColor=vec4(.001,.002,.004,1.);return;}
   vec3 norm=normalize(P),V=normalize(cameraPosition-P);
   vec3 n=normalize(N);
   float lift=dot(P,axis);vec3 radial=P-axis*lift;
   float r=length(radial);
   float lon=atan(P.x,P.z)/TAU;
   vec2 uv=vec2(.5+lon,.5+asin(norm.y)/3.14159265);
   vec3 t=normalize(vec3(norm.z,0.,-norm.x));
   vec2 local=vec2(uv.x*2.,uv.y);
   float trim=1.,lambert=1.,occlusion=1.,emit=0.,shadow=1.;
   vec3 lamp=vec3(.76,.88,1.);
   #if KIND == 0 || KIND == 5
    n=norm;
    float eq=abs(P.y);
    occlusion*=.52+.48*smoothstep(.66,.93,eq);
    trim*=1.-.52*grid(uv.y*104.,.012);
    trim*=1.-.44*grid(uv.y*330.,.019);
    trim*=1.-.32*grid((uv.x+.003*floor(uv.y*104.))*550.,.019);
    if(lift>90.) occlusion*=.3+.7*smoothstep(30.7,30.87,r);
    #if KIND == 5
    trim*=.52;
    #endif
   #elif KIND == 4
    local=vec2(uv.x*2.,P.y*.003+.5);
    uv=vec2(uv.x,P.y*.022+.5);
    trim=.28;occlusion=.32;
   #else
    float turn=atan(dot(radial,up),dot(radial,vec3(1.,0.,0.)))/TAU;
    uv=vec2(turn+.5,r/30.);
    local=vec2(dot(P,vec3(1.,0.,0.)),dot(P,up))/315.;
    t=normalize(cross(up,n));
    trim=.52;
    #if KIND == 1
     n=normalize(axis-radial/60.);
     vec3 tangentSun=sun-axis*dot(axis,sun);
     float sunDot=dot(radial,tangentSun);
     float span=(sqrt(max(0.,sunDot*sunDot+dot(tangentSun,tangentSun)*(30.7*30.7-r*r)))-sunDot)/max(.001,dot(tangentSun,tangentSun));
     float dist=lift+span*dot(axis,sun)-95.17;
     shadow=smoothstep(-.19,.25,dist);
     trim*=.84+.16*step(.33,fract(uv.x*16.));
     trim*=1.-.61*grid(turn*32.,.012);
     trim*=1.-.44*grid(turn*128.,.017);
     trim*=1.-.4*grid(r*.9,.026);
     trim*=1.-.34*grid(r*3.1,.017);
     trim*=1.-.47*grid(r*1.6,.02);
     occlusion=(.6+.4*smoothstep(2.,3.,r))*(1.-.33*smoothstep(28.,30.,r));
    #elif KIND == 2
     trim=.28;
    #elif KIND == 3
     trim=mix(.05,.4,smoothstep(1.37,1.9,r));
    #elif KIND == 6
     trim=1.5;
    #endif
   #endif
   vec3 b=normalize(cross(n,t));
   vec3 panel=texture2D(micro,local*9.).xyz;
   vec3 tech=texture2D(micro,local*78.+vec2(.21,.6)).xyz;
   vec3 fine=texture2D(micro,local*640.).xyz;
   vec2 bevel=(panel.xy-.50196)*1.1+(tech.xy-.50196)*.88+(fine.xy-.50196)*.67;
   vec3 bump=normalize(n+t*bevel.x+b*bevel.y);
   float plate=texture2D(map0,uv).r;
   float tone=pow(max(plate,.02),1.3)*(.26+1.24*panel.z)*(.39+1.02*tech.z)*(.52+.81*fine.z);
   vec3 H=normalize(V+sun);
   float key=max(0.,dot(n,sun));float occ=smoothstep(-.025,.06,dot(n,sun));
   float direct=mix(key,max(0.,dot(bump,sun)),.82)*occ*shadow;
   float specular=(.07*pow(max(0.,dot(bump,H)),22.)+.075*pow(max(0.,dot(bump,H)),110.))*occ*shadow;
   float edge=pow(1.-clamp(dot(n,V),0.,1.),4.);
   float bounce=max(0.,dot(bump,normalize(vec3(.91,-.44,-.64))));
   vec3 ambient=fill*(vec3(.016,.023,.04)+vec3(.05,.094,.164)*(bounce*bounce+.22*edge));
   vec3 lit=vec3(1.,.945,.84)*direct*.87+ambient;
   vec3 col=(vec3(.88,.94,1.)*tone*trim*lit+specular*vec3(.89,.94,1.))*occlusion;
   col+=edge*(.012+key*.028)*vec3(.62,.85,1.);
   float w=texture2D(vent,uv).r;
   float v=texture2D(vent,local*5.).r;
   #if KIND == 0
    float dist=length(cameraPosition-P);
    emit=w*(1.9+1.8*(1.-key))*smoothstep(3.,48.,dist)+v*.94*smoothstep(.15,5.,dist);
    emit*=.34+.66*smoothstep(.0,.25,dot(V,n));
   #elif KIND == 4
    emit=(w*1.65+v*.78)*.42;
   #else
    emit=v*.14;
   #endif
   col+=emit*lamp;
   gl_FragColor=vec4(col,1.);
  }`});
  let obj=new T.Mesh(geo,mat);obj.name='DS-1 / '+kind;group.add(obj);
 }
 buildRim(group,seed,uniforms);
 return uniforms;
}
function buildRim(group,seed,u){
 const mat=new T.MeshStandardMaterial({roughness:.72,metalness:.36});
 const lit=new T.MeshBasicMaterial({toneMapped:false});
 mat.onBeforeCompile=s=>{
  s.uniforms.techMap=u.micro;
  s.vertexShader='varying vec3 worldP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP = (instanceMatrix * vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 worldP;uniform sampler2D techMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 st=vec2(atan(worldP.x,worldP.z)*100.,worldP.y+worldP.z*.45);
   float hard=texture2D(techMap,st*1.7).b;
   float fine=texture2D(techMap,st*.19).b;
   diffuseColor.rgb*=(.15+1.24*hard)*(.28+1.06*fine);
  `);
 };
 const pieces=[],lamps=[],temp=new T.Object3D();
 for(let m of [mat,lit]){
  let compile=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{
   compile.call(m,s,r);
   s.uniforms.cut=u.cut;
   s.vertexShader='varying vec3 cutP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncutP=(instanceMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader='varying vec3 cutP; uniform float cut;\n'+s.fragmentShader.replace('void main() {','void main() {if(cut>.5 && cutP.x*.932327-cutP.z*.361615>0. && cutP.x*.361615+cutP.z*.932327>0.)discard;');
  }
 }
 function part(a,y,r,w,h,d,c,light=false){
   temp.position.set(r*S(a),y,r*C(a));temp.rotation.y=a;temp.scale.set(w,h,d);temp.updateMatrix();
   (light?lamps:pieces).push([temp.matrix.clone(),new T.Color(c)]);
 }
 const unit=pi*2/1200;
 for(let i=0;i<1200;i++){
   let a=(i+.5)*unit;
   if(i===0||i===1199)continue;
   part(a,0,99.32,.514,1.12,.46,0x444955);
   for(let j=0;j<4;j++){
    let b=(j-1.5)*.274,c=[0x41444c,0x595c5f,0x252a32,0x67696e][Math.floor(seed()*4)];
    let k=.15+seed()*.12;
    part(a,b,99.56,.506,.247,k,c);
    part(a+.00145,b,99.69,.13,.23,.15,0x363b43);
    for(let n=0;n<3;n++)if(seed()>.25){
     let x=a-.0021+n*.00113;
     part(x,b+.043,99.69,.084,.093,.076,0x161b23);
     if(seed()>.3)part(x,b+.03,99.730,.058,.011,.008,seed()<.05?0xff8558:0x9ab8e0,true);
    }
   }
 }
 // Independently modelled docking recess and a fine neighbourhood along the equator
 part(0,0,99.16,1.07,1.19,.14,0x25292f);
 for(let i=0;i<5;i++){
  const w=.76-i*.041,h=.36-i*.018,z=99.85-i*.083;
  for(let s of [-1,1]){
   part(0,s*h/2,z,w,.03,.096,i===0?0xc1c5cb:0x323944);
   part(s*w/200,0,z,.036,h,.10,0x586371);
   if(i===1||i===4){
    part(0,s*h*.473,z+.051,w,.007,.006,0xd7e9ff,true);part(s*w/205,0,z+.051,.008,h,.006,0xe9f7ff,true);
   }
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<27;i++){
   let x=s*(.008+i*.0028);
   for(let j=-13;j<=13;j++){
    let y=j*.04;
    part(x*.56,y,99.80,.147,.027,.014,0x48515d);
    for(let k=0;k<6;k++)if(seed()>.4)part(x*.56+.00022*(k-3),y,99.815,.013,.005,.003,0xa0bdd7,true)
   }
  }
  for(let j=0;j<32;j++){
   let y=s*(.20+j*.012);
   for(let n=0;n<8;n++){
    let x=(n-3.5)*.00096;
    part(x,y,99.73+seed()*.09,.09,.009,.12,0x393e47);
    if(seed()>.6)part(x,y,99.884,.036,.003,.004,seed()>.12?0x9cbde2:0xff5b28,true)
   }
  }
 }
 // Relief across both sides of the close approach.
 for(let i=0;i<19500;i++){
  let a=(seed()-.5)*.25,y=(.71+seed()*6)*(seed()<.5?1:-1),h=.012+seed()*.088,w=.015+seed()*.157;
  let r=Math.sqrt(1e4-y*y),d=.017+seed()**4*.067;
  part(a,y,r,w,h,d,[0x868993,0x797e88,0x404552,0xa0a1a1,0x626671][Math.floor(seed()*5)]);
  if(seed()<.11)part(a,y,r+d*.52,w*.48,.004,.004,0xbbd8fe,true)
 }
 for(const [list,m] of [[pieces,mat],[lamps,lit]]){
  const boxes=new T.InstancedMesh(new T.BoxGeometry(),m,list.length);
  for(let i=0;i<list.length;i++){boxes.setMatrixAt(i,list[i][0]);boxes.setColorAt(i,list[i][1])}
  boxes.name=list===pieces?'Equator / facade':'Equator / lights';group.add(boxes)
 }
 const dir=new T.DirectionalLight(0xfff3e7,2.4);dir.position.copy(u.sun.value);group.add(dir,new T.HemisphereLight(0xc3deff,0x91aacc,.54));u.keyLight=dir;
}
