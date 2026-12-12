import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const ff=path.resolve('.tools/ffmpeg/ffmpeg.exe'),fp=path.resolve('.tools/ffmpeg/ffprobe.exe');
const preview=process.argv.includes('--preview'),base=(preview?'qa':'renders')+'/pruebas-estilos/';
function run(exe,args){const r=spawnSync(exe,args,{encoding:'utf8',windowsHide:true,maxBuffer:12*1024*1024});if(r.error)throw r.error;if(r.status!==0)throw Error(r.stderr);return r;}
const results=[];
for(const name of ['recortes-pop','marioneta-de-mesa']){
 for(const variant of ['sin-voz','mudo']){
 const file=base+name+'-15s-'+variant+'.mp4',info=JSON.parse(run(fp,['-v','error','-show_streams','-show_format','-of','json',file]).stdout);
 const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.filter(s=>s.codec_type==='audio');
 assert.equal(v.width,preview?540:1080);assert.equal(v.height,preview?960:1920);assert.equal(v.codec_name,'h264');assert.equal(v.avg_frame_rate,'30/1');assert.equal(Number(v.nb_frames),450);assert(Math.abs(Number(info.format.duration)-15)<.1);
 assert.equal(a.length,variant==='mudo'?0:1);
 const decoded=run(ff,['-hide_banner','-xerror','-i',file,'-vf','blackdetect=d=0.2:pix_th=0.08','-f','null','-']).stderr;
 assert(!/black_start:/.test(decoded));fs.writeFileSync('qa/pruebas-estilos/decode-'+name+'-'+variant+'.log',decoded);
 let audio=null;
 if(a.length){
 assert.equal(a[0].codec_name,'aac');assert.equal(a[0].sample_rate,'48000');assert.equal(a[0].channels,2);
 const levels=run(ff,['-hide_banner','-i',file,'-af','loudnorm=I=-20:TP=-2:LRA=7:print_format=json','-f','null','-']).stderr;
 const match=levels.match(/\{\s*"input_i"[\s\S]*?\}/);assert(match);const l=JSON.parse(match[0]);assert(Number(l.input_tp)<-1);assert(Math.abs(Number(l.input_i)+20)<1.5);
 fs.writeFileSync('qa/pruebas-estilos/loudness-'+name+'.log',levels);
 audio={codec:'aac',channels:2,sampleRate:48000,integratedLUFS:Number(l.input_i),truePeakDBTP:Number(l.input_tp),voice:false};
 run(ff,['-y','-hide_banner','-loglevel','error','-i',file,'-vf','fps=1,scale=216:384,tile=5x3','-frames:v','1','qa/pruebas-estilos/contacto-'+name+'.jpg']);
 }
 results.push({file,width:v.width,height:v.height,fps:30,frames:450,duration:Number(info.format.duration),audio,fullDecode:true,blackFrames:false,bytes:fs.statSync(file).size,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')});
 console.log('Verificado: '+name+' / '+variant);
 }
}
const rendered=JSON.parse(fs.readFileSync('qa/pruebas-estilos/render-'+(preview?'preview':'final')+'.json','utf8'));
assert.equal(rendered.browserErrors.length,0);
fs.writeFileSync('qa/pruebas-estilos/verificacion-'+(preview?'preview':'final')+'.json',JSON.stringify({passed:true,checkedAt:new Date().toISOString(),exports:results,browserErrors:[],graphics:'Remotion + SVG articulado; texturas locales',scope:'Pruebas de actuación de dos estilos; escena ficticia sin locución'},null,2));
console.log('Todas las exportaciones de estilos aprobadas.');