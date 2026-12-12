// "Túnel de lavado · Parte 1": lo que la escena pinta en cada cuadro (escena/tipos.ts), armado con tiempos.ts y la
// cámara de camara.ts.
import { pose } from './camara';
import {
  abolladuras,
  agua,
  BANDA,
  botonParcial,
  cepillosGiran,
  curvaParpadeo,
  espuma,
  espumaLados,
  gananciaAuto,
  hueco,
  horaTablero,
  PALANCA_N,
  panelTexto,
  parcial,
  sacudidaCoche,
  seguroAtrasDer,
  seguroAtrasIzq,
  seguroConductor,
  sombraCepillos,
  suave,
  tEscena,
  ticketFuera,
  tierra,
  tiras,
  total,
  velParcial,
  zCoche,
} from './tiempos';
import type { CuadroEscena } from './escena/tipos';

export const guionParte1 = (cuadro: number): CuadroEscena => {
  const t = tEscena(cuadro);
  const z = zCoche(t);
  const parpadeo = curvaParpadeo(t);
  const giro = cepillosGiran(t);
  return {
    t,
    zCoche: z,
    cabeceo: sacudidaCoche(t) * 0.35,
    pose: pose(t),
    parpadeo,
    ganancia: gananciaAuto(t),
    espuma: espuma(t),
    gasolinera: { ticket: ticketFuera(t) },
    coche: {
      parcial: parcial(t),
      total: total(t),
      velParcial: velParcial(t),
      reloj: horaTablero(t),
      palanca: t < PALANCA_N ? 'D' : 'N',
      seguros: { conductor: seguroConductor(t), atrasIzq: seguroAtrasIzq(t), atrasDer: seguroAtrasDer(t) },
      abolladuras: abolladuras(t),
      botonParcial: botonParcial(t),
      vidrios: { espuma: espuma(t), espumaLados: espumaLados(t), agua: agua(t), tierra: tierra(t), tiras: tiras(t), hueco: hueco(t), ventanaAbajo: t < 12.6 },
      sombra: sombraCepillos(t),
    },
    tunel: {
      zCoche: z,
      giro: t * 9 * giro,
      pegados: suave(26.0, 27.5, t) * (1 - suave(35.0, 36.5, t)),
      panel: panelTexto(t),
      banda: (t - BANDA.jala) * BANDA.vel * (t < BANDA.para ? 1 : 0) * 3,
      luz: parpadeo,
    },
  };
};
