// Prueba de una noticia sola (la letra chiquita), sin presentador y con Rombo.
//   node render-letra-chiquita.mjs --comp LetraChiquitaSin|LetraChiquitaRombo --hoja 30,120,... (qa/letra-chiquita/hoja-<comp>.png)
//   node render-letra-chiquita.mjs --comp ... --video   MP4 con audio (renders/letra-chiquita/<comp>.mp4)
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill, renderMedia} from '@remotion/renderer';

const qa = path.resolve('qa/letra-chiquita');
const out = path.resolve('renders/letra-chiquita');
fs.mkdirSync(qa, {recursive: true});
fs.mkdirSync(out, {recursive: true});
const ffmpeg = path.resolve('.tools/ffmpeg/ffmpeg.exe');
const browserExecutable = process.env.PLAYWRIGHT_CHROME ?? path.resolve('.tools/browser/chrome-headless-shell.exe');
const chromiumOptions = {gl: 'angle'};
const id = process.argv[process.argv.indexOf('--comp') + 1];

const serveUrl = await bundle({
	entryPoint: path.resolve('src/letra-chiquita/index.ts'),
	outDir: path.resolve('cache/bundle-letra-chiquita'),
	publicDir: path.resolve('public'),
	enableCaching: true,
});
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions, logLevel: 'warn'});
const errores = [];
try {
	const composition = await selectComposition({serveUrl, id, browserExecutable, chromiumOptions, puppeteerInstance: browser, logLevel: 'warn'});
	const comun = {
		serveUrl,
		composition,
		browserExecutable,
		chromiumOptions,
		puppeteerInstance: browser,
		logLevel: 'warn',
		timeoutInMilliseconds: 240000,
		onBrowserLog: (l) => {
			if (l.type === 'error') errores.push(l.text);
		},
	};
	const i = process.argv.indexOf('--hoja');
	if (i > 0) {
		const cuadros = process.argv[i + 1].split(',').map(Number);
		const archivos = [];
		for (const frame of cuadros) {
			const f = path.join(qa, `cuadro-${String(frame).padStart(3, '0')}.png`);
			await renderStill({...comun, frame, imageFormat: 'png', scale: Number(process.env.ESCALA ?? 0.4), output: f});
			archivos.push(f);
			console.log('cuadro', frame);
		}
		const cols = Math.min(cuadros.length, 4);
		const filas = Math.ceil(cuadros.length / cols);
		const entradas = archivos.flatMap((f) => ['-i', f]);
		const lista = archivos.map((_, n) => `[${n}:v]`).join('');
		const r = spawnSync(
			ffmpeg,
			['-y', '-loglevel', 'error', ...entradas, '-filter_complex', `${lista}xstack=inputs=${archivos.length}:layout=${Array.from({length: archivos.length}, (_, n) => `${(n % cols) * 432}_${Math.floor(n / cols) * 768}`).join('|')}:fill=black`, path.join(qa, 'hoja-' + id + '.png')],
			{encoding: 'utf8'},
		);
		if (r.status !== 0) throw new Error(r.stderr);
		console.log('hoja', path.join(qa, 'hoja-' + id + '.png'), `${cols}x${filas}`);
	} else if (process.argv.includes('--video')) {
		const file = path.join(out, id + '.mp4');
		let paso = -1;
		await renderMedia({
			...comun,
			codec: 'h264',
			outputLocation: file,
			muted: false,
			crf: 18,
			pixelFormat: 'yuv420p',
			concurrency: 1,
			onProgress: (p) => {
				const s = Math.floor(p.progress * 10);
				if (s !== paso) {
					paso = s;
					console.log(Math.round(p.progress * 100) + '%');
				}
			},
		});
		console.log('video', file);
	}
	if (errores.length) console.log('Errores del navegador:', JSON.stringify(errores.slice(0, 5)));
} finally {
	await browser.close({silent: true});
}
