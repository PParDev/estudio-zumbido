// Texturas de canvas: la hoja MT-07, la pantalla LCD ámbar (una por estado, en caché), la placa del panel, la placa del
// piso (con 12 o vacía) y el letrero "12" junto a las puertas del pasillo.
import * as THREE from 'three';
import { anchoTexto, celdasTexto } from '../../turno-siguiente/cinta/fuente';

/** Hoja carta en metros. */
export const HOJA_M = { w: 0.216, h: 0.279 };

const lienzo = (w: number, h: number) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  if (!g) throw new Error('Impresos: sin canvas 2d');
  return { cv, g };
};

const textura = (cv: HTMLCanvasElement, aniso: number) => {
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
};

const azarDe = (semilla: number) => {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

const RENGLONES: ReadonlyArray<{ t: string; tam: number; peso: number; sangria?: number; aire?: number }> = [
  { t: 'AVISO A LOS USUARIOS DEL ELEVADOR', tam: 66, peso: 700, aire: 10 },
  { t: 'Formato MT-07 · Rev. 4', tam: 42, peso: 400, aire: 96 },
  { t: '1. Capacidad máxima: 8 personas o 600 kg.', tam: 47, peso: 500, aire: 40 },
  { t: '2. Si la pantalla indica más peso del que', tam: 50, peso: 600 },
  { t: 'usted lleva, no mire el espejo.', tam: 50, peso: 600, sangria: 50, aire: 40 },
  { t: '3. No baje antes de llegar a su piso.', tam: 47, peso: 500, aire: 40 },
  { t: '4. Si las puertas abren en un piso sin', tam: 47, peso: 500 },
  { t: 'número, espere a que se cierren.', tam: 47, peso: 500, sangria: 50, aire: 100 },
  { t: 'Le agradecemos su paciencia.', tam: 44, peso: 400 },
  { t: '— La Administración', tam: 44, peso: 400 },
];

export const texturaHoja = (familia: string, aniso: number) => {
  const W = 1080;
  const H = Math.round((W * HOJA_M.h) / HOJA_M.w);
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#e4dbba';
  g.fillRect(0, 0, W, H);
  const azar = azarDe(7);
  for (let i = 0; i < 40; i++) {
    const x = azar() * W;
    const y = azar() * H;
    const r = 40 + azar() * 160;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(150,120,60,0.10)');
    grad.addColorStop(1, 'rgba(150,120,60,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.fillStyle = '#1d1a15';
  let y = 170;
  const X = 64;
  RENGLONES.forEach((r, i) => {
    g.font = `${r.peso} ${r.tam}px "${familia}"`;
    g.textAlign = i < 2 ? 'center' : 'left';
    g.fillText(r.t, i < 2 ? W / 2 : X + (r.sangria ?? 0), i === 1 ? y - 8 : y, W - 2 * X - (r.sangria ?? 0));
    if (i === 0) {
      g.fillRect(X, y + 24, W - 2 * X, 6);
      y += 26;
    }
    y += r.tam * 1.3 + (r.aire ?? 0);
  });
  // cinta adhesiva arriba y abajo
  g.fillStyle = 'rgba(235,235,220,0.55)';
  g.fillRect(W / 2 - 120, 0, 240, 46);
  g.fillRect(W / 2 - 120, H - 46, 240, 46);
  return textura(cv, aniso);
};

// ── Pantalla LCD: dígitos ámbar en la fuente de mapa de bits, SOBREPESO en rojo ───────────────────────────────────
const LCD_W = 600;
const LCD_H = 360;
export type EstadoLcd = { piso: number; peso: number; baja: boolean; sobrepeso: boolean };
const clave = (e: EstadoLcd) => `${e.piso}|${e.peso}|${e.baja ? 1 : 0}|${e.sobrepeso ? 1 : 0}`;
const cache = new Map<string, THREE.CanvasTexture>();

const dibujarLcd = (e: EstadoLcd) => {
  const { cv, g } = lienzo(LCD_W, LCD_H);
  g.fillStyle = '#120a03';
  g.fillRect(0, 0, LCD_W, LCD_H);
  const poner = (txt: string, x: number, y: number, p: number, color: string) => {
    for (const [c, r] of celdasTexto(txt)) {
      // segmentos "apagados" no; solo los encendidos, con un poco de hueco entre celdas
      g.fillStyle = color;
      g.fillRect(x + c * p, y + r * p, p - 1, p - 1);
    }
  };
  const AMBAR = '#ffb02a';
  const X = 30;
  const XV = X + anchoTexto('PISO') * 7 + 22;
  const piso = e.piso > 0 ? String(e.piso).padStart(2, ' ') : '--';
  poner('PISO', X, 52, 7, AMBAR);
  poner(piso, XV, 24, 12, AMBAR);
  if (e.baja) {
    g.fillStyle = AMBAR;
    g.beginPath();
    g.moveTo(440, 40);
    g.lineTo(530, 40);
    g.lineTo(485, 104);
    g.closePath();
    g.fill();
  }
  g.fillStyle = 'rgba(255,176,42,0.35)';
  g.fillRect(24, 140, LCD_W - 48, 4);
  const peso = e.peso > 0 ? String(e.peso).padStart(3, ' ') : '  0';
  poner('PESO', X, 190, 7, AMBAR);
  poner(`${peso} KG`, XV, 172, 9, AMBAR);
  if (e.sobrepeso) {
    const txt = 'SOBREPESO';
    const pp = 9;
    poner(txt, Math.round((LCD_W - anchoTexto(txt) * pp) / 2), 270, pp, '#ff2a14');
  }
  const tex = textura(cv, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export const texturaLcd = (e: EstadoLcd) => {
  const k = clave(e);
  let tex = cache.get(k);
  if (!tex) {
    tex = dibujarLcd(e);
    cache.set(k, tex);
  }
  return tex;
};
export const desecharLcd = () => {
  cache.forEach((t) => t.dispose());
  cache.clear();
};

/** Placa del panel: acero cepillado con los botones PB y 1–12 (dos columnas) y sus letreros. Alfa = 1. */
export const BOTONES = (() => {
  const lista: Array<{ txt: string; u: number; v: number }> = [];
  const filas = 7;
  // de abajo hacia arriba: PB, 1 2, 3 4, …, 11 12 (dos columnas)
  lista.push({ txt: 'PB', u: 0.3, v: 0.12 });
  for (let i = 1; i <= 12; i++) {
    const fila = Math.ceil(i / 2);
    lista.push({ txt: String(i), u: i % 2 === 1 ? 0.3 : 0.7, v: 0.12 + (fila / (filas - 1)) * 0.5 });
  }
  return lista;
})();

export const texturaPanel = (familia: string, aniso: number) => {
  const W = 256;
  const H = Math.round((W * 0.72) / 0.2);
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#8c8e8f';
  g.fillRect(0, 0, W, H);
  const azar = azarDe(31);
  for (let i = 0; i < 900; i++) {
    const x = azar() * W;
    g.fillStyle = `rgba(${azar() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + azar() * 0.06})`;
    g.fillRect(x, 0, 1, H);
  }
  // hueco de la pantalla (arriba)
  g.fillStyle = '#1b1b1b';
  g.fillRect(14, 48, W - 28, 136);
  for (const b of BOTONES) {
    const x = b.u * W;
    const y = (1 - b.v) * H;
    g.fillStyle = '#5d5f60';
    g.beginPath();
    g.arc(x, y, 30, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#b9bbbb';
    g.beginPath();
    g.arc(x, y, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2a2b2c';
    g.font = `700 ${b.txt.length > 1 ? 20 : 24}px "${familia}"`;
    g.textAlign = 'center';
    g.fillText(b.txt, x, y + 8);
  }
  // llave de servicio
  g.fillStyle = '#3a3b3c';
  g.fillRect(W / 2 - 14, H - 70, 28, 40);
  return textura(cv, aniso);
};

/** Placa del número del piso: "12" o vacía (solo el marco y los tornillos). */
export const texturaPlaca = (numero: string, familia: string, aniso: number) => {
  const { cv, g } = lienzo(460, 300);
  g.fillStyle = '#9fa1a0';
  g.fillRect(0, 0, 460, 300);
  g.strokeStyle = '#555757';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 450, 290);
  g.fillStyle = '#6a6c6c';
  for (const [x, y] of [[26, 26], [434, 26], [26, 274], [434, 274]]) {
    g.beginPath();
    g.arc(x, y, 8, 0, Math.PI * 2);
    g.fill();
  }
  if (numero) {
    g.fillStyle = '#1c1d1e';
    g.font = `700 210px "${familia}"`;
    g.textAlign = 'center';
    g.fillText(numero, 230, 228);
  } else {
    // donde iba el número: un poco más limpio, con dos agujeros de los tornillos que lo sostenían
    g.fillStyle = 'rgba(255,255,255,0.10)';
    g.fillRect(90, 50, 280, 200);
    g.fillStyle = '#3a3b3b';
    for (const x of [150, 310]) {
      g.beginPath();
      g.arc(x, 150, 5, 0, Math.PI * 2);
      g.fill();
    }
  }
  return textura(cv, aniso);
};
