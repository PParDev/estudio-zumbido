// Impresos de "Cliente detrás": la hoja de reglas MT-12 (papel amarillento, legible) y la etiqueta del monitor de
// seguridad ("CAM n" y la hora, en la fuente de mapa de bits del OSD).
import * as THREE from 'three';
import { celdasTexto } from '../../turno-siguiente/cinta/fuente';

/** Hoja carta en metros. */
export const HOJA_M = { w: 0.216, h: 0.279 };

const RENGLONES: ReadonlyArray<{ t: string; tam: number; peso: number; sangria?: number; aire?: number }> = [
  { t: 'AVISO A LOS CLIENTES', tam: 92, peso: 700, aire: 10 },
  { t: 'Formato MT-12 · Rev. 2', tam: 46, peso: 400, aire: 70 },
  { t: '1. Si no hay cajero, deje el', tam: 62, peso: 500 },
  { t: 'dinero exacto.', tam: 62, peso: 500, sangria: 62, aire: 34 },
  { t: '2. No use el baño.', tam: 62, peso: 500, aire: 34 },
  { t: '3. Si en el monitor aparece', tam: 62, peso: 600 },
  { t: 'alguien detrás de usted,', tam: 62, peso: 600, sangria: 62 },
  { t: 'no voltee. Pague y salga.', tam: 62, peso: 600, sangria: 62, aire: 80 },
  { t: 'Gracias por su preferencia.', tam: 50, peso: 400 },
  { t: '— La Administración', tam: 50, peso: 400 },
];

export const texturaHoja = (familia: string, aniso: number) => {
  const W = 1080;
  const H = Math.round((W * HOJA_M.h) / HOJA_M.w);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  if (!g) throw new Error('Hoja: sin canvas 2d');
  // papel amarillento con manchas suaves
  g.fillStyle = '#e6dcb8';
  g.fillRect(0, 0, W, H);
  let s = 12;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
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
  g.textBaseline = 'alphabetic';
  let y = 150;
  const X = 80;
  for (const r of RENGLONES) {
    g.font = `${r.peso} ${r.tam}px "${familia}"`;
    if (r.tam === 92) {
      g.textAlign = 'center';
      g.fillText(r.t, W / 2, y);
      g.fillRect(X, y + 22, W - 2 * X, 6);
      y += 26;
    } else if (r.tam === 46) {
      g.textAlign = 'center';
      g.fillText(r.t, W / 2, y + 30);
    } else {
      g.textAlign = 'left';
      g.fillText(r.t, X + (r.sangria ?? 0), y);
    }
    y += r.tam * 1.28 + (r.aire ?? 0);
  }
  // cinta adhesiva arriba
  g.fillStyle = 'rgba(235,235,220,0.55)';
  g.fillRect(W / 2 - 120, 0, 240, 50);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = aniso;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
};

/** Etiqueta del monitor (canvas 320 × 240, blanco sobre transparente → canal r). Se redibuja cuando cambia. */
export const crearEtiqueta = () => {
  const cv = document.createElement('canvas');
  cv.width = 320;
  cv.height = 240;
  const g = cv.getContext('2d');
  if (!g) throw new Error('Etiqueta: sin canvas 2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  let ultimo = '';
  const escribir = (txt: string, x: number, y: number, p: number) => {
    for (const [c, r] of celdasTexto(txt)) g.fillRect(x + c * p, y + r * p, p, p);
  };
  const poner = (cam: number, hora: string) => {
    const clave = `${cam}|${hora}`;
    if (clave === ultimo) return;
    ultimo = clave;
    g.fillStyle = '#000';
    g.fillRect(0, 0, 320, 240);
    g.fillStyle = '#fff';
    escribir(`CAM ${cam}`, 12, 8, 4);
    escribir(hora, 320 - 12 - (hora.length * 6 - 1) * 4, 8, 4);
    escribir('14-02-98', 14, 240 - 12 - 21, 2);
    tex.needsUpdate = true;
  };
  return { tex, poner };
};
