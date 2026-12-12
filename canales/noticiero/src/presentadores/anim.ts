// Ayudas de actuación: curvas por claves, rebotes amortiguados, parpadeos y boca de habla de prueba.
export type Clave = [number, number];

const suave = (x: number) => x * x * (3 - 2 * x);

/** Valor interpolado (con entrada y salida suaves) entre claves [segundo, valor]. */
export const k = (t: number, claves: Clave[]): number => {
	if (t <= claves[0][0]) return claves[0][1];
	for (let i = 1; i < claves.length; i++) {
		const [t1, v1] = claves[i];
		const [t0, v0] = claves[i - 1];
		if (t <= t1) return v0 + (v1 - v0) * suave((t - t0) / (t1 - t0 || 1));
	}
	return claves[claves.length - 1][1];
};

/** Rebote amortiguado que arranca en t0 (para sustos, golpes y gelatina). */
export const rebote = (t: number, t0: number, amp: number, frec = 3, amort = 4) =>
	t < t0 ? 0 : amp * Math.sin((t - t0) * frec * 2 * Math.PI) * Math.exp(-(t - t0) * amort);

/** 0 = abierto, 1 = cerrado, alrededor de cada segundo de la lista. */
export const parpadeo = (t: number, veces: number[], dur = 0.09) => {
	let v = 0;
	for (const b of veces) {
		const d = Math.abs(t - b);
		if (d < dur) v = Math.max(v, 1 - d / dur);
	}
	return v;
};

/** Apertura de boca de prueba (sin voz): sílabas deterministas dentro de los tramos dados. */
export const habla = (t: number, tramos: [number, number][]) => {
	for (const [a, b] of tramos) {
		if (t >= a && t <= b) {
			const env = Math.min(1, (t - a) / 0.08, (b - t) / 0.08);
			const s = Math.abs(Math.sin(t * 11.7) * 0.6 + Math.sin(t * 17.3 + 1.3) * 0.4);
			return env * (0.12 + 0.88 * s);
		}
	}
	return 0;
};

/** El personaje se mueve "en dos" (15 cuadros por segundo), como marioneta de stop-motion. */
export const enDos = (frame: number) => Math.floor(frame / 2) * 2;

export const azar = (i: number) => {
	const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return x - Math.floor(x);
};

export const limita = (v: number, a = -1, b = 1) => Math.min(b, Math.max(a, v));
