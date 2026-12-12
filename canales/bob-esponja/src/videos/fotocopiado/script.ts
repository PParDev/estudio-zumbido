// Guion: "Bob Esponja fotocopiado" (T9, ep. 198b / 20b, "CopyBob DittoPants").
//
// Fuentes:
// - Encyclopedia SpongeBobia, "CopyBob DittoPants": https://spongebob.fandom.com/wiki/CopyBob_DittoPants
//   (fiesta y fotocopiadora, corbata pintada de azul con plumón, la copia se hace amiga de Bob y no da la fórmula,
//   305 copias más, tóner barato, se enrollan "como burrito" y desaparecen, el último Bob era el original).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): Enrique Mondragón, --estabilidad 0 --velocidad 1.08, una marca de tono por frase en `tts`.
// `comentario: true` = opinión o chiste del narrador; sus subtítulos van en otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'BOB ESPONJA EN FOTOCOPIA';

export const LINES: Linea[] = [
  { file: 'f01', text: '¿Qué pasa si Plancton fotocopia a Bob Esponja… más de trescientas veces?', tts: '[excited] ¿Qué pasa si Plancton fotocopia a Bob Esponja… más de trescientas veces?', pause: 0.35 },
  { file: 'f02', text: 'Todo empieza en una fiesta en el Balde de Carnada, donde Bob termina con la cara en una fotocopiadora.', tts: '[playful] Todo empieza en una fiesta en el Balde de Carnada, donde Bob termina con la cara en una fotocopiadora.', pause: 0.2 },
  { file: 'f03', text: 'Plancton imprime una copia, le pinta la corbata de azul con un plumón… y listo: otro Bob.', tts: '[playful] Plancton imprime una copia, le pinta la corbata de azul con un plumón… y listo: otro Bob.', pause: 0.3 },
  { file: 'f04', text: 'Un clon de papel. ¿Qué podría salir mal?', tts: '[sarcastic] Un clon de papel. ¿Qué podría salir mal?', pause: 0.4, comentario: true },
  { file: 'f05', text: 'La idea es que la copia le saque la fórmula secreta. Pero llega al Crustáceo, conoce al Bob original… y se hacen mejores amigos.', tts: '[playful] La idea es que la copia le saque la fórmula secreta. Pero llega al Crustáceo, conoce al Bob original… y se hacen mejores amigos.', pause: 0.25 },
  { file: 'f18', text: 'Descubren que tienen todo en común: a los dos les encantan las burbujas y pescar medusas.', tts: '[playful] Descubren que tienen todo en común: a los dos les encantan las burbujas y pescar medusas.', pause: 0.3 },
  { file: 'f06', text: 'Calamardo ve dos Bobs, decide que está soñando… y se vuelve loco.', tts: '[excited] Calamardo ve dos Bobs, decide que está soñando… y se vuelve loco.', pause: 0.25 },
  { file: 'f19', text: 'Y como según él nada es real, hace lo que siempre quiso: intenta volar por el restaurante.', tts: '[excited] Y como según él nada es real, hace lo que siempre quiso: intenta volar por el restaurante.', pause: 0.3 },
  { file: 'f07', text: 'Y cuando Plancton le pide la fórmula, la copia le dice que no: Bob es su amigo.', tts: '[playful] Y cuando Plancton le pide la fórmula, la copia le dice que no: Bob es su amigo.', pause: 0.2 },
  { file: 'f08', text: 'Plancton hace otra copia. Mismo resultado.', tts: '[sarcastic] Plancton hace otra copia. Mismo resultado.', pause: 0.25 },
  { file: 'f09', text: 'Así que se le pasa la mano: imprime más de trescientas.', tts: '[excited] Así que se le pasa la mano: imprime más de trescientas.', pause: 0.2 },
  { file: 'f10', text: 'El Crustáceo se llena de Bobs que cocinan, limpian y hacen todo el trabajo.', tts: '[impressed] El Crustáceo se llena de Bobs que cocinan, limpian y hacen todo el trabajo.', pause: 0.3 },
  { file: 'f20', text: 'Y Don Cangrejo, para no pagar de más, parte un solo cheque… en trescientos chequecitos.', tts: '[sarcastic] Y Don Cangrejo, para no pagar de más, parte un solo cheque… en trescientos chequecitos.', pause: 0.4, comentario: true },
  { file: 'f11', text: 'Pero de pronto, la primera copia se empieza a poner gris.', tts: '[curious] Pero de pronto, la primera copia se empieza a poner gris.', pause: 0.2 },
  { file: 'f12', text: 'Y sale la verdad: Plancton usó tóner barato.', tts: '[playful] Y sale la verdad: Plancton usó tóner barato.', pause: 0.2 },
  { file: 'f13', text: 'Las copias se arrugan, se enrollan como burrito… y desaparecen, una por una.', tts: '[excited] Las copias se arrugan, se enrollan como burrito… y desaparecen, una por una.', pause: 0.35 },
  { file: 'f14', text: 'Moraleja: si vas a clonar a alguien, no te ahorres en el tóner.', tts: '[sarcastic] Moraleja: si vas a clonar a alguien, no te ahorres en el tóner.', pause: 0.4, comentario: true },
  { file: 'f15', text: 'Bob llora por sus amigos de papel, y Plancton, desesperado, le pide la fórmula al último Bob que queda…', tts: '[excited] Bob llora por sus amigos de papel, y Plancton, desesperado, le pide la fórmula al último Bob que queda…', pause: 0.2 },
  { file: 'f16', text: 'que, claro, es el original.', tts: '[playful] que, claro, es el original.', pause: 0.4 },
  { file: 'f21', text: 'Al final, Plancton admite que un solo Bob Esponja ya es más de lo que el mundo aguanta.', tts: '[playful] Al final, Plancton admite que un solo Bob Esponja ya es más de lo que el mundo aguanta.', pause: 0.3 },
  { file: 'f17', text: '¿Tú cuántas copias de ti mismo harías?', tts: '[curious] ¿Tú cuántas copias de ti mismo harías?', pause: 0.8, comentario: true },
];
