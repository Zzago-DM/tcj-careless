/* Rifa' gioco.js e index.html dai sorgenti, anche su Windows. Immagini, modelli e suoni restano quelli che ci sono.
   uso: node monta.mjs CARTELLA_NODE_MODULES */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const Q=path.dirname(fileURLToPath(import.meta.url)),D=path.dirname(Q),T=path.resolve(process.argv[2]),{build}=createRequire(path.join(T,'x.js'))('esbuild');
const s=fs.readFileSync(path.join(Q,'index.html'),'utf8').replace(/\r\n/g,'\n'),m=/<script type="module">([\s\S]*?)<\/script>/.exec(s),R=/\/\*AVVIO\*\/([\s\S]*?)\/\*FINE\*\//,j=m[1];
/* nei sorgenti pubblicati armi.js sta accanto, non una cartella piu' su */
const armi={name:'armi',setup(b){b.onResolve({filter:/^\.\.\/armi\/armi\.js$/},()=>({path:path.join(Q,'armi','armi.js')}));}};
const r=await build({stdin:{contents:R.exec(j)[1]+'\n(async()=>{'+j.replace(R,()=>'')+'})();',resolveDir:Q,sourcefile:'sito.js'},bundle:true,minify:true,format:'iife',write:false,logLevel:'warning',plugins:[armi],nodePaths:[T],alias:{three:path.join(T,'three/build/three.module.js'),'three/addons':path.join(T,'three/examples/jsm'),'@dimforge/rapier3d-compat':path.join(T,'@dimforge/rapier3d-compat/rapier.es.js')}});
const b=Buffer.from(r.outputFiles[0].contents),sha=x=>crypto.createHash('sha1').update(x).digest('hex'),V={};
const giro=(d,q)=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name),n=q?q+'/'+f.name:f.name;if(f.isDirectory()){if(q||/^(modelli|trame|suoni|pers|personaggi)$/.test(f.name))giro(p,n);}else if(/\.(webp|bin|mp3|json|glb)$/.test(f.name))V[n]=sha(fs.readFileSync(p)).slice(0,6);}};giro(D,'');
const VE=Object.fromEntries(Object.entries(V).sort((a,c)=>a[0]<c[0]?-1:1)),v=sha(b).slice(0,8);
fs.writeFileSync(path.join(D,'gioco.js'),b);
fs.writeFileSync(path.join(D,'index.html'),s.slice(0,m.index).replace(/<script type="importmap">[\s\S]*?<\/script>\n/,'')+'<script>window.VERSIONI='+JSON.stringify(VE)+'</script><script src="gioco.js?v='+v+'"></script>'+s.slice(m.index+m[0].length));
console.log('versione',v,(b.length/1e6).toFixed(2),'MB');
