import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
const root=process.cwd(),out=path.resolve('renders/pez-presentador'),qa=path.resolve('qa/pez-presentador/animacion');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(qa,{recursive:true});
const run=(exe,args)=>{const r=spawnSync(exe,args,{cwd:root,env:process.env,encoding:'utf8',maxBuffer:12*1024*1024,windowsHide:true});if(r.error)throw r.error;if(r.status!==0)throw Error(path.basename(exe)+' terminó con '+r.status+': '+r.stderr+r.stdout);return r;};
console.log('Comprobando TypeScript');
run(process.execPath,['node_modules/typescript/bin/tsc','--noEmit']);
const browserExecutable=process.env.PLAYWRIGHT_CHROME??path.resolve('.tools/browser/chrome-headless-shell.exe');
const serveUrl=await bundle({entryPoint:path.resolve('src/pruebas-pez/index-animacion.ts'),outDir:path.resolve('cache/bundle-pez-animacion'),publicDir:path.resolve('public'),enableCaching:true});
const browser=await openBrowser('chrome',{browserExecutable,logLevel:'warn'}),errors=[];
const onlyStills=process.argv.includes('--stills');
try{
 const composition=await selectComposition({serveUrl,id:'PezSuavizadoPrueba10s',browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
 if(composition.width!==1080||composition.height!==1920||composition.durationInFrames!==300||composition.fps!==30)throw Error('Composición de animación inesperada.');
 const common={serveUrl,composition,browserExecutable,puppeteerInstance:browser,logLevel:'warn',onBrowserLog:l=>{if(l.type==='error')errors.push(l.text);}};
 if(onlyStills){
  const still=await selectComposition({serveUrl,id:'PezSuavizadoFrame',browserExecutable,puppeteerInstance:browser,logLevel:'warn'});
  const regression=path.join(qa,'regresion-frame-suavizado.png');
  await renderStill({...common,composition:still,frame:0,imageFormat:'png',output:regression});
  const baseline=JSON.parse(fs.readFileSync('qa/pez-presentador/render-frames.json','utf8')).outputs.find(v=>v.file==='pez-suavizado-frame.png');
  const hash=createHash('sha256').update(fs.readFileSync(regression)).digest('hex');
  if(hash!==baseline.sha256)throw Error('El frame estático anterior cambió al añadir la animación.');
  const keyframes=[0,20,70,137,145,168,220,285];
  for(const frame of keyframes){
   await renderStill({...common,frame,imageFormat:'png',scale:.5,output:path.join(qa,'frame-'+String(frame).padStart(3,'0')+'.png')});
   console.log('Fotograma de revisión '+frame+'/299');
  }
  if(errors.length)throw Error('Errores del navegador: '+JSON.stringify(errors));
  fs.writeFileSync(path.join(qa,'revision-stills.json'),JSON.stringify({passed:true,typescript:true,staticFramePreserved:true,staticFrameSha256:hash,frames:keyframes,browserErrors:errors,completedAt:new Date().toISOString()},null,2));
 }else{
  const file=path.join(out,'pez-suavizado-prueba-10s-mudo.mp4'),poster=path.join(out,'pez-suavizado-prueba-10s-poster.png');
  let last=-1;
  console.log('Renderizando prueba de 10 segundos');
  await renderMedia({...common,codec:'h264',outputLocation:file,muted:true,pixelFormat:'yuv420p',crf:18,concurrency:2,onProgress:p=>{const step=Math.floor(p.progress*10);if(step!==last){last=step;console.log(Math.round(p.progress*100)+'% ('+p.renderedFrames+'/300)');}}});
  await renderStill({...common,frame:145,imageFormat:'png',output:poster});
  if(errors.length)throw Error('Errores del navegador: '+JSON.stringify(errors));
  const ffprobe=path.resolve('.tools/ffmpeg/ffprobe.exe'),ffmpeg=path.resolve('.tools/ffmpeg/ffmpeg.exe');
  const info=JSON.parse(run(ffprobe,['-v','error','-count_frames','-show_streams','-show_format','-of','json',file]).stdout);
  const video=info.streams.find(v=>v.codec_type==='video'),audio=info.streams.filter(v=>v.codec_type==='audio');
  if(!video||video.codec_name!=='h264'||video.width!==1080||video.height!==1920||video.avg_frame_rate!=='30/1'||Number(video.nb_read_frames)!==300||Math.abs(Number(info.format.duration)-10)>.05||audio.length!==0)throw Error('Metadatos de video inesperados: '+JSON.stringify(info));
  const decode=run(ffmpeg,['-hide_banner','-xerror','-i',file,'-vf','blackdetect=d=0.12:pix_th=0.04','-f','null','-']).stderr;
  if(/black_start:/.test(decode))throw Error('Se detectó una secuencia de fotogramas negros.');
  fs.writeFileSync(path.join(qa,'decode-video.log'),decode);
  run(ffmpeg,['-y','-hide_banner','-loglevel','error','-i',file,'-vf','fps=2,scale=216:384,tile=5x4','-frames:v','1',path.join(qa,'contacto-10s.jpg')]);
  const frameMd5=run(ffmpeg,['-hide_banner','-loglevel','error','-i',file,'-vf','fps=2,scale=108:192','-f','framemd5','-']).stdout;
  const hashes=frameMd5.split(String.fromCharCode(10)).map(v=>v.trim()).filter(v=>v&&!v.startsWith('#')).map(v=>v.split(',').at(-1).trim());
  const unique=new Set(hashes).size;
  if(unique<12)throw Error('Se detectaron pocas muestras distintas de movimiento: '+unique);
  fs.writeFileSync(path.join(qa,'muestras-movimiento.md5'),frameMd5);
  const report={passed:true,renderer:'Remotion + SVG articulado 2.5D',typescript:true,browserErrors:errors,video:{file,width:1080,height:1920,fps:30,frames:Number(video.nb_read_frames),duration:Number(info.format.duration),codec:'h264',audioStreams:0,bytes:fs.statSync(file).size,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')},poster,fullDecode:true,blackFrames:false,motionSamples:hashes.length,uniqueMotionSamples:unique,sourceFiles:['src/pruebas-pez/PezCabeza.tsx','src/pruebas-pez/FramePez.tsx','src/pruebas-pez/actuacion-pez.ts','src/pruebas-pez/AnimacionPez.tsx'],completedAt:new Date().toISOString()};
  fs.writeFileSync(path.join(qa,'verificacion-video.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
 }
}finally{await browser.close({silent:true});}
