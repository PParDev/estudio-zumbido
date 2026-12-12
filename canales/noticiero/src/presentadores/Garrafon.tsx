import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Boca, Ojo, type Expresion} from './Cara';
import {azar, habla, k, limita, parpadeo, rebote} from './anim';

// DON GARRAFÓN: garrafón de agua de 20 litros, serio, de bigote canoso y tapa ladeada. Cuando algo no le
// cuadra le sube una burbuja: "glup".
const BASE_Y = 0.33;
const ESCALA = 1.15;
const NIVEL = 0.8; // nivel del agua (coordenadas del garrafón)

const exterior = [
	[0, 0],
	[0.38, 0],
	[0.42, 0.04],
	[0.43, 0.12],
	[0.43, 0.2],
	[0.415, 0.24],
	[0.43, 0.28],
	[0.432, 0.6],
	[0.43, 0.82],
	[0.405, 0.92],
	[0.33, 1.02],
	[0.21, 1.1],
	[0.135, 1.16],
	[0.12, 1.2],
	[0.12, 1.29],
];

const textura = () => {
	const c = document.createElement('canvas');
	c.width = 1024;
	c.height = 128;
	const g = c.getContext('2d')!;
	g.fillStyle = '#f7f9fb';
	g.fillRect(0, 0, 1024, 128);
	g.fillStyle = '#2b78c9';
	g.fillRect(0, 0, 1024, 18);
	g.fillRect(0, 110, 1024, 18);
	g.font = '800 46px "Segoe UI", Arial, sans-serif';
	g.textAlign = 'center';
	g.textBaseline = 'middle';
	for (let i = 0; i < 3; i++) g.fillText('AGUA · 20 L', 171 + i * 341, 66);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};

export const Garrafon: React.FC<{t: number}> = ({t}) => {
	const {envase, agua, etiqueta, burbujas} = useMemo(() => {
		const puntos = new THREE.SplineCurve(exterior.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(80);
		const envaseGeo = new THREE.LatheGeometry(puntos, 72);
		const aguaGeo = new THREE.LatheGeometry(
			[
				new THREE.Vector2(0, 0.03),
				new THREE.Vector2(0.39, 0.03),
				new THREE.Vector2(0.405, 0.08),
				new THREE.Vector2(0.405, 0.27),
				new THREE.Vector2(0.415, 0.3),
				new THREE.Vector2(0.415, NIVEL),
				new THREE.Vector2(0, NIVEL),
			],
			64,
		);
		const lista = Array.from({length: 12}, (_, i) => ({
			x: (azar(i + 1) - 0.5) * 0.5,
			z: 0.05 + azar(i + 2) * 0.25,
			fase: azar(i + 3),
			vel: 0.14 + azar(i + 4) * 0.12,
			r: 0.008 + azar(i + 5) * 0.014,
		}));
		return {envase: envaseGeo, agua: aguaGeo, etiqueta: textura(), burbujas: lista};
	}, []);

	const glupT = 2.3;
	const voz = habla(t, [
		[0.1, 1.9],
		[4.25, 5.6],
	]);
	// burbuja grande: sube del fondo a la superficie y revienta
	const sube = Math.min(1, Math.max(0, (t - glupT) / 0.9));
	const burbujaY = 0.5 + (NIVEL - 0.55) * sube * sube;
	const burbujaX = 0.08 + 0.03 * Math.sin(t * 9);
	const burbujaVive = t > glupT && t < glupT + 0.95;
	const ola = rebote(t, glupT + 0.9, 0.04, 3.2, 4);
	const sacude = rebote(t, glupT, 0.03, 2.2, 4);
	const bigote = rebote(t, 3.4, 0.35, 5, 5);

	const ojoY = 0.93;
	const mirando = t > 2.05 && t < 3.45;
	const exp: Expresion = {
		miraX: mirando ? limita((burbujaX - 0) * 2) : k(t, [[0, 0], [1.0, -0.12], [1.3, 0], [3.45, 0], [3.7, 0.15], [4.0, 0]]),
		miraY: mirando ? limita(t < glupT ? -0.75 : (burbujaY - ojoY) * 4.5) : 0,
		parpado: Math.max(parpadeo(t, [1.4, 3.6, 5.3]), k(t, [[0, 0.38], [2.0, 0.38], [2.2, 0.12], [3.4, 0.12], [3.8, 0.42]])),
		ceja: k(t, [[0, -0.12], [2.0, -0.12], [2.25, 0.18], [3.4, 0.18], [3.8, -0.15]]),
		cejaAlto: k(t, [[0, 0], [2.0, 0], [2.25, 0.035], [3.4, 0.035], [3.8, 0], [4.25, 0.02]]),
	};

	return (
		<group position={[0, BASE_Y, 0]} scale={ESCALA}>
			<group rotation={[0, 0, sacude + 0.012 * Math.sin(t * 1.4)]}>
				<mesh geometry={agua} renderOrder={1} scale={[1, 1 + ola, 1]}>
					<meshPhysicalMaterial color="#3d97dc" transparent opacity={0.5} roughness={0.08} depthWrite={false} />
				</mesh>
				{burbujas.map((b, i) => {
					const y = 0.5 + ((t * b.vel + b.fase) % 1) * (NIVEL - 0.52);
					return (
						<mesh key={i} position={[b.x, y, b.z]} renderOrder={2} userData={{sinSombra: true}}>
							<sphereGeometry args={[b.r, 10, 8]} />
							<meshPhysicalMaterial color="#eaf6ff" transparent opacity={0.6} roughness={0.05} depthWrite={false} />
						</mesh>
					);
				})}
				{burbujaVive ? (
					<mesh position={[burbujaX, burbujaY, 0.16]} scale={[1, 0.9 + 0.1 * Math.sin(t * 20), 1]} renderOrder={2}>
						<sphereGeometry args={[0.07, 24, 18]} />
						<meshPhysicalMaterial color="#f2fbff" transparent opacity={0.55} roughness={0.02} clearcoat={1} depthWrite={false} />
					</mesh>
				) : null}
				<mesh geometry={envase} renderOrder={3}>
					<meshPhysicalMaterial
						color="#bfe2ff"
						transparent
						opacity={0.3}
						roughness={0.04}
						clearcoat={1}
						side={THREE.DoubleSide}
						depthWrite={false}
					/>
				</mesh>
				<mesh position={[0, 0.555, 0]}>
					<cylinderGeometry args={[0.437, 0.437, 0.11, 72, 1, true]} />
					<meshStandardMaterial map={etiqueta} roughness={0.7} />
				</mesh>
				<group position={[0.0, 1.29, 0]} rotation={[0.08, 0, -0.16]}>
					<mesh position={[0, 0.05, 0]}>
						<cylinderGeometry args={[0.145, 0.145, 0.11, 40]} />
						<meshStandardMaterial color="#1e5fb3" roughness={0.45} />
					</mesh>
					<mesh position={[0, 0.0, 0]}>
						<cylinderGeometry args={[0.16, 0.16, 0.025, 40]} />
						<meshStandardMaterial color="#174d93" roughness={0.45} />
					</mesh>
				</group>
				<Ojo x={-0.13} y={ojoY} z={0.38} r={0.095} lado={-1} giro={0.3} exp={exp} parpadoColor="#9fc1dc" iris="#3a2a1c" ceja="#ece8e1" />
				<Ojo x={0.13} y={ojoY} z={0.38} r={0.095} lado={1} giro={0.3} exp={exp} parpadoColor="#9fc1dc" iris="#3a2a1c" ceja="#ece8e1" />
				{[-1, 1].map((l) => (
					<group key={l} position={[l * 0.085, 0.79, 0.445]} rotation={[0, l * 0.25, l * (-0.32 + bigote * (l > 0 ? 1 : -0.5))]}>
						<mesh scale={[0.12, 0.045, 0.05]}>
							<sphereGeometry args={[1, 24, 14]} />
							<meshStandardMaterial color="#ece8e1" roughness={0.85} />
						</mesh>
					</group>
				))}
				<Boca y={0.715} z={0.43} ancho={0.085} abre={voz * 0.8 + (t > glupT + 0.85 && t < glupT + 1.15 ? 0.6 : 0)} />
			</group>
		</group>
	);
};
