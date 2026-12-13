import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Illustrative cutaway. The outer shell is cut in the shader. Geometry here
// models paired banks of deck edges, a central spine and an open radial void.
export function makeSection(rnd,tex){
 const g=new T.Group();g.rotation.y=.37;g.name='Interior study';
 const V=(...a)=>new T.Vector3(...a),pi=Math.PI,TAU=2*pi;
 const palette=[0x495666,0x293342,0x667380,0x303a49,0x232e3b,0x7d848a,0x4a5564],pick=()=>palette[Math.floor(rnd()*palette.length)];
 const mat=new T.MeshStandardMaterial({roughness:.56,metalness:.29,vertexColors:true,side:T.DoubleSide});
 const blocks=new T.MeshStandardMaterial({metalness:.29,roughness:.65});
 const windows=new T.MeshBasicMaterial({color:new T.Color(1.75,1.9,2.25)});
 const hot=new T.MeshBasicMaterial({color:new T.Color(2.6,.59,.12)});
 const ice=new T.MeshBasicMaterial({color:new T.Color(.36,1.15,2.2)});
 const trim=new T.MeshBasicMaterial({color:new T.Color(.43,.58,.78)});
 const glow=new T.MeshBasicMaterial({color:new T.Color(.65,.22,.07)});
 let solids=[],lights=[],o=new T.Object3D(),parts=new Map();
 function add(shape,x,y,z,c,m=mat){
  if(m===mat){
   const h=new T.Color(c),b=new Float32Array(shape.attributes.position.count*3);
   for(let i=0;i<b.length;i+=3)h.toArray(b,i);
   shape.setAttribute('color',new T.BufferAttribute(b,3))
  }
  shape.translate(x,y,z);
  if(!parts.has(m))parts.set(m,[]);parts.get(m).push(shape.index?shape.toNonIndexed():shape)
 }
 function box(x,y,z,w,h,d,c,lit=false,a=0){
  o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);o.updateMatrix();
  (lit?lights:solids).push([o.matrix.clone(),new T.Color(c)])
 }
 function beam(a,r,y,w,h,d,c,lit=false){box(Math.sin(a)*r,y,Math.cos(a)*r,w,h,d,c,lit,a)}
 function drum(r,h,y,c,m=mat,n=80){
  add(new T.CylinderGeometry(r,r,h,n),0,y,0,c,m)
 }
 function hoop(r,t,y,c,m=mat,start=0,len=TAU){
  const shape=new T.TorusGeometry(r,t,6,Math.max(14,Math.ceil(len*14)),len);
  shape.rotateX(-pi/2);shape.rotateY(start-pi/2);add(shape,0,y,0,c,m)
 }
 // Walls at the two cut faces. The surfaces face positive X and Z.
 for(let side=0;side<2;side++){
  const wall=(r,y,u,w,h,d,c,l=false)=>side===0?box(u,y,r,d,h,w,c,l):box(r,y,u,w,h,d,c,l);
  const a=side?pi/2:0;
  let shape=new T.RingGeometry(26,99.99,216,1,-pi/2,pi);
  if(side===0)shape.rotateY(-pi/2);
  if(side===0)shape.rotateY(0);
  add(shape,side===0?-.04:0,0,side===0?0:-.04,0x080f1c);
  for(let k=0;k<57;k++){
   let y=(k-28)*3.44,outer=Math.sqrt(99.9**2-(Math.abs(y)+1.7)**2),
   inner=Math.max(6,Math.sqrt(Math.max(0,27.7**2-y*y)));
   let h=k%6===0?.81:.38;
   wall((inner+outer)/2,y-1.6,.7,outer-inner,h,2.25,pick());
   wall((inner+outer)/2,y-1.48,1.91,outer-inner,.078,.09,0x748394);
   if(k%6===0){
    wall((inner+outer)/2,y-1.39,1.97,outer-inner,.08,.08,0xff8844,true)
   }
   for(let r=inner;r<outer-.28;){
    let w=Math.min(outer-r,1+rnd()*6.25);
    let z=.16+rnd()**2*1.35;
    wall(r+w*.5,y,z*.5,w*.98,2.51,z,0x131d29);
    for(let j=0;j<3;j++){
     let w2=Math.max(.08,w-.17);
     wall(r+w*.5,y-.83+j*.85,z,w2,.53,.27,pick());
     if(rnd()<.42){
      let warm=rnd()<.24;
      for(let d=.28;d<w-.2;d+=.42)if(rnd()<.65)wall(r+d,y-.48+j*.85,z+.09,.21,.115,.22,warm?0xff8028:0x9ecaf7,true);
     }
    }
    if(rnd()<.35)wall(r+.15,y,1.01,.26,2.98,1.54,pick());
    r+=w;
   }
  }
  // Following the hull curvature, truss-work and cut metal edges
  for(const [rad,w,c] of [[99.49,.31,0xb6b8bf],[98.75,.34,0x293240],[98.22,.16,0x8e9ba8],[95,.29,0x172636],[94.46,.21,0xacb9c9],[87,.14,0x778490],[57,.24,0x778490],[27.5,.57,0x94a2af],[26.5,.21,0xe68849]]){
   const q=new T.TorusGeometry(rad,w,6,186,pi);q.rotateZ(-pi/2);if(!side)q.rotateY(-pi/2);
   add(q,side?0:1.55,0,side?1.55:0,c)
  }
  for(const r of [12,22,32,49,66,79,91]){
   let top=Math.sqrt(98*98-r*r);
   for(let sign of [-1,1]){
    let start=r<27?Math.sqrt(27*27-r*r):0;
    wall(r,sign*(top+start)/2,1.83,.77,top-start,1.22,0x4e5e71);
    wall(r+.12,sign*(top+start)/2,2.53,.21,top-start,.23,0x8d99a4);
    for(let i=start+1;i<top;i+=5.2)wall(r,sign*i,2.68,.7,.25,.13,rnd()<.5?0x678eff:0xff7734,true);
   }
  }
 }
 // The center and suspended central decks are readable even at full-station scale.
 const orb=new T.SphereGeometry(16.6,112,64);
 add(orb,0,0,0,0x152636);
 for(let j=-15;j<=15;j++){
  const y=j*.97,r=Math.sqrt(16.7**2-y*y);
  hoop(r,.18,y,0x475865);
  if(j%4===0)hoop(r+.18,.115,y,0,ice);
  for(let i=0;i<36;i++){
   let a=(i+.5)*pi/72;
   beam(a,r+.08,y,.24,.64,.34,pick());
   if(rnd()<.32)beam(a,r+.35,y,.21,.22,.21,0x55abf0,true)
  }
 }
 for(const s of [-1,1]){
  const tor=new T.TorusGeometry(21,.86,8,105);
  tor.rotateY(.725+s*.37);add(tor,0,0,0,0x35485e);
  const detail=new T.TorusGeometry(21.86,.13,6,108);detail.rotateY(.725+s*.37);add(detail,0,0,0,0,glow);
 }
 for(let sign of [-1,1]){
  for(let j=0;j<7;j++){
   let r=11.2-j*.88;
   drum(r,1.6,sign*(14.9+j*1.46),pick());
   hoop(r,.21,sign*(15.44+j*1.46),0,j%2?hot:trim);
  }
  drum(5.2,75,sign*60,0x212e3c);
  for(let j=0;j<25;j++){
   let y=sign*(25+j*2.9),r=j%6===0?8.7:6.42;
   drum(r,1.03,y,pick(),mat,48);
   hoop(r,.105,y+.455,0,j%3?trim:hot);
  }
  for(let j=0;j<9;j++){
   let a=pi*j/16;
   beam(a,5.25,sign*60,.65,75,.68,0x627282)
  }
 }
 for(let j=0;j<4;j++)hoop(19.2+j*1.4,.15,0,0,hot);
 for(let sign of [-1,1])for(let i=0;i<2;i++){
  const a=.075+i*1.37;
  beam(a,53,sign*1.7,1.45,.95,70,0x616d77);
  beam(a,53,sign*2.22,1.11,.12,70,0xff733b,true)
 }
 for(const [list,m] of [[solids,blocks],[lights,windows]]){
  const b=new T.InstancedMesh(new T.BoxGeometry(),m,list.length);
  for(let i=0;i<list.length;i++){b.setMatrixAt(i,list[i][0]);b.setColorAt(i,list[i][1])}
  g.add(b)
 }
 for(let [m,s] of parts){
  g.add(new T.Mesh(mergeGeometries(s,false),m));s.forEach(q=>q.dispose())
 }
 return g
}
