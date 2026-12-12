// Guion: "Menú ejecutivo" (T9).
//
// Fuentes:
// - Wikipedia, "SpongeBob SquarePants season 9", episodio "The Executive Treatment": https://en.wikipedia.org/wiki/SpongeBob_SquarePants_season_9 (Bob se disfraza de ejecutivo para probar un menú solo para ejecutivos y termina en una empresa).
// - Dato de biología: Wikipedia, "Sponge": https://en.wikipedia.org/wiki/Sponge (las esponjas se alimentan filtrando el agua que entra por los poros de su cuerpo).
// - Lo visual y los segundos de cada toma se comprobaron con la transcripción del doblaje del episodio (Whisper).
//
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

export const TITULO = 'EL MENÚ MÁS EJECUTIVO';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja se disfraza de ejecutivo para probar una hamburguesa… y termina en la junta más peligrosa de una empresa.', tts: '[excited] Bob Esponja se disfraza de ejecutivo para probar una hamburguesa… y termina en la junta más peligrosa de una empresa.', pause: 0.3 },
  { file: 'f02', text: 'En el Crustáceo hay algo nuevo: un menú ejecutivo, solo para hombres de negocios.', tts: '[curious] En el Crustáceo hay algo nuevo: un menú ejecutivo, solo para hombres de negocios.', pause: 0.3 },
  { file: 'f03', text: 'Y los ejecutivos no paran de hablar de lo dinámica y proactiva que es su hamburguesa.', tts: '[sarcastic] Y los ejecutivos no paran de hablar de lo dinámica y proactiva que es su hamburguesa.', pause: 0.3 },
  { file: 'f04', text: 'Bob se muere de ganas de probarla, pero Calamardo le dice que no: ni siquiera está vestido como ejecutivo.', tts: '[playful] Bob se muere de ganas de probarla, pero Calamardo le dice que no: ni siquiera está vestido como ejecutivo.', pause: 0.3 },
  { file: 'f05', text: 'Y Don Cangrejo tiene la solución: le vende una corbata y unos lentes… por veinte dólares.', tts: '[sarcastic] Y Don Cangrejo tiene la solución: le vende una corbata y unos lentes… por veinte dólares.', pause: 0.3 },
  { file: 'f06', text: 'Don Cangrejo no vende hamburguesas. Vende disfraces para comprar hamburguesas.', tts: '[sarcastic] Don Cangrejo no vende hamburguesas. Vende disfraces para comprar hamburguesas.', pause: 0.4, comentario: true },
  { file: 'f07', text: 'Pero antes de dar la primera mordida, un ejecutivo de verdad lo confunde con su compañero y se lo lleva a la oficina.', tts: '[excited] Pero antes de dar la primera mordida, un ejecutivo de verdad lo confunde con su compañero y se lo lleva a la oficina.', pause: 0.3 },
  { file: 'f08', text: 'Directo a la sala de juntas más temida del edificio, donde despiden a más gente que en ninguna otra.', tts: '[curious] Directo a la sala de juntas más temida del edificio, donde despiden a más gente que en ninguna otra.', pause: 0.3 },
  { file: 'f09', text: 'Ahí, el jefe pregunta qué hacer con un accionista enojado. Y Bob responde: una hamburguesa.', tts: '[playful] Ahí, el jefe pregunta qué hacer con un accionista enojado. Y Bob responde: una hamburguesa.', pause: 0.3 },
  { file: 'f10', text: 'Todos se ríen de él. Bob tiene hamburguesas en el cerebro, literalmente.', tts: '[sarcastic] Todos se ríen de él. Bob tiene hamburguesas en el cerebro, literalmente.', pause: 0.3 },
  { file: 'f11', text: 'Dato: en la vida real, las esponjas de mar comen filtrando el agua que entra por los poros de su cuerpo.', tts: '[curious] Dato: en la vida real, las esponjas de mar comen filtrando el agua que entra por los poros de su cuerpo.', pause: 0.4, comentario: true },
  { file: 'f12', text: 'Luego presenta un dibujo de una casita con humo, y el jefe sonríe… que es justo como sonríe cuando está furioso.', tts: '[playful] Luego presenta un dibujo de una casita con humo, y el jefe sonríe… que es justo como sonríe cuando está furioso.', pause: 0.3 },
  { file: 'f13', text: 'Ya sospechan que es un impostor, pero le dan otras catorce oportunidades.', tts: '[curious] Ya sospechan que es un impostor, pero le dan otras catorce oportunidades.', pause: 0.3 },
  { file: 'f14', text: 'Bob trabaja como loco, y al final entrega su reporte oficial.', tts: '[impressed] Bob trabaja como loco, y al final entrega su reporte oficial.', pause: 0.3 },
  { file: 'f15', text: 'El jefe le dice que necesitan a alguien como él… para despedirlo.', tts: '[sarcastic] El jefe le dice que necesitan a alguien como él… para despedirlo.', pause: 0.3 },
  { file: 'f16', text: 'Y Bob confiesa todo: no es ejecutivo, solo es un chico al que le gustan las hamburguesas.', tts: '[curious] Y Bob confiesa todo: no es ejecutivo, solo es un chico al que le gustan las hamburguesas.', pause: 0.3 },
  { file: 'f17', text: 'Pero esa honestidad es justo lo que les faltaba. Ahora sí es ejecutivo… y por fin le dan su menú.', tts: '[excited] Pero esa honestidad es justo lo que les faltaba. Ahora sí es ejecutivo… y por fin le dan su menú.', pause: 0.3 },
  { file: 'f18', text: 'Veinte dólares de corbata, un día de trabajo gratis y una hamburguesa. Gran negocio.', tts: '[sarcastic] Veinte dólares de corbata, un día de trabajo gratis y una hamburguesa. Gran negocio.', pause: 0.4, comentario: true },
  { file: 'f19', text: '¿Tú qué harías por probar una hamburguesa secreta?', tts: '[curious] ¿Tú qué harías por probar una hamburguesa secreta?', pause: 0.8, comentario: true },
];
