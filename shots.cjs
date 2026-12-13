const fs=require('fs'),{chromium,opts}=require('./gpu.cjs'),{pathToFileURL}=require('url');
const args=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch(opts);
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 p.on('console',m=>console.log(m.text().slice(0,2000)));p.on('pageerror',err=>console.error(err.message,err.stack?.slice(0,350)));
 await p.goto(pathToFileURL(process.cwd()+'/test.html').href);await p.waitForFunction(()=>window.ready,{},{timeout:50000});
 const shots={
 orbit:[[79,24,355],[0,0,0],43],eye:[[12,48,152],[0,39,88],43],belt:[[3,1,104],[0,0,99.5],40],entry:[[.12,.03,100.45],[0,0,99.6],49],
 hangar:[[0,5,39],[5,7,-12],63,true],shuttle:[[0,2.1,26],[15,8,1],53,true],corridor:[[0,1.58,-50],[0,1.96,-74],72,true],shaft:[[9.4,4,-94],[0,0,-106],72,true],bridge:[[0,1.55,-88],[0,2,-113],72,true],council:[[0,2.52,-126.6],[0,1.05,-134.25],68,true],
 top:[[1.5,17,-104],[0,-5,-101],72,true],desk:[[5.1,1.74,-131.4],[-.6,1.1,-134.65],60,true],rear:[[-21,16,11],[12,3,0],64,true],front:[[0,8,-17],[0,5,46],60,true]};
 for(let k of args.length?args:Object.keys(shots)){
  if(k==='cut'){await p.evaluate(()=>{window.v.section(true);window.v.daylight(-.44)});shots.cut=[[304,54,201],[0,0,0],45]}
  let raw=await p.evaluate(a=>window.paint(...a),shots[k]);fs.writeFileSync(k+'.jpg',Buffer.from(raw,'base64'));console.log('ok',k)
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
