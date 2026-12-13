const fs=require('fs'),{chromium,opts}=require('./gpu.cjs'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch(opts);
 try{
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 p.on('console',m=>{console.log(m.text().slice(0,200))});p.on('pageerror',err=>console.error(err.message));
 await p.goto(pathToFileURL(process.cwd()+'/test.html').href);
 await p.waitForFunction(()=>window.ready,{},{timeout:65000});
 const views=[
 [[86,20,339],[0,0,0],46],[[63,59,107],[1,40,89],56],[[.65,.17,100.96],[0,0,99.5],35],
 [[-4,4.2,33],[8,7,-10],57,true],[[0,1.58,-50],[0,1.96,-74],72,true],[[9.4,4,-94],[0,0,-106],72,true],[[1.83,2.4,-127.6],[0,1.7,-134.25],68,true]];
 for(let i=0;i<views.length;i++){
  const raw=await p.evaluate(a=>{window.paint(...a);const c=document.createElement('canvas');c.width=320;c.height=200;
   let g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(document.querySelector('canvas'),0,0,320,200);
   return c.toDataURL('image/jpeg',.92).split(',')[1]},views[i]);
  fs.writeFileSync('thumb'+i+'.jpg',Buffer.from(raw,'base64'));
 }
 const length=await p.evaluate(async()=>{
  const data=await window.exportScene();window.data=new Uint8Array(data);return window.data.length;
 });
 console.log('GLB bytes',length);
 const stream=fs.createWriteStream('decks.glb');
 for(let i=0;i<length;i+=512*1024){
  const seg=await p.evaluate(i=>{let s='';for(let j=i;j<Math.min(i+524288,window.data.length);j+=8192)s+=String.fromCharCode(...window.data.subarray(j,j+8192));return btoa(s)},i);
  stream.write(Buffer.from(seg,'base64'))
 }
 stream.end();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
