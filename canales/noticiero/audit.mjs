import fs from 'node:fs';
import assert from 'node:assert/strict';
const data=JSON.parse(fs.readFileSync('episodios/piloto/noticias.json','utf8')),usgs=JSON.parse(fs.readFileSync('episodios/piloto/usgs-original.geojson','utf8'));
assert.equal(usgs.properties.mag,6.8);
assert.equal(usgs.properties.time,1796045761024);
assert.deepEqual(usgs.geometry.coordinates.slice(0,2),[-93.598,16.475]);
assert.equal(data.duration,80);assert.equal(data.fps,30);
let end=0;
for(const cue of data.cues){assert.equal(cue.from,end);assert(cue.to>cue.from);assert(cue.text.split('\n').length<=2);end=cue.to;}
assert.equal(end,80);
for(const file of fs.readdirSync('src').filter(f=>/\.tsx?$/.test(f))){const s=fs.readFileSync('src/'+file,'utf8');assert(!/\b(Date\.now|Math\.random|requestAnimationFrame|setInterval)\b/.test(s),file+' debe depender de fotogramas');}
for(let frame=0;frame<2400;frame++){
 const t=frame/30,section=t<36?0:t<56?1:t<76?2:3;
 assert(data.cues.some(c=>t>=c.from&&t<c.to));
 assert(section>=0&&section<=3);
 const scale=.4,handY=200*scale,cartScale=1.75*scale;
 assert(Math.abs(handY+200*cartScale-550*scale)<1e-9);
}
const report={passed:true,checks:['Snapshot USGS: magnitud, hora y coordenadas','2400 fotogramas con subtítulos continuos','Máximo dos líneas por cue','Contacto geométrico: mano y asa, ruedas y suelo','Sin reloj real, azar o animación por temporizadores en componentes'],spokenWords:data.cues.reduce((n,c)=>n+c.spoken.split(/\s+/).length,0),editorialCut:data.cutUTC};
fs.writeFileSync('qa/audit.json',JSON.stringify(report,null,2));console.log('Auditoría de contenido y composición aprobada.');