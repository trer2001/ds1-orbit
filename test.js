import {makeView} from './core.js'
import {shot} from './route.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
async function init(){
 const c=document.querySelector('canvas'),v=await makeView(c,true);
 v.resize(1280,800);
 window.v=v;
 window.exportScene=async()=>{
  v.parts.forEach((g,i)=>{g.visible=true;g.name=['Hangar 327','Corridor and conference chamber','Chasm and bridge'][i];g.traverse(o=>{if(o.isSprite||o.material?.isShaderMaterial)o.visible=false})});
  const exp=new GLTFExporter();
  return await exp.parseAsync(v.parts,{binary:true,onlyVisible:true,maxTextureSize:2048});
 };
 window.film=t=>{shot(v,t);return c.toDataURL('image/jpeg',.987).split(',')[1]};
 window.paint=(p,a,f,i=false,r=0,t=0)=>{v.place(p,a,f,i,r);v.draw(i,t);return c.toDataURL('image/jpeg',.97).split(',')[1]};
 window.ready=1;
}
init().catch(e=>{console.error(e);window.ready=-1})
