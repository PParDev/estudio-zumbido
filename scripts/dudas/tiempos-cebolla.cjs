// Uso: node scripts/dudas/tiempos-cebolla.cjs public/audio/dudas/cebolla  → números para src/dudas/cebolla/video/tiempos.ts y DURACION
const fs = require('fs');
const dir = process.argv[2];
const j = JSON.parse(fs.readFileSync(dir + '/palabras.json', 'utf8'));
const frases = j.frases || [];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const F = (id) => {
  const f = frases.find((x) => String(x.id).toUpperCase() === id);
  if (!f) throw new Error('falta ' + id + ' (ids: ' + frases.map((x) => x.id).join(',') + ')');
  return f;
};
const ini = (id) => F(id).palabras[0].inicio;
const fin = (id) => F(id).palabras[F(id).palabras.length - 1].fin;
const w = (id, palabra, n = 0) => {
  const ps = F(id).palabras.filter((p) => norm(p.texto).startsWith(norm(palabra)));
  if (!ps[n]) throw new Error('falta "' + palabra + '" en ' + id + ': ' + F(id).palabras.map((p) => p.texto).join(' '));
  return ps[n].inicio;
};
// duración de mezcla.wav (encabezado RIFF)
const b = fs.readFileSync(dir + '/mezcla.wav');
let off = 12;
let rate = 0;
let bloque = 0;
let datos = 0;
while (off < b.length - 8) {
  const id = b.toString('ascii', off, off + 4);
  const tam = b.readUInt32LE(off + 4);
  if (id === 'fmt ') {
    rate = b.readUInt32LE(off + 12);
    bloque = b.readUInt16LE(off + 20);
  }
  if (id === 'data') {
    datos = tam;
    break;
  }
  off += 8 + tam + (tam % 2);
}
const dur = datos / bloque / rate;
const r = (x) => Math.round(x * 100) / 100;
const T = {
  n1: ini('N1'),
  mm: fin('N1') + 0.2,
  pregunta: fin('N1') + 0.6,
  n2: ini('N2'),
  hm: ini('N3') - 0.8,
  n3: ini('N3'),
  clang: fin('N3') + 0.15,
  n5: ini('N5'),
  capas: w('N5', 'capas'),
  cajitas: w('N5', 'cajitas'),
  n6: ini('N6'),
  enzima1: w('N6', 'enzima'),
  separadas: w('N6', 'separadas'),
  n8: ini('N8'),
  rompen: w('N8', 'rompen'),
  cambia: w('N8', 'cambia'),
  segunda: w('N8', 'segunda'),
  gas: w('N8', 'gas'),
  n9: ini('N9'),
  ay: ini('N10') - 0.8,
  n10: ini('N10'),
  ajo: w('N10', 'ajo'),
  segunda2: w('N10', 'segunda'),
  n11: ini('N11'),
  defensa: w('N11', 'defensa'),
  morder: w('N11', 'morder'),
  risa: ini('N12') - 0.6,
  n12: ini('N12'),
  treinta: w('N12', 'treinta'),
  n13: ini('N13'),
  escupe: w('N13', 'escupe'),
  sesenta: w('N13', 'sesenta'),
  glup: ini('N14') - 0.6,
  n14: ini('N14'),
  cornea: w('N14', 'cornea'),
  nervios: w('N14', 'nervios'),
  n15: ini('N15'),
  alarma: w('N15', 'alarma'),
  llave: w('N15', 'llave'),
  lavar: w('N15', 'lavar'),
  n16: ini('N16'),
  pica: w('N16', 'pica'),
  lava: w('N16', 'lava'),
  n17: ini('N17'),
  aire: w('N17', 'aire'),
  enfriarla: w('N17', 'enfriarla'),
  descongela: fin('N17') + 0.4,
  n18: ini('N18'),
  lado: ini('N18') + 1.6,
};
for (const k of Object.keys(T)) T[k] = r(T[k]);
console.log(JSON.stringify(T));
console.log('DURACION', r(dur), 'fin N18', r(fin('N18')));
