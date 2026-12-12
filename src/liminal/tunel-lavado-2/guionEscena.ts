// "Túnel de lavado · Parte 2": lo que la escena de la Parte 1 (../tunel-lavado-1/escena) pinta en cada cuadro.
import { pose } from './camara';
import {
  abolladuras,
  agua,
  banda,
  copiloto,
  domo,
  espuma,
  espumaLados,
  ganancia,
  giroCepillos,
  horaTablero,
  hueco,
  luzOtro,
  mano,
  nudillos,
  OTRO_X,
  OTRO_Z,
  palmas,
  panelTexto,
  parcial,
  pegados,
  sacudidaCoche,
  seguroConductor,
  sombraCepillos,
  suave,
  tEscena,
  total,
  velParcial,
  zCoche,
} from './tiempos';
import type { CuadroEscena } from '../tunel-lavado-1/escena/tipos';

export const guionParte2 = (cuadro: number): CuadroEscena => {
  const t = tEscena(cuadro);
  const z = zCoche(t);
  const sombra = sombraCepillos(t);
  return {
    t,
    zCoche: z,
    cabeceo: sacudidaCoche(t) * 0.35,
    pose: pose(t),
    parpadeo: 1,
    ganancia: ganancia(t),
    // el parcial se lee nítido mientras el narrador dice «Cuarenta y uno»
    desenfoque: 1 - 0.7 * suave(37.9, 38.3, t) * (1 - suave(40.6, 41.0, t)),
    espuma: espuma(t),
    gasolinera: null,
    coche: {
      parcial: parcial(t),
      total: total(t),
      velParcial: velParcial(t),
      reloj: horaTablero(),
      palanca: 'N',
      seguros: { conductor: seguroConductor(t), atrasIzq: 0, atrasDer: 0 },
      abolladuras: abolladuras(t),
      botonParcial: 0,
      vidrios: { espuma: espuma(t), espumaLados: espumaLados(t), agua: agua(t), tierra: 0, tiras: 0, hueco: hueco(t), ventanaAbajo: false },
      sombra,
      palmas: palmas(t),
      nudillos: nudillos(t),
      copiloto: copiloto(t),
      domo: domo(t),
    },
    tunel: {
      zCoche: z,
      giro: giroCepillos(t),
      pegados: pegados(t),
      panel: panelTexto(t),
      banda: banda(t) * 3,
      luz: 1,
    },
    otro: { x: OTRO_X, z: OTRO_Z, luz: luzOtro(t), t },
    mano: mano(t),
  };
};
