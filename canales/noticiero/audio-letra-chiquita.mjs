// Mezcla de la prueba "la letra chiquita": pone en el tiempo las líneas de voz de Windows (voz-cruda/medidas.json),
// agrega un timbre de entrada y un "toc" suave por objeto, normaliza a -14 LUFS y escribe:
//   public/prueba-letra-chiquita/mezcla.wav   (no va a git)
//   src/letra-chiquita/tiempos.json            (líneas y palabras en segundos absolutos; la fuente de los tiempos)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const raiz = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const cruda = path.join(raiz, 'audio/prueba-letra-chiquita/voz-cruda');
const med = JSON.parse(fs.readFileSync(path.join(cruda, 'medidas.json'), 'utf8').replace(/^﻿/, ''));
const HZ = med.sampleRate;

const leerWav = (archivo) => {
	const b = fs.readFileSync(archivo);
	let p = 12;
	while (p + 8 <= b.length) {
		const id = b.toString('ascii', p, p + 4);
		const len = b.readInt32LE(p + 4);
		if (id === 'data') {
			const n = Math.floor(Math.min(len, b.length - p - 8) / 2);
			const s = new Float32Array(n);
			for (let i = 0; i < n; i++) s[i] = b.readInt16LE(p + 8 + i * 2) / 32768;
			return s;
		}
		p += 8 + len + (len % 2);
	}
	throw new Error('sin data: ' + archivo);
};

// huecos antes de cada línea (s)
const antes = {abre: 0.9, fuente: 0.55, uno: 0.7, dos: 0.6, tres: 0.6, comentario: 0.95, cierre: 0.95};
const COLA = 1.6;
let t = 0;
const lineas = [];
for (const m of med.medidas) {
	t += antes[m.id] ?? 0.6;
	const ini = t - m.inicio; // donde empieza el archivo para que la voz empiece en t
	lineas.push({
		id: m.id,
		texto: m.texto,
		ini: +t.toFixed(3),
		fin: +(t + m.voz).toFixed(3),
		archivo: m.archivo,
		desde: ini,
		palabras: m.palabras.map((p, i, a) => ({
			texto: m.texto.slice(p.pos, i + 1 < a.length ? a[i + 1].pos : undefined).trim() || p.texto,
			t: +(ini + p.t).toFixed(3),
			fin: +(i + 1 < a.length ? ini + a[i + 1].t - 0.02 : t + m.voz).toFixed(3),
		})),
	});
	t += m.voz;
}
const total = t + COLA;
const n = Math.ceil(total * HZ);
const voz = new Float32Array(n);
for (const l of lineas) {
	const s = leerWav(path.join(cruda, l.archivo));
	const o = Math.round(l.desde * HZ);
	for (let i = 0; i < s.length; i++) if (o + i >= 0 && o + i < n) voz[o + i] += s[i];
}

// efectos sintetizados: timbre de dos notas al inicio, "toc" de madera al aparecer cada objeto
const fx = new Float32Array(n);
const tono = (t0, f, dur, amp) => {
	const o = Math.round(t0 * HZ);
	for (let i = 0; i < dur * HZ && o + i < n; i++) {
		const x = i / HZ;
		const env = Math.min(1, x / 0.004) * Math.exp(-x * 5);
		fx[o + i] += amp * env * (Math.sin(2 * Math.PI * f * x) + 0.3 * Math.sin(4 * Math.PI * f * x));
	}
};
const toc = (t0, amp = 0.35) => {
	const o = Math.round(t0 * HZ);
	for (let i = 0; i < 0.12 * HZ && o + i < n; i++) {
		const x = i / HZ;
		fx[o + i] += amp * Math.exp(-x * 45) * (Math.sin(2 * Math.PI * 520 * x) + 0.5 * Math.sin(2 * Math.PI * 1180 * x));
	}
};
tono(0.1, 880, 1.2, 0.22);
tono(0.32, 1318.5, 1.4, 0.18);
for (const l of lineas.slice(1)) toc(l.ini - 0.18);
tono(lineas.at(-1).ini - 0.3, 1318.5, 1.2, 0.12);

const mezcla = new Int16Array(n);
for (let i = 0; i < n; i++) mezcla[i] = Math.max(-32767, Math.min(32767, Math.round((voz[i] + fx[i] * 0.5) * 0.7 * 32767)));
const cab = Buffer.alloc(44);
cab.write('RIFF', 0);
cab.writeUInt32LE(36 + n * 2, 4);
cab.write('WAVEfmt ', 8);
cab.writeUInt32LE(16, 16);
cab.writeUInt16LE(1, 20);
cab.writeUInt16LE(1, 22);
cab.writeUInt32LE(HZ, 24);
cab.writeUInt32LE(HZ * 2, 28);
cab.writeUInt16LE(2, 32);
cab.writeUInt16LE(16, 34);
cab.write('data', 36);
cab.writeUInt32LE(n * 2, 40);
const tmp = path.join(raiz, 'audio/prueba-letra-chiquita/mezcla-cruda.wav');
fs.writeFileSync(tmp, Buffer.concat([cab, Buffer.from(mezcla.buffer)]));

const salida = path.join(raiz, 'public/prueba-letra-chiquita');
fs.mkdirSync(salida, {recursive: true});
const ffmpeg = path.join(raiz, '.tools/ffmpeg/ffmpeg.exe');
execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-i', tmp, '-af',
	'highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,aresample=48000,loudnorm=I=-14:TP=-1.5:LRA=9',
	'-ar', '48000', '-ac', '2', path.join(salida, 'mezcla.wav')]);

fs.mkdirSync(path.join(raiz, 'src/letra-chiquita'), {recursive: true});
fs.writeFileSync(path.join(raiz, 'src/letra-chiquita/tiempos.json'),
	JSON.stringify({total: +total.toFixed(3), lineas: lineas.map(({archivo, desde, ...l}) => l)}, null, 1));
console.log('total', total.toFixed(2), 's;', lineas.map((l) => l.id + '@' + l.ini).join(' '));
