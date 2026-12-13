const fs=require('fs'),{chromium,opts}=require('./gpu.cjs'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch(opts);
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))});
 await p.goto(pathToFileURL(process.cwd()+'/test.html').href);
 await p.waitForFunction(()=>window.ready,{},{timeout:65000});
 let raw=await p.evaluate(()=>{window.v.resize(3840,2160,2);return window.paint([94,21,368],[0,-4,0],39.75)});
 fs.writeFileSync('Orbit-4K.jpg',Buffer.from(raw,'base64'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
