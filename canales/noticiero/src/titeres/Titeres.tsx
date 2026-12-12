import React from 'react';
import {AbsoluteFill, Composition, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FramePez} from '../pruebas-pez/FramePez';
import {catalogo} from '../propuestas-personajes/catalogo';
import {azar, enDos, habla} from '../presentadores/anim';

// Títeres de foto: la imagen del personaje casi quieta; solo se mueve la mandíbula (recortada de la misma imagen)
// y el muñeco tiembla un poco, como marioneta sostenida a mano. Coordenadas en píxeles de la imagen (1086 x 1448).
type Mandibula =
	| {modo: 'baja'; poligono: string; cavidad: string; cierra: number; abre: number}
	| {modo: 'gira'; poligono: string; cavidad: string; pivote: [number, number]; cierra: number; abre: number};

const BOCAS: Record<string, Mandibula> = {
	sapo: {
		modo: 'baja',
		poligono: '120,530 250,485 400,460 550,452 700,438 850,410 905,420 905,620 800,700 600,760 400,760 220,700 120,620',
		cavidad: '#3a1a14',
		cierra: 0,
		abre: 38,
	},
	paloma: {
		modo: 'gira',
		poligono: '395,505 500,508 600,500 668,488 662,522 620,548 500,558 395,562',
		cavidad: '#2a1c22',
		pivote: [400, 512],
		cierra: -2,
		abre: 13,
	},
	cucaracha: {
		modo: 'baja',
		poligono: '330,610 450,625 560,632 660,615 730,585 795,578 805,700 700,765 500,785 330,745 298,680',
		cavidad: '#2a1418',
		cierra: -32,
		abre: 40,
	},
	radio: {
		modo: 'baja',
		poligono: '180,760 500,756 800,735 805,955 300,958 262,880 180,880',
		cavidad: '#120d0b',
		cierra: -22,
		abre: 34,
	},
	cangrejo: {
		modo: 'baja',
		poligono: '120,690 300,700 500,705 700,690 830,660 900,650 922,730 800,782 500,802 250,792 120,760',
		cavidad: '#1a1214',
		cierra: -38,
		abre: 42,
	},
	camaleon: {
		modo: 'baja',
		poligono: '330,505 500,490 650,478 800,462 910,440 932,520 850,582 650,612 450,612 330,582',
		cavidad: '#2a2018',
		cierra: 0,
		abre: 32,
	},
	murcielago: {
		modo: 'baja',
		poligono: '380,640 500,665 650,668 780,630 842,600 852,700 700,742 500,748 380,702',
		cavidad: '#3a1418',
		cierra: -24,
		abre: 34,
	},
	tamal: {
		modo: 'baja',
		poligono: '330,640 450,648 560,650 680,640 780,618 802,700 650,722 450,727 320,702',
		cavidad: '#2a1512',
		cierra: -28,
		abre: 38,
	},
	guante: {
		modo: 'baja',
		poligono: '100,755 250,785 400,795 550,780 650,740 722,700 762,760 650,852 450,882 250,872 100,822',
		cavidad: '#160c0d',
		cierra: -38,
		abre: 42,
	},
	robot: {
		modo: 'gira',
		poligono: '125,545 450,530 760,510 782,540 762,642 230,692 128,652',
		cavidad: '#15181d',
		pivote: [100, 525],
		cierra: -2,
		abre: 6,
	},
};

const ESCALA = 700 / 1086;

export const TitereFoto: React.FC<{imagen: string; boca: Mandibula; id: string; tramos: [number, number][]}> = ({
	imagen,
	boca,
	id,
	tramos,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const f = enDos(frame);
	const t = f / fps;
	const s = habla(t, tramos);
	const hablando = tramos.some(([a, b]) => t >= a && t <= b);
	const valor = hablando ? boca.cierra + (boca.abre - boca.cierra) * s : 0;

	// temblor de títere: pequeño, a 15 cuadros por segundo, y un cabeceo con cada sílaba
	const dx = (azar(f * 3 + 1) - 0.5) * 5;
	const dy = (azar(f * 3 + 2) - 0.5) * 4 - s * 7;
	const giro = (azar(f * 3 + 3) - 0.5) * 0.9 + Math.sin(t * 1.3) * 0.4;
	const respira = 1 + Math.sin(t * 2.2) * 0.004;
	const href = staticFile(imagen);
	const clip = 'boca-' + id;
	const mueve = boca.modo === 'baja' ? `translate(0 ${valor})` : `rotate(${valor} ${boca.pivote[0]} ${boca.pivote[1]})`;

	return (
		<g transform={`translate(-350 -550) scale(${ESCALA})`}>
			<defs>
				<clipPath id={clip}>
					<polygon points={boca.poligono} />
				</clipPath>
			</defs>
			<g transform={`translate(${dx} ${dy}) rotate(${giro} 543 1448) scale(1 ${respira})`} style={{transformOrigin: '543px 1448px'}}>
				<image href={href} width={1086} height={1448} />
				{valor > 0 ? <polygon points={boca.poligono} fill={boca.cavidad} /> : null}
				<g transform={mueve}>
					<g clipPath={`url(#${clip})`}>
						<image href={href} width={1086} height={1448} />
					</g>
				</g>
			</g>
		</g>
	);
};

const SEG = 120;
const FRASES: [number, number][][] = [
	[[0.3, 1.6], [2.0, 3.6]],
	[[0.2, 2.1], [2.5, 3.6]],
];

const Ficha: React.FC<{i: number}> = ({i}) => {
	const p = catalogo[i];
	const frame = useCurrentFrame();
	const entra = interpolate(frame, [4, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: '#0e293d', fontFamily: '"Segoe UI", Arial, sans-serif'}}>
			<FramePez acabado="suavizada" prefijo={'titere-' + p.id + '-'}>
				<g filter={`url(#titere-${p.id}-sombra)`}>
					<TitereFoto imagen={p.imagen} boca={BOCAS[p.id]} id={p.id} tramos={FRASES[i % 2]} />
				</g>
			</FramePez>
			<Img src={staticFile(p.imagen)} style={{position: 'absolute', width: 1, height: 1, opacity: 0}} />
			<div style={{position: 'absolute', left: 64, right: 64, top: 1690, opacity: entra, color: '#f3e7d2'}}>
				<div style={{fontSize: 32, fontWeight: 800, letterSpacing: 5, color: '#d9a46a'}}>
					{String(p.numero).padStart(2, '0')} DE 10
				</div>
				<div style={{fontSize: 68, fontWeight: 900, lineHeight: 1.1}}>{p.nombre}</div>
				<div style={{fontSize: 38, opacity: 0.85}}>«{p.gesto}»</div>
			</div>
		</AbsoluteFill>
	);
};

const Casting: React.FC = () => (
	<AbsoluteFill style={{background: '#0e293d'}}>
		{catalogo.map((p, i) => (
			<Sequence key={p.id} from={i * SEG} durationInFrames={SEG}>
				<Ficha i={i} />
			</Sequence>
		))}
	</AbsoluteFill>
);

export const RootTiteres: React.FC = () => (
	<Composition id="CastingTiteres" component={Casting} width={1080} height={1920} fps={30} durationInFrames={SEG * catalogo.length} />
);
