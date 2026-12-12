import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

// Set del noticiero: pared con aro, listones a los lados y escritorio oscuro (el nombre va en el rótulo).

const Camara: React.FC<{t: number}> = ({t}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const avance = Math.min(1, t / 6);
	camera.position.set(0.04 * Math.sin(t * 0.5), 1.6, 5.35 - 0.3 * avance);
	camera.lookAt(0, 1.4, 0);
	camera.updateProjectionMatrix();
	return null;
};

const Sombras: React.FC = () => {
	const scene = useThree((s) => s.scene);
	scene.traverse((o) => {
		const m = o as THREE.Mesh;
		if (!m.isMesh) return;
		const mat = m.material as THREE.Material;
		const transparente = mat.transparent || (mat as THREE.MeshPhysicalMaterial).transmission > 0;
		m.castShadow = !transparente && !m.userData.sinSombra;
		m.receiveShadow = true;
	});
	return null;
};

const Escritorio: React.FC<{plato?: boolean}> = ({plato}) => {
	return (
		<group>
			<mesh position={[0, 0.735, 0.55]}>
				<boxGeometry args={[3.2, 0.07, 0.95]} />
				<meshStandardMaterial color="#8b5a3c" roughness={0.55} />
			</mesh>
			<mesh position={[0, 0.2, 1.0]}>
				<boxGeometry args={[3.2, 1.0, 0.06]} />
				<meshStandardMaterial color="#21414a" roughness={0.8} />
			</mesh>
			<mesh position={[0, 0.66, 1.035]}>
				<boxGeometry args={[3.2, 0.035, 0.01]} />
				<meshStandardMaterial color="#e9a93a" roughness={0.6} />
			</mesh>
			{plato ? (
				<mesh position={[0, 0.785, 0.32]}>
					<cylinderGeometry args={[0.72, 0.6, 0.035, 64]} />
					<meshStandardMaterial color="#eef3f6" roughness={0.25} />
				</mesh>
			) : null}
		</group>
	);
};

const Pared: React.FC = () => (
	<group>
		<mesh position={[0, 1.6, -1.7]}>
			<planeGeometry args={[8, 6]} />
			<meshStandardMaterial color="#163b46" roughness={0.9} />
		</mesh>
		<mesh position={[0, 1.72, -1.66]}>
			<circleGeometry args={[0.95, 64]} />
			<meshStandardMaterial color="#1f5563" roughness={0.85} />
		</mesh>
		<mesh position={[0, 1.72, -1.62]}>
			<torusGeometry args={[0.98, 0.055, 16, 96]} />
			<meshStandardMaterial color="#ef6a4c" roughness={0.5} />
		</mesh>
		{[-1.25, -1.05, 1.05, 1.25].map((x) => (
			<mesh key={x} position={[x, 1.6, -1.6]}>
				<boxGeometry args={[0.1, 5, 0.08]} />
				<meshStandardMaterial color="#10303a" roughness={0.8} />
			</mesh>
		))}
	</group>
);

const Luces: React.FC = () => (
	<>
		<hemisphereLight args={['#fff1dc', '#1b2f36', 0.55]} />
		<directionalLight
			castShadow
			position={[2.2, 4.2, 4.5]}
			intensity={2.3}
			color="#fff0dc"
			shadow-mapSize={[2048, 2048]}
			shadow-camera-left={-2.2}
			shadow-camera-right={2.2}
			shadow-camera-top={3}
			shadow-camera-bottom={-1}
			shadow-bias={-0.0006}
			shadow-normalBias={0.02}
		/>
		<directionalLight position={[-3, 2.5, 3]} intensity={0.55} color="#cfe6ff" />
		<directionalLight position={[-2.5, 3.2, -2.5]} intensity={1.6} color="#9fd8ff" />
		<pointLight position={[0, 1.7, -1.1]} intensity={1.4} distance={3} color="#ff9a6e" />
	</>
);

/** Lienzo 3D con cámara, luces, pared y escritorio; el candidato va como hijo. */
export const Escena: React.FC<{children: React.ReactNode; plato?: boolean}> = ({children, plato}) => {
	const frame = useCurrentFrame();
	const {width, height, fps} = useVideoConfig();
	return (
		<ThreeCanvas
			width={width}
			height={height}
			shadows
			gl={{antialias: true}}
			camera={{fov: 32, near: 0.1, far: 40, position: [0, 1.6, 5.35]}}
		>
			<Camara t={frame / fps} />
			<Luces />
			<Pared />
			<Escritorio plato={plato} />
			{children}
			<Sombras />
		</ThreeCanvas>
	);
};
