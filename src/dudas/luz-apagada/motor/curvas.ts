// Curvas, cuadros clave y resortes del motor de caricatura de `dudas`. Archivo puro (sin React ni three): todo es
// función del tiempo, sin estado entre cuadros, para que cualquier cuadro se pueda sacar suelto.
export type V3 = [number, number, number];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mezcla = (a: number, b: number, u: number) => a + (b - a) * u;
export const mezclaV3 = (a: V3, b: V3, u: number): V3 => [mezcla(a[0], b[0], u), mezcla(a[1], b[1], u), mezcla(a[2], b[2], u)];
export const sumaV3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const rad = (g: number) => (g * Math.PI) / 180;

/** Rampa suave de 0 a 1 entre a y b. */
export const rampa = (x: number, a: number, b: number) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

export type Curva = 'suave' | 'lineal' | 'entra' | 'sale' | 'rapida' | 'rebote' | 'paso';

/** Curva de un tramo entre dos cuadros clave (u de 0 a 1). */
export const facil = (u: number, c: Curva = 'suave'): number => {
  const x = clamp(u);
  switch (c) {
    case 'lineal':
      return x;
    case 'entra':
      return x * x * x;
    case 'sale':
      return 1 - (1 - x) ** 3;
    case 'rapida':
      return 1 - (1 - x) ** 5;
    case 'rebote': {
      // sale con un rebote (pasa un poco y regresa), termina exacto en 1
      const r = 1 - Math.exp(-6 * x) * Math.cos(9.5 * x);
      return mezcla(r, 1, rampa(x, 0.8, 1));
    }
    case 'paso':
      return x < 1 ? 0 : 1;
    default:
      return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  }
};

/** Respuesta de un resorte a un escalón (0 → 1, pasa de largo y regresa). x en segundos desde el cambio. */
export const resorte = (x: number, frec = 2.4, amort = 0.42) => {
  if (x <= 0) return 0;
  const w = 2 * Math.PI * frec;
  const raiz = Math.sqrt(1 - amort * amort);
  const wd = w * raiz;
  return 1 - Math.exp(-amort * w * x) * (Math.cos(wd * x) + (amort / raiz) * Math.sin(wd * x));
};

export type Clave<T> = { t: number; v: T; curva?: Curva };

/** Valor de una pista de cuadros clave en el tiempo t (la curva de cada tramo la pone la clave de llegada). */
export function pista<T>(claves: Clave<T>[], t: number, mezclar: (a: T, b: T, u: number) => T): T {
  if (claves.length === 0) throw new Error('pista vacía');
  if (t <= claves[0].t) return claves[0].v;
  for (let i = 0; i < claves.length - 1; i++) {
    const a = claves[i];
    const b = claves[i + 1];
    if (t < b.t) return mezclar(a.v, b.v, facil((t - a.t) / (b.t - a.t), b.curva));
  }
  return claves[claves.length - 1].v;
}

export const pistaNum = (claves: Clave<number>[], t: number) => pista(claves, t, mezcla);
export const pistaV3 = (claves: Clave<V3>[], t: number) => pista(claves, t, mezclaV3);

/** Azar determinista en [0, 1) a partir de un número entero y una semilla. */
export const azar = (n: number, semilla = 0) => {
  let s = (Math.imul(n | 0, 0x9e3779b1) ^ Math.imul(semilla | 0, 0x85ebca6b)) | 0;
  s = (s + 0x6d2b79f5) | 0;
  let r = Math.imul(s ^ (s >>> 15), 1 | s);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
};

/**
 * Inercia: desplazamiento de una masa con resorte colgada de algo que se mueve por `pos(t)` (la cabeza que sigue al
 * frenar, el remolino que rebota con cada paso). Suma la respuesta al impulso del resorte sobre la aceleración de los
 * últimos `ventana` segundos: es determinista y no guarda nada entre cuadros.
 */
export const inercia = (
  pos: (t: number) => V3,
  t: number,
  { frec = 3, amort = 0.3, ventana = 1.2, paso = 1 / 60 }: { frec?: number; amort?: number; ventana?: number; paso?: number } = {},
): V3 => {
  const n = Math.ceil(ventana / paso);
  const w = 2 * Math.PI * frec;
  const wd = w * Math.sqrt(1 - amort * amort);
  const p: V3[] = [];
  for (let k = -1; k <= n + 1; k++) p.push(pos(t - k * paso));
  const out: V3 = [0, 0, 0];
  for (let k = 0; k <= n; k++) {
    const tau = k * paso;
    const h = (Math.exp(-amort * w * tau) * Math.sin(wd * tau)) / wd;
    // aceleración en t − tau (diferencia centrada): p[k] es un paso después, p[k + 2] un paso antes
    const ap = p[k];
    const c = p[k + 1];
    const am = p[k + 2];
    for (let e = 0; e < 3; e++) {
      const acc = (ap[e] - 2 * c[e] + am[e]) / (paso * paso);
      out[e] -= acc * h * paso;
    }
  }
  return out;
};
