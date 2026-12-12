// Guion: "Tiburones vs. Pulpos" (T9).
//
// Fuentes:
// - Encyclopedia SpongeBobia: https://spongebob.fandom.com/wiki/Sharks_vs._Pods (pandilla de tiburones, chicas que gritan, frutero, club que no los deja entrar, rivales pulpos, nota de rescate de Gary, Calamardo en los pulpos, era concurso de baile, Gary de DJ, policía bailando, ganan los tiburones).
// - Dato de biología: Wikipedia, "Shark": https://en.wikipedia.org/wiki/Shark (dientes que se reemplazan toda la vida, en filas como banda transportadora; algunos pierden 30,000 o más).
// - Lo visual se comprobó en el episodio (hojas de contacto).
//
// Estilo animado (skill narrar): una marca de tono por frase en `tts`.
// `comentario: true` = opinión, chiste o dato del narrador; sus subtítulos van en una etiqueta de otro color.
// Cada objeto va en una sola línea sin llaves internas: los scripts de voz lo leen con una expresión regular.
import type { Linea } from '../../shared/ResumenComentado';

// Título en pantalla: el nombre del episodio con una ligera variación.
export const TITULO = 'TIBURONES VS. PULPOS';

export const LINES: Linea[] = [
  { file: 'f01', text: 'Bob Esponja se une a una pandilla de tiburones… y el pleito final contra sus rivales es mañana.', tts: '[excited] Bob Esponja se une a una pandilla de tiburones… y el pleito final contra sus rivales es mañana.', pause: 0.35 },
  { file: 'f02', text: 'Lo ven bailando mientras trapea el Crustáceo, y lo invitan a su pandilla. Bob dice que sí al instante.', tts: '[playful] Lo ven bailando mientras trapea el Crustáceo, y lo invitan a su pandilla. Bob dice que sí al instante.', pause: 0.25 },
  { file: 'f03', text: 'Pasean en su coche: unas chicas gritan y se desmayan, y un frutero les tira toda su fruta encima.', tts: '[excited] Pasean en su coche: unas chicas gritan y se desmayan, y un frutero les tira toda su fruta encima.', pause: 0.25 },
  { file: 'f04', text: 'En el club ni los dejan entrar… y aparecen sus rivales, los pulpos.', tts: '[curious] En el club ni los dejan entrar… y aparecen sus rivales, los pulpos.', pause: 0.3 },
  { file: 'f16', text: 'La policía llega a separarlos, y los dos grupos quedan de verse para el enfrentamiento.', tts: '[curious] La policía llega a separarlos, y los dos grupos quedan de verse para el enfrentamiento.', pause: 0.3 },
  { file: 'f05', text: 'Bob se asusta y decide salirse… pero al llegar a casa encuentra una nota: tienen a Gary.', tts: '[excited] Bob se asusta y decide salirse… pero al llegar a casa encuentra una nota: tienen a Gary.', pause: 0.3 },
  { file: 'f20', text: 'Bob ya pensaba en dejar su trabajo, cambiarse de nombre y esconderse para siempre.', tts: '[curious] Bob ya pensaba en dejar su trabajo, cambiarse de nombre y esconderse para siempre.', pause: 0.3 },
  { file: 'f06', text: 'Dato: los tiburones de verdad cambian de dientes toda la vida. Algunos pierden más de treinta mil.', tts: '[curious] Dato: los tiburones de verdad cambian de dientes toda la vida. Algunos pierden más de treinta mil.', pause: 0.4, comentario: true },
  { file: 'f07', text: 'Bob se pone lentes oscuros, se peina como rockero y entrena con dos espátulas.', tts: '[playful] Bob se pone lentes oscuros, se peina como rockero y entrena con dos espátulas.', pause: 0.25 },
  { file: 'f08', text: 'Llega al encuentro… y descubre que Calamardo está con los pulpos.', tts: '[excited] Llega al encuentro… y descubre que Calamardo está con los pulpos.', pause: 0.3 },
  { file: 'f09', text: 'Pero no era pelea: era un concurso de baile.', tts: '[impressed] Pero no era pelea: era un concurso de baile.', pause: 0.3 },
  { file: 'f10', text: 'Las chicas que gritaban eran fans, el frutero solo quería que comieran más fruta…', tts: '[playful] Las chicas que gritaban eran fans, el frutero solo quería que comieran más fruta…', pause: 0.15 },
  { file: 'f11', text: 'y Gary nunca estuvo secuestrado: era el DJ.', tts: '[playful] y Gary nunca estuvo secuestrado: era el DJ.', pause: 0.3 },
  { file: 'f17', text: 'Y no los dejaban entrar al club porque el que estaba antes de Bob rompió la pista bailando… con los dientes.', tts: '[playful] Y no los dejaban entrar al club porque el que estaba antes de Bob rompió la pista bailando… con los dientes.', pause: 0.3 },
  { file: 'f12', text: 'La pandilla más peligrosa del mar… y su arma secreta es el baile.', tts: '[sarcastic] La pandilla más peligrosa del mar… y su arma secreta es el baile.', pause: 0.4, comentario: true },
  { file: 'f13', text: 'Llega la policía… y se pone a bailar también.', tts: '[excited] Llega la policía… y se pone a bailar también.', pause: 0.3 },
  { file: 'f18', text: 'Y luego llegan otros policías a revisar qué pasa… y también se ponen a bailar.', tts: '[excited] Y luego llegan otros policías a revisar qué pasa… y también se ponen a bailar.', pause: 0.3 },
  { file: 'f14', text: 'Ganan los tiburones, Bob levanta el trofeo y Calamardo se queda sin nada. Como siempre.', tts: '[playful] Ganan los tiburones, Bob levanta el trofeo y Calamardo se queda sin nada. Como siempre.', pause: 0.4 },
  { file: 'f19', text: 'Y Patricio anuncia que salvaron el centro recreativo. Nadie sabe de qué habla.', tts: '[sarcastic] Y Patricio anuncia que salvaron el centro recreativo. Nadie sabe de qué habla.', pause: 0.4, comentario: true },
  { file: 'f15', text: '¿Tú en qué pandilla estarías: tiburones o pulpos?', tts: '[curious] ¿Tú en qué pandilla estarías: tiburones o pulpos?', pause: 0.8, comentario: true },
];
