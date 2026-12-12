import React from 'react';
import {AbsoluteFill,Composition,Img,staticFile} from 'remotion';
import {AcabadoPez,PezCabeza,PezDefs,PosePez} from './PezCabeza';
export const camaraPez={x:506,y:1074,escala:1.27} as const;
const Estudio:React.FC<{prefijo:string}>=({prefijo})=>{
 const id=(s:string)=>prefijo+s,u=(s:string)=>'url(#'+id(s)+')';
 return <g>
 <defs>
 <radialGradient id={id('fondo')} cx=".48" cy=".43" r=".82"><stop stopColor="#315a69"/><stop offset=".5" stopColor="#14394e"/><stop offset="1" stopColor="#081b30"/></radialGradient>
 <radialGradient id={id('luzCalida')}><stop stopColor="#ffb96a" stopOpacity=".32"/><stop offset="1" stopColor="#d59045" stopOpacity="0"/></radialGradient>
 <linearGradient id={id('madera')} x1="0" y1="0" x2=".15" y2="1"><stop stopColor="#99704e"/><stop offset=".16" stopColor="#6f4b35"/><stop offset=".42" stopColor="#4d3328"/><stop offset="1" stopColor="#291d1c"/></linearGradient>
 <linearGradient id={id('mesa')} x1=".1" y1="0" x2=".7" y2="1"><stop stopColor="#76503b"/><stop offset=".4" stopColor="#4c342c"/><stop offset="1" stopColor="#2d2525"/></linearGradient>
 <linearGradient id={id('frente')} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#392b26"/><stop offset="1" stopColor="#181b20"/></linearGradient>
 <filter id={id('desenfoque')} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="11"/></filter>
 <filter id={id('suave')} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
 <pattern id={id('trama')} width="9" height="9" patternUnits="userSpaceOnUse"><path d="M 0 2 H 9 M 2 0 V 9" stroke="#bed7c6" strokeOpacity=".035" strokeWidth=".8"/></pattern>
 </defs>
 <rect width="1080" height="1920" fill={u('fondo')}/>
 <rect width="1080" height="1540" fill={u('trama')}/>
 <g filter={u('desenfoque')} opacity=".8">
 {Array.from({length:6},(_,i)=><g key={i}><rect x={-34+i*48} y="-100" width="31" height="1660" fill={u('madera')}/><rect x={-1+i*48} y="-100" width="8" height="1660" fill="#061f2c"/></g>)}
 <ellipse cx="981" cy="555" rx="259" ry="424" fill={u('luzCalida')}/>
 <path d="M 970 0 V 347" stroke="#1b242b" strokeWidth="13"/>
 <path d="M 904 340 H 1037 L 1084 474 H 863 Z" fill="#242b30"/>
 <ellipse cx="973" cy="476" rx="110" ry="26" fill="#f8c481"/>
 <ellipse cx="971" cy="477" rx="73" ry="11" fill="#ffdfaa"/>
 <rect x="905" y="1160" width="230" height="34" fill="#735d42"/><rect x="890" y="1201" width="245" height="51" fill="#273b46"/>
 <rect x="922" y="1280" width="118" height="106" rx="20" fill="#56504a"/>
 <path d="M 976 1287 Q 914 1150 871 1169 M 979 1275 Q 1039 1133 1080 1173 M 977 1280 Q 977 1080 944 1100" stroke="#426958" strokeWidth="23" fill="none" strokeLinecap="round"/>
 </g>
 <g transform="translate(72 105)" fill="#eee7d7">
 <path d="M 0 40 L 22 0 L 44 40 M 10 25 H 34" stroke="#ddd0af" strokeWidth="4" fill="none" strokeLinecap="round"/>
 <text x="64" y="29" fontFamily="Segoe UI,Arial" fontSize="31" fontWeight="650" letterSpacing="4">AL GRANO</text>
 <path d="M 0 70 H 184" stroke="#ca9271" strokeWidth="2" opacity=".55"/>
 </g>
 <ellipse cx="520" cy="1530" rx="386" ry="52" fill="#04131c" opacity=".25" filter={u('desenfoque')}/>
 </g>;
};
export const FramePez:React.FC<{acabado:AcabadoPez;prefijo?:string;pose?:PosePez;children?:React.ReactNode;marca?:boolean}>=({acabado,marca=true,prefijo='pez-'+acabado+'-',pose,children})=>{
 const u=(s:string)=>'url(#'+prefijo+s+')';
 return <AbsoluteFill style={{background:'#0e293d'}}>
 <Img src={staticFile('pruebas-pez/referencia-'+acabado+'.png')} style={{position:'absolute',width:1,height:1,opacity:0}}/>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920">
 <PezDefs acabado={acabado} prefijo={prefijo}/>
 <Estudio prefijo={prefijo}/>
 <g transform={'translate('+camaraPez.x+' '+camaraPez.y+') scale('+camaraPez.escala+')'}>{children??<PezCabeza acabado={acabado} prefijo={prefijo} pose={pose}/>}</g>
 <g>
 <path d="M -60 1526 Q 540 1496 1140 1530 V 1663 H -60 Z" fill={u('mesa')}/>
 {Array.from({length:22},(_,i)=><path key={i} d={'M -60 '+(1532+i*5)+' Q 400 '+(1513+i*4.9)+' 1140 '+(1531+i*5)} stroke={i%3===0?'#b78c67':'#271e1d'} strokeWidth={i%3===0?1.4:.8} opacity={i%3===0?.17:.25} fill="none"/>)}
 <path d="M -60 1656 Q 540 1647 1140 1658 V 1960 H -60 Z" fill={u('frente')}/>
 <path d="M -60 1526 Q 540 1496 1140 1530" stroke="#c39970" strokeWidth="5" opacity=".55" fill="none"/>
 <path d="M -60 1656 Q 540 1647 1140 1658" stroke="#110f13" strokeWidth="8" opacity=".6" fill="none"/>
 {marca&&<text x="540" y="1823" textAnchor="middle" fontFamily="Segoe UI,Arial" fontSize="32" letterSpacing="9" fontWeight="700" fill="#bea58a" opacity=".28">AL GRANO</text>}
 </g>
 </svg>
 </AbsoluteFill>;
};
const Realista:React.FC=()=> <FramePez acabado="realista"/>;
const Suavizada:React.FC=()=> <FramePez acabado="suavizada"/>;
const Comparacion:React.FC=()=> <AbsoluteFill style={{background:'#eee9df',fontFamily:'Segoe UI,Arial'}}>
 {(['realista','suavizada'] as const).map((acabado,i)=><React.Fragment key={acabado}>
 <div style={{position:'absolute',left:50+i*780,top:28,color:'#263e43',fontSize:28,fontWeight:700,letterSpacing:1}}>{i===0?'01 · REALISTA':'02 · SUAVIZADA'}</div>
 <div style={{position:'absolute',left:50+i*780,top:86,width:720,height:1280,overflow:'hidden',borderRadius:18,boxShadow:'0 8px 24px #102d3326'}}>
 <div style={{position:'absolute',width:1080,height:1920,transform:'scale(0.6666666667)',transformOrigin:'top left'}}><FramePez acabado={acabado} prefijo={'comparacion-'+acabado+'-'}/></div>
 </div>
 </React.Fragment>)}
 <div style={{position:'absolute',left:50,bottom:23,fontSize:22,color:'#65736e'}}>Misma pose · Misma cámara e iluminación · Remotion 2.5D</div>
 </AbsoluteFill>;
export const PezImagenRoot:React.FC=()=> <>
 <Composition id="PezRealistaFrame" component={Realista} width={1080} height={1920} fps={30} durationInFrames={1}/>
 <Composition id="PezSuavizadoFrame" component={Suavizada} width={1080} height={1920} fps={30} durationInFrames={1}/>
 <Composition id="PezComparacionFrames" component={Comparacion} width={1600} height={1440} fps={30} durationInFrames={1}/>
 </>;
