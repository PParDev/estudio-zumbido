import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
const root=process.cwd(),out=path.resolve('renders/propuestas-personajes'),qa=path.resolve('qa/propuestas-personajes');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(qa,{recursive:true});
const check=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});
if(check.error)throw check.error;if(check.status!==0)throw Error('La comprobación de tipos falló.');
const assets=JSON.parse(fs.readFileSync('propuestas/catalogo-render-2026-12-02/assets-generados.json','utf8'));
if(assets.length!==10||new Set(assets.map(a=>a.key)).size!==10)throw Error('Se requieren diez assets diferentes.');
for(const asset of assets){
 const file=path.resolve('public/propuestas-personajes',asset.file),hash=createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 if(hash!==asset.sha256||asset.transparentSamples===0||asset.opaqueSamples===0)throw Error('Asset incorrecto: '+asset.file);
}
console.log('Tipos y diez assets verificados');
const browserExecutable=process.env.PLAYWRIGHT_CHROME??path.resolve('.tools/browser/chrome-headless-shell.exe');
const serveUrl=await bundle({entryPoint:path.resolve('src/propuestas-personajes/index.ts'),outDir:path.resolve('cache/bundle-propuestas-personajes'),publicDir:path.resolve('public'),enableCaching:true});
const browser=await openBrowser('chrome',{browserExecutable,logLevel:'warn'}),errors=[],outputs=[];
const targets=[...assets.map(a=>({id:a.composition,file:a.file,width:1080,height:1920})),{id:'ComparativaPersonajes1',file:'comparativa-personajes-01-05.png',width:2880,height:1280},{id:'ComparativaPersonajes2',file:'comparativa-personajes-06-10.png',width:2880,height:1280}];
try{
 const original=JSON.parse(fs.readFileSync('qa/pez-presentador/render-frames.json','utf8')).outputs.find(v=>v.file==='pez-suavizado-frame.png');
 const composition=await selectComposition({serveUrl,id:'PezSuavizadoFrame',browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
 const regression=path.join(qa,'regresion-pez-suavizado.png');
 await renderStill({serveUrl,composition,browserExecutable,puppeteerInstance:browser,frame:0,imageFormat:'png',output:regression,logLevel:'warn'});
 const regressionHash=createHash('sha256').update(fs.readFileSync(regression)).digest('hex');
 if(regressionHash!==original.sha256)throw Error('El frame anterior del pez cambió al integrar el catálogo.');
 console.log('Frame anterior del pez conservado');
 for(const target of targets){
  const composition=await selectComposition({serveUrl,id:target.id,browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
  const output=path.join(out,target.file);
  if(composition.width!==target.width||composition.height!==target.height)throw Error('Tamaño de composición incorrecto: '+target.id);
  await renderStill({serveUrl,composition,browserExecutable,puppeteerInstance:browser,frame:0,imageFormat:'png',output,logLevel:'warn',onBrowserLog:l=>{if(l.type==='error')errors.push({id:target.id,text:l.text});}});
  const png=fs.readFileSync(output);
  if(png.readUInt32BE(16)!==target.width||png.readUInt32BE(20)!==target.height)throw Error('Tamaño PNG incorrecto: '+target.file);
  outputs.push({id:target.id,file:target.file,output,width:target.width,height:target.height,bytes:png.length,sha256:createHash('sha256').update(png).digest('hex')});
  console.log(JSON.stringify({rendered:target.file,completed:outputs.length,total:12}));
 }
 if(errors.length)throw Error('Errores de navegador: '+JSON.stringify(errors));
 if(outputs.length!==12||new Set(outputs.map(o=>o.sha256)).size!==12)throw Error('Faltan renders diferentes.');
 const sourceHash=createHash('sha256').update(fs.readFileSync('src/propuestas-personajes/Propuestas.tsx')).update(fs.readFileSync('src/propuestas-personajes/catalogo.ts')).digest('hex');
 const report={passed:true,typescript:true,renderer:'Remotion renderStill + React + composición SVG con assets transparentes de imagegen',individuals:10,comparisons:2,staticFishPreserved:true,staticFishSha256:regressionHash,browserErrors:errors,sourceSha256:sourceHash,outputs,completedAt:new Date().toISOString()};
 fs.writeFileSync(path.join(qa,'render-catalogo.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({passed:true,outputs:outputs.length,browserErrors:errors.length,report:path.join(qa,'render-catalogo.json')}));
}finally{await browser.close({silent:true});}
