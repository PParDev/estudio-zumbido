// Línea de tiempo común. Archivo puro: sin React ni three. `t` es siempre el segundo de la historia.
export const FPS = 30;

/** Apagado de cámara: 2 cuadros congelados desde `congela`, negro hasta `enciende`, y la exposición va de `desde` a 1
 *  hasta `asienta` (desde > 1: sobreexpuesta; < 1: subexpuesta). */
export type Apagado = { congela: number; enciende: number; asienta: number; desde: number };
/** Sello de dato. `palabra` busca la palabra del número en palabras.json (sin acentos); `entra` es la hora del guion. */
export type Sello = { numero: string; unidad: string; etiqueta: string; entra: number; palabra: RegExp };

export type ConfigTiempos = {
  duracion: number;
  /** Los primeros `hasta` segundos muestran la historia desde `historia`. */
  adelanto: { hasta: number; historia: number };
  apagados: ReadonlyArray<Apagado>;
  /** Reloj del OSD al empezar cada tramo, en segundos (uno más que apagados), y rayas de pila (0–4). */
  relojes: number[];
  pilas: number[];
  sellos: ReadonlyArray<Sello>;
  /** Sin subtítulos después de este segundo (por omisión, 0.4 s antes del final). */
  finTexto?: number;
};

export const suave = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

const c = (s: number) => Math.round(s * FPS);
const hms = (s: number) => {
  const n = Math.max(0, Math.floor(s + 1e-6));
  return [Math.floor(n / 3600), Math.floor((n % 3600) / 60), n % 60].map((v) => String(v).padStart(2, '0')).join(':');
};

export const crearTiempos = (cfg: ConfigTiempos) => {
  const A = cfg.apagados;
  /** Cuadro "efectivo": los 2 cuadros del apagado repiten el anterior (imagen congelada). */
  const cuadroEfectivo = (cuadro: number) => {
    for (const a of A) {
      const k = c(a.congela);
      if (cuadro === k || cuadro === k + 1) return k - 1;
    }
    return cuadro;
  };
  return {
    cfg,
    cuadros: Math.round(cfg.duracion * FPS),
    finTexto: cfg.finTexto ?? cfg.duracion - 0.4,
    cuadroEfectivo,
    /** ¿Cámara apagada (cuadro negro)? */
    enNegro: (cuadro: number) => A.some((a) => cuadro >= c(a.congela) + 2 && cuadro < c(a.enciende)),
    /** Segundo de la historia que se ve en el cuadro. */
    tEscena: (cuadro: number) => {
      const k = cuadroEfectivo(cuadro);
      return k < c(cfg.adelanto.hasta) ? cfg.adelanto.historia + k / FPS : k / FPS;
    },
    tVideo: (cuadro: number) => cuadro / FPS,
    /** Exposición al encender la cámara (multiplica a la del video). */
    encendido: (tv: number) => {
      for (const a of A) if (tv >= a.enciende && tv < a.asienta) return mezcla(a.desde, 1, suave(a.enciende, a.asienta, tv));
      return 1;
    },
    osd: (cuadro: number): { reloj: string; pila: number } => {
      const tv = cuadroEfectivo(cuadro) / FPS;
      const i = A.filter((a) => tv >= a.congela).length;
      return { reloj: hms(cfg.relojes[i] + tv - (i ? A[i - 1].enciende : 0)), pila: cfg.pilas[i] };
    },
  };
};
export type Tiempos = ReturnType<typeof crearTiempos>;
