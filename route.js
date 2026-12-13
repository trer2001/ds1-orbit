const mix=(x,y,t)=>x*(1-t)+y*t;
const tween=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const clamp=x=>Math.min(1,Math.max(0,x));
const orbit=(a,b,d)=>[d*Math.sin(a)*Math.cos(b),d*Math.sin(b),d*Math.cos(a)*Math.cos(b)];
export function shots(t,aspect=9/16){
 let i=0,p,a,f,r=0,v=t,light=0;
 const portrait=aspect<.9;
 const ratio=Math.min(1,aspect);
 const adjust=rad=>2*Math.atan(Math.tan(rad*Math.PI/360)/ratio)*180/Math.PI;
 const st=(l,h)=>{let n=clamp((t-l)/(h-l));return .42*n+.58*n*n*(3-2*n)};
 let fade=Math.min(clamp(t/.9),clamp((54-t)/1.6));
 if(t<7){
  v=st(0,7);
  p=orbit(.72-v*.54,-.055+v*.148,495-v*118);
  a=[0,5-5*v,0];f=adjust(34.1);r=.115-.104*v;
 }else if(t<13){
  v=st(7,13);i=1;
  p=tween([74,59,106],[8,53,141],v);
  a=tween([5,36,82],[-4,34,93],v);f=portrait?67:52;
  r=-.34+v*.38;
 }else if(t<18){
  v=st(13,18);i=2;
  let d=6.9*Math.exp(-3.64*v);
  p=[d*(.66-.62*v),d*(.15-.15*v),99.51+d];
  a=[0,0,99.51];f=portrait?67:58;r=-.065*(1-v);
 }else if(t<25){
  v=st(18,25);i=3;
  p=tween([-3,6.6,42],[4.7,2.4,18],v);a=tween([9,7.3,-4],[15,7.25,-2],v);
  f=portrait?69:56;r=-.045+.052*v;
 }else if(t<30){
  v=(t-25)/5;i=4;
  p=tween([.16,1.53,-51],[-.07,1.95,-81],v);a=tween([0,2.23,-73],[0,2.15,-100],v);
  f=portrait?79:68;
 }else if(t<35){
  v=st(30,35);i=5;
  p=tween([2.5,23,-107],[1.3,10,-105],v);a=[0,-5,-101];
  f=portrait?78:70;r=-.43+.75*v;
 }else if(t<39){
  i=5;v=st(35,39);p=tween([8,5.3,-95],[9.4,1.8,-106],v);
  a=tween([0,.6,-106],[0,1.05,-110],v);f=portrait?76:65;
 }else if(t<45){
  v=st(39,45);i=6;
  let th=.10+1.01*v,dist=6.7-v*1.60;
  p=[dist*Math.sin(th),3.38-.97*v,-134.25+dist*Math.cos(th)];a=[0,1.6-.41*v,-134.25];f=portrait?78:68;
 }else{
  v=st(45,54);p=orbit(-.34+.587*v,.21-.15*v,185+v*277);a=[0,6-6*v,0];
  f=adjust(33.6);r=-.15+.18*v;light=.15*(1.-v);
 }
 return {p,a,i,f,r,light,fade,inside:i>2}
}
export function shot(view,t){
 const s=shots(t,view.cam.aspect);
 view.daylight(s.light);view.place(s.p,s.a,s.f,s.inside,s.r);
 view.draw(s.inside,t,s.fade);
 return s
}
