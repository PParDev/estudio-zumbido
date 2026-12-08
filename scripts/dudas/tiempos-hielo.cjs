// imprime los T de hielo sacados de palabras.json y la duración de mezcla.wav
const fs = require('fs');
const dir = process.argv[2];
const j = JSON.parse(fs.readFileSync(dir + '/palabras.json', 'utf8'));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const frases = j.frases || [];
console.log('ids:', frases.map((f) => f.id).join(' '));
const F = (n) => frases.find((f) => norm(f.id) === 'n' + n) || frases[n - 1];
const pal = (n, w, k = 0) => { const f = F(n); const ps = f.palabras.filter((p) => norm(p.texto).startsWith(w)); return ps[k] ? ps[k].inicio : NaN; };
const ini = (n) => F(n).palabras[0].inicio;
const fin = (n) => F(n).palabras[F(n).palabras.length - 1].fin;
const T = {
  n1: ini(1), finN1: fin(1), n2: ini(2), hunde: pal(2, 'hunde'), sale: pal(2, 'sale'), fondo: pal(2, 'fondo'),
  pausa: pal(3, 'pausa'), finN3: fin(3), n4: ini(4), burbujitas: pal(4, 'burbujitas'), transparente: pal(4, 'transparente'), igual: pal(4, 'igual'),
  n5: ini(5), kilo: pal(5, 'kilo'), gramos: pal(5, 'gramos'), n6: ini(6), orejas: pal(6, 'orejas'), revueltos: pal(6, 'revueltos'), apretados: pal(6, 'apretados'),
  n7: ini(7), vecinos: pal(7, 'vecinos'), manitas: pal(7, 'manitas'), n8: ini(8), anillos: pal(8, 'anillos'), hueco: pal(8, 'hueco'), caben: pal(8, 'caben'),
  n9: ini(9), crece: pal(9, 'crece'), nueve: pal(9, 'nueve'), espacio: pal(9, 'espacio'), flota: pal(9, 'flota'),
  n10: ini(10), encoge: pal(10, 'encoge'), hunde10: pal(10, 'hunde'), n11: ini(11), tapa: pal(11, 'tapa'), cuatroGrados: pal(11, 'cuatro'), peces: pal(11, 'peces'),
  n12: ini(12), borde: pal(12, 'borde'), derrite: pal(12, 'derrite'), gota: pal(12, 'gota'), apartado: pal(12, 'apartado'), finN12: fin(12),
  n13: ini(13), n14: ini(14),
};
for (const [k, v] of Object.entries(T)) console.log(`  ${k}: ${Number(v).toFixed(2)},`);
const b = fs.readFileSync(dir + '/mezcla.wav');
let p = 12, dur = NaN, rate = 0, bpsec = 0;
while (p < b.length - 8) { const id = b.toString('latin1', p, p + 4); const n = b.readUInt32LE(p + 4); if (id === 'fmt ') { rate = b.readUInt32LE(p + 12); bpsec = b.readUInt32LE(p + 16); } if (id === 'data') { dur = n / bpsec; break; } p += 8 + n + (n % 2); }
console.log('DURACION', dur.toFixed(3), 'rate', rate);
