import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const rate=48000,seconds=80,n=rate*seconds;
const music=[new Float32Array(n),new Float32Array(n)],fx=[new Float32Array(n),new Float32Array(n)];
let seed=5913;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;}
function tone(bus,start,duration,freq,gain,pan=0,kind='pluck'){
 const first=Math.floor(start*rate),len=Math.floor(duration*rate);
 for(let i=0;i<len&&i+first<n;i++){
 const t=i/rate,attack=Math.min(1,t/.018),release=Math.min(1,(duration-t)/.1);
 const env=kind==='pad'?attack*release:attack*Math.exp(-t*5/duration)*release;
 const v=(Math.sin(t*freq*Math.PI*2)+.18*Math.sin(t*freq*Math.PI*4))*.7*gain*env;
 bus[0][first+i]+=v*(.7-pan*.3);bus[1][first+i]+=v*(.7+pan*.3);
 }
}
function swoosh(start,duration,gain){
 const first=Math.floor(start*rate);let low=0;
 for(let i=0;i<duration*rate&&first+i<n;i++){const p=i/(duration*rate),env=Math.sin(Math.PI*p)**2;low=.85*low+.15*random();const v=low*env*gain;fx[0][first+i]+=v;fx[1][first+i]+=v*.85;}
}
const chord=[[146.832,220,293.665,369.994],[130.813,195.998,261.626,329.628],[164.814,246.942,329.628,391.995],[146.832,220,293.665,440]];
for(let bar=0;bar<38;bar++){
 const start=bar*60/112*4,notes=chord[bar%4],gain=start<36?.025:.04;
 notes.forEach((f,i)=>tone(music,start,2.35,f,gain,i%2?.5:-.5,'pad'));
 if(start>=36){[0,1,2,3,4,5,6,7].forEach((b)=>tone(music,start+b*60/224,.29,notes[b%4]*2,.042,b%2?.6:-.6));for(let b=0;b<4;b++)tone(music,start+b*60/112,.14,b%2?180:64,b%2?.028:.09,0);}
}
for(const time of [0,3.6,12,21,29]){swoosh(time,.32,.1);tone(fx,time+.15,.25,320,.045);}
for(const time of [36,41.5,56,62.2,69,76])swoosh(time,.43,.24);
for(const time of [42,43.3,49.7,51,52.2,57.1,64.6,65.4,69.5,72])tone(fx,time,.17,240+(time%3)*100,.16,.1);
tone(fx,73.2,.45,659.25,.11,-.3);tone(fx,73.38,.6,783.99,.09,.3);
function wav(file,bus){
 const b=Buffer.alloc(44+n*4);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*4,40);
 for(let i=0;i<n;i++){const fade=Math.min(1,i/rate/.3,(seconds-i/rate)/.65);for(let c=0;c<2;c++)b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,bus[c][i]*fade))*32767),44+i*4+c*2);}
 fs.writeFileSync(file,b);
}
wav('audio/musica.wav',music);wav('audio/efectos.wav',fx);
const mix=music.map((a,c)=>Float32Array.from(a,(v,i)=>v+fx[c][i]));wav('audio/mezcla-original.wav',mix);
const exe=path.resolve('.tools/ffmpeg/ffmpeg.exe');
const first=spawnSync(exe,['-hide_banner','-i','audio/mezcla-original.wav','-af','loudnorm=I=-18:TP=-2:LRA=7:print_format=json','-f','null','-'],{encoding:'utf8',windowsHide:true});
if(first.error)throw first.error;if(first.status!==0)throw Error(first.stderr);
const match=first.stderr.match(/\{\s*"input_i"[\s\S]*?\}/);if(!match)throw Error('Sin mediciones de loudness');const measured=JSON.parse(match[0]);
const filter='loudnorm=I=-18:TP=-2:LRA=7:measured_I='+measured.input_i+':measured_TP='+measured.input_tp+':measured_LRA='+measured.input_lra+':measured_thresh='+measured.input_thresh+':offset='+measured.target_offset+':linear=true:print_format=json';
const r=spawnSync(exe,['-y','-hide_banner','-i','audio/mezcla-original.wav','-af',filter,'-ar','48000','-c:a','pcm_s16le','public/mezcla-sin-voz.wav'],{encoding:'utf8',windowsHide:true});
fs.writeFileSync('qa/audio-build.log',first.stderr+'\n'+r.stderr);
if(r.error)throw r.error;if(r.status!==0)throw Error(r.stderr);
console.log('Música y efectos originales, sin voz. Normalización medida en dos pasadas.');
