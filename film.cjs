const fs=require('fs'),{chromium,opts}=require('./gpu.cjs'),{pathToFileURL}=require('url'),{spawn}=require('child_process'),{once}=require('events');
const mode=process.argv[2]||'plan',w=Number(process.argv[3]||(mode==='plan'?432:1440)),h=w*16/9,fps=30;
(async()=>{
 const browser=await chromium.launch(opts);
 try{
 const p=await browser.newPage({viewport:{width:w,height:h}});
 let errors=[];p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(errors.length<3)console.log(m.text().slice(0,1500))});p.on('pageerror',err=>{errors.push(err.message);console.error(err.message,err.stack?.slice(0,350))});
 await p.goto(pathToFileURL(process.cwd()+'/test.html').href);
 await p.waitForFunction(()=>window.ready,{},{timeout:65000});
 await p.evaluate(([w,h])=>window.v.resize(w,h,2),[w,h]);
 const times=mode==='plan'?[1.1,4,6.96,7,10,12.95,13.2,15.8,17.96,18,21.5,24.96,25,27,29.9,30,32.5,34.96,35,38.9,39.2,42.4,44.9,45.1,48.5,52.3]:Array.from({length:mode==='speed'?45:54*fps},(_,i)=>mode==='speed'?(i*1.16):i/fps);
 const start=Date.now();let ff;
 if(mode==='movie'){
  ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','pipe:0','-i','score.wav','-vf','scale=1080:1920:flags=lanczos+accurate_rnd:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-threads','6','-crf','15','-profile:v','high','-c:a','aac','-b:a','256k','-movflags','+faststart','flight.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true});
  ff.stdin.on('error',e=>console.error(e.message))
 }
 for(let i=0;i<times.length;i++){
  const raw=await p.evaluate(t=>window.film(t),times[i]);if(errors.length)throw Error('Render error');
  const buf=Buffer.from(raw,'base64');
  if(mode==='plan')fs.writeFileSync('plan'+String(i).padStart(2,'0')+'.jpg',buf);
  if(ff&&!ff.stdin.write(buf))await once(ff.stdin,'drain');
  if(i%60===0||i===times.length-1)console.log('frame',i+1,Math.round((Date.now()-start)/100)/10,'s',buf.length);
 }
 if(ff){ff.stdin.end();const [code]=await once(ff,'close');if(code)throw Error('encoder '+code)}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
