// Texturas de canvas del autolavado: letrero de entrada (MT-03), ticket, placa de inspección, pantalla de la caseta,
// fachada, carátula del tablero (con huecos para los tambores), dígitos de los tambores, reloj verde y panel LED.
import * as THREE from 'three';
import { celdasTexto } from '../../turno-siguiente/cinta/fuente';
import { CUADRO, PARCIAL_POS, TAMBOR, TOTAL_POS } from './medidas';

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

const manchas = (g: CanvasRenderingContext2D, W: number, H: number, n: number, color: string, semilla: number) => {
  const azar = azarDe(semilla);
  for (let i = 0; i < n; i++) {
    const x = azar() * W;
    const y = azar() * H;
    const r = (0.04 + azar() * 0.15) * W;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
};

// ── Letrero de entrada: lámina esmaltada amarilla ────────────────────────────────────────────────────────────────
export const texturaLetrero = (familia: string, aniso: number) => {
  const W = 900;
  const H = 1250;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#e2b62c';
  g.fillRect(0, 0, W, H);
  manchas(g, W, H, 30, 'rgba(120,80,20,0.16)', 11);
  // escurrimientos de óxido desde los tornillos
  const azar = azarDe(5);
  for (const [x, y] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]]) {
    const grad = g.createLinearGradient(x, y, x, y + 160);
    grad.addColorStop(0, 'rgba(110,55,20,0.55)');
    grad.addColorStop(1, 'rgba(110,55,20,0)');
    g.fillStyle = grad;
    g.fillRect(x - 6 - azar() * 4, y, 10, 160);
    g.fillStyle = '#5a5246';
    g.beginPath();
    g.arc(x, y, 13, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#1a1712';
  g.lineWidth = 12;
  g.strokeRect(22, 22, W - 44, H - 44);
  g.fillStyle = '#16130f';
  g.textAlign = 'center';
  const linea = (t: string, y: number, tam: number, peso: number) => {
    g.font = `${peso} ${tam}px "${familia}"`;
    g.fillText(t, W / 2, y, W - 120);
  };
  linea('AUTOLAVADO · TÚNEL 1', 150, 74, 700);
  g.fillRect(80, 180, W - 160, 8);
  linea('Formato MT-03 · Rev. 4', 245, 40, 500);
  const reglas = ['PONGA NEUTRAL', 'SUELTE EL VOLANTE', 'NO FRENE', 'NO ABRA LAS PUERTAS'];
  reglas.forEach((r, i) => linea(r, 400 + i * 135, 86, 700));
  linea('Que tenga buen viaje.', 1020, 50, 500);
  linea('— La Administración', 1090, 50, 500);
  return textura(cv, aniso);
};

// ── Ticket de la caseta (papel térmico) ──────────────────────────────────────────────────────────────────────────
export const TICKET_M = { w: 0.058, h: 0.11 };
export const texturaTicket = (familia: string, aniso: number) => {
  const W = 464;
  const H = 880;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#ecebe4';
  g.fillRect(0, 0, W, H);
  manchas(g, W, H, 8, 'rgba(140,130,110,0.10)', 3);
  g.fillStyle = '#2b2a2e';
  g.textAlign = 'center';
  const linea = (t: string, y: number, tam: number, peso: number) => {
    g.font = `${peso} ${tam}px "${familia}"`;
    g.fillText(t, W / 2, y, W - 40);
  };
  linea('AUTOLAVADO', 120, 62, 700);
  linea('TÚNEL 1', 200, 62, 700);
  g.fillRect(40, 240, W - 80, 4);
  linea('LAVADO COMPLETO', 330, 50, 600);
  linea('DURACIÓN 4 MIN', 430, 58, 700);
  linea('$35.00', 540, 78, 700);
  g.fillRect(40, 590, W - 80, 4);
  linea('02:17', 690, 70, 700);
  linea('22.08.97', 770, 44, 500);
  // borde rasgado abajo
  g.fillStyle = 'rgba(0,0,0,0)';
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 16) g.lineTo(x, H - 8 - (x / 16) % 2 * 10);
  g.lineTo(W, H);
  g.closePath();
  g.fill();
  g.globalCompositeOperation = 'source-over';
  return textura(cv, aniso);
};

// ── Placa de inspección (detalle escondido) ──────────────────────────────────────────────────────────────────────
export const texturaPlaca = (familia: string, aniso: number) => {
  const W = 1040;
  const H = 660;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#b9b7ae';
  g.fillRect(0, 0, W, H);
  manchas(g, W, H, 20, 'rgba(70,60,40,0.22)', 21);
  g.strokeStyle = '#3c3a35';
  g.lineWidth = 14;
  g.strokeRect(24, 24, W - 48, H - 48);
  g.fillStyle = '#4b4943';
  for (const [x, y] of [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60]]) {
    g.beginPath();
    g.arc(x, y, 18, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#16140f';
  g.textAlign = 'center';
  g.font = `700 150px "${familia}"`;
  g.fillText('REVISADO', W / 2, 220, W - 160);
  g.font = `700 128px "${familia}"`;
  g.fillText('TRAMO 7 DE 40', W / 2, 390, W - 160);
  g.font = `500 86px "${familia}"`;
  g.fillText('— La Administración', W / 2, 540, W - 160);
  return textura(cv, aniso);
};

// ── Pantalla verde de la caseta ──────────────────────────────────────────────────────────────────────────────────
export const texturaKiosco = (familia: string, aniso: number) => {
  const W = 400;
  const H = 300;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#031208';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#5dff8a';
  g.textAlign = 'center';
  g.font = `700 54px "${familia}"`;
  g.fillText('TÚNEL 1', W / 2, 80);
  g.font = `500 40px "${familia}"`;
  g.fillText('$35.00', W / 2, 150);
  g.font = `600 36px "${familia}"`;
  g.fillText('TOME SU TICKET', W / 2, 230);
  for (let y = 0; y < H; y += 4) {
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(0, y, W, 1);
  }
  return textura(cv, aniso);
};

// ── Fachada del túnel: franja pintada sobre la entrada ───────────────────────────────────────────────────────────
export const texturaFachada = (familia: string, aniso: number) => {
  const W = 1600;
  const H = 260;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#d9d6cc';
  g.fillRect(0, 0, W, H);
  manchas(g, W, H, 24, 'rgba(90,80,60,0.18)', 9);
  g.fillStyle = '#28323c';
  g.fillRect(0, 30, W, 200);
  g.fillStyle = '#e8e4d6';
  g.textAlign = 'center';
  g.font = `700 150px "${familia}"`;
  g.fillText('AUTOLAVADO', W / 2, 185);
  return textura(cv, aniso);
};

// ── Carátula del tablero (fondo negro, números verde pálido; huecos transparentes para los tambores) ─────────────
const PX_M = 4000; // px por metro
export const texturaCaratula = (familia: string, aniso: number) => {
  const W = Math.round(CUADRO.w * PX_M);
  const H = Math.round(CUADRO.h * PX_M);
  const { cv, g } = lienzo(W, H);
  const X = (m: number) => W / 2 + m * PX_M;
  const Y = (m: number) => H / 2 - m * PX_M;
  g.fillStyle = '#0b0c0c';
  g.fillRect(0, 0, W, H);
  const VERDE = '#c8f2c0';
  // velocímetro al centro
  const dial = (cx: number, r: number, n: number, txt: (k: number) => string, tam: number) => {
    g.strokeStyle = VERDE;
    g.fillStyle = VERDE;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let k = 0; k <= n * 2; k++) {
      const ang = Math.PI * (1.25 - (1.5 * k) / (n * 2));
      const largo = k % 2 === 0 ? 0.008 : 0.004;
      g.lineWidth = k % 2 === 0 ? 7 : 4;
      g.beginPath();
      g.moveTo(X(cx + Math.cos(ang) * r), Y(Math.sin(ang) * r));
      g.lineTo(X(cx + Math.cos(ang) * (r - largo)), Y(Math.sin(ang) * (r - largo)));
      g.stroke();
      if (k % 2 === 0) {
        g.font = `600 ${tam}px "${familia}"`;
        g.fillText(txt(k / 2), X(cx + Math.cos(ang) * (r - 0.016)), Y(Math.sin(ang) * (r - 0.016)));
      }
    }
  };
  dial(0, 0.06, 11, (k) => String(k * 20), 46);
  dial(-0.118, 0.045, 8, (k) => String(k), 40);
  // temperatura y gasolina a la derecha
  g.strokeStyle = VERDE;
  g.lineWidth = 7;
  g.beginPath();
  g.arc(X(0.118), Y(0), 0.045 * PX_M, Math.PI * 1.2, Math.PI * 1.8);
  g.stroke();
  g.font = `600 40px "${familia}"`;
  g.fillStyle = VERDE;
  g.fillText('E', X(0.09), Y(0.03));
  g.fillText('F', X(0.146), Y(0.03));
  g.fillText('km/h', X(0), Y(0.026));
  g.font = `600 32px "${familia}"`;
  g.fillText('x1000 r/min', X(-0.118), Y(-0.03));
  // agujas en reposo (naranja apagado)
  const aguja = (cx: number, r: number, ang: number) => {
    g.strokeStyle = '#e07a2a';
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(X(cx), Y(0));
    g.lineTo(X(cx + Math.cos(ang) * r), Y(Math.sin(ang) * r));
    g.stroke();
    g.fillStyle = '#222';
    g.beginPath();
    g.arc(X(cx), Y(0), 26, 0, Math.PI * 2);
    g.fill();
  };
  aguja(0, 0.05, Math.PI * 1.25);
  aguja(-0.118, 0.036, Math.PI * 1.25);
  aguja(0.118, 0.036, Math.PI * 1.32);
  // huecos de los tambores (transparentes) con su marco
  const hueco = (pos: { x: number; y: number }, n: number) => {
    const w = n * TAMBOR.ancho + 0.002;
    const h = 0.0105;
    g.fillStyle = '#2a2b2b';
    g.fillRect(X(pos.x - w / 2) - 10, Y(pos.y + h / 2) - 10, w * PX_M + 20, h * PX_M + 20);
    g.clearRect(X(pos.x - w / 2), Y(pos.y + h / 2), w * PX_M, h * PX_M);
  };
  hueco(TOTAL_POS, 6);
  hueco(PARCIAL_POS, 4);
  // punto decimal entre las unidades y los décimos del parcial
  g.fillStyle = VERDE;
  g.beginPath();
  g.arc(X(PARCIAL_POS.x + TAMBOR.ancho), Y(PARCIAL_POS.y - 0.0044), 6, 0, Math.PI * 2);
  g.fill();
  g.font = `700 30px "${familia}"`;
  g.textAlign = 'left';
  g.fillText('TRIP', X(PARCIAL_POS.x + 0.024), Y(PARCIAL_POS.y));
  return textura(cv, aniso);
};

/** Dígitos de un tambor: 10 celdas de arriba abajo (0…9), cada una centrada en su celda. */
export const texturaDigitos = (familia: string, invertido: boolean) => {
  const W = 128;
  const C = 128;
  const { cv, g } = lienzo(W, C * 10);
  g.fillStyle = invertido ? '#e9e6da' : '#101010';
  g.fillRect(0, 0, W, C * 10);
  g.fillStyle = invertido ? '#111111' : '#ecebe2';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 104px "${familia}"`;
  for (let d = 0; d < 10; d++) g.fillText(String(d), W / 2, C * d + C / 2 + 4);
  // separación entre tambores
  g.fillStyle = 'rgba(0,0,0,0.7)';
  g.fillRect(0, 0, 6, C * 10);
  g.fillRect(W - 6, 0, 6, C * 10);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
};

// ── Reloj digital verde (7 segmentos) ────────────────────────────────────────────────────────────────────────────
const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const relojes = new Map<string, THREE.CanvasTexture>();
export const texturaReloj = (hora: string) => {
  const ya = relojes.get(hora);
  if (ya) return ya;
  const W = 300;
  const H = 112;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#020604';
  g.fillRect(0, 0, W, H);
  const dig = (ch: string, x: number, encendido: boolean) => {
    const s = SEG[ch] ?? '';
    const w = 40;
    const h = 36;
    const e = 8;
    const y = 18;
    const seg: Record<string, [number, number, number, number]> = {
      a: [x + e, y, w - 2 * e, e],
      b: [x + w - e, y + e, e, h - e],
      c: [x + w - e, y + h + e, e, h - e],
      d: [x + e, y + 2 * h, w - 2 * e, e],
      e: [x, y + h + e, e, h - e],
      f: [x, y + e, e, h - e],
      g: [x + e, y + h, w - 2 * e, e],
    };
    for (const k of 'abcdefg') {
      g.fillStyle = encendido && s.includes(k) ? '#7dffa0' : 'rgba(60,120,80,0.10)';
      const r = seg[k];
      g.fillRect(r[0], r[1], r[2], r[3]);
    }
  };
  const [hh, mm] = hora.split(':');
  const x0 = 40;
  dig(hh.length > 1 ? hh[0] : '8', x0, hh.length > 1);
  dig(hh[hh.length - 1], x0 + 56, true);
  g.fillStyle = '#7dffa0';
  g.fillRect(x0 + 112, 40, 8, 8);
  g.fillRect(x0 + 112, 66, 8, 8);
  dig(mm[0], x0 + 134, true);
  dig(mm[1], x0 + 190, true);
  const tex = textura(cv, 4);
  relojes.set(hora, tex);
  return tex;
};

// ── Panel LED rojo: matriz de 64 × 20 puntos con la fuente de mapa de bits (dos renglones con "|") ───────────────
export const LED = { cols: 64, filas: 20 } as const;
const leds = new Map<string, THREE.CanvasTexture>();
// flecha a la derecha (">" en el texto; la fuente del OSD no la tiene)
const FLECHA: ReadonlyArray<readonly [number, number]> = [[2, 1], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [3, 4], [2, 5]];
const celdasLed = (txt: string) => {
  const out = celdasTexto(txt.replace(/Ó/g, 'O').replace(/Á/g, 'A').replace(/>/g, ' '));
  [...txt].forEach((ch, k) => {
    if (ch === 'Ó' || ch === 'Á') out.push([k * 6 + 2, -2] as const, [k * 6 + 3, -3] as const);
    if (ch === '>') for (const [c, f] of FLECHA) out.push([k * 6 + c, f] as const);
  });
  return out;
};
export const texturaLed = (texto: string) => {
  const ya = leds.get(texto);
  if (ya) return ya;
  const P = 16;
  const { cv, g } = lienzo(LED.cols * P, LED.filas * P);
  g.fillStyle = '#060202';
  g.fillRect(0, 0, LED.cols * P, LED.filas * P);
  const on = new Set<string>();
  const renglones = texto ? texto.split('|') : [];
  const y0s = renglones.length === 2 ? [3, 12] : [7];
  renglones.forEach((r, i) => {
    const ancho = r.length * 6 - 1;
    const x0 = Math.floor((LED.cols - ancho) / 2);
    for (const [c, f] of celdasLed(r)) on.add(`${x0 + c},${y0s[i] + f}`);
  });
  for (let f = 0; f < LED.filas; f++) {
    for (let c = 0; c < LED.cols; c++) {
      const prendido = on.has(`${c},${f}`);
      g.fillStyle = prendido ? '#ff2a12' : '#2a0805';
      g.beginPath();
      g.arc(c * P + P / 2, f * P + P / 2, P * (prendido ? 0.42 : 0.3), 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = textura(cv, 4);
  leds.set(texto, tex);
  return tex;
};

export const desecharCaches = () => {
  relojes.forEach((t) => t.dispose());
  relojes.clear();
  leds.forEach((t) => t.dispose());
  leds.clear();
};

// ── Consola del tablero: dos rejillas, radio de casete sin marca y controles del clima ───────────────────────────
export const texturaConsola = (familia: string, aniso: number) => {
  const W = 440;
  const H = 520;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#26272a';
  g.fillRect(0, 0, W, H);
  manchas(g, W, H, 10, 'rgba(255,255,255,0.03)', 41);
  // rejillas
  for (const x0 of [22, 232]) {
    g.fillStyle = '#0c0c0d';
    g.fillRect(x0, 18, 186, 120);
    g.fillStyle = '#3a3b3f';
    for (let k = 0; k < 7; k++) g.fillRect(x0 + 6, 28 + k * 16, 174, 6);
    g.fillStyle = '#55565a';
    g.fillRect(x0 + 84, 20, 18, 116);
  }
  // radio: frente gris oscuro, puerta del casete, pantalla apagada, dos perillas y cinco botones
  g.fillStyle = '#18181a';
  g.fillRect(16, 162, W - 32, 150);
  g.fillStyle = '#0a0a0b';
  g.fillRect(110, 182, 220, 46);
  g.fillStyle = '#2c2d30';
  g.fillRect(116, 188, 208, 34);
  g.fillStyle = '#121f16';
  g.fillRect(150, 238, 140, 30);
  g.fillStyle = '#2d4a34';
  g.font = `600 24px "${familia}"`;
  g.textAlign = 'center';
  g.fillText('FM  98.5', W / 2, 262);
  for (const x of [60, W - 60]) {
    g.fillStyle = '#3d3e42';
    g.beginPath();
    g.arc(x, 236, 30, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1b1b1d';
    g.beginPath();
    g.arc(x, 236, 20, 0, Math.PI * 2);
    g.fill();
  }
  for (let k = 0; k < 5; k++) {
    g.fillStyle = '#3a3b3f';
    g.fillRect(112 + k * 44, 278, 36, 20);
  }
  // clima: tres corredizas con su escala y una perilla del ventilador
  g.fillStyle = '#9a9b97';
  g.font = `600 20px "${familia}"`;
  ['TEMP', 'AIRE', 'VENT'].forEach((t, i) => {
    const y = 350 + i * 52;
    g.fillStyle = '#0d0d0e';
    g.fillRect(40, y, 250, 12);
    g.fillStyle = '#6b6c6a';
    g.fillRect(40 + 60 + i * 50, y - 10, 22, 32);
    g.fillStyle = '#8a8b87';
    g.textAlign = 'left';
    g.fillText(t, 300, y + 14);
  });
  g.fillStyle = '#3d3e42';
  g.beginPath();
  g.arc(W - 46, 404, 26, 0, Math.PI * 2);
  g.fill();
  return textura(cv, aniso);
};

// ── Tarjeta enmicada de la Administración (detalle escondido de la Parte 2) ─────────────────────────────────────
export const texturaTarjeta = (familia: string, aniso: number) => {
  const W = 900;
  const H = 640;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#e6e1d2';
  g.fillRect(0, 0, W, H);
  manchas(g, W, H, 14, 'rgba(110,95,60,0.16)', 77);
  // la mica: brillo en diagonal y orilla más clara
  const brillo = g.createLinearGradient(0, 0, W, H);
  brillo.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  brillo.addColorStop(0.42, 'rgba(255,255,255,0.0)');
  brillo.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  brillo.addColorStop(0.58, 'rgba(255,255,255,0.0)');
  g.fillStyle = brillo;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2b2924';
  g.lineWidth = 10;
  g.strokeRect(34, 34, W - 68, H - 68);
  g.fillStyle = '#5a5650';
  for (const [x, y] of [[20, 20], [W - 20, 20], [20, H - 20], [W - 20, H - 20]]) {
    g.beginPath();
    g.arc(x, y, 12, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#15130f';
  g.textAlign = 'center';
  const linea = (t: string, y: number, tam: number, peso: number) => {
    g.font = `${peso} ${tam}px "${familia}"`;
    g.fillText(t, W / 2, y, W - 120);
  };
  linea('SI EL PANEL LE PIDE ALGO', 165, 82, 700);
  linea('QUE ESTE LETRERO NO,', 275, 82, 700);
  linea('NO LO HAGA.', 395, 96, 700);
  linea('— La Administración', 530, 62, 500);
  return textura(cv, aniso);
};

// ── Cuadro de instrumentos del otro coche: agujas, y el parcial grande en su ventanita (040.0) ──────────────────
export const texturaCuadroOtro = (familia: string, aniso: number, parcial: string) => {
  const W = 1200;
  const H = 460;
  const { cv, g } = lienzo(W, H);
  g.fillStyle = '#0a0b0b';
  g.fillRect(0, 0, W, H);
  const AMBAR = '#f0c98a';
  g.strokeStyle = AMBAR;
  g.lineWidth = 10;
  for (const [x, r] of [[330, 170], [870, 170]] as const) {
    g.beginPath();
    g.arc(x, 250, r, Math.PI * 0.8, Math.PI * 2.2);
    g.stroke();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * (0.8 + (1.4 * k) / 10);
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r, 250 + Math.sin(a) * r);
      g.lineTo(x + Math.cos(a) * (r - 28), 250 + Math.sin(a) * (r - 28));
      g.stroke();
    }
  }
  // ventanita del parcial, al centro y grande
  g.fillStyle = '#ece8dc';
  g.fillRect(430, 300, 340, 120);
  g.fillStyle = '#0d0d0d';
  g.font = `700 104px "${familia}"`;
  g.textAlign = 'center';
  g.fillText(parcial, 600, 400);
  g.fillStyle = AMBAR;
  g.font = `600 40px "${familia}"`;
  g.fillText('TRIP', 600, 285);
  return textura(cv, aniso);
};
