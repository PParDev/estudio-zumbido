import * as THREE from 'three';
import {azar} from '../presentadores/anim';

// Texturas de tejido dibujadas en canvas: cada punto es una "V" de dos óvalos, como el jersey de un calcetín.
// Devuelven mapa de color y mapa de relieve con la misma trama.
const CELDA = 8;

type Muestra = (cx: number, cy: number) => string;

const tejido = (lado: number, color: Muestra, semilla: number) => {
	const c = document.createElement('canvas');
	const r = document.createElement('canvas');
	c.width = c.height = r.width = r.height = lado;
	const g = c.getContext('2d')!;
	const b = r.getContext('2d')!;
	g.fillStyle = '#1c1a18';
	g.fillRect(0, 0, lado, lado);
	b.fillStyle = '#000';
	b.fillRect(0, 0, lado, lado);
	const n = lado / CELDA;
	for (let fila = 0; fila < n; fila++) {
		for (let col = 0; col < n; col++) {
			const x = col * CELDA + CELDA / 2;
			const y = fila * CELDA + CELDA / 2;
			const base = new THREE.Color(color(x, y));
			const ruido = (azar(semilla + fila * 977 + col * 31) - 0.5) * 0.12;
			base.offsetHSL(0, 0, ruido);
			for (const lado2 of [-1, 1]) {
				const ox = x + lado2 * CELDA * 0.22;
				const grad = g.createLinearGradient(ox, y - CELDA * 0.5, ox, y + CELDA * 0.5);
				grad.addColorStop(0, '#' + base.clone().offsetHSL(0, 0, 0.08).getHexString());
				grad.addColorStop(1, '#' + base.clone().offsetHSL(0, 0, -0.1).getHexString());
				g.fillStyle = grad;
				g.beginPath();
				g.ellipse(ox, y, CELDA * 0.26, CELDA * 0.55, lado2 * -0.45, 0, Math.PI * 2);
				g.fill();
				const rg = b.createRadialGradient(ox, y, 0, ox, y, CELDA * 0.55);
				rg.addColorStop(0, '#fff');
				rg.addColorStop(1, '#222');
				b.fillStyle = rg;
				b.beginPath();
				b.ellipse(ox, y, CELDA * 0.26, CELDA * 0.55, lado2 * -0.45, 0, Math.PI * 2);
				b.fill();
			}
		}
	}
	const mapa = new THREE.CanvasTexture(c);
	mapa.colorSpace = THREE.SRGBColorSpace;
	const relieve = new THREE.CanvasTexture(r);
	for (const t of [mapa, relieve]) {
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.anisotropy = 8;
	}
	return {mapa, relieve};
};

const MOSTAZA = '#c99a32';
const PETROLEO = '#2f5f69';
const GRIS = '#8f8c84';
const CREMA = '#e6dcc4';

/** Cuerpo: rombos mostaza y petróleo sobre gris, con líneas cruzadas crema (tipo argyle). */
export const tejidoRombos = () => {
	const L = 1024;
	return tejido(
		L,
		(x, y) => {
			const u = (x / L) * 2;
			const v = (y / L) * 2;
			const fu = u - Math.floor(u);
			const fv = v - Math.floor(v);
			const dx = Math.abs(fu - 0.5);
			const dy = Math.abs(fv - 0.5);
			// líneas diagonales finas
			const d1 = Math.abs(((fu + fv) % 1) - 0.5);
			const d2 = Math.abs(((fu - fv + 1) % 1) - 0.5);
			if (Math.min(d1, d2) < 0.018) return CREMA;
			if (dx + dy < 0.5) return Math.floor(u) % 2 === Math.floor(v) % 2 ? MOSTAZA : PETROLEO;
			return GRIS;
		},
		7,
	);
};

/** Talón y punta (cabeza y mandíbula): petróleo liso, reforzado. */
export const tejidoLiso = (color = PETROLEO) => tejido(512, () => color, 19);

/** Resorte del puño: rayas verticales en relieve, crema con dos franjas petróleo. */
export const tejidoResorte = () =>
	tejido(
		512,
		(x, y) => {
			const v = y / 512;
			if ((v > 0.12 && v < 0.2) || (v > 0.3 && v < 0.38)) return PETROLEO;
			return CREMA;
		},
		41,
	);

/** Parche zurcido: tejido de canasta en rojo ladrillo, con puntadas crema alrededor. */
export const texturaParche = () => {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d')!;
	g.fillStyle = '#8c3b2e';
	g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 256; i += 10) {
		g.fillStyle = i % 20 ? '#a04636' : '#7a3126';
		g.fillRect(i, 0, 6, 256);
		g.fillStyle = 'rgba(40,10,5,0.35)';
		g.fillRect(0, i, 256, 4);
	}
	g.strokeStyle = '#efe5cf';
	g.lineWidth = 6;
	g.setLineDash([14, 10]);
	g.strokeRect(10, 10, 236, 236);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};
