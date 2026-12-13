import * as T from 'three';
import {makeView,vec} from './core.js';
import {shot} from './route.js';
const $=id=>document.getElementById(id),root=document.body,c=document.querySelector('canvas'),locations=[...document.querySelectorAll('.scene')];
const names=locations.map(el=>el.querySelector('b').textContent);
const music=new Audio('data:audio/mpeg;base64,%music%');music.loop=true;music.volume=.6;
const clamp=(x,m,M)=>Math.min(M,Math.max(m,x)),smooth=(x)=>x*x*(3-2*x);
const vector=(...v)=>new T.Vector3(...v);
let noteTime;
function notice(message,delay=2250){$('note').textContent=message;$('note').style.opacity=1;clearTimeout(noteTime);noteTime=setTimeout(()=>$('note').style.opacity=0,delay)}
async function launch(){
 const view=await makeView(c),cam=view.cam,keys=new Set(),contacts=new Map();
 const pos=cam.position;
 let index=0,inside=false,rotate=true,playing=false,paused=false,muted=true,show=true,active=true;
 let az=.268,alt=.055,radius=382,zoom=382,rotY=0,rotX=0,fov=42,clock=0,elapsed=0,teleport=null,last=performance.now(),idle=0,lastMove=0;
 let impulse=0,dragX=0,dragY=0,quality=2,approach=false;
 function size(){
  const ratio=Math.min(devicePixelRatio,quality===2?1.6:1.0,Math.sqrt([1150000,1900000,4200000][quality]/(innerWidth*innerHeight)));
  view.resize(Math.max(1,Math.round(innerWidth*ratio)),Math.max(1,Math.round(innerHeight*ratio)),quality);
 }
 size();addEventListener('resize',size);
 function orbitFov(){return 360/Math.PI*Math.atan(Math.tan(.3979)/Math.min(1,cam.aspect*1.14))}
 function locate(i){
  index=i;$('place').textContent=names[i];
  locations.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
  locations[i].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
 }
 function info(){
  $('look').textContent=rotate?'Вращать':'Осмотреться';
  $('fly').querySelector('span').textContent=rotate?'Свободный полёт':'Движение';
  $('height').style.display=rotate?'none':'flex';
 }
 function aim(pos0,focus,fov0){
  view.place(pos0,focus,fov0,inside);let e=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');
  rotY=e.y;rotX=e.x;fov=fov0;
 }
 function load(i){
  locate(i);inside=i>=3&&i!==7;rotate=i===0||i===7;impulse=dragX=dragY=0;approach=false;
  view.section(i===7);
  if(i===7){az=.987;alt=.145;radius=zoom=369;fov=orbitFov();view.daylight(-.44,1.3);$('sun').value=-25;notice('Общий разрез   ·   Художественная реконструкция',2700)}
  else if($('sun').value==='-25'){$('sun').value=0;view.daylight(0)}
  let portrait=cam.aspect<.82;
  if(i===0){az=.268;alt=.055;radius=zoom=382;fov=orbitFov();$('sun').value=0;view.daylight(0)}
  if(i===1)aim([65,62,111],[1,40,89],portrait?74:55);
  if(i===2)aim([0,0,101.08],[0,0,99.51],portrait?55:33);
  if(i===3)aim([0,2.1,36],[0,2.1,-48],portrait?78:60);
  if(i===4)aim([0,1.58,-50.5],[0,1.97,-74],portrait?82:69);
  if(i===5)aim([9.4,4,-94],[0,0,-106],portrait?85:71);
  if(i===6)aim([1.83,2.44,-127.6],[0,1.36,-134.25],portrait?84:66);
  info();lastMove=performance.now();
 }
 function seek(i){
  if(playing)tour(false);
  if($('instructions').open)$('instructions').close();
  keys.clear();impulse=0;
  if(index===i){load(i);teleport=null;return}
  teleport={to:i,phase:0,loaded:false};
 }
 function pilot(){
  if(!rotate)return;rotate=false;
  const e=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');
  rotY=e.y;rotX=e.x;fov=cam.fov;info();
 }
 function cutOpen(p){let a=Math.atan2(p.x,p.z);return index===7&&a>.5&&a<1.82&&Math.abs(p.y)<.8*p.length()}
 function constrain(old){
  if(!inside){
   const inGate=pos.z>98.6&&Math.abs(pos.x)<.272&&Math.abs(pos.y)<.109;
   if(inGate&&pos.z<99.549){
    pos.set(pos.x*93.333,12+pos.y*93.333,47.5);
    inside=true;fov=68;locate(3);info();impulse=0;
    approach=Math.abs(pos.x)<2.05&&Math.abs(rotY)<.025&&Math.abs(rotX)<.012;
    if(approach)rotX=Math.atan2(1.95-pos.y,95.5);
    return
   }
   if(!inGate){
    if(index===7&&old.length()<100.103&&!cutOpen(pos)){pos.copy(old);return}
    const min=cutOpen(pos)?30:100.103;
    const dist=pos.length();if(dist<min)pos.setLength(min);
   }
   if(pos.length()>870)pos.setLength(870);
   return
  }
  if(pos.z>=48&&Math.abs(pos.x)<27.7&&pos.y>0&&pos.y<23.7){
   pos.set(pos.x/93.333,(pos.y-12)/93.333,100.17);inside=false;locate(2);info();impulse=0;return
  }
  const a=pos.x,y=pos.y;
  for(let z of [-48,-88,-118,-126.5]){
   if((old.z-z)*(pos.z-z)<=0&&(Math.abs(old.x)>2.05||old.y<.15||old.y>4.1)){
    pos.z=z+(old.z>=z?.15:-.15);
   }
  }
  let loc=3;
  if(pos.z>=-48){
   pos.z=Math.min(47.68,pos.z);
   pos.x=clamp(a,-34.5,34.5);pos.y=clamp(y,.28,28.5);
  }else if(pos.z>-88||pos.z<-118&&pos.z>=-126.5){
   loc=pos.z>-88?4:6;
   pos.y=clamp(y,.22,4.05);pos.x=clamp(a,-2.14,2.14)
  }else if(pos.z>=-118){
   loc=5;
   let dz=pos.z+103;
   const edge=Math.abs(pos.x)<2.06&&y>.14&&y<4.1?15:13.6;
   dz=clamp(dz,-edge,edge);
   const max=Math.min(13.5,19.5-Math.abs(dz));
   pos.x=clamp(a,-max,max);pos.z=dz-103;pos.y=clamp(y,-128,77);
   if(Math.abs(pos.x)<1.55&&old.y>=.2&&pos.y<.2)pos.y=.2
  }else{
   loc=6;
   const diff=vector(a,0,pos.z+134.25);
   if(diff.length()>7.28&&!(pos.z>-127.65&&Math.abs(a)<2.08)){
    diff.setLength(7.28);pos.x=diff.x;pos.z=-134.25+diff.z
   }
   pos.y=clamp(y,.23,5.88);if(diff.length()<2.74)pos.y=Math.max(pos.y,1.34)
  }
  if(loc!==index){if(loc===4&&approach){rotX=0;approach=false}locate(loc)}
 }
 const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
 function manual(dt,now){
  if(rotate){
   if(now-lastMove>6400&&radius>174&&!contacts.size&&!matchMedia('(prefers-reduced-motion: reduce)').matches)az-=dt*.011;
   radius+=(zoom-radius)*(1-Math.exp(-dt*11));
   az+=dragX;alt=clamp(alt+dragY,-1.565,1.565);dragX=dragY=0;
   let co=Math.cos(alt),out=vector(Math.sin(az)*co,Math.sin(alt),Math.cos(az)*co);
   if(radius<100.134&&!cutOpen(out)){radius=zoom=100.134}
   view.place(out.multiplyScalar(radius).toArray(),[0,-radius*.012,0],orbitFov(),false);
  }else{
   rotY+=dragX;rotX=clamp(rotX+dragY,-1.56,1.56);dragX=dragY=0;
   cam.rotation.set(rotX,rotY,0,'YXZ');
   const direction=cam.getWorldDirection(vector()),right=vector(1,0,0).applyQuaternion(cam.quaternion);
   const w=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown'),h=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),e=Number(keys.has('KeyE'))-Number(keys.has('KeyQ'));
   const fast=pressed('ShiftLeft','ShiftRight')?3.3:keys.has('KeyC')?.24:1;
   let speed=inside?(index===3?10:index===5?7:4):Math.min(100,Math.max(.34,(pos.length()-100)*.91));
   if(!inside&&index===2&&pos.length()<102)speed=Math.max(.44,Math.min(speed,.95));
   if(index===7)speed=Math.max(9,speed);
   let travel=direction.clone().multiplyScalar(w).addScaledVector(right,h).add(vector(0,e,0));
   if(travel.lengthSq()>1)travel.normalize();
   travel.multiplyScalar(fast*speed*dt);
   const m=1-Math.exp(-dt*11);travel.addScaledVector(direction,impulse*m);impulse*=1-m;
   const prev=pos.clone();
   if(travel.lengthSq()>1e-14){pos.add(travel);constrain(prev)}
   cam.fov=fov;cam.near=inside?.045:Math.max(.002,Math.min(.5,(pos.length()-100)*.01));cam.far=inside?850:1900;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
 }
 function advance(n){
  lastMove=performance.now();
  if(rotate){
   const floor=cutOpen(pos)?31:100;
   zoom=clamp(floor+(zoom-floor)*Math.exp(-n*.19),floor+.134,850);
  }else{
   let step=inside?(index===3?2.16:1.18):Math.max(index===7?4:.08,Math.min(35,(pos.length()-100)*.28));
   impulse=clamp(impulse+n*step,-5*step,5*step)
  }
 }
 function audio(){
  if(muted||paused||document.hidden){music.pause();return}
  music.play().catch(()=>{});
 }
 function sound(){
  muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));
  $('wave').setAttribute('d',muted?'M16 10l5 5m0-5-5 5':'M16 8q4 4 0 8M19 5q6 7 0 14');
  if(playing)music.currentTime=elapsed;audio()
 }
 function pause(){
  paused=!paused;$('pause').querySelector('path').setAttribute('d',paused?'M6 3L21 12 6 21Z':'M6 4h3v16H6zM15 4h3v16h-3z');
  $('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза');audio()
 }
 function tour(want=!playing){
  if(paused)pause();
  playing=want;teleport=null;keys.clear();root.classList.toggle('play',want);
  bare(false);
  $('tour').querySelector('span').textContent=want?'Завершить':'Автооблёт';
  $('tour').querySelector('path').setAttribute('d',want?'M5 5h14v14H5Z':'M6 3L21 12 6 21Z');
  $('tour').setAttribute('aria-label',want?'Завершить':'Автооблёт');
  if(want){view.section(false);elapsed=0;music.currentTime=0;audio()}
  else{load(0);elapsed=0}
 }
 function bare(flag){show=!flag;root.classList.toggle('bare',flag);wake()}
 function wake(){idle=0;root.classList.remove('still')}
 function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>notice('Полноэкранный режим недоступен'))}
 function settings(){if($('instructions').open)$('instructions').close();else{keys.clear();$('instructions').showModal()}}
 $('instructions').addEventListener('click',e=>{if(e.target===$('instructions')&&e.offsetX<0)settings()});
 $('close').onclick=settings;$('home').onclick=()=>seek(0);$('reset').onclick=()=>seek(index);$('tour').onclick=()=>tour();$('help').onclick=settings;$('full').onclick=fullscreen;
 $('sound').onclick=sound;$('hide').onclick=()=>bare(true);$('return').onclick=()=>bare(false);
 $('fly').onclick=()=>{if(rotate){pilot();notice('W A S D   ·   Движение       Q E   ·   Высота')}else notice('Летите клавишами W A S D или колёсиком мыши')};
 $('quality').onchange=e=>{quality=Number(e.target.value);size()};
 $('sun').oninput=e=>view.daylight(+e.target.value*Math.PI/180);
 $('pause').onclick=pause;$('seek').oninput=e=>{elapsed=Number(e.target.value);music.currentTime=elapsed};
 locations.forEach((el,i)=>el.onclick=()=>seek(i));
 addEventListener('visibilitychange',()=>{last=performance.now();audio()});
 addEventListener('blur',()=>{keys.clear();contacts.clear()});
 addEventListener('pointermove',wake);
 addEventListener('keydown',e=>{
  if($('instructions').open||e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.code;wake();lastMove=performance.now();
  if(key==='Space'||key.startsWith('Arrow')||key.startsWith('Key')&&e.ctrlKey)e.preventDefault();
  if(e.repeat)return;
  if(key.startsWith('Digit')&&+key[5]>=1&&+key[5]<=8){seek(+key[5]-1);return}
  if(key==='KeyF')fullscreen();
  if(key==='KeyM')sound();
  if(key==='Escape'){if(playing)tour(false);else bare(false);return}
  if(key==='Space'){if(playing)pause();else tour();return}
  if(playing)return;
  if(key==='Slash')settings();
  if(key==='KeyH')bare(show);
  if(key==='KeyR')seek(index);
  if(key==='Equal'||key==='NumpadAdd')advance(1);
  if(key==='Minus'||key==='NumpadSubtract')advance(-1);
  if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key))pilot();
  if(['KeyQ','KeyE','KeyA','KeyD'].includes(key))approach=false;
  keys.add(key)
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 c.onwheel=e=>{e.preventDefault();if(!playing)advance(clamp(-e.deltaY/(e.deltaMode===1?3:100),-3,3))};
 c.oncontextmenu=e=>e.preventDefault();
 c.onpointerdown=e=>{
  wake();lastMove=performance.now();if(playing)return;
  c.focus();c.setPointerCapture(e.pointerId);contacts.set(e.pointerId,[e.clientX,e.clientY]);
  if(e.button===2)pilot();
 };
 const spread=()=>{let [a,b]=contacts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
 c.onpointermove=e=>{
  let prev=contacts.get(e.pointerId);if(!prev||playing)return;
  lastMove=performance.now();const dist=contacts.size===2?spread():0;
  contacts.set(e.pointerId,[e.clientX,e.clientY]);
  if(dist>0){advance((spread()-dist)/33);return}
  const dx=e.clientX-prev[0],dy=e.clientY-prev[1];
  const sens=(rotate?clamp(.0048*(radius-(index===7?30:100))/radius,.000025,.0041):.0033*fov/58)*(e.pointerType==='touch'?1.5:1);
  approach=false;dragX-=dx*sens;dragY+=dy*sens*(rotate?1:-1)
 };
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>contacts.delete(e.pointerId);
 c.ondblclick=()=>{if(playing)return;if(index===2)seek(3);else if(!show)bare(false);else if(rotate)advance(3);else advance(1.3)};
 for(let button of document.querySelectorAll('#touch button')){
  const code='Key'+button.dataset.code;
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);pilot();keys.add(code);if(!['KeyW','KeyS'].includes(code))approach=false};
  button.onpointerup=button.onlostpointercapture=button.onpointercancel=()=>keys.delete(code)
 }
 function tick(now){
  const delta=Math.max(0,(now-last)/1000),dt=Math.min(.066,delta);last=now;
  if(document.hidden||!active){requestAnimationFrame(tick);return}
  clock+=dt;idle+=dt;
  if(idle>2.65&&!paused)root.classList.add('still');
  if(playing){
   if(!paused)elapsed+=Math.min(.2,delta);
   if(!paused&&!muted&&!music.paused&&music.currentTime>0&&Math.abs(music.currentTime-elapsed)>.17)elapsed=music.currentTime;
   if(elapsed>=54){tour(false)}
   else{
    shot(view,elapsed);$('seek').value=elapsed;$('elapsed').textContent='00:'+String(Math.floor(elapsed)).padStart(2,'0');
    requestAnimationFrame(tick);return
   }
  }
  let fade=1;
  if(teleport){
   teleport.phase+=dt*2.7;
   if(!teleport.loaded&&teleport.phase>=.5){load(teleport.to);teleport.loaded=true}
   fade=smooth(Math.min(1,Math.abs(teleport.phase*2-1)));if(teleport.phase>=1)teleport=null
  }
  manual(dt,now);view.draw(inside,clock,fade);
  requestAnimationFrame(tick)
 }
 load(0);manual(0,0);view.draw(false,0);
 $('boot').style.opacity=0;setTimeout(()=>$('boot').remove(),800);
 requestAnimationFrame(tick);
}
launch().catch(err=>{
 console.error(err);$('boot').querySelector('span').textContent='Для просмотра откройте файл в Edge или Chrome с аппаратным ускорением WebGL 2.';document.querySelector('hr').hidden=true
});
