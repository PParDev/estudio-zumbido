import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FramePez} from '../pruebas-pez/FramePez';
import {azar, enDos, k, rebote} from '../presentadores/anim';
import {Rombo} from '../rombo/Rombo';
import {Camara, Luces} from '../rombo/Prueba';
import {AMBAR, OBJETOS, PAPEL, TITULOS} from './Objetos';
import tiempos from './tiempos.json';

// Prueba de una noticia sola ("la letra chiquita"), en dos versiones con la misma voz y los mismos objetos:
// sin presentador (los objetos en el escritorio) y con Rombo (los objetos en una pantalla a su lado).
type Palabra = {texto: string; t: number; fin: number};
type Linea = {id: string; texto: string; ini: number; fin: number; palabras: Palabra[]};
const LINEAS = tiempos.lineas as Linea[];
const FPS = 30;
const FUENTE = '"Segoe UI", Arial, sans-serif';

const silabas = (s: string) => Math.max(1, (s.toLowerCase().match(/[aeiouáéíóúü]+/g) ?? []).length);

/** Apertura de la boca (0–1) a partir de los tiempos por palabra: un golpe por sílaba. */
const bocaPalabras = (t: number) => {
	for (const l of LINEAS) {
		if (t < l.ini - 0.05 || t > l.fin + 0.05) continue;
		for (const p of l.palabras) {
			if (t >= p.t && t <= p.fin) {
				const n = silabas(p.texto);
				const fase = ((t - p.t) / Math.max(0.05, p.fin - p.t)) * n;
				return 0.15 + 0.85 * Math.pow(Math.abs(Math.sin(Math.PI * fase)), 0.7);
			}
		}
	}
	return 0;
};

/** Qué objeto está en escena: entra un poco antes de su línea y se va un poco antes de la siguiente. */
const enEscena = (t: number) => {
	for (let i = LINEAS.length - 1; i >= 0; i--) {
		const ini = LINEAS[i].ini - 0.2;
		if (t >= ini) {
			const sig = LINEAS[i + 1] ? LINEAS[i + 1].ini - 0.2 : tiempos.total + 1;
			const dur = sig - ini;
			const entra = Math.min(1, (t - ini) / 0.25);
			const sale = Math.min(1, Math.max(0, (sig - t) / 0.2));
			const escala = Math.min(entra < 1 ? 1 - Math.pow(1 - entra, 3) + rebote(t, ini + 0.15, 0.05, 2.5, 6) : 1 + rebote(t, ini + 0.15, 0.05, 2.5, 6), sale);
			return {linea: LINEAS[i], t: t - ini, dur, escala};
		}
	}
	return null;
};

const Objeto: React.FC<{t: number}> = ({t}) => {
	const e = enEscena(t);
	if (!e) return null;
	const O = OBJETOS[e.linea.id];
	return (
		<g transform={`scale(${Math.max(0, e.escala)})`}>
			<O t={e.t} dur={e.dur} />
		</g>
	);
};

/** Subtítulo por trozos de pocas palabras; la palabra que suena va en ámbar. */
const trozos = (l: Linea) => {
	const out: Palabra[][] = [];
	let cur: Palabra[] = [];
	for (const p of l.palabras) {
		cur.push(p);
		if (/[.;]$/.test(p.texto) || (/[,:]$/.test(p.texto) && cur.length >= 3)) {
			out.push(cur);
			cur = [];
		}
	}
	if (cur.length) out.push(cur);
	// los trozos largos se parten a la mitad, para no dejar una palabra sola
	return out.flatMap((g) => (g.length > 7 ? [g.slice(0, Math.ceil(g.length / 2)), g.slice(Math.ceil(g.length / 2))] : [g]));
};

const Subtitulo: React.FC<{t: number}> = ({t}) => {
	const l = LINEAS.find((x) => t >= x.ini - 0.1 && t <= x.fin + 0.35);
	if (!l) return null;
	const grupos = trozos(l);
	const g = [...grupos].reverse().find((x) => t >= x[0].t - 0.1) ?? grupos[0];
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 1690, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{fontFamily: FUENTE, fontSize: 60, fontWeight: 800, lineHeight: 1.18, textAlign: 'center', color: PAPEL, textShadow: '0 3px 0 rgba(0,0,0,.45)'}}>
				{g.map((p, i) => (
					<span key={i} style={{color: t >= p.t && t <= p.fin + 0.05 ? AMBAR : PAPEL}}>
						{p.texto}
						{i < g.length - 1 ? ' ' : ''}
					</span>
				))}
			</div>
		</div>
	);
};

const Rotulo: React.FC<{t: number}> = ({t}) => {
	const e = enEscena(t);
	const titulo = e ? TITULOS[e.linea.id] : '';
	const entra = Math.min(1, Math.max(0, (t - 0.3) / 0.4));
	const coment = e?.linea.id === 'comentario';
	return (
		<div style={{position: 'absolute', left: 72, right: 72, top: 260, fontFamily: FUENTE, opacity: entra}}>
			<div style={{display: 'inline-block', padding: '8px 18px', background: coment ? '#c4452f' : AMBAR, color: '#1d1611', fontSize: 34, fontWeight: 900, letterSpacing: 6}}>
				{coment ? 'COMENTARIO' : 'LA LETRA CHIQUITA'}
			</div>
			<div style={{marginTop: 18, fontSize: 74, fontWeight: 900, lineHeight: 1.05, color: PAPEL, minHeight: 80}}>{coment ? 'Opinión del programa' : titulo}</div>
		</div>
	);
};

const Pantalla: React.FC<{t: number}> = ({t}) => {
	const e = enEscena(t);
	const coment = e?.linea.id === 'comentario';
	const entra = Math.min(1, Math.max(0, (t - 0.2) / 0.35));
	return (
		<div style={{position: 'absolute', left: 600, top: 360, width: 440, height: 590, opacity: entra, transform: `translateY(${(1 - entra) * 30}px)`}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(180deg,#123446,#0a1f2c)', border: `4px solid ${AMBAR}`, boxShadow: '0 20px 40px rgba(0,0,0,.45)', overflow: 'hidden'}}>
				<svg width={440} height={440} viewBox="-400 -800 800 800" style={{position: 'absolute', left: 0, top: 0}}>
					<Objeto t={t} />
				</svg>
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: '#0a1a24', padding: '16px 22px', fontFamily: FUENTE, opacity: e?.linea.id === 'cierre' ? 0 : 1}}>
					<div style={{fontSize: 24, fontWeight: 900, letterSpacing: 5, color: coment ? '#e0644c' : AMBAR}}>{coment ? 'COMENTARIO' : 'LA LETRA CHIQUITA'}</div>
					<div style={{marginTop: 6, fontSize: 40, fontWeight: 900, lineHeight: 1.05, color: PAPEL}}>{coment ? 'Opinión del programa' : e ? TITULOS[e.linea.id] : ''}</div>
				</div>
			</div>
		</div>
	);
};

const RomboHablando: React.FC<{t: number; f: number}> = ({t, f}) => {
	const {width, height} = useVideoConfig();
	const s = bocaPalabras(t);
	const dx = (azar(f * 3 + 1) - 0.5) * 0.012;
	const dy = (azar(f * 3 + 2) - 0.5) * 0.01;
	const giro = (azar(f * 3 + 3) - 0.5) * 0.014 + Math.sin(t * 1.3) * 0.01;
	// mira la pantalla cuando aparece un objeto nuevo
	let mira = 0;
	for (const l of LINEAS.slice(1)) mira = Math.max(mira, k(t, [[l.ini - 0.35, 0], [l.ini - 0.05, 1], [l.ini + 0.5, 1], [l.ini + 0.9, 0]]));
	return (
		<AbsoluteFill style={{clipPath: 'path("M 0 0 H 1080 V 1530 Q 540 1496 0 1526 Z")', filter: 'drop-shadow(0 26px 30px rgba(2, 12, 20, 0.5))'}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: true, alpha: true}} camera={{fov: 30, near: 0.1, far: 30}}>
				<Camara />
				<Luces />
				<group position={[-0.36 + dx, dy, 0]} rotation={[s * 0.02, 0.1 + mira * 0.28, giro]} scale={0.84}>
					<Rombo boca={s * 0.5} cabeceo={s * 0.35} />
				</group>
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

const Noticia: React.FC<{conPresentador: boolean}> = ({conPresentador}) => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const f = enDos(frame);
	return (
		<AbsoluteFill style={{background: '#0e293d'}}>
			<Audio src={staticFile('prueba-letra-chiquita/mezcla.wav')} />
			<FramePez acabado="suavizada" prefijo="letra-" marca={false}>
				<g />
			</FramePez>
			{conPresentador ? (
				<>
					<RomboHablando t={f / FPS} f={f} />
					<Pantalla t={t} />
				</>
			) : (
				<>
					<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
						<g transform="translate(540 1512) scale(1.15)">
							<Objeto t={t} />
						</g>
					</svg>
					<Rotulo t={t} />
				</>
			)}
			<Subtitulo t={t} />
		</AbsoluteFill>
	);
};

const Sin: React.FC = () => <Noticia conPresentador={false} />;
const Con: React.FC = () => <Noticia conPresentador />;
const duracion = Math.ceil(tiempos.total * FPS);

export const RootLetraChiquita: React.FC = () => (
	<>
		<Composition id="LetraChiquitaSin" component={Sin} width={1080} height={1920} fps={FPS} durationInFrames={duracion} />
		<Composition id="LetraChiquitaRombo" component={Con} width={1080} height={1920} fps={FPS} durationInFrames={duracion} />
	</>
);
