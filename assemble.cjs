const fs=require('fs'),esbuild=require('esbuild');
const b64=n=>fs.readFileSync(n).toString('base64');
fs.writeFileSync('assets.js', ['hull','lights','detail'].map(k=>'export const '+k+'="data:image/png;base64,'+b64(k+'.png')+'";').join('\n')+'\nexport const mesh="'+b64('mesh.bin.gz')+'";');
let test=process.argv.includes('test');
const bundle=esbuild.buildSync({entryPoints:[test?'test.js':'app.js'],minify:true,write:false,bundle:true,format:'iife',target:'es2022',legalComments:'none'}).outputFiles[0].text.replace('%music%',()=>b64('score.mp3'));
let html=test?'<meta charset=utf-8><style>*{margin:0}</style><canvas></canvas>':fs.readFileSync('index.html','utf-8');
if(!test)html=html.replace(/%thumb(\d)%/g,(_,n)=>fs.existsSync('thumb'+n+'.jpg')?'data:image/jpeg;base64,'+b64('thumb'+n+'.jpg'):'');
fs.writeFileSync(test?'test.html':'DS-1.html',html+'\n<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf-8')+'\n-->\n<script>'+bundle.replaceAll('</script','<\\/script')+'</script></body></html>');
