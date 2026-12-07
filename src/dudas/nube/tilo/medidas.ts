// Tilo: medidas y colores de la biblia (canales/dudas/biblia/estilo.md). No se cambian de un video a otro.
// Unidades: metros. Origen en el piso, entre los pies; Tilo mira a +z.

export const COLOR = {
  piel: '#F2B48C',
  sudadera: '#5FC9A8',
  cordon: '#FFFFFF',
  pantalon: '#2E3A5C',
  tenis: '#E8553E',
  suela: '#FFFFFF',
  pelo: '#3B2A20',
  ojo: '#FFFFFF',
  pupila: '#16121A',
  mejilla: '#F08E86',
  boca: '#4A1C28',
  lengua: '#E8707A',
} as const;

export const MED = {
  /** alto total con pelo (sin remolino): ~1 m */
  alto: 0.99,
  cabeza: { r: 0.235, escala: [1.06, 0.97, 1.0] as [number, number, number], sobreCuello: 0.215 },
  cuello: { y: 0.53 },
  cadera: { y: 0.24, separacion: 0.075 },
  muslo: { r: 0.056, largo: 0.075 },
  pantorrilla: { r: 0.04, largo: 0.095 },
  tobillo: 0.07,
  hombro: { x: 0.148, y: 0.49 },
  brazo: { r: 0.043, largo: 0.105 },
  antebrazo: { r: 0.039, largo: 0.085 },
  palma: 0.044,
  dedo: { r: 0.017, largo: 0.03 },
} as const;
