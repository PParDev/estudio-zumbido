import React from 'react';
import {k, rebote} from '../presentadores/anim';
import {AMBAR, Lupa, PAPEL, ROJO, Sombra, TINTA, VERDE} from '../letra-chiquita/Objetos';

// Objetos de "la letra chiquita del aguinaldo", en SVG, en una caja de 760 x 760 con el centro abajo en (0, 0).
// Ilustraciones: sin montos, recibos ni documentos reales.
export {AMBAR, PAPEL};
const FUENTE = '"Segoe UI", Arial, sans-serif';
type P = {t: number; dur: number};
const avance = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

const Sobre: React.FC<P> = ({t}) => {
	const x = k(t, [
		[0.25, -170],
		[1.5, 150],
	]);
	return (
		<g>
			<Sombra />
			<g transform="rotate(-3 0 -340)">
				<rect x={-310} y={-580} width={620} height={500} rx={14} fill="#d8b47a" />
				<path d="M -310 -580 L 0 -360 L 310 -580" stroke="#b48d55" strokeWidth={8} fill="none" />
				<rect x={-200} y={-330} width={400} height={110} rx={10} fill={PAPEL} />
				<text x={0} y={-252} textAnchor="middle" fontFamily={FUENTE} fontSize={72} fontWeight={900} fill={TINTA}>
					AGUINALDO
				</text>
				{[0, 1, 2].map((i) => (
					<rect key={i} x={-230} y={-180 + i * 18} width={i === 2 ? 240 : 460} height={7} rx={3} fill="#9a7a4a" />
				))}
			</g>
			<Lupa x={x} y={-150} r={120}>
				<text y={-6} textAnchor="middle" fontFamily={FUENTE} fontSize={40} fontWeight={800} fill={TINTA}>
					letra
				</text>
				<text y={38} textAnchor="middle" fontFamily={FUENTE} fontSize={40} fontWeight={800} fill={TINTA}>
					chiquita
				</text>
			</Lupa>
		</g>
	);
};

const Libro: React.FC<{x: number; y: number; ancho?: number; alto?: number; lineas: string[]; tam?: number}> = ({x, y, ancho = 290, alto = 480, lineas, tam = 42}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={0} y={-alto} width={ancho} height={alto} rx={12} fill="#2f5e48" />
		<rect x={0} y={-alto} width={26} height={alto} rx={8} fill="#244a39" />
		<rect x={44} y={-alto + 40} width={ancho - 74} height={alto - 80} fill="none" stroke="#d9c58a" strokeWidth={4} />
		{lineas.map((l, i) => (
			<text key={i} x={ancho / 2 + 13} y={-alto + 150 + i * (tam + 12)} textAnchor="middle" fontFamily={FUENTE} fontSize={tam} fontWeight={900} fill="#efe0b0">
				{l}
			</text>
		))}
	</g>
);

const Ley: React.FC<P> = ({t, dur}) => {
	const cal = avance(t, dur * 0.45, dur * 0.45 + 0.3);
	const circ = avance(t, dur * 0.7, dur * 0.7 + 0.5);
	return (
		<g>
			<Sombra rx={330} />
			<g transform="rotate(-4 -190 -60)">
				<path d="M -150 -560 V -650 L -125 -630 L -100 -650 V -560 Z" fill={ROJO} />
				<Libro x={-340} y={-60} lineas={['LEY', 'FEDERAL', 'DEL', 'TRABAJO']} />
				<rect x={-292} y={-140} width={190} height={50} rx={8} fill={PAPEL} />
				<text x={-197} y={-103} textAnchor="middle" fontFamily={FUENTE} fontSize={32} fontWeight={800} fill={TINTA}>
					Art. 87
				</text>
			</g>
			<g transform={`translate(180 -60) scale(${cal}) translate(-180 60)`}>
				<rect x={30} y={-470} width={300} height={410} rx={16} fill={PAPEL} />
				<rect x={30} y={-470} width={300} height={100} rx={16} fill={ROJO} />
				<rect x={30} y={-390} width={300} height={20} fill={ROJO} />
				<text x={180} y={-398} textAnchor="middle" fontFamily={FUENTE} fontSize={58} fontWeight={900} letterSpacing={6} fill={PAPEL}>
					DIC
				</text>
				<text x={180} y={-110} textAnchor="middle" fontFamily={FUENTE} fontSize={190} fontWeight={900} fill={TINTA}>
					20
				</text>
				<text x={180} y={-322} textAnchor="middle" fontFamily={FUENTE} fontSize={38} fontWeight={700} fill={TINTA} opacity={0.75}>
					antes del
				</text>
				<ellipse cx={180} cy={-178} rx={128} ry={96} fill="none" stroke={ROJO} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circ} transform="rotate(-6 180 -178)" />
			</g>
		</g>
	);
};

const Monto: React.FC<P> = ({t, dur}) => {
	const sello = avance(t, dur * 0.72, dur * 0.72 + 0.2);
	return (
		<g>
			<Sombra rx={300} />
			<rect x={-300} y={-560} width={600} height={500} rx={18} fill={PAPEL} />
			<text x={0} y={-470} textAnchor="middle" fontFamily={FUENTE} fontSize={54} fontWeight={900} fill={TINTA}>
				15 días de salario
			</text>
			{Array.from({length: 15}, (_, i) => {
				const lleno = avance(t, 0.2 + i * 0.1, 0.3 + i * 0.1);
				const x = -253 + (i % 5) * 104;
				const y = -420 + Math.floor(i / 5) * 104;
				return (
					<g key={i}>
						<rect x={x} y={y} width={90} height={90} rx={10} fill="none" stroke="#b9ac92" strokeWidth={4} />
						<rect x={x + 45 - 45 * lleno} y={y + 45 - 45 * lleno} width={90 * lleno} height={90 * lleno} rx={10} fill={AMBAR} />
						<text x={x + 45} y={y + 60} textAnchor="middle" fontFamily={FUENTE} fontSize={40} fontWeight={800} fill={TINTA} opacity={lleno}>
							{i + 1}
						</text>
					</g>
				);
			})}
			<g opacity={sello} transform={`translate(190 -560) rotate(12) scale(${1.6 - 0.6 * sello})`}>
				<rect x={-130} y={-50} width={260} height={100} rx={10} fill="none" stroke={ROJO} strokeWidth={9} />
				<text x={0} y={22} textAnchor="middle" fontFamily={FUENTE} fontSize={64} fontWeight={900} letterSpacing={4} fill={ROJO}>
					MÍNIMO
				</text>
			</g>
		</g>
	);
};

const Detalle: React.FC<P> = ({t}) => {
	const x = k(t, [
		[0.2, -150],
		[1.2, 60],
	]);
	return (
		<g>
			<Sombra rx={280} />
			<g transform="rotate(2 0 -360)">
				<rect x={-280} y={-690} width={560} height={630} rx={10} fill="#f6f1e6" />
				<text x={-220} y={-600} fontFamily={FUENTE} fontSize={56} fontWeight={900} fill={TINTA}>
					Artículo 87
				</text>
				{Array.from({length: 11}, (_, i) => (
					<rect key={i} x={-220} y={-540 + i * 38} width={i === 6 ? 300 : i % 4 === 3 ? 330 : 440} height={9} rx={4} fill={i === 6 ? AMBAR : '#a9a090'} />
				))}
			</g>
			<Lupa x={x} y={-300} r={140}>
				<text y={-6} textAnchor="middle" fontFamily={FUENTE} fontSize={46} fontWeight={800} fill={TINTA}>
					laborando
				</text>
				<text y={44} textAnchor="middle" fontFamily={FUENTE} fontSize={46} fontWeight={800} fill={ROJO}>
					o no
				</text>
			</Lupa>
		</g>
	);
};

const MESES = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const Proporcional: React.FC<P> = ({t}) => {
	const meses = 7 * avance(t, 0.25, 1.6);
	const a = (meses / 12) * Math.PI * 2;
	const r = 170;
	const rebanada =
		meses <= 0.01 ? '' : `M 0 0 L 0 ${-r} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${Math.sin(a) * r} ${-Math.cos(a) * r} Z`;
	return (
		<g>
			<Sombra rx={330} />
			<g transform="translate(0 -440)">
				<circle r={r} fill="none" stroke={PAPEL} strokeWidth={6} strokeDasharray="18 14" opacity={0.7} />
				<path d={rebanada} fill={AMBAR} stroke={PAPEL} strokeWidth={6} />
			</g>
			<g transform="translate(-333 -170)">
				{MESES.map((m, i) => {
					const lleno = Math.min(1, Math.max(0, meses - i));
					return (
						<g key={i} transform={`translate(${i * 56} 0)`}>
							<rect width={50} height={90} rx={8} fill="#1b3a4a" stroke={PAPEL} strokeWidth={3} />
							<rect y={90 - 90 * lleno} width={50} height={90 * lleno} rx={8} fill={AMBAR} />
							<text x={25} y={130} textAnchor="middle" fontFamily={FUENTE} fontSize={30} fontWeight={800} fill={PAPEL}>
								{m}
							</text>
						</g>
					);
				})}
			</g>
		</g>
	);
};

const Caja: React.FC<P> = ({t, dur}) => {
	const palomita = avance(t, dur * 0.6, dur * 0.6 + 0.35);
	return (
		<g>
			<Sombra rx={270} />
			{/* planta y papeles asomando */}
			<path d="M -120 -420 Q -150 -560 -200 -600 M -110 -420 Q -100 -580 -60 -630 M -100 -420 Q -40 -540 0 -560" stroke="#4f8a5c" strokeWidth={22} fill="none" strokeLinecap="round" />
			<rect x={-160} y={-440} width={100} height={60} rx={8} fill="#a8553a" />
			<rect x={20} y={-520} width={150} height={190} fill="#f6f1e6" transform="rotate(8 95 -425)" />
			<rect x={50} y={-540} width={150} height={190} fill="#e9e1cf" transform="rotate(-6 125 -445)" />
			<path d="M -230 -400 L -150 -470 H 290 L 210 -400 Z" fill="#cfa16a" />
			<path d="M 210 -400 L 290 -470 V -110 L 210 -40 Z" fill="#8f6a3e" />
			<rect x={-230} y={-400} width={440} height={360} fill="#b98a55" />
			<g transform={`translate(160 -170) scale(${palomita})`}>
				<circle r={120} fill={VERDE} />
				<path d="M -55 0 L -15 42 L 60 -45" stroke={PAPEL} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</g>
		</g>
	);
};

const Reloj: React.FC<P> = ({t, dur}) => {
	const arena = avance(t, 0.2, dur);
	const tope = -560;
	const medio = -320;
	const base = -80;
	return (
		<g>
			<Sombra rx={220} />
			<g transform={`rotate(${rebote(t, 0, 4, 2, 3)} 0 -320)`}>
				<rect x={-200} y={tope - 40} width={400} height={40} rx={10} fill="#6e4a2e" />
				<rect x={-200} y={base} width={400} height={40} rx={10} fill="#6e4a2e" />
				{/* arena arriba (se vacía) y abajo (se llena) */}
				<path d={`M ${-140 * (1 - arena) - 20 * arena} ${medio - 60 - 170 * (1 - arena)} H ${140 * (1 - arena) + 20 * arena} L 14 ${medio - 10} H -14 Z`} fill={AMBAR} opacity={arena < 0.98 ? 1 : 0} />
				<path d={`M -150 ${base} Q 0 ${base - 220 * arena - 10} 150 ${base} Z`} fill={AMBAR} />
				<path d={`M 0 ${medio} V ${base - 10}`} stroke={AMBAR} strokeWidth={6} opacity={arena < 0.98 ? 1 : 0} />
				<path d={`M -160 ${tope} H 160 C 160 ${tope + 150} 20 ${medio - 40} 20 ${medio} C 20 ${medio + 40} 160 ${base - 150} 160 ${base} H -160 C -160 ${base - 150} -20 ${medio + 40} -20 ${medio} C -20 ${medio - 40} -160 ${tope + 150} -160 ${tope} Z`} fill="#bfe3ee" opacity={0.25} stroke={PAPEL} strokeWidth={8} />
			</g>
			<g transform="translate(230 -420) rotate(8)">
				<rect x={-110} y={-55} width={220} height={110} rx={14} fill={PAPEL} />
				<text x={0} y={22} textAnchor="middle" fontFamily={FUENTE} fontSize={62} fontWeight={900} fill={TINTA}>
					1 año
				</text>
			</g>
		</g>
	);
};

const Derecho: React.FC<P> = ({t, dur}) => {
	const tacha = avance(t, dur * 0.3, dur * 0.3 + 0.35);
	const libro = avance(t, dur * 0.55, dur * 0.55 + 0.3);
	return (
		<g>
			<Sombra rx={330} />
			<g transform="translate(-170 0)">
				<rect x={-140} y={-300} width={280} height={240} fill={ROJO} />
				<rect x={-160} y={-360} width={320} height={70} fill="#a83822" />
				<rect x={-22} y={-360} width={44} height={300} fill={AMBAR} />
				<path d="M 0 -360 C -80 -460 -150 -400 0 -360 C 150 -400 80 -460 0 -360" stroke={AMBAR} strokeWidth={20} fill="none" />
				<path d="M -170 -460 L 170 -40 M 170 -460 L -170 -40" stroke={PAPEL} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tacha} />
			</g>
			<g transform={`translate(180 -60) scale(${libro}) translate(-180 60)`}>
				<Libro x={50} y={-60} ancho={260} alto={420} lineas={['LEY']} tam={84} />
			</g>
			<text x={-170} y={-505} textAnchor="middle" fontFamily={FUENTE} fontSize={46} fontWeight={800} fill={PAPEL} opacity={0.85}>
				regalo
			</text>
			<text x={180} y={-515} textAnchor="middle" fontFamily={FUENTE} fontSize={46} fontWeight={800} fill={AMBAR} opacity={libro}>
				derecho
			</text>
		</g>
	);
};

const Cierre: React.FC<P> = () => (
	<g transform="translate(0 -380)">
		<g transform="translate(-389 -95) scale(2.6)" fill="none" stroke="#ddd0af" strokeWidth={4} strokeLinecap="round">
			<path d="M 0 40 L 22 0 L 44 40 M 10 25 H 34" />
		</g>
		<text x={-250} y={-28} fontFamily={FUENTE} fontSize={104} fontWeight={800} letterSpacing={10} fill="#eee7d7">
			AL GRANO
		</text>
		<path d="M -300 30 H 300" stroke="#ca9271" strokeWidth={4} opacity={0.7} />
		<text x={0} y={110} textAnchor="middle" fontFamily={FUENTE} fontSize={44} fill="#eee7d7" opacity={0.85}>
			fuentes en la descripción
		</text>
	</g>
);

export const OBJETOS: Record<string, React.FC<P>> = {
	abre: Sobre,
	ley: Ley,
	monto: Monto,
	detalle: Detalle,
	proporcional: Proporcional,
	renuncia: Caja,
	reclamo: Reloj,
	comentario: Derecho,
	cierre: Cierre,
};

export const TITULOS: Record<string, string> = {
	abre: 'del aguinaldo',
	ley: 'Antes del 20 de diciembre',
	monto: '15 días de salario, mínimo',
	detalle: 'El detalle del artículo 87',
	proporcional: 'Parte proporcional',
	renuncia: 'Aunque ya no trabajes ahí',
	reclamo: 'Un año para reclamar',
	comentario: 'Comentario',
	cierre: '',
};
