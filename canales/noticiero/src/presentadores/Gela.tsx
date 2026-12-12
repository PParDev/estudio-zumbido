import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Boca, Ojo, type Expresion} from './Cara';
import {azar, habla, k, parpadeo, rebote} from './anim';

// GELA, la gelatina de mosaico: translúcida, con cubitos de colores por dentro y una cereza en la cabeza.
// Tiembla con cada noticia.
const BASE_Y = 0.8; // encima del plato
const ESCALA = 1.05;

const perfil = [
	[0, 0],
	[0.54, 0],
	[0.565, 0.04],
	[0.55, 0.14],
	[0.52, 0.4],
	[0.49, 0.64],
	[0.46, 0.8],
	[0.39, 0.92],
	[0.25, 0.99],
	[0.1, 1.02],
	[0, 1.03],
];

const COLORES = ['#e2324a', '#2fb35a', '#f5c21b', '#8a3fc0', '#ff7a2f', '#2f8fe0'];

export const Gela: React.FC<{t: number}> = ({t}) => {
	const {cuerpo, cubos, tallo} = useMemo(() => {
		const puntos = perfil.map(([r, y]) => new THREE.Vector2(r, y));
		const curva = new THREE.SplineCurve(puntos);
		const geo = new THREE.LatheGeometry(curva.getPoints(60), 96);
		const p = geo.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i);
			const z = p.getZ(i);
			const y = p.getY(i);
			const a = Math.atan2(x, z);
			const f = 1 + 0.055 * Math.cos(a * 12) * Math.min(1, y / 0.15) * Math.min(1, (1.03 - y) / 0.2);
			p.setX(i, x * f);
			p.setZ(i, z * f);
		}
		geo.computeVertexNormals();

		const lista = Array.from({length: 22}, (_, i) => {
			const y = 0.1 + azar(i * 3 + 1) * 0.75;
			const rmax = 0.3 - y * 0.08;
			const a = azar(i * 5 + 2) * Math.PI * 2;
			const d = Math.sqrt(azar(i * 7 + 3)) * rmax;
			return {
				pos: [Math.sin(a) * d, y, Math.cos(a) * d] as [number, number, number],
				rot: [azar(i + 11) * 3, azar(i + 12) * 3, azar(i + 13) * 3] as [number, number, number],
				lado: 0.08 + azar(i + 14) * 0.05,
				color: COLORES[i % COLORES.length],
			};
		});
		const talloCurva = new THREE.CatmullRomCurve3([
			new THREE.Vector3(0, 0.06, 0),
			new THREE.Vector3(0.03, 0.14, -0.01),
			new THREE.Vector3(0.09, 0.2, -0.02),
		]);
		return {cuerpo: geo, cubos: lista, tallo: new THREE.TubeGeometry(talloCurva, 10, 0.009, 6, false)};
	}, []);

	const sustoT = 2.1;
	const voz = habla(t, [
		[0.1, 1.95],
		[4.25, 5.6],
	]);
	const tiembla = rebote(t, sustoT, 0.15, 2.7, 2.6) + voz * 0.025 * Math.sin(t * 38) + rebote(t, 4.05, 0.05, 3, 4);
	const ladea = rebote(t, sustoT + 0.05, 0.07, 1.7, 2.4) + 0.015 * Math.sin(t * 1.6);
	const cereza = Math.max(0, rebote(t, sustoT, 0.28, 2.7, 2.6));

	const enSusto = t > sustoT && t < 2.95;
	const exp: Expresion = {
		miraX: enSusto
			? 0
			: k(t, [
					[2.95, 0],
					[3.1, 0.75],
					[3.45, 0.75],
					[3.6, -0.6],
					[3.85, -0.6],
					[4.0, 0],
				]),
		miraY: enSusto ? 0.15 : k(t, [[2.95, 0], [3.1, -0.15], [3.85, -0.15], [4.0, 0]]),
		parpado: Math.max(
			parpadeo(t, [1.15, 3.55, 5.35]),
			enSusto ? 0 : k(t, [[2.95, 0.15], [3.1, 0.22], [3.95, 0.22], [4.15, 0.5], [5.6, 0.45]]),
		),
		ceja: enSusto ? 0.25 : k(t, [[2.95, 0.3], [3.9, 0.3], [4.15, -0.1], [5.6, -0.05]]),
		cejaAlto: enSusto ? 0.05 : k(t, [[2.95, 0.02], [4.15, 0], [4.4, 0.02]]),
	};
	const boca = enSusto ? 0.85 : voz * 0.75;

	return (
		<group position={[0, BASE_Y, 0.32]} scale={ESCALA}>
			<group rotation={[0, 0, ladea]} scale={[1 - tiembla * 0.6, 1 + tiembla, 1 - tiembla * 0.6]}>
				<mesh geometry={cuerpo}>
					<meshPhysicalMaterial
						color="#fff3e8"
						transmission={0.72}
						roughness={0.42}
						thickness={0.45}
						ior={1.2}
						attenuationColor="#ffe2c7"
						attenuationDistance={1.4}
						clearcoat={1}
						clearcoatRoughness={0.08}
					/>
				</mesh>
				{cubos.map((c, i) => (
					<mesh key={i} position={c.pos} rotation={c.rot}>
						<boxGeometry args={[c.lado, c.lado, c.lado]} />
						<meshStandardMaterial color={c.color} roughness={0.25} />
					</mesh>
				))}
				<group position={[0, 1.02 + cereza, 0]} rotation={[0, 0, -cereza * 1.5]}>
					<mesh position={[0, 0.07, 0]}>
						<sphereGeometry args={[0.08, 24, 18]} />
						<meshPhysicalMaterial color="#c8102e" roughness={0.18} clearcoat={1} />
					</mesh>
					<mesh geometry={tallo}>
						<meshStandardMaterial color="#5b6a2a" roughness={0.7} />
					</mesh>
				</group>
				<Ojo x={-0.145} y={0.63} z={0.47} r={0.1} lado={-1} giro={0.3} exp={exp} parpadoColor="#f1e0d0" iris="#2f6f8f" ceja="#7a2a3a" />
				<Ojo x={0.145} y={0.63} z={0.47} r={0.1} lado={1} giro={0.3} exp={exp} parpadoColor="#f1e0d0" iris="#2f6f8f" ceja="#7a2a3a" />
				<Boca y={0.4} z={0.53} ancho={0.11} abre={boca} color="#5a1426" />
			</group>
		</group>
	);
};
