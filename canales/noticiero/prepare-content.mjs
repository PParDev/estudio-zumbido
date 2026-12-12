import fs from 'node:fs';
const sources=[
{id:'usgs',name:'USGS',url:'https://earthquake.usgs.gov/earthquakes/eventpage/us6000uei4/executive',raw:'https://earthquake.usgs.gov/earthquakes/feed/v1.0/detail/us6000uei4.geojson',method:'GeoJSON original descargado, HTTP 200; snapshot adjunto.',published:'2026-11-30'},
{id:'rob',name:'Observatorio Real de Bélgica',url:'https://seismologie.be/en/seismology/worldwide-seismicity/earthquake/20261130_0000198',method:'Contenido indexado de la página científica: contraste de magnitud, fecha y hora; no se descargó su HTML.',published:'2026-11-30'},
{id:'unfccc',name:'ONU Cambio Climático / UNFCCC',url:'https://unfccc.int/news/cop31-delivers-important-progress-across-negotiations-and-action-agenda-advancing-implementation-but',method:'Artículo primario leído completo. Distingue acuerdos parciales y ausencia de Cover Decision.',published:'2026-11-23'},
{id:'profeco',name:'Profeco',url:'https://www.gob.mx/profeco/prensa/black-friday-y-cyber-monday-profeco-orienta-para-hacer-compras-seguras-y-proteger-el-bolsillo',method:'Contenido indexado del comunicado oficial. Acceso directo al portal devuelve 403; limitación registrada.',published:'2026-11-26'}
];
const cues=[
[0,3.6,'Chiapas: un sismo de seis punto ocho.','Chiapas: un sismo\nde magnitud 6.8.'],
[3.6,8.8,'Ocurrió este treinta de noviembre, a las siete treinta y seis, hora del centro.','30 de noviembre · 07:36\nHora del centro de México.'],
[8.8,15.1,'El Servicio Geológico de Estados Unidos y el Observatorio Real de Bélgica coinciden en esos datos.','USGS y Observatorio Real de Bélgica:\ncoinciden en magnitud y hora.'],
[15.1,20.3,'Los parámetros pueden actualizarse; la magnitud no equivale a un balance de daños.','Los parámetros pueden actualizarse.\nMagnitud ≠ balance de daños.'],
[20.3,26.8,'En este corte no añadimos cifras de víctimas o daños que no hemos corroborado.','Este corte no incluye cifras\nde víctimas o daños sin corroborar.'],
[26.8,33.9,'Para indicaciones de seguridad, consulta a las autoridades locales y revisa la fecha de cada reporte.','Consulta a las autoridades locales.\nRevisa la fecha de cada reporte.'],
[33.9,36,'Seguimos con el panorama mundial.','Ahora, el panorama mundial.'],
[36,41.5,'La COP treinta y uno logró acuerdos en transición justa y otros temas.','COP31: acuerdos en transición justa\ny otros temas.'],
[41.5,46.6,'Pero no en la decisión general de su presidencia.','Sin acuerdo en la decisión general\nde la presidencia.'],
[46.6,50.5,'Así lo informó la ONU el veintitrés de noviembre.','Balance de la ONU:\n23 de noviembre de 2026.'],
[50.5,56,'Hubo avances; la palomita de «todo resuelto» sigue en pendientes.','Hubo avances. «Todo resuelto»\nsigue en pendientes.'],
[56,59.8,'Y este treinta de noviembre es Cyber Monday.','30 de noviembre:\nCyber Monday.'],
[59.8,65.6,'Profeco recomienda comparar precios y revisar el total con envío.','Profeco: compara precios\ny revisa el total con envío.'],
[65.6,69,'También las políticas de devolución.','Revisa también las políticas\nde devolución.'],
[69,72,'El precio que importa es el del carrito completo.','El precio que importa:\nel del carrito completo.'],
[72,76,'Marketing te dice «corre»; tu billetera puede pedir una segunda opinión.','Marketing: «¡corre!».\nTu billetera: «segunda opinión».'],
[76,80,'Esto fue Al Grano. Fecha y fuentes en la descripción.','AL GRANO\nFecha y fuentes en la descripción.']
].map(([from,to,spoken,text])=>({from,to,spoken,text}));
const data={
brand:'AL GRANO',edition:'Piloto 001',date:'2026-11-30',cutUTC:'2026-11-30T22:23:29.523Z',cutLabel:'Corte 15:23 · UTC−7',width:1080,height:1920,fps:30,duration:80,
sources,news:[
{id:'mexico',from:0,to:36,headline:'Sismo en Chiapas',facts:['Magnitud 6.8, 30/11/2026 13:36:01 UTC (07:36 hora del centro).','Geometría del origen preferido del snapshot USGS: longitud -93.598, latitud 16.475.'],sources:['usgs','rob'],sensitivity:'Alta: sin chistes, víctimas, daños o alertas inventadas.',commentary:null},
{id:'mundo',from:36,to:56,headline:'COP31: avances y pendientes',facts:['Balance publicado por UNFCCC el 23/11/2026.','Acuerdos en transición justa y otros temas; sin acuerdo en Presidency-Led Cover Decision.'],sources:['unfccc'],sensitivity:'Humor dirigido al proceso negociador.',commentary:'La palomita de todo resuelto sigue en pendientes.'},
{id:'bolsillo',from:56,to:76,headline:'La oferta llega al carrito',facts:['Cyber Monday: 30/11/2026.','Profeco recomienda comparar precios, total con envío y políticas de devolución.'],sources:['profeco'],sensitivity:'Humor sobre marketing; sin culpar a víctimas de fraude.',commentary:'Marketing te dice corre; tu billetera puede pedir una segunda opinión.'}
],cues};
const dir='episodios/piloto/';
fs.writeFileSync(dir+'noticias.json',JSON.stringify(data,null,2));
fs.writeFileSync(dir+'guion-elevenlabs.txt',cues.map(c=>c.spoken).join('\n\n')+'\n');
function stamp(s){const ms=Math.round(s*1000);return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');}
fs.writeFileSync(dir+'subtitulos.srt',cues.map((c,i)=>(i+1)+'\n'+stamp(c.from)+' --> '+stamp(c.to)+'\n'+c.text+'\n').join('\n'));
fs.writeFileSync(dir+'fuentes.md','# Fuentes y corte editorial\n\nEdición del 30 de noviembre de 2026. Corte: 15:23 UTC−7 (22:23 UTC). Material fechado: revisar las noticias antes de publicarlo en otra fecha.\n\n'+sources.map(s=>'## '+s.name+'\n\n['+s.name+']('+s.url+') · Publicación: '+s.published+'.\n\nVerificación: '+s.method+'\n').join('\n')+'\nEl GeoJSON de USGS se conserva sin modificar en usgs-original.geojson. No se informa profundidad porque los parámetros y soluciones cambian. No se infieren víctimas, daños ni riesgo de tsunami. El mapa ilustra la localización del origen preferido; el pulso del pin es énfasis gráfico, no una medición de intensidad.\n\nLas recomendaciones de consumo se atribuyen a Profeco. Los ejemplos de compra no muestran precios ni descuentos reales. Los remates marcados COMENTARIO son opiniones originales del programa.\n');
fs.writeFileSync(dir+'direccion-voz.md','# Dirección de voz\n\nNarrador externo, español de México, cercano y claro. La mascota actúa; no habla ni sincroniza labios.\n\n0–36 s: tono sobrio, sin dramatización ni sarcasmo. Pausas breves tras fecha y magnitud.\n36–50.5 s: informativo. 50.5–56 s: ironía ligera sobre el trámite, sin burlarse del impacto climático.\n56–72 s: ágil y cotidiano. 72–76 s: sonrisa discreta en el remate.\n76–80 s: cierre directo.\n\nImporta guion-elevenlabs.txt. Es texto limpio: no pegar estas instrucciones en el campo de narración. Las marcas de subtitulos.srt son una propuesta sin locución: al recibir ElevenLabs, alinear y retocar duraciones antes de publicar. No acelerar la voz de forma forzada para encajar.\n\nEl MP4 sin voz lleva música y efectos originales. Conserva audio/musica.wav y audio/efectos.wav para ajustar la mezcla bajo la voz. El MP4 mudo no lleva pista de audio.\n');
fs.writeFileSync(dir+'descripcion-youtube.txt','AL GRANO · Piloto 001 · 30 de noviembre de 2026\nCorte informativo: 15:23 UTC−7 / 22:23 UTC.\n\nSismo en Chiapas; balance de la COP31 publicado el 23 de noviembre; Cyber Monday y recomendaciones de Profeco.\n\nFuentes:\n'+sources.map(s=>s.name+': '+s.url).join('\n')+'\n\nAnimación editorial original con una mascota ficticia. Los mapas y escenas son ilustraciones, no imágenes del suceso. Los remates de humor son comentarios del programa. Los parámetros de los sismos pueden actualizarse. Este corte no ofrece un balance de víctimas o daños.\n\nProducción asistida por IA con selección, verificación y montaje editorial. Completar la narración y revisar noticias, mezcla, subtítulos y opciones de divulgación de la plataforma antes de publicar.\n');
console.log('Contenido generado: '+cues.reduce((n,c)=>n+c.spoken.split(/\s+/).length,0)+' palabras / 80 s.');