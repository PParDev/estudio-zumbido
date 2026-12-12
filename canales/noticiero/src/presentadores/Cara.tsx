import React from 'react';
import * as THREE from 'three';

// Piezas de cara compartidas por los candidatos: ojos con párpado, cejas y boca.
export type Expresion = {
	miraX: number; // -1 izquierda … 1 derecha (del personaje hacia cámara: + es a la derecha de la imagen)
	miraY: number; // -1 abajo … 1 arriba
	parpado: number; // 0 abierto … 1 cerrado
	ceja: number; // + preocupado (punta interior arriba), − enojado
	cejaAlto: number; // desplazamiento vertical de las cejas
};

type OjoProps = {
	x: number;
	y: number;
	z: number;
	r: number;
	lado: 1 | -1;
	exp: Expresion;
	parpadoColor: string;
	iris: string;
	ceja?: string;
	giro?: number;
};

export const Ojo: React.FC<OjoProps> = ({x, y, z, r, lado, exp, parpadoColor, iris, ceja, giro = 0}) => {
	const cierre = Math.min(1, Math.max(0, exp.parpado));
	const parpado = -Math.PI / 2 + cierre * Math.PI * 0.97;
	return (
		<group position={[x, y, z]} rotation={[0, lado * giro, 0]}>
			<mesh>
				<sphereGeometry args={[r, 32, 24]} />
				<meshStandardMaterial color="#fbf8f2" roughness={0.22} />
			</mesh>
			<group rotation={[-exp.miraY * 0.45, exp.miraX * 0.55, 0]}>
				<mesh position={[0, 0, r * 0.8]} scale={[1, 1, 0.45]}>
					<sphereGeometry args={[r * 0.52, 24, 16]} />
					<meshStandardMaterial color={iris} roughness={0.3} />
				</mesh>
				<mesh position={[0, 0, r * 0.95]} scale={[1, 1, 0.4]}>
					<sphereGeometry args={[r * 0.3, 20, 12]} />
					<meshStandardMaterial color="#0d0d10" roughness={0.12} />
				</mesh>
				<mesh position={[r * 0.15, r * 0.17, r * 1.04]}>
					<sphereGeometry args={[r * 0.08, 10, 8]} />
					<meshBasicMaterial color="#ffffff" />
				</mesh>
			</group>
			<mesh rotation={[parpado, 0, 0]}>
				<sphereGeometry args={[r * 1.13, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
				<meshStandardMaterial color={parpadoColor} roughness={0.5} side={THREE.DoubleSide} />
			</mesh>
			{ceja ? (
				<mesh position={[0, r * 1.5 + exp.cejaAlto, r * 0.45]} rotation={[0, 0, Math.PI / 2 - lado * exp.ceja]}>
					<capsuleGeometry args={[r * 0.17, r * 1.1, 6, 12]} />
					<meshStandardMaterial color={ceja} roughness={0.65} />
				</mesh>
			) : null}
		</group>
	);
};

export const Boca: React.FC<{
	y: number;
	z: number;
	ancho: number;
	abre: number;
	color?: string;
	lengua?: string;
}> = ({y, z, ancho, abre, color = '#2a0f14', lengua = '#e0606e'}) => {
	const alto = ancho * (0.16 + abre * 0.95);
	return (
		<group position={[0, y, z]}>
			<mesh scale={[ancho, alto, ancho * 0.35]}>
				<sphereGeometry args={[1, 32, 16]} />
				<meshStandardMaterial color={color} roughness={0.6} />
			</mesh>
			{abre > 0.1 ? (
				<mesh position={[0, -alto * 0.45, ancho * 0.1]} scale={[ancho * 0.55, alto * 0.4, ancho * 0.23]}>
					<sphereGeometry args={[1, 24, 12]} />
					<meshStandardMaterial color={lengua} roughness={0.5} />
				</mesh>
			) : null}
		</group>
	);
};
