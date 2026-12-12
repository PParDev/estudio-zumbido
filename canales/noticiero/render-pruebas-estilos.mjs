import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
const root=process.cwd(),browserExecutable=process.env.PLAYWRIGHT_CHROME??path.resolve('.tools/browser/chrome-headless-shell.exe');
const run=(exe,args)=>{const r=spawnSync(exe,args,{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});if(r.error)throw r.error;if(r.status!==0)throw Error(path.basename(exe)+' terminó con '+r.status);};
run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit']);
run(process.execPath,['audit-pruebas-estilos.mjs']);
if(!fs.existsSync('public/pruebas-estilos/efectos-recortes.wav')||!fs.existsSync('public/pruebas-estilos/efectos-marioneta.wav'))run(process.execPath,['audio-pruebas-estilos.mjs']);
const stills=process.argv.includes('--stills'),preview=process.argv.includes('--preview');
const serveUrl=await bundle({entryPoint:path.resolve('src/pruebas-estilos/index.ts'),outDir:path.resolve('cache/bundle-pruebas-estilos'),publicDir:path.resolve('public'),enableCaching:true});
const browser=await openBrowser('chrome',{browserExecutable,logLevel:'warn'}),errors=[],reports=[];
try{
 for(const [id,name] of [['RecortesPop15s','recortes-pop'],['MarionetaMesa15s','marioneta-de-mesa']]){
 const composition=await selectComposition({serveUrl,id,browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
 const common={serveUrl,composition,browserExecutable,puppeteerInstance:browser,logLevel:'warn',onBrowserLog:l=>{if(l.type==='error')errors.push({id,text:l.text});}};
 if(stills){
 for(const frame of [15,132,225,345])await renderStill({...common,frame,imageFormat:'jpeg',jpegQuality:94,scale:.5,output:path.resolve('qa/pruebas-estilos/'+name+'-'+String(frame).padStart(3,'0')+'.jpg')});
 console.log('Fotogramas de revisión: '+name);
 }else{
 const output=path.resolve((preview?'qa':'renders')+'/pruebas-estilos/'+name+'-15s-sin-voz.mp4');
 let last=-1;console.log('Renderizando '+name);
 await renderMedia({...common,codec:'h264',outputLocation:output,muted:true,audioCodec:'aac',audioBitrate:'256k',pixelFormat:'yuv420p',crf:preview?21:18,scale:preview?.5:1,concurrency:2,onProgress:p=>{const step=Math.floor(p.progress*10);if(step!==last){last=step;console.log(name+' '+Math.round(p.progress*100)+'% ('+p.renderedFrames+'/450)');}}});
 const fx=path.resolve('public/pruebas-estilos/efectos-'+(name==='recortes-pop'?'recortes':'marioneta')+'.wav');
 const joined=output.replace('.mp4','.audio.mp4');
 run(path.resolve('.tools/ffmpeg/ffmpeg.exe'),['-y','-hide_banner','-loglevel','error','-i',output,'-i',fx,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t','15','-movflags','+faststart',joined]);
 fs.renameSync(joined,output);
 run(path.resolve('.tools/ffmpeg/ffmpeg.exe'),['-y','-hide_banner','-loglevel','error','-i',output,'-map','0:v:0','-c:v','copy','-an','-movflags','+faststart',output.replace('-sin-voz.mp4','-mudo.mp4')]);
 await renderStill({...common,frame:345,imageFormat:'jpeg',jpegQuality:95,output:path.resolve('renders/pruebas-estilos/'+name+'-poster.jpg')});
 }
 reports.push({id,width:composition.width,height:composition.height,fps:composition.fps,frames:composition.durationInFrames});
 }
 fs.writeFileSync('qa/pruebas-estilos/render-'+(stills?'stills':preview?'preview':'final')+'.json',JSON.stringify({completedAt:new Date().toISOString(),compositions:reports,browserErrors:errors,renderer:'Remotion + SVG articulado y texturas locales'},null,2));
 if(errors.length)throw Error('Errores del navegador: '+JSON.stringify(errors));
}finally{await browser.close({silent:true});}