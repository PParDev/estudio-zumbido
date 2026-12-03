// Las 4 hojas como texturas de canvas, con el texto EXACTO de guion.md ("Texto completo de los carteles").
// Diseño de plano-del-lugar.md ("Impresos") con el cuerpo de las reglas a 34 pt / 41 pt (ficha D6).
// Canvas a 200 dpi (7.874 px/mm) con 12 mm de margen alrededor del papel para que la cinta pueda salirse de la hoja.
import * as THREE from 'three';
import { mulberry32 } from '../camara';

export const PAPEL_MM = { w: 216, h: 279 };
export const MARGEN_MM = 12;
const PX_MM = 200 / 25.4;
const PT = 200 / 72; // px por punto a 200 dpi

type Regla = { num: string; renglones: string[] };
type Hoja = {
  encabezado: string;
  formato: string;
  reglas: Regla[];
  despedida: string;
  firma: string;
  sujecion: 'chinches' | 'cinta-h' | 'cinta-diag' | 'cinta-v';
  vejez: number; // 0 nueva … 1 vieja (orillas más amarillas)
  toner: string;
};

export const HOJAS: Record<1 | 2 | 3 | 4, Hoja> = {
  1: {
    encabezado: 'AVISO A LOS USUARIOS',
    formato: 'Formato MT-01 · Rev. 3',
    reglas: [
      { num: '1.', renglones: ['Tome su turno.'] },
      { num: '2.', renglones: ['Espere sentado.'] },
      { num: '3.', renglones: ['Tenga su comprobante', 'a la mano.'] },
      { num: '4.', renglones: ['No se acerque a una', 'ventanilla si no lo', 'han llamado.'] },
    ],
    despedida: 'Gracias por su paciencia.',
    firma: '— La Administración',
    sujecion: 'chinches',
    vejez: 1,
    toner: '#2a2925',
  },
  2: {
    encabezado: 'AVISO A LOS USUARIOS',
    formato: 'Formato MT-01 · Rev. 4',
    reglas: [
      { num: '1.', renglones: ['Los turnos se llaman', 'en orden.'] },
      { num: '2.', renglones: ['Si oye un número menor', 'después de uno mayor,', 'no lo repita.'] },
      { num: '3.', renglones: ['No voltee a ver quién', 'se levanta.'] },
    ],
    despedida: 'Gracias por su paciencia.',
    firma: '— La Administración',
    sujecion: 'cinta-h',
    vejez: 0.6,
    toner: '#2a2925',
  },
  3: {
    encabezado: 'VENTANILLA 3',
    formato: 'Formato MT-07 · Rev. 1',
    reglas: [
      { num: '1.', renglones: ['Esta ventanilla', 'no atiende.'] },
      { num: '2.', renglones: ['No espere frente a ella.'] },
      { num: '3.', renglones: ['Si lo llaman,', 'preséntese aquí.'] },
    ],
    despedida: 'Disculpe las molestias.',
    firma: '— La Administración',
    sujecion: 'cinta-diag',
    vejez: 0.4,
    toner: '#2a2925',
  },
  4: {
    encabezado: 'AVISO AL USUARIO',
    formato: 'Formato MT-01 · Rev. 5',
    reglas: [
      { num: '1.', renglones: ['Si está viendo esta', 'grabación, usted tiene', 'el turno siguiente.'] },
      { num: '2.', renglones: ['Permanezca en su lugar.'] },
      { num: '3.', renglones: ['Será atendido.'] },
    ],
    despedida: 'Gracias por esperar.',
    firma: '— La Administración',
    sujecion: 'cinta-v',
    vejez: 0.1,
    toner: '#1f1e1b',
  },
};

const mm = (v: number) => v * PX_MM;

const dibujarHoja = (n: 1 | 2 | 3 | 4, familia: string) => {
  const h = HOJAS[n];
  const W = Math.round(mm(PAPEL_MM.w + 2 * MARGEN_MM));
  const H = Math.round(mm(PAPEL_MM.h + 2 * MARGEN_MM));
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d') as CanvasRenderingContext2D;
  const ox = mm(MARGEN_MM);
  const oy = mm(MARGEN_MM);
  const pw = mm(PAPEL_MM.w);
  const ph = mm(PAPEL_MM.h);

  // Papel: bond láser amarillento con las orillas 6 mm más amarillas
  ctx.fillStyle = '#efe6c8';
  ctx.fillRect(ox, oy, pw, ph);
  const orilla = mm(6 + 3 * h.vejez);
  const amarillo = `rgba(228,215,176,${0.75 + 0.25 * h.vejez})`;
  const lados: Array<[number, number, number, number, number, number, number, number]> = [
    [ox, oy, ox + orilla, oy, ox, oy, orilla, ph],
    [ox + pw, oy, ox + pw - orilla, oy, ox + pw - orilla, oy, orilla, ph],
    [ox, oy, ox, oy + orilla, ox, oy, pw, orilla],
    [ox, oy + ph, ox, oy + ph - orilla, ox, oy + ph - orilla, pw, orilla],
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of lados) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, amarillo);
    g.addColorStop(1, 'rgba(228,215,176,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  }

  // Texto
  const tinta = h.toner;
  const x = ox + mm(22);
  let y = oy + mm(24);
  ctx.fillStyle = tinta;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${40 * PT}px "${familia}"`;
  y += 40 * PT * 0.78;
  ctx.fillText(h.encabezado, x, y);
  y += 16 * PT * 1.55;
  ctx.font = `400 ${16 * PT}px "${familia}"`;
  ctx.fillStyle = '#5c584d';
  ctx.fillText(h.formato, x, y);
  y += mm(4);
  ctx.fillStyle = tinta;
  ctx.fillRect(x, y, pw - mm(44), 1 * PT);
  y += mm(6);

  ctx.font = `500 ${34 * PT}px "${familia}"`;
  const sangria = ctx.measureText('1. ').width;
  const leading = 41 * PT;
  for (const r of h.reglas) {
    for (let k = 0; k < r.renglones.length; k++) {
      y += leading;
      if (k === 0) ctx.fillText(r.num, x, y);
      ctx.fillText(r.renglones[k], x + sangria, y);
    }
    y += leading * 0.28;
  }
  y += mm(10);
  ctx.fillRect(x, y, pw - mm(44), 1 * PT);
  y += mm(8) + 24 * PT * 0.8;
  ctx.font = `400 ${24 * PT}px "${familia}"`;
  ctx.fillText(h.despedida, x, y);
  y += 24 * PT * 1.35;
  ctx.font = `600 ${24 * PT}px "${familia}"`;
  ctx.fillText(h.firma, x, y);

  // Impresora cansada: banda horizontal de tóner 5 % más clara a un tercio de la hoja
  ctx.globalCompositeOperation = 'lighten'; // solo aclara lo oscuro (el tóner); el papel queda igual
  ctx.fillStyle = '#36342f';
  ctx.fillRect(ox, oy + ph / 3 - mm(4), pw, mm(8));
  ctx.globalCompositeOperation = 'source-over';

  // Grano de papel muy fino (determinista) solo dentro del papel
  const img = ctx.getImageData(Math.round(ox), Math.round(oy), Math.round(pw), Math.round(ph));
  const d = img.data;
  const rnd = mulberry32(52 + n);
  for (let k = 0; k < d.length; k += 4) {
    const v = (rnd() - 0.5) * 9;
    d[k] += v;
    d[k + 1] += v;
    d[k + 2] += v * 0.8;
  }
  ctx.putImageData(img, Math.round(ox), Math.round(oy));

  // Sujeción
  const cinta = (cx: number, cy: number, w: number, hh: number, ang: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(230,221,186,0.55)';
    ctx.fillRect(-w / 2, -hh / 2, w, hh);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(-w / 2, -hh / 2, w, hh * 0.25);
    ctx.restore();
  };
  if (h.sujecion === 'chinches') {
    const r = mm(4.5);
    for (const [cx, cy] of [
      [ox + mm(12), oy + mm(12)],
      [ox + pw - mm(12), oy + mm(12)],
      [ox + mm(12), oy + ph - mm(12)],
      [ox + pw - mm(12), oy + ph - mm(12)],
    ]) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.arc(cx + mm(0.8), cy + mm(1), r, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, '#d2d4cd');
      g.addColorStop(1, '#8e908a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // esquina inferior derecha levantada 1 cm (fuera del texto): solo un sombreado
    ctx.fillStyle = 'rgba(80,70,40,0.12)';
    ctx.beginPath();
    ctx.moveTo(ox + pw, oy + ph - mm(10));
    ctx.lineTo(ox + pw, oy + ph);
    ctx.lineTo(ox + pw - mm(10), oy + ph);
    ctx.closePath();
    ctx.fill();
  } else if (h.sujecion === 'cinta-h') {
    cinta(ox + pw / 2, oy, mm(60), mm(19), 0.01);
    cinta(ox + pw / 2, oy + ph, mm(60), mm(19), -0.012);
  } else if (h.sujecion === 'cinta-diag') {
    cinta(ox + mm(6), oy + mm(6), mm(45), mm(17), -Math.PI / 4);
    cinta(ox + pw - mm(6), oy + mm(6), mm(45), mm(17), Math.PI / 4);
    cinta(ox + mm(6), oy + ph - mm(6), mm(45), mm(17), Math.PI / 4);
    cinta(ox + pw - mm(6), oy + ph - mm(6), mm(45), mm(17), -Math.PI / 4);
  } else {
    cinta(ox, oy + ph / 2, mm(19), mm(60), 0.01);
    cinta(ox + pw, oy + ph / 2, mm(19), mm(60), -0.01);
  }
  return cv;
};

export const texturaDeCanvas = (cv: HTMLCanvasElement, aniso: number) => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
};

export const texturaHoja = (n: 1 | 2 | 3 | 4, familia: string, aniso: number) => texturaDeCanvas(dibujarHoja(n, familia), aniso);

/** Medidas del plano de cada hoja en metros (papel + margen para la cinta). */
export const PLANO_HOJA = { w: (PAPEL_MM.w + 2 * MARGEN_MM) / 1000, h: (PAPEL_MM.h + 2 * MARGEN_MM) / 1000 };

/** Atlas de placas de número de ventanilla (1 … 13), 4 × 4 celdas de 256 px. */
export const texturaPlacas = (familia: string, aniso: number) => {
  const S = 256;
  const cv = document.createElement('canvas');
  cv.width = S * 4;
  cv.height = S * 4;
  const ctx = cv.getContext('2d') as CanvasRenderingContext2D;
  for (let k = 0; k < 16; k++) {
    const cx = (k % 4) * S;
    const cy = Math.floor(k / 4) * S;
    ctx.fillStyle = '#e2dfcd';
    ctx.fillRect(cx, cy, S, S);
    ctx.fillStyle = '#2b3d31';
    ctx.font = `600 ${S * 0.66}px "${familia}"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(k + 1), cx + S / 2, cy + S / 2 + S * 0.03);
  }
  return texturaDeCanvas(cv, aniso);
};
