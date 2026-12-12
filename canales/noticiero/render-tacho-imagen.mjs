import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
const root=process.cwd(),output=path.resolve('renders/tacho-mano/tacho-marioneta-mano-2-poses.png');
const check=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});
if(check.error)throw check.error;if(check.status!==0)throw Error('La comprobación de tipos falló.');
const browserExecutable=process.env.PLAYWRIGHT_CHROME??path.resolve('.tools/browser/chrome-headless-shell.exe');
const serveUrl=await bundle({entryPoint:path.resolve('src/pruebas-tacho/index.ts'),outDir:path.resolve('cache/bundle-tacho-imagen'),publicDir:path.resolve('public'),enableCaching:true});
const browser=await openBrowser('chrome',{browserExecutable,logLevel:'warn'}),errors=[];
try{
 const composition=await selectComposition({serveUrl,id:'TachoTitereManoImagen',browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
 await renderStill({serveUrl,composition,browserExecutable,puppeteerInstance:browser,frame:0,imageFormat:'png',output,logLevel:'warn',onBrowserLog:l=>{if(l.type==='error')errors.push(l.text);}});
 const png=fs.readFileSync(output);
 if(png.readUInt32BE(16)!==1920||png.readUInt32BE(20)!==1280)throw Error('Dimensiones PNG incorrectas.');
 if(errors.length)throw Error('Errores al renderizar: '+JSON.stringify(errors));
 const report={passed:true,composition:composition.id,output,width:1920,height:1280,format:'PNG',poses:['boca cerrada','hablando'],renderer:'Remotion renderStill + React + SVG y texturas locales',browserErrors:errors,typescript:true,sha256:createHash('sha256').update(png).digest('hex'),completedAt:new Date().toISOString()};
 fs.writeFileSync('qa/tacho-mano/render-imagen.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}finally{await browser.close({silent:true});}