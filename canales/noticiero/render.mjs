import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderMedia,renderStill} from '@remotion/renderer';
const root=process.cwd(),browserExecutable=process.env.PLAYWRIGHT_CHROME??path.join(root,'.tools/browser/chrome-headless-shell.exe');
const run=(exe,args)=>{const r=spawnSync(exe,args,{cwd:root,env:process.env,stdio:'inherit',windowsHide:true});if(r.error)throw r.error;if(r.status!==0)throw Error(path.basename(exe)+' terminó con '+r.status);};
run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit']);
run(process.execPath,['audit.mjs']);
if(!fs.existsSync('public/mezcla-sin-voz.wav'))run(process.execPath,['audio.mjs']);
const smoke=process.argv.includes('--smoke'),preview=process.argv.includes('--preview');
const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),outDir:path.join(root,'cache/bundle'),publicDir:path.join(root,'public'),enableCaching:true});
const browser=await openBrowser('chrome',{browserExecutable,logLevel:'warn'});
const errors=[];
try{
 const composition=await selectComposition({serveUrl,id:'AlGranoPiloto',browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
 const common={serveUrl,composition,browserExecutable,puppeteerInstance:browser,logLevel:'warn',onBrowserLog:l=>{if(l.type==='error')errors.push(l.text);}};
 if(smoke){
 for(const frame of [30,180,450,735,960,1155,1340,1550,1720,1850,2030,2210,2330])await renderStill({...common,frame,imageFormat:'jpeg',jpegQuality:94,scale:.5,output:path.join(root,'qa/still-'+frame+'.jpg')});
 console.log('13 fotogramas de revisión guardados.');
 }else{
 const output=path.join(root,preview?'qa/preview-sin-voz.mp4':'renders/al-grano-2026-11-30-sin-voz.mp4');
 let last=-1;
 await renderMedia({...common,codec:'h264',outputLocation:output,audioCodec:'aac',audioBitrate:'256k',muted:false,scale:preview?.5:1,crf:preview?21:18,pixelFormat:'yuv420p',concurrency:2,onProgress:p=>{const step=Math.floor(p.progress*20);if(step!==last){last=step;console.log('Render '+Math.round(p.progress*100)+'% ('+p.renderedFrames+'/2400)');}}});
 run(path.join(root,'.tools/ffmpeg/ffmpeg.exe'),['-y','-hide_banner','-loglevel','error','-i',output,'-map','0:v:0','-c:v','copy','-an','-movflags','+faststart',output.replace('-sin-voz.mp4','-mudo.mp4')]);
 await renderStill({...common,frame:1730,imageFormat:'jpeg',jpegQuality:96,output:path.join(root,'renders/poster.jpg')});
 }
 fs.writeFileSync('qa/remotion-'+(smoke?'stills':preview?'preview':'final')+'.json',JSON.stringify({id:composition.id,width:composition.width,height:composition.height,fps:composition.fps,frames:composition.durationInFrames,renderer:'React + SVG / Remotion',browserErrors:errors,completedAt:new Date().toISOString()},null,2));
 if(errors.length)throw Error('Errores de navegador: '+errors.join('\n'));
}finally{await browser.close({silent:true});}