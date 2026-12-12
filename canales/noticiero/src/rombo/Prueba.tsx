import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Composition, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FramePez} from '../pruebas-pez/FramePez';
import {azar, enDos, habla, rebote} from '../presentadores/anim';
import {Rombo} from './Rombo';

// Prueba de Rombo en el estudio del catálogo: fondo y escritorio en SVG, el calcetín en 3D encima, recortado en la
// orilla del escritorio. Solo boca, cabeceo y temblor de mano.
export const Camara: React.FC = () => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	camera.position.set(0, 1.12, 4.4);
	camera.lookAt(0, 1.0, 0);
	camera.updateProjectionMatrix();
	return null;
};

export const Luces: React.FC = () => (
	<>
		<hemisphereLight args={['#f3e6d2', '#16303c', 0.55]} />
		<directionalLight position={[3, 3.5, 4.5]} intensity={2.6} color="#ffe2bf" />
		<directionalLight position={[-3.5, 2, 3]} intensity={0.7} color="#bcd8f0" />
		<directionalLight position={[-2, 3, -3]} intensity={2.2} color="#9fcbe8" />
		<directionalLight position={[2.5, 1.5, -3]} intensity={1.0} color="#ffb070" />
	</>
);

export const RomboEnEstudio: React.FC<{tramos: [number, number][]}> = ({tramos}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const f = enDos(frame);
	const t = f / fps;
	const s = habla(t, tramos);
	const suspiro = rebote(t, 2.9, 0.04, 1.2, 2.5);
	const dx = (azar(f * 3 + 1) - 0.5) * 0.012;
	const dy = (azar(f * 3 + 2) - 0.5) * 0.01;
	const giro = (azar(f * 3 + 3) - 0.5) * 0.014 + Math.sin(t * 1.3) * 0.01;

	return (
		<AbsoluteFill>
			<FramePez acabado="suavizada" prefijo="rombo-">
				<g />
			</FramePez>
			<AbsoluteFill
				style={{
					clipPath: 'path("M 0 0 H 1080 V 1530 Q 540 1496 0 1526 Z")',
					filter: 'drop-shadow(0 26px 30px rgba(2, 12, 20, 0.5))',
				}}
			>
				<ThreeCanvas width={width} height={height} gl={{antialias: true, alpha: true}} camera={{fov: 30, near: 0.1, far: 30}}>
					<Camara />
					<Luces />
					<group position={[dx, dy - suspiro, 0]} rotation={[s * 0.03, Math.sin(t * 0.7) * 0.06, giro]} scale={[1, 1 + suspiro * 0.6, 1]}>
						<Rombo boca={s} cabeceo={s} />
					</group>
				</ThreeCanvas>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const Prueba: React.FC = () => {
	const frame = useCurrentFrame();
	const entra = interpolate(frame, [6, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: '#0e293d', fontFamily: '"Segoe UI", Arial, sans-serif'}}>
			<RomboEnEstudio
				tramos={[
					[0.3, 2.5],
					[3.4, 5.6],
				]}
			/>
			<div style={{position: 'absolute', left: 64, right: 64, top: 1690, opacity: entra, color: '#f3e7d2'}}>
				<div style={{fontSize: 32, fontWeight: 800, letterSpacing: 5, color: '#d9a46a'}}>PRESENTADOR</div>
				<div style={{fontSize: 76, fontWeight: 900, lineHeight: 1.1}}>Rombo</div>
				<div style={{fontSize: 40, opacity: 0.85}}>El calcetín sin par</div>
			</div>
		</AbsoluteFill>
	);
};

export const RootRombo: React.FC = () => (
	<Composition id="RomboPrueba" component={Prueba} width={1080} height={1920} fps={30} durationInFrames={180} />
);
