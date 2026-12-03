// Texturas de canvas: la hoja MT-15, la pantalla del cajero, el letrero de SALIDA, el número del nivel, la placa y el
// golpe de la puerta.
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
  { t: 'AVISO A LOS USUARIOS', tam: 88, peso: 700, aire: 10 },
  { t: 'Formato MT-15 · Rev. 1', tam: 46, peso: 400, aire: 120 },
  { t: '1. Conserve su boleto.', tam: 60, peso: 500, aire: 46 },
  { t: '2. Siga siempre las flechas.', tam: 60, peso: 500, aire: 46 },
  { t: '3. Si encuentra su vehículo dos veces,', tam: 58, peso: 600 },
  { t: 'no se acerque al segundo.', tam: 58, peso: 600, sangria: 56, aire: 110 },
  { t: 'Gracias por su visita.', tam: 50, peso: 400 },
  { t: '— La Administración', tam: 50, peso: 400 },
];

export const texturaHoja = (familia: string, aniso: number) => {
  const W = 1080;
  const H = Math.round((W * HOJA_M.h) / HOJA_M.w);
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#e4dbba';
  g.fillRect(0, 0, W, H);
  const azar = azarDe(15);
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
  let y = 165;
  const X = 74;
  RENGLONES.forEach((r, i) => {
    g.font = `${r.peso} ${r.tam}px "${familia}"`;
    g.textAlign = i < 2 ? 'center' : 'left';
    g.fillText(r.t, i < 2 ? W / 2 : X + (r.sangria ?? 0), i === 1 ? y - 8 : y, W - 2 * X);
    if (i === 0) {
      g.fillRect(X, y + 24, W - 2 * X, 6);
      y += 26;
    }
    y += r.tam * 1.3 + (r.aire ?? 0);
  });
  // cinta adhesiva
  g.fillStyle = 'rgba(235,235,220,0.55)';
  g.fillRect(W / 2 - 120, 0, 240, 46);
  return textura(cv, aniso);
};

/** Pantalla del cajero, en la fuente de mapa de bits: gris claro sobre casi negro (el verde es solo de la flecha). */
export const texturaPantalla = (pagado: boolean) => {
  const { cv, g } = lienzo(640, 480);
  g.fillStyle = '#0c1114';
  g.fillRect(0, 0, 640, 480);
  g.fillStyle = '#dfe6e6';
  const poner = (txt: string, y: number, p: number, acento = -1) => {
    const x = Math.round((640 - anchoTexto(txt) * p) / 2);
    for (const [c, r] of celdasTexto(txt)) g.fillRect(x + c * p, y + r * p, p - 0.5, p - 0.5);
    if (acento >= 0) {
      g.fillRect(x + (acento * 6 + 2) * p, y - 2 * p, p - 0.5, p - 0.5);
      g.fillRect(x + (acento * 6 + 3) * p, y - 3 * p, p - 0.5, p - 0.5);
    }
  };
  if (pagado) {
    poner('USTED', 56, 12);
    poner('YA PAGO', 196, 12, 6);
    g.fillRect(70, 318, 500, 5);
    poner('SALIDA 23:06', 358, 8);
  } else {
    poner('INSERTE', 130, 11);
    poner('SU BOLETO', 262, 11);
  }
  return textura(cv, 4);
};

/** Letrero colgado: verde, SALIDA y flecha hacia abajo. */
export const texturaLetrero = (familia: string, aniso: number) => {
  const { cv, g } = lienzo(1040, 352);
  g.fillStyle = '#00b34a';
  g.fillRect(0, 0, 1040, 352);
  g.fillStyle = '#003a18';
  g.fillRect(0, 0, 1040, 14);
  g.fillRect(0, 338, 1040, 14);
  g.fillRect(0, 0, 14, 352);
  g.fillRect(1026, 0, 14, 352);
  g.fillStyle = '#f0fff4';
  g.font = `700 208px "${familia}"`;
  g.textAlign = 'left';
  g.fillText('SALIDA', 60, 250);
  // flecha
  g.fillRect(826, 50, 68, 130);
  g.beginPath();
  g.moveTo(736, 168);
  g.lineTo(984, 168);
  g.lineTo(860, 306);
  g.closePath();
  g.fill();
  return textura(cv, aniso);
};

/** Número del nivel, pintura blanca gastada (alfa). */
export const texturaNumero = (n: number, familia: string) => {
  const { cv, g } = lienzo(256, 256);
  g.fillStyle = '#d8d6cc';
  g.font = `700 230px "${familia}"`;
  g.textAlign = 'center';
  g.fillText(`−${n}`, 122, 210);
  g.globalCompositeOperation = 'destination-out';
  const azar = azarDe(70 + n);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(0,0,0,${0.2 + azar() * 0.4})`;
    g.fillRect(azar() * 256, azar() * 256, 1 + azar() * 4, 1 + azar() * 4);
  }
  return textura(cv, 8);
};

export const texturaPlaca = (familia: string, aniso: number) => {
  const { cv, g } = lienzo(512, 256);
  g.fillStyle = '#cfcdc4';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#3a3a38';
  g.lineWidth = 12;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = '#17181a';
  g.textAlign = 'center';
  g.font = `700 126px "${familia}"`;
  g.fillText('ZMB-2306', 256, 172, 450);
  return textura(cv, aniso);
};

/** Golpe de la puerta: hundido con sombra arriba, brillo abajo y raspones (alfa). */
export const texturaGolpe = () => {
  const { cv, g } = lienzo(512, 384);
  const mancha = (x: number, y: number, rx: number, ry: number, col: string, a: number) => {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, `rgba(${col},${a})`);
    gr.addColorStop(0.6, `rgba(${col},${a * 0.7})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  mancha(256, 165, 200, 120, '8,8,9', 0.85);
  mancha(250, 262, 190, 60, '205,205,200', 0.55);
  mancha(300, 150, 90, 50, '0,0,0', 0.7);
  const azar = azarDe(9);
  for (let i = 0; i < 46; i++) {
    const y = 110 + azar() * 170;
    const x = 60 + azar() * 220;
    g.strokeStyle = azar() > 0.5 ? `rgba(210,206,196,${0.3 + azar() * 0.5})` : `rgba(40,30,24,${0.4 + azar() * 0.5})`;
    g.lineWidth = 1 + azar() * 4;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 60 + azar() * 170, y + (azar() - 0.4) * 26);
    g.stroke();
  }
  return textura(cv, 4);
};
