import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Boca, Ojo, type Expresion} from './Cara';
import {azar, habla, k, limita, parpadeo, rebote} from './anim';

// GRANO, el elote: el nombre del programa hecho personaje. Cuando algo lo sorprende, le revienta un grano y
// se vuelve palomita.
const H = 1.55;
const R = 0.36;
const FILAS = 22;
const VUELTA = 16;
const OJO_Y = 1.12;
const SEP = 0.135;
const BOCA_Y = 0.86;
const BASE_Y = 0.42; // altura del elote en el mundo
const MESA = 0.77 - BASE_Y; // cubierta del escritorio en coordenadas del elote

const radio = (v: number) => {
	const base = R * (1 - 0.3 * v * v);
	const tope = v > 0.9 ? Math.sqrt(Math.max(0, 1 - ((v - 0.9) / 0.1) ** 2)) : 1;
	const pie = v < 0.06 ? Math.sqrt(Math.max(0, 1 - ((0.06 - v) / 0.06) ** 2)) : 1;
	return base * tope * pie;
};

const POP = {v: 0.86, giro: 0.55};

const hoja = (w: number, h: number, curva: number) => {
	const g = new THREE.PlaneGeometry(w, h, 8, 16);
	g.translate(0, h / 2, 0);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i);
		const v = p.getY(i) / h;
		const ancho = 1 - 0.82 * Math.pow(v, 1.6);
		const xs = x * ancho;
		p.setX(i, xs);
		p.setZ(i, curva * v * v - ((2 * xs) / w) ** 2 * 0.09);
	}
	g.computeVertexNormals();
	return g;
};

const Brazo: React.FC<{lado: 1 | -1; abre: number; codo: number}> = ({lado, abre, codo}) => (
	<group position={[lado * (radio(0.45) - 0.03), 0.7, 0.06]} rotation={[0, 0, lado * abre]}>
		<mesh position={[0, -0.16, 0]}>
			<capsuleGeometry args={[0.042, 0.24, 6, 12]} />
			<meshStandardMaterial color="#6e9b3c" roughness={0.7} />
		</mesh>
		<group position={[0, -0.31, 0]} rotation={[0, 0, lado * codo]}>
			<mesh position={[0, -0.11, 0]}>
				<capsuleGeometry args={[0.037, 0.17, 6, 12]} />
				<meshStandardMaterial color="#79a845" roughness={0.7} />
			</mesh>
			<mesh position={[0, -0.24, 0]} scale={[1, 1.1, 0.8]}>
				<sphereGeometry args={[0.062, 16, 12]} />
				<meshStandardMaterial color="#8cbb52" roughness={0.65} />
			</mesh>
		</group>
	</group>
);

const Palomita: React.FC = () => {
	const bolas = useMemo(
		() =>
			Array.from({length: 8}, (_, i) => ({
				p: [(azar(i) - 0.5) * 0.08, (azar(i + 9) - 0.5) * 0.07, (azar(i + 19) - 0.5) * 0.07] as [number, number, number],
				r: 0.032 + azar(i + 31) * 0.022,
			})),
		[],
	);
	return (
		<group>
			{bolas.map((b, i) => (
				<mesh key={i} position={b.p}>
					<sphereGeometry args={[b.r, 14, 10]} />
					<meshStandardMaterial color={i === 0 ? '#f6d68a' : '#fff6e0'} roughness={0.85} />
				</mesh>
			))}
		</group>
	);
};

export const Grano: React.FC<{t: number}> = ({t}) => {
	const {granos, nucleo, granoPop, hojas, pelos} = useMemo(() => {
		const geo = new THREE.SphereGeometry(1, 14, 10);
		const mat = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.3});
		const lista: THREE.Matrix4[] = [];
		const colores: THREE.Color[] = [];
		let pop = new THREE.Vector3();
		const ojos = [new THREE.Vector2(-SEP, OJO_Y), new THREE.Vector2(SEP, OJO_Y)];
		for (let i = 0; i < FILAS; i++) {
			const v = (i + 0.5) / FILAS;
			const y = v * H;
			const r = radio(v);
			if (r < 0.05) continue;
			for (let j = 0; j < VUELTA; j++) {
				const giro = ((j + (i % 2) * 0.5) / VUELTA) * Math.PI * 2;
				const kd = 0.045;
				const pos = new THREE.Vector3((r + kd * 0.3) * Math.sin(giro), y, (r + kd * 0.3) * Math.cos(giro));
				const enBoca = pos.z > 0 && Math.abs(pos.x) < 0.2 && Math.abs(pos.y - BOCA_Y) < 0.075;
				const enOjo = pos.z > 0 && ojos.some((o) => o.distanceTo(new THREE.Vector2(pos.x, pos.y)) < 0.1);
				if (enBoca || enOjo) continue;
				const esPop = Math.abs(v - POP.v) < 0.5 / FILAS && Math.abs(giro - POP.giro) < Math.PI / VUELTA;
				if (esPop) {
					pop = pos;
					continue;
				}
				const kw = ((Math.PI * r) / VUELTA) * 0.93;
				const kh = (H / FILAS) * 0.5 * 0.93;
				lista.push(
					new THREE.Matrix4().compose(
						pos,
						new THREE.Quaternion().setFromEuler(new THREE.Euler(0, giro, 0)),
						new THREE.Vector3(kw, kh, kd),
					),
				);
				colores.push(new THREE.Color('#f4c22b').offsetHSL((azar(i * 31 + j) - 0.5) * 0.03, 0, (azar(i * 7 + j * 3) - 0.5) * 0.1));
			}
		}
		const malla = new THREE.InstancedMesh(geo, mat, lista.length);
		lista.forEach((m, i) => {
			malla.setMatrixAt(i, m);
			malla.setColorAt(i, colores[i]);
		});
		malla.castShadow = true;
		malla.receiveShadow = true;

		const perfil: THREE.Vector2[] = [];
		for (let i = 0; i <= 40; i++) {
			const v = i / 40;
			perfil.push(new THREE.Vector2(radio(v) * 0.93, v * H));
		}
		const nucleoGeo = new THREE.LatheGeometry(perfil, 48);

		const hojasGeo = [hoja(0.55, 1.0, 0.38), hoja(0.5, 0.9, 0.3)];
		const pelosGeo = Array.from({length: 22}, (_, i) => {
			const a = azar(i + 3) * Math.PI * 2;
			const d = 0.25 + azar(i + 40) * 0.3;
			const dx = Math.sin(a);
			const dz = Math.cos(a) * 0.6 - 0.15;
			const curva = new THREE.CatmullRomCurve3([
				new THREE.Vector3(dx * 0.02, H - 0.03, dz * 0.02),
				new THREE.Vector3(dx * 0.08, H + 0.1 + azar(i) * 0.05, dz * 0.08),
				new THREE.Vector3(dx * d * 0.55, H + 0.14, dz * d * 0.55),
				new THREE.Vector3(dx * d, H + 0.02 - azar(i + 70) * 0.12, dz * d),
			]);
			return new THREE.TubeGeometry(curva, 14, 0.011, 5, false);
		});
		return {granos: malla, nucleo: nucleoGeo, granoPop: pop, hojas: hojasGeo, pelos: pelosGeo};
	}, []);

	// ----- actuación (6 s) -----
	const popT = 2.55;
	const voz = habla(t, [
		[0.15, 2.1],
		[4.35, 5.6],
	]);
	const susto = rebote(t, popT, 1, 2.6, 4.5);
	const anticipa = t > 2.25 && t < popT ? 1 : 0;

	// palomita: sale disparada y cae en el escritorio
	const u = t - popT;
	const vuelo = Math.min(Math.max(u, 0), 0.9);
	const destino = new THREE.Vector3(granoPop.x + 0.4, MESA + 0.05, 0.55);
	const palomita = new THREE.Vector3(
		granoPop.x + 0.4 * (vuelo / 0.9),
		u < 0.9 ? granoPop.y + 1.1 * vuelo - 2.4 * vuelo * vuelo : destino.y + Math.abs(rebote(t, popT + 0.9, 0.09, 2.2, 6)),
		granoPop.z + (destino.z - granoPop.z) * (vuelo / 0.9),
	);
	const escalaPop = u < 0 ? 0 : Math.min(1, u / 0.08) * (1 + 0.25 * Math.exp(-u * 12));

	const ojoCentro = new THREE.Vector3(0, OJO_Y, 0.27);
	const haciaPalomita = palomita.clone().sub(ojoCentro);
	const siguePalomita = t > popT && t < 3.75;
	const exp: Expresion = {
		miraX: siguePalomita
			? limita(haciaPalomita.x * 1.8)
			: anticipa
				? 0.45
				: k(t, [
						[0, 0],
						[0.9, 0.15],
						[1.2, 0],
						[3.75, 0],
						[3.95, 0],
						[5.0, -0.1],
						[5.3, 0],
					]),
		miraY: siguePalomita ? limita(haciaPalomita.y * 1.6) : anticipa ? 0.7 : 0,
		parpado: Math.max(
			parpadeo(t, [1.3, 5.45]),
			t > 2.25 && t < 3.5 ? 0 : k(t, [[3.5, 0.22], [3.9, 0.52], [4.25, 0.48], [4.5, 0.25]]),
			t > 4.0 && t < 4.3 ? 1 - Math.abs(t - 4.15) / 0.15 : 0,
		),
		ceja: t > 2.25 && t < 3.5 ? 0.2 : k(t, [[3.5, 0.2], [3.9, -0.12], [4.4, -0.05], [5, 0]]),
		cejaAlto: t > 2.25 && t < 3.5 ? 0.045 : 0,
	};
	const boca = t > popT && t < 3.35 ? 0.75 : voz * 0.8;

	const abreDer = k(t, [
		[0.4, 0.3],
		[0.75, 1.75],
		[1.85, 1.65],
		[2.2, 0.3],
		[4.6, 0.3],
		[4.85, 0.95],
		[5.25, 0.95],
		[5.55, 0.3],
	]);
	const codoDer = k(t, [
		[0.4, 0.15],
		[0.75, -0.7],
		[1.85, -0.55],
		[2.2, 0.15],
		[4.6, 0.15],
		[4.85, -1.2],
		[5.25, -1.2],
		[5.55, 0.15],
	]);
	const abreIzq = k(t, [
		[4.6, 0.3],
		[4.85, 0.95],
		[5.25, 0.95],
		[5.55, 0.3],
	]);
	const codoIzq = k(t, [
		[4.6, 0.15],
		[4.85, -1.2],
		[5.25, -1.2],
		[5.55, 0.15],
	]);
	const golpe = Math.abs(susto) * 0.5;

	const lado = 0.025 * Math.sin(t * 2.1) * (t < 2.2 ? 1 : 0.4) + susto * -0.05;
	const estira = 1 - anticipa * 0.035 + susto * 0.04;

	return (
		<group position={[0, BASE_Y, 0]}>
			<group rotation={[0, 0, lado]} scale={[1 / Math.sqrt(estira), estira, 1 / Math.sqrt(estira)]}>
				<primitive object={granos} />
				<mesh geometry={nucleo}>
					<meshStandardMaterial color="#e3b84f" roughness={0.6} />
				</mesh>
				{[1.0, -1.0, 2.15, -2.15, Math.PI].map((g, i) => (
					<group key={g} rotation={[0, g, 0]}>
						<mesh geometry={hojas[i % 2]} position={[0, -0.06, radio(0.25) * 0.92]} rotation={[-0.06, 0, 0]}>
							<meshStandardMaterial color={['#6f9a3a', '#5d8a30', '#7da944'][i % 3]} roughness={0.75} side={THREE.DoubleSide} />
						</mesh>
					</group>
				))}
				<group rotation={[0, 0, 0.07 * Math.sin(t * 1.9) - lado * 1.5]} position={[0, 0, 0]}>
					{pelos.map((g, i) => (
						<mesh key={i} geometry={g}>
							<meshStandardMaterial color={i % 3 === 0 ? '#9a6a33' : '#d0a456'} roughness={0.8} />
						</mesh>
					))}
				</group>
				{u < 0 ? (
					<mesh
						position={granoPop}
						rotation={[0, POP.giro, 0]}
						scale={[0.035 * (1 + anticipa * 0.25 * Math.abs(Math.sin(t * 60))), 0.033, 0.045]}
					>
						<sphereGeometry args={[1, 14, 10]} />
						<meshStandardMaterial color="#f7c935" roughness={0.3} />
					</mesh>
				) : null}
				<Ojo x={-SEP} y={OJO_Y} z={0.27} r={0.11} lado={-1} giro={0.35} exp={exp} parpadoColor="#e7bd3a" iris="#5a3a1f" ceja="#6b4422" />
				<Ojo x={SEP} y={OJO_Y} z={0.27} r={0.11} lado={1} giro={0.35} exp={exp} parpadoColor="#e7bd3a" iris="#5a3a1f" ceja="#6b4422" />
				<Boca y={BOCA_Y} z={0.33} ancho={0.12} abre={boca} />
				<Brazo lado={1} abre={abreDer + golpe} codo={codoDer} />
				<Brazo lado={-1} abre={abreIzq + golpe} codo={codoIzq} />
			</group>
			{u >= 0 ? (
				<group position={palomita} scale={escalaPop} rotation={[u * 9, u * 6, 0]}>
					<Palomita />
				</group>
			) : null}
		</group>
	);
};
