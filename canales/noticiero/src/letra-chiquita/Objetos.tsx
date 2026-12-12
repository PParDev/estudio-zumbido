import React from 'react';
import {k, rebote} from '../presentadores/anim';

// Objetos de la prueba "la letra chiquita", en SVG. Cada uno se dibuja en una caja de 760 x 760 con el centro abajo
// en (0, 0): así se apoya en el escritorio o se mete en la pantalla del presentador. Sin precios, tiendas ni
// documentos reales: solo signos genéricos.
export const PAPEL = '#efe6d2';
export const TINTA = '#2a2420';
export const AMBAR = '#d99a3a';
export const VERDE = '#3f7a5a';
export const ROJO = '#c4452f';
const FUENTE = '"Segoe UI", Arial, sans-serif';

type P = {t: number; dur: number}; // t: segundos desde que entra el objeto; dur: lo que dura su línea

export const Sombra: React.FC<{rx?: number}> = ({rx = 280}) => <ellipse cx={0} cy={-4} rx={rx} ry={22} fill="#050d12" opacity={0.35} />;

export const Lupa: React.FC<{x: number; y: number; r?: number; children?: React.ReactNode}> = ({x, y, r = 130, children}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d={`M ${r * 0.7} ${r * 0.7} L ${r * 1.55} ${r * 1.55}`} stroke="#5a3a22" strokeWidth={r * 0.28} strokeLinecap="round" />
		<circle r={r} fill={PAPEL} />
		{children}
		<circle r={r} fill="#bfe3ee" opacity={0.12} />
		<path d={`M ${-r * 0.55} ${-r * 0.5} A ${r * 0.75} ${r * 0.75} 0 0 1 ${-r * 0.05} ${-r * 0.75}`} stroke="#fff" strokeWidth={r * 0.08} opacity={0.6} fill="none" strokeLinecap="round" />
		<circle r={r} fill="none" stroke="#33302c" strokeWidth={r * 0.14} />
	</g>
);

const Oferta: React.FC<P> = ({t}) => {
	const x = k(t, [
		[0.3, -170],
		[1.6, 150],
		[2.4, 150],
	]);
	return (
		<g>
			<Sombra />
			<g transform="rotate(-3 0 -340)">
				<rect x={-300} y={-640} width={600} height={580} rx={18} fill={PAPEL} />
				<text x={0} y={-430} textAnchor="middle" fontFamily={FUENTE} fontSize={128} fontWeight={900} fill={ROJO}>
					OFERTA
				</text>
				<text x={0} y={-340} textAnchor="middle" fontFamily={FUENTE} fontSize={64} fontWeight={700} fill={TINTA}>
					¡solo hoy!
				</text>
				{[0, 1, 2, 3].map((i) => (
					<rect key={i} x={-230} y={-200 + i * 18} width={i === 3 ? 260 : 460} height={7} rx={3} fill="#9a9080" />
				))}
			</g>
			<Lupa x={x} y={-160} r={125}>
				<text y={-6} textAnchor="middle" fontFamily={FUENTE} fontSize={42} fontWeight={800} fill={TINTA}>
					letra
				</text>
				<text y={40} textAnchor="middle" fontFamily={FUENTE} fontSize={42} fontWeight={800} fill={TINTA}>
					chiquita
				</text>
			</Lupa>
		</g>
	);
};

const Fuente: React.FC<P> = () => (
	<g>
		<Sombra rx={260} />
		<g transform="rotate(2 0 -320)">
			<rect x={-290} y={-560} width={580} height={480} rx={20} fill={PAPEL} />
			<rect x={-290} y={-560} width={580} height={90} rx={20} fill={VERDE} />
			<rect x={-290} y={-490} width={580} height={20} fill={VERDE} />
			<text x={0} y={-500} textAnchor="middle" fontFamily={FUENTE} fontSize={40} fontWeight={800} letterSpacing={10} fill={PAPEL}>
				FUENTE
			</text>
			<text x={0} y={-350} textAnchor="middle" fontFamily={FUENTE} fontSize={104} fontWeight={900} fill={TINTA}>
				Profeco
			</text>
			<text x={0} y={-262} textAnchor="middle" fontFamily={FUENTE} fontSize={42} fill={TINTA} opacity={0.8}>
				comunicado del
			</text>
			<text x={0} y={-190} textAnchor="middle" fontFamily={FUENTE} fontSize={56} fontWeight={800} fill={TINTA}>
				26 / 11 / 2026
			</text>
			<path d="M -200 -590 v 90 a 26 26 0 0 0 52 0 v -110 a 16 16 0 0 0 -32 0 v 100" stroke="#8a8f94" strokeWidth={9} fill="none" strokeLinecap="round" />
		</g>
	</g>
);

const Etiqueta: React.FC<{texto: string; color: string}> = ({texto, color}) => (
	<g>
		<path d="M -80 0 H 80 V -120 L 0 -170 L -80 -120 Z" fill={color} />
		<circle cx={0} cy={-128} r={12} fill={PAPEL} />
		<text x={0} y={-36} textAnchor="middle" fontFamily={FUENTE} fontSize={58} fontWeight={900} fill={PAPEL}>
			{texto}
		</text>
	</g>
);

const Balanza: React.FC<P> = ({t}) => {
	const a = k(t, [
		[0, 0],
		[0.5, -0.16],
		[1.0, 0.12],
		[1.5, -0.04],
		[2.0, 0.07],
	]);
	const L = 290;
	const ex = Math.cos(a) * L;
	const ey = Math.sin(a) * L;
	const plato = (x: number, y: number, texto: string, color: string) => (
		<g transform={`translate(${x} ${y})`}>
			<path d="M 0 0 L -120 150 M 0 0 L 120 150" stroke="#6b5d4c" strokeWidth={5} />
			<path d="M -140 150 H 140 Q 120 190 0 192 Q -120 190 -140 150 Z" fill="#a98a5c" />
			<g transform="translate(0 150)">
				<Etiqueta texto={texto} color={color} />
			</g>
		</g>
	);
	return (
		<g>
			<Sombra />
			<ellipse cx={0} cy={-20} rx={170} ry={30} fill="#6e5a43" />
			<rect x={-16} y={-600} width={32} height={590} rx={10} fill="#8a7152" />
			<g transform="translate(0 -600)">
				{plato(-ex, -ey, '$$$', ROJO)}
				{plato(ex, ey, '$$', VERDE)}
				<rect x={-L - 10} y={-10} width={2 * L + 20} height={20} rx={10} fill="#5e4a35" transform={`rotate(${(a * 180) / Math.PI})`} />
				<circle r={26} fill={AMBAR} />
			</g>
		</g>
	);
};

const Ticket: React.FC<P> = ({t, dur}) => {
	const fila = (i: number) => Math.min(1, Math.max(0, (t - 0.25 - i * 0.45) / 0.25));
	const circulo = Math.min(1, Math.max(0, (t - dur * 0.55) / 0.6));
	const renglon = (i: number, izq: string, der: string, y: number, peso = 600) => (
		<g opacity={fila(i)}>
			<text x={-170} y={y} fontFamily={'Consolas, monospace'} fontSize={44} fontWeight={peso} fill={TINTA}>
				{izq}
			</text>
			<text x={170} y={y} textAnchor="end" fontFamily={'Consolas, monospace'} fontSize={44} fontWeight={peso} fill={TINTA}>
				{der}
			</text>
		</g>
	);
	let borde = 'M -220 -720 H 220 V -70';
	for (let i = 0; i < 11; i++) borde += ` L ${220 - i * 40 - 20} -50 L ${220 - (i + 1) * 40} -70`;
	borde += ' Z';
	return (
		<g>
			<Sombra rx={230} />
			<g transform="rotate(-2 0 -380)">
				<path d={borde} fill="#f6f1e6" />
				<g transform="translate(0 -610)" stroke={TINTA} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
					<path d="M -70 -40 H -40 L -10 30 H 60 L 80 -20 H -25" />
					<circle cx={0} cy={58} r={9} fill={TINTA} />
					<circle cx={50} cy={58} r={9} fill={TINTA} />
				</g>
				{renglon(0, 'producto', '$', -460)}
				{renglon(1, 'envío', '$', -380)}
				<path d="M -170 -330 H 170" stroke={TINTA} strokeWidth={4} strokeDasharray="12 10" opacity={fila(2)} />
				{renglon(2, 'TOTAL', '$$', -250, 900)}
				<ellipse
					cx={0}
					cy={-264}
					rx={215}
					ry={64}
					fill="none"
					stroke={ROJO}
					strokeWidth={10}
					pathLength={1}
					strokeDasharray="1 1"
					strokeDashoffset={1 - circulo}
					transform="rotate(-4 0 -264)"
				/>
			</g>
		</g>
	);
};

const Caja: React.FC<P> = ({t}) => {
	const flecha = Math.min(1, Math.max(0, (t - 0.3) / 0.8));
	return (
		<g>
			<Sombra rx={270} />
			<path d="M -230 -400 L -150 -470 H 290 L 210 -400 Z" fill="#cfa16a" />
			<path d="M 210 -400 L 290 -470 V -110 L 210 -40 Z" fill="#8f6a3e" />
			<rect x={-230} y={-400} width={440} height={360} fill="#b98a55" />
			<rect x={-45} y={-400} width={70} height={360} fill="#d9c08a" opacity={0.7} />
			<rect x={-170} y={-260} width={320} height={110} rx={10} fill={PAPEL} />
			<text x={-10} y={-190} textAnchor="middle" fontFamily={FUENTE} fontSize={46} fontWeight={800} fill={TINTA}>
				devolución
			</text>
			<path
				d="M 250 -520 C 250 -720 -250 -720 -250 -540"
				stroke={VERDE}
				strokeWidth={30}
				fill="none"
				strokeLinecap="round"
				pathLength={1}
				strokeDasharray="1 1"
				strokeDashoffset={1 - flecha}
			/>
			<path d="M -310 -580 L -250 -500 L -190 -580 Z" fill={VERDE} opacity={flecha > 0.95 ? 1 : 0} />
		</g>
	);
};

const Corre: React.FC<P> = ({t, dur}) => {
	const crece = Math.min(1, Math.max(0, (t - dur * 0.62) / 0.5));
	const tiembla = Math.sin(t * 47) * 2.2 + rebote(t, 0.1, 6, 3, 3);
	return (
		<g>
			<Sombra />
			<g transform={`rotate(${tiembla} 0 -520)`}>
				<path d="M -320 -700 L 320 -680 L 300 -380 L -300 -360 Z" fill={ROJO} />
				<text x={0} y={-475} textAnchor="middle" fontFamily={FUENTE} fontSize={150} fontWeight={900} fill={PAPEL}>
					¡CORRE!
				</text>
			</g>
			<g transform="translate(0 -170)">
				<rect x={-200} y={-80} width={400} height={150} rx={12} fill={PAPEL} transform="rotate(3)" />
				<text x={0} y={22} textAnchor="middle" fontFamily={FUENTE} fontSize={26 + crece * 58} fontWeight={700} fill={VERDE} transform="rotate(3)">
					calma
				</text>
			</g>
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
			fuente en la descripción
		</text>
	</g>
);

export const OBJETOS: Record<string, React.FC<P>> = {
	abre: Oferta,
	fuente: Fuente,
	uno: Balanza,
	dos: Ticket,
	tres: Caja,
	comentario: Corre,
	cierre: Cierre,
};

export const TITULOS: Record<string, string> = {
	abre: 'del Cyber Monday',
	fuente: 'Lo que recomendó Profeco',
	uno: '1 · Compara precios',
	dos: '2 · El total con envío',
	tres: '3 · La devolución',
	comentario: 'Comentario',
	cierre: '',
};
