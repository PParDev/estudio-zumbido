import React from 'react';
import {AbsoluteFill, Composition, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Escena} from './Set';
import {Grano} from './Grano';
import {Gela} from './Gela';
import {Garrafon} from './Garrafon';
import {enDos} from './anim';

// Casting de presentadores: los tres candidatos en el mismo set, 6 s cada uno, sin voz.
const SEG = 180;

type Candidato = {id: string; nombre: string; frase: string; plato?: boolean; C: React.FC<{t: number}>};
const CANDIDATOS: Candidato[] = [
	{id: 'Grano', nombre: 'GRANO', frase: 'El elote del noticiero', C: Grano},
	{id: 'Gela', nombre: 'GELA', frase: 'La gelatina de mosaico', plato: true, C: Gela},
	{id: 'Garrafon', nombre: 'DON GARRAFÓN', frase: 'El que no se traga nada', C: Garrafon},
];

const Actor: React.FC<{C: React.FC<{t: number}>}> = ({C}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return <C t={enDos(frame) / fps} />;
};

const Rotulo: React.FC<{i: number; nombre: string; frase: string}> = ({i, nombre, frase}) => {
	const frame = useCurrentFrame();
	const entra = interpolate(frame, [6, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{fontFamily: '"Segoe UI", Arial, sans-serif', color: '#fff8ec'}}>
			<div style={{position: 'absolute', left: 64, top: 120, display: 'flex', gap: 18, alignItems: 'center'}}>
				<div style={{background: '#e9a93a', color: '#1b3a44', fontWeight: 900, fontSize: 40, padding: '10px 22px', borderRadius: 16}}>
					AL GRANO
				</div>
				<div style={{fontSize: 34, fontWeight: 700, letterSpacing: 4, opacity: 0.85}}>CASTING</div>
			</div>
			<div
				style={{
					position: 'absolute',
					left: 64,
					right: 64,
					top: 1430,
					opacity: entra,
					transform: `translateY(${(1 - entra) * 30}px)`,
				}}
			>
				<div style={{fontSize: 36, fontWeight: 800, letterSpacing: 5, color: '#e9a93a'}}>CANDIDATO {i + 1} DE 3</div>
				<div style={{fontSize: 104, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2, textShadow: '0 6px 20px #0008'}}>{nombre}</div>
				<div style={{fontSize: 50, fontWeight: 600, opacity: 0.92, textShadow: '0 4px 14px #0008'}}>{frase}</div>
			</div>
		</AbsoluteFill>
	);
};

const Ficha: React.FC<{c: Candidato; i: number}> = ({c, i}) => (
	<AbsoluteFill style={{background: '#0f2a31'}}>
		<Escena plato={c.plato}>
			<Actor C={c.C} />
		</Escena>
		<Rotulo i={i} nombre={c.nombre} frase={c.frase} />
	</AbsoluteFill>
);

const Casting: React.FC = () => (
	<AbsoluteFill style={{background: '#0f2a31'}}>
		{CANDIDATOS.map((c, i) => (
			<Sequence key={c.id} from={i * SEG} durationInFrames={SEG}>
				<Ficha c={c} i={i} />
			</Sequence>
		))}
	</AbsoluteFill>
);

export const RootPresentadores: React.FC = () => (
	<>
		<Composition id="CastingPresentadores" component={Casting} width={1080} height={1920} fps={30} durationInFrames={SEG * 3} />
		{CANDIDATOS.map((c, i) => (
			<Composition
				key={c.id}
				id={'Casting' + c.id}
				component={() => <Ficha c={c} i={i} />}
				width={1080}
				height={1920}
				fps={30}
				durationInFrames={SEG}
			/>
		))}
	</>
);
