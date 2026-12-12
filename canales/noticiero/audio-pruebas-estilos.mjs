import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const sr=48000,seconds=15,n=sr*seconds;
const exe=path.resolve('.tools/ffmpeg/ffmpeg.exe');
function run(args){const r=spawnSync(exe,args,{encoding:'utf8',windowsHide:true});if(r.error)throw r.error;if(r.status!==0)throw Error(r.stderr);return r.stderr;}
for(const style of ['recortes','marioneta']){
 const bus=[new Float32Array(n),new Float32Array(n)];let seed=9857;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
 function noise(start,duration,gain,brightness=.8){let low=0,prev=0;const first=Math.floor(start*sr);for(let i=0;i<duration*sr&&i+first<n;i++){const p=i/(duration*sr),raw=random();low=low*.94+raw*.06;const v=(raw-prev)*brightness+low*(1-brightness);prev=raw;const s=v*Math.sin(Math.PI*p)**2*gain;bus[0][i+first]+=s*.8;bus[1][i+first]+=s*.7;}}
 function tone(start,duration,f,gain){const first=Math.floor(start*sr);for(let i=0;i<duration*sr&&i+first<n;i++){const t=i/sr,env=Math.min(1,t/.008)*Math.exp(-t/duration*6)*Math.min(1,(duration-t)/.015),v=Math.sin(2*Math.PI*f*t)*env*gain;bus[0][first+i]+=v;bus[1][first+i]+=v*.92;}}
 const crisp=style==='recortes'?1:.6;
 noise(.25,.37,.035,.7*crisp);tone(.64,.18,style==='recortes'?560:370,.08);
 noise(2.38,.3,.04,.8*crisp);tone(2.96,.17,95,.12);
 noise(2.9,.45,.04,.7*crisp);
 for(const t of [3.32,3.72,4.17,4.64,5.1,5.6])noise(t,.2,.05,.7*crisp);
 noise(6.5,1.0,.06,.58*crisp);for(const t of [6.65,6.88,7.13,7.38,7.67,8.1])noise(t,.13,.06,.8*crisp);
 tone(6.65,.16,180,.08);
 noise(10.78,.35,.045,.85*crisp);tone(11.2,.35,659.25,.07);tone(11.38,.45,783.99,.055);
 const b=Buffer.alloc(44+n*4);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*4,40);
 for(let i=0;i<n;i++)for(let c=0;c<2;c++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,bus[c][i]))*32767),44+i*4+c*2);
 const raw='audio/pruebas-estilos/efectos-'+style+'-original.wav',out='public/pruebas-estilos/efectos-'+style+'.wav';fs.writeFileSync(raw,b);
 const first=run(['-hide_banner','-i',raw,'-af','loudnorm=I=-20:TP=-2:LRA=7:print_format=json','-f','null','-']);
 const match=first.match(/\{\s*"input_i"[\s\S]*?\}/);if(!match)throw Error('Sin mediciones de audio');
 const m=JSON.parse(match[0]),filter='loudnorm=I=-20:TP=-2:LRA=7:measured_I='+m.input_i+':measured_TP='+m.input_tp+':measured_LRA='+m.input_lra+':measured_thresh='+m.input_thresh+':offset='+m.target_offset+':linear=true:print_format=json';
 const second=run(['-y','-hide_banner','-i',raw,'-af',filter,'-ar','48000','-c:a','pcm_s16le',out]);
 fs.writeFileSync('qa/pruebas-estilos/audio-'+style+'.log',first+'\n'+second);
 console.log('Efectos originales sin voz: '+style);
}