import {build} from 'esbuild';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const read=f=>readFileSync(f,"utf8")
const bundle=await build({ entryPoints:['src/main.js'], write:false, bundle:true,external:['crypto','path','fs'],minify:true,target:'es2020',format:'iife',charset:'utf8',legalComments:'none', logLevel:'warning', loader:{'.wasm':'binary'} })
const js=bundle.outputFiles[0].text.replace(/<\/script/ig,'<\\/script');
const css=read('src/style.css'),ts=read('src/index.html').replace('/*BUNDLE*/',()=>js).replace('/*CSS*/',()=>css);
const licenses=['three','sql.js'].filter(x=>existsSync('node_modules/'+x+'/LICENSE')).map(x=>x+'\n'+read('node_modules/'+x+'/LICENSE'))
const out=ts.replace('</body>','<!--\n'+licenses.join('\n\n').replace(/--/g,'—')+'\n-->\n</body>');
writeFileSync(process.env.TIDAL_FILE||'docs/index.html',out)
console.log('Built standalone',Math.ceil(Buffer.byteLength(out)/1024),'KiB')

