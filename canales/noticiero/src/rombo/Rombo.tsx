import React, {useMemo} from 'react';
import * as THREE from 'three';
import {azar} from '../presentadores/anim';
import {texturaParche, tejidoLiso, tejidoResorte, tejidoRombos} from './texturas';

// ROMBO, el calcetín sin par: títere de mano hecho con un calcetín de rombos. La cabeza es el talón y la mandíbula la
// punta (petróleo liso). Solo mueve la boca; el resto lo hace el temblor de la mano.
const HOMBRO = 1.0; // donde termina la pierna del calcetín
const BISAGRA = new THREE.Vector3(0, 1.17, -0.3);

const telaMat = (t: {mapa: THREE.Texture; relieve: THREE.Texture}, rep: [number, number], brillo = '#d9d2c2') => {
	const mapa = t.mapa.clone();
	const relieve = t.relieve.clone();
	for (const x of [mapa, relieve]) {
		x.repeat.set(rep[0], rep[1]);
		x.needsUpdate = true;
	}
	return new THREE.MeshPhysicalMaterial({
		map: mapa,
		bumpMap: relieve,
		bumpScale: 2.2,
		roughness: 0.95,
		sheen: 1,
		sheenRoughness: 0.55,
		sheenColor: new THREE.Color(brillo),
	});
};

const Boton: React.FC<{pos: THREE.Vector3; normal: THREE.Vector3; r: number; color: string}> = ({pos, normal, r, color}) => {
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize());
	return (
		<group position={pos} quaternion={q}>
			<mesh rotation={[Math.PI / 2, 0, 0]}>
				<cylinderGeometry args={[r, r * 0.96, r * 0.32, 40]} />
				<meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.3} clearcoatRoughness={0.4} />
			</mesh>
			<mesh position={[0, 0, r * 0.17]} rotation={[Math.PI / 2, 0, 0]}>
				<torusGeometry args={[r * 0.78, r * 0.07, 10, 40]} />
				<meshPhysicalMaterial color={color} roughness={0.35} />
			</mesh>
			{[
				[-1, -1],
				[1, -1],
				[-1, 1],
				[1, 1],
			].map(([a, b]) => (
				<mesh key={a + '' + b} position={[a * r * 0.24, b * r * 0.24, r * 0.165]}>
					<circleGeometry args={[r * 0.1, 16]} />
					<meshBasicMaterial color="#120c08" />
				</mesh>
			))}
			{[0.785, -0.785].map((g) => (
				<mesh key={g} position={[0, 0, r * 0.18]} rotation={[0, 0, g]}>
					<boxGeometry args={[r * 0.72, r * 0.1, r * 0.04]} />
					<meshStandardMaterial color="#e9dfc8" roughness={0.9} />
				</mesh>
			))}
		</group>
	);
};

export const Rombo: React.FC<{boca: number; cabeceo: number}> = ({boca, cabeceo}) => {
	const m = useMemo(() => {
		const rombos = tejidoRombos();
		const liso = tejidoLiso();
		const resorte = tejidoResorte();
		const pierna = new THREE.LatheGeometry(
			[
				[0.3, 0.18],
				[0.305, 0.4],
				[0.31, 0.7],
				[0.3, 0.9],
				[0.29, 1.08],
			].map(([r, y]) => new THREE.Vector2(r, y)),
			72,
		);
		const puno = new THREE.CylinderGeometry(0.312, 0.318, 0.22, 72, 1, true);
		// cejas de estambre
		const ceja = (lado: number) =>
			new THREE.TubeGeometry(
				new THREE.CatmullRomCurve3([
					new THREE.Vector3(lado * 0.045, 1.5, 0.35),
					new THREE.Vector3(lado * 0.12, 1.52, 0.285),
					new THREE.Vector3(lado * 0.18, 1.495, 0.2),
				]),
				12,
				0.016,
				6,
				false,
			);
		const corbata = new THREE.Shape();
		corbata.moveTo(-0.035, 0);
		corbata.lineTo(0.035, 0);
		corbata.lineTo(0.06, -0.2);
		corbata.lineTo(0, -0.26);
		corbata.lineTo(-0.06, -0.2);
		corbata.closePath();
		const hoja = new THREE.ExtrudeGeometry(corbata, {depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2});
		const bolitas = Array.from({length: 40}, (_, i) => {
			const a = (azar(i * 3 + 1) - 0.5) * Math.PI * 1.6;
			const y = 0.25 + azar(i * 3 + 2) * 0.75;
			const r = 0.305;
			return {p: new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), s: 0.006 + azar(i * 3 + 3) * 0.009};
		});
		return {
			matPierna: telaMat(rombos, [2, 1]),
			matCabeza: telaMat(liso, [2.5, 1], '#bcd6d6'),
			matMandibula: telaMat(liso, [2.5, 0.8], '#bcd6d6'),
			matPuno: telaMat(resorte, [5, 0.45], '#ffffff'),
			parche: texturaParche(),
			pierna,
			puno,
			cejas: [ceja(-1), ceja(1)],
			hoja,
			bolitas,
		};
	}, []);

	// cabeza (talón): media esfera; mandíbula (punta): media esfera de abajo; ambas giran sobre la bisagra de atrás
	const giroCabeza = -cabeceo * 0.12 - boca * 0.1;
	const giroMandibula = boca * 0.34;
	const ojo = (x: number, y: number) => {
		const a = 0.315;
		const b = 0.4;
		const c = 0.4;
		const cy = 1.18;
		const cz = 0.08;
		const resto = 1 - (x / a) ** 2 - ((y - cy) / b) ** 2;
		const z = cz + c * Math.sqrt(Math.max(0, resto));
		const n = new THREE.Vector3(x / (a * a), (y - cy) / (b * b), (z - cz) / (c * c));
		return {p: new THREE.Vector3(x, y, z + 0.012), n};
	};
	const ojoIzq = ojo(-0.12, 1.42);
	const ojoDer = ojo(0.13, 1.4);

	return (
		<group>
			{/* pierna del calcetín, con rombos */}
			<mesh geometry={m.pierna} material={m.matPierna} />
			<mesh geometry={m.puno} material={m.matPuno} position={[0, 0.09, 0]} />
			{m.bolitas.map((b, i) => (
				<mesh key={i} position={b.p}>
					<sphereGeometry args={[b.s, 8, 6]} />
					<meshStandardMaterial color={i % 3 ? '#a7a296' : '#d1b46a'} roughness={1} />
				</mesh>
			))}
			{/* parche zurcido a un lado */}
			<mesh position={[-0.235, 0.52, 0.2]} rotation={[0, -0.86, 0.08]}>
				<planeGeometry args={[0.15, 0.13]} />
				<meshStandardMaterial map={m.parche} roughness={0.95} />
			</mesh>
			{/* corbata diminuta */}
			<group position={[0, 0.88, 0.31]} rotation={[0.06, 0, 0.04]}>
				<mesh position={[0, 0.0, 0.01]} scale={[0.05, 0.04, 0.035]}>
					<sphereGeometry args={[1, 20, 14]} />
					<meshPhysicalMaterial color="#1f2d4d" roughness={0.6} sheen={0.6} sheenColor="#6d82b0" />
				</mesh>
				<mesh geometry={m.hoja} position={[0, -0.02, -0.004]} rotation={[0.05, 0, 0]}>
					<meshPhysicalMaterial color="#1f2d4d" roughness={0.6} sheen={0.6} sheenColor="#6d82b0" />
				</mesh>
			</group>

			{/* boca por dentro: fondo oscuro */}
			<mesh position={[0, 1.15, -0.02]} scale={[0.27, 0.1, 0.3]}>
				<sphereGeometry args={[1, 24, 16]} />
				<meshStandardMaterial color="#3a0f14" roughness={0.9} />
			</mesh>

			{/* mandíbula (punta del calcetín) */}
			<group position={BISAGRA} rotation={[giroMandibula, 0, 0]}>
				<group position={[0, 1.17 - BISAGRA.y, 0.38]}>
					<mesh scale={[0.305, 0.19, 0.4]} material={m.matMandibula}>
						<sphereGeometry args={[1, 64, 32, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
					</mesh>
					<mesh rotation={[-Math.PI / 2, 0, 0]} scale={[0.29, 0.37, 1]} position={[0, 0.001, 0]}>
						<circleGeometry args={[1, 48]} />
						<meshStandardMaterial color="#6e1a22" roughness={0.95} />
					</mesh>
				</group>
			</group>

			{/* cabeza (talón): ojos de botón distintos y cejas de estambre */}
			<group position={BISAGRA} rotation={[giroCabeza, 0, 0]}>
				<group position={[0, -BISAGRA.y, -BISAGRA.z]}>
					<mesh position={[0, 1.18, 0.08]} scale={[0.315, 0.4, 0.4]} material={m.matCabeza}>
						<sphereGeometry args={[1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
					</mesh>
					<mesh position={[0, 1.179, 0.08]} rotation={[Math.PI / 2, 0, 0]} scale={[0.305, 0.39, 1]}>
						<circleGeometry args={[1, 48]} />
						<meshStandardMaterial color="#5e161d" roughness={0.95} side={THREE.DoubleSide} />
					</mesh>
					<Boton pos={ojoIzq.p} normal={ojoIzq.n} r={0.066} color="#6b4428" />
					<Boton pos={ojoDer.p} normal={ojoDer.n} r={0.048} color="#141414" />
					{m.cejas.map((g, i) => (
						<mesh key={i} geometry={g}>
							<meshStandardMaterial color="#9b978f" roughness={1} />
						</mesh>
					))}
				</group>
			</group>
		</group>
	);
};
