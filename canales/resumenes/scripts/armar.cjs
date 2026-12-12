// armar <carpeta> <Id> <ID original> '<tomas: f01 0 24 36+3 | f02 ...>'
const fs=require('fs'),cp=require('child_process');const [c,Id,vid,spec]=process.argv.slice(2);
const dir='C:/dev/referencias/alejo-igoa/videos-1080p';const nombre=fs.readdirSync(dir).find(f=>f.includes(`[${vid}]`));
const tomas={};spec.split('|').forEach(s=>{const [f,...v]=s.trim().split(/\s+/);tomas[f]=v.map(x=>x.split('+').map(Number))});
fs.writeFileSync(`src/videos/${c}/tomas.json`,JSON.stringify({episodio:`${dir}/${nombre}`,carpeta:c,tomas,foco:{}},null,1));
fs.writeFileSync(`src/videos/${c}/${Id}.tsx`,fs.readFileSync('src/videos/abriendo-virales/AbriendoVirales.tsx','utf8').replace(/AbriendoVirales/g,Id).replace('Abriendo productos virales de internet',c));
cp.execSync(`node scripts/marcar-originales.cjs ${c}`,{stdio:'inherit'});
cp.execSync(`node scripts/cortar-tomas.cjs src/videos/${c}/tomas.json`,{stdio:['ignore','inherit','ignore']});
const p='trabajo/_cola/pendiente';fs.writeFileSync(`${p}/1-voz-${c}.txt`,`voz ${c} ${Id}`);fs.writeFileSync(`${p}/2-render-${c}.txt`,`render ${c} ${Id}`);
