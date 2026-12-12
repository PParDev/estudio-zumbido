import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const ff=path.resolve('.tools/ffmpeg/ffmpeg.exe'),probe=path.resolve('.tools/ffmpeg/ffprobe.exe');
function run(exe,args){const r=spawnSync(exe,args,{encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024});if(r.error)throw r.error;if(r.status!==0)throw Error(r.stderr);return r;}
const results=[];
for(const suffix of ['sin-voz','mudo']){
 const file='renders/al-grano-2026-11-30-'+suffix+'.mp4';
 const info=JSON.parse(run(probe,['-v','error','-show_streams','-show_format','-of','json',file]).stdout);
 const v=info.streams.find(s=>s.codec_type==='video'),audio=info.streams.filter(s=>s.codec_type==='audio');
 assert(v);assert.equal(v.codec_name,'h264');assert.equal(v.width,1080);assert.equal(v.height,1920);assert.equal(v.avg_frame_rate,'30/1');assert.equal(Number(v.nb_frames),2400);assert(Math.abs(Number(info.format.duration)-80)<.1);
 assert.equal(audio.length,suffix==='mudo'?0:1);
 if(audio.length){assert.equal(audio[0].codec_name,'aac');assert.equal(audio[0].sample_rate,'48000');assert.equal(audio[0].channels,2);}
 const decode=run(ff,['-hide_banner','-v','info','-xerror','-i',file,'-vf','blackdetect=d=0.2:pix_th=0.08','-f','null','-']);
 assert(!/black_start:/.test(decode.stderr),'Se encontraron fotogramas negros');
 fs.writeFileSync('qa/decode-'+suffix+'.log',decode.stderr);
 results.push({file,...{width:v.width,height:v.height,fps:v.avg_frame_rate,frames:Number(v.nb_frames),duration:Number(info.format.duration),audioStreams:audio.length},bytes:fs.statSync(file).size,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),fullDecode:true,blackFrames:false});
 console.log('Decodificación completa aprobada: '+suffix);
}
const levels=run(ff,['-hide_banner','-i',results[0].file,'-af','loudnorm=I=-18:TP=-2:LRA=7:print_format=json','-f','null','-']).stderr;
fs.writeFileSync('qa/loudness.log',levels);
const json=levels.match(/\{\s*"input_i"[\s\S]*?\}/);if(!json)throw Error('FFmpeg no devolvió mediciones JSON');
const values=JSON.parse(json[0]);
assert(Number(values.input_tp)<-1,'Pico verdadero demasiado alto');
assert(Math.abs(Number(values.input_i)+18)<1.2,'Loudness fuera del objetivo');
run(ff,['-y','-hide_banner','-loglevel','error','-i',results[0].file,'-vf','fps=1/4,scale=216:384,tile=5x4','-frames:v','1','qa/contacto.jpg']);
const remotion=JSON.parse(fs.readFileSync('qa/remotion-final.json','utf8'));assert.equal(remotion.browserErrors.length,0);
fs.writeFileSync('qa/verificacion.json',JSON.stringify({passed:true,checkedAt:new Date().toISOString(),exports:results,audio:{integratedLUFS:Number(values.input_i),truePeakDBTP:Number(values.input_tp),voice:false},remotionErrors:remotion.browserErrors,limitations:['No hay locución; sincronización propuesta para ElevenLabs.','Verificación factual congelada al corte editorial, no monitoriza noticias posteriores.'],stills:'qa/contacto.jpg'},null,2));
console.log('Verificación final aprobada.');