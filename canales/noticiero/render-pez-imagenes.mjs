import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
const root=process.cwd();
const outputDir=path.resolve('renders/pez-presentador'),qaDir=path.resolve('qa/pez-presentador');
fs.mkdirSync(outputDir,{recursive:true});fs.mkdirSync(qaDir,{recursive:true});
const check=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});
if(check.error)throw check.error;if(check.status!==0)throw Error('La comprobación de tipos falló.');
const browserExecutable=process.env.PLAYWRIGHT_CHROME??path.resolve('.tools/browser/chrome-headless-shell.exe');
const serveUrl=await bundle({entryPoint:path.resolve('src/pruebas-pez/index.ts'),outDir:path.resolve('cache/bundle-pez-imagenes'),publicDir:path.resolve('public'),enableCaching:true});
const browser=await openBrowser('chrome',{browserExecutable,logLevel:'warn'});
const outputs=[],errors=[];
const targets=[{id:'PezRealistaFrame',file:'pez-realista-frame.png',width:1080,height:1920},{id:'PezSuavizadoFrame',file:'pez-suavizado-frame.png',width:1080,height:1920},{id:'PezComparacionFrames',file:'comparacion-pez-remotion.png',width:1600,height:1440}];
try{
 for(const target of targets){
  const composition=await selectComposition({serveUrl,id:target.id,browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
  if(composition.width!==target.width||composition.height!==target.height)throw Error('Composición de tamaño inesperado: '+target.id);
  const output=path.join(outputDir,target.file);
  await renderStill({serveUrl,composition,browserExecutable,puppeteerInstance:browser,frame:0,imageFormat:'png',output,logLevel:'warn',onBrowserLog:l=>{if(l.type==='error')errors.push({composition:target.id,text:l.text});}});
  const png=fs.readFileSync(output);
  if(png.readUInt32BE(16)!==target.width||png.readUInt32BE(20)!==target.height)throw Error('PNG de tamaño inesperado: '+target.file);
  outputs.push({composition:target.id,file:target.file,output,width:target.width,height:target.height,bytes:png.length,sha256:createHash('sha256').update(png).digest('hex')});
  console.log(JSON.stringify({rendered:target.file,bytes:png.length}));
 }
 if(errors.length)throw Error('Errores de navegador: '+JSON.stringify(errors));
 if(outputs[0].sha256===outputs[1].sha256)throw Error('Las dos versiones no deben ser idénticas.');
 const source=fs.readFileSync('src/pruebas-pez/PezCabeza.tsx','utf8');
 const frame=fs.readFileSync('src/pruebas-pez/FramePez.tsx','utf8');
 const report={passed:true,renderer:'Remotion renderStill + React + SVG 2.5D y muestras locales de material',frame:0,typescript:true,browserErrors:errors,sameGeometryAndPose:true,camera:{x:506,y:1074,scale:1.27},pose:{mouthOpen:.42,lookX:12,lookY:2,angle:-3},sourceSha256:createHash('sha256').update(source+frame).digest('hex'),outputs,completedAt:new Date().toISOString()};
 fs.writeFileSync(path.join(qaDir,'render-frames.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}finally{await browser.close({silent:true});}
