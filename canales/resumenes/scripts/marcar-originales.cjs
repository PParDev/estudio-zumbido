// Pone en `original: [t, 0]` los tiempos exactos de la frase, buscándola en la transcripción cerca de t.
const fs=require('fs');const [carpeta]=process.argv.slice(2);
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const w=JSON.parse(fs.readFileSync(`trabajo/${carpeta}/audio16k.palabras.json`,'utf8')).map(p=>({t:norm(p.text),a:p.timestamp[0],b:p.timestamp[1]??p.timestamp[0]+0.4})).filter(p=>p.t);
const f=`src/videos/${carpeta}/script.ts`;let s=fs.readFileSync(f,'utf8');
s=s.replace(/(file:\s*'([^']+)',\s*text:\s*'([^']*)'[^\n]*original:\s*\[)\s*([\d.]+)\s*,\s*0\s*\]/g,(m,pre,id,txt,t)=>{
 const d=txt.split(/\s+/).map(norm).filter(Boolean);t=+t;
 const near=(k,lo,hi)=>w.filter(p=>p.t===k&&p.a>=lo&&p.a<=hi);
 const ini=near(d[0],t-4,t+4).sort((x,y)=>Math.abs(x.a-t)-Math.abs(y.a-t))[0];
 const fin=ini&&near(d[d.length-1],ini.a,ini.a+7)[0];
 if(!fin){console.log('NO',id);process.exitCode=1;return m}
 console.log(id,ini.a,(fin.b-ini.a).toFixed(2));
 return `${pre}${ini.a}, ${(fin.b-ini.a).toFixed(2)}]`});
fs.writeFileSync(f,s);
