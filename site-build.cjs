const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
process.chdir(__dirname);
const target=path.resolve('docs'),url=process.argv[2]||'https://trer2001.github.io/ds1-orbit';
fs.mkdirSync(target,{recursive:true});
const src=f=>fs.readFileSync(f,'utf8');
const write=(k,data)=>fs.writeFileSync(path.join(target,k),data);
const copy=(from,to=from)=>fs.copyFileSync(from,path.join(target,to));
['detail.png','lights.png','hull.png','score.mp3'].forEach(f=>copy(f));
copy('mesh.bin.gz','model.bin');
copy('check-poster.jpg','orbit.jpg');
for(let i=0;i<8;i++)copy('thumb'+i+'.jpg');
const app=src('app.js').replace("new Audio('data:audio/mpeg;base64,%music%')","new Audio();music.preload='none';music.src='./score.mp3'").replace('let impulse=0,dragX=0,dragY=0,quality=2;',`let impulse=0,dragX=0,dragY=0,quality=matchMedia('(pointer:coarse)').matches?1:2;$('quality').value=String(quality);`);
const plate=src('hull.js').replace("let bytes=Uint8Array.from(atob(mesh),v=>v.charCodeAt(0));","let res=await fetch(mesh);if(!res.ok)throw Error('Missing model');const bytes=await res.arrayBuffer();");
const assets="export const detail='./detail.png', hull='./hull.png', lights='./lights.png', mesh='./model.bin';";
const links={ 'app.js':app,'hull.js':plate,'assets.js':assets };
const html=src('index.html').replace(/%thumb(\d)%/g,'thumb$1.jpg').replace('<head>',`<head>`).replace('</title>',`</title>
<meta name="description" content="Облетите Звезду смерти, загляните в ангар 327 и пройдите по мосту к залу совета. Интерактивная 3D-реконструкция DS-1.">
<meta property="og:type" content="website">
<meta property="og:title" content="Звезда смерти • Интерактивный облёт DS-1">
<meta property="og:description" content="Исследуйте станцию снаружи и изнутри. Восемь ракурсов, свободный полёт и кинематографический тур.">
<meta property="og:image" content="${url}/orbit.jpg"><meta property="og:url" content="${url}/">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="./model.bin" as="fetch" crossorigin="anonymous">
<link rel="preload" href="./hull.png" as="image"><link rel="preload" href="./detail.png" as="image">`).replace('Для просмотра откройте файл','Для просмотра откройте сайт');
esbuild.build({entryPoints:['app.js'],minify:true,bundle:true,write:false,format:'iife',target:'es2022',legalComments:'none',plugins:[{name:'static',setup(b){
 b.onLoad({filter:/[/\\](app|hull|assets)\.js$/},args=>({contents:links[path.basename(args.path)],loader:'js',resolveDir:__dirname}));
}}]}).then(({outputFiles})=>{
 const js=outputFiles[0].text.replace('Для просмотра откройте файл','Для просмотра откройте сайт');
 if([html,js].some(s=>/Users[/\\]|localhost|\.codex|file:\/\/|127\.0\.0\.1|%music%|%thumb\d%|@gmail\.com|192\.168\.|Bearer |apiKey/i.test(s)))throw Error('Unexpected non-public string');
 write('app.js',js);
 write('index.html',html+'\n<!--\n'+src('LICENSE-three.txt')+'\n-->\n<script src="./app.js"></script></body></html>');
 console.log(fs.readdirSync(target).map(f=>[f,fs.statSync(path.join(target,f)).size]));
}).catch(e=>{console.error(e.message);process.exit(1)});
