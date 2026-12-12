// Lo que la escena del autolavado necesita saber en cada cuadro. Cada parte de "Túnel de lavado" arma un
// CuadroEscena con sus propios tiempos y cámara; Escena3D solo lo pinta.
import type { EstadoCoche } from './coche';
import type { EstadoTunel } from './tunel';
import type { EstadoOtro } from './otroCoche';
import type { EstadoMano } from './mano';

/** Videocámara en coordenadas del coche: yaw 0 mira al frente (−z), + a la izquierda; pitch + arriba (grados). */
export type Pose = { pos: [number, number, number]; yaw: number; pitch: number; roll: number; fov: number; foco: number };

export type CuadroEscena = {
  /** Segundos de la historia (animan el agua, la espuma, las gotas). */
  t: number;
  zCoche: number;
  /** Cabeceo del coche (grados). */
  cabeceo: number;
  pose: Pose;
  /** Multiplicador de las lámparas del túnel (parpadeos). */
  parpadeo: number;
  ganancia: number;
  coche: EstadoCoche;
  tunel: EstadoTunel;
  /** Gasolinera: cuánto ha salido el ticket; null si no se ve. */
  gasolinera: { ticket: number } | null;
  /** Espuma del parabrisas (la luz que entra al coche sube con ella). */
  espuma: number;
  /** Multiplicador del desenfoque de la lente (1 normal; menos para leer algo de cerca). */
  desenfoque?: number;
  otro?: EstadoOtro;
  mano?: EstadoMano;
};
