import React from 'react';
import {AbsoluteFill,Html5Audio,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import data from '../episodios/piloto/noticias.json';
import {Defs,ink,cream,coral} from './Mascota';
import {Mexico,Climate,Shopping,Closing} from './escenas';
import {enter} from './movimiento';
export const Noticiero:React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),t=frame/fps;
 const section=t<36?0:t<56?1:t<76?2:3;
 const cue=data.cues.find(c=>t>=c.from&&t<c.to);
 const titles=[['Sismo en','Chiapas'],['COP31: avances','y pendientes'],['La oferta llega','al carrito'],['Noticias con contexto.','Y con fecha.']];
 const source=['USGS · Observatorio Real de Bélgica','ONU Cambio Climático · Balance del 23 NOV','Profeco · Comunicado del 26 NOV','Fuentes y fecha de corte · En la descripción'][section];
 const names=['01 / MÉXICO','02 / MUNDO','03 / BOLSILLO','AL GRANO / CIERRE'];
 const elapsed=t-[0,36,56,76][section];
 return <AbsoluteFill style={{background:cream,fontFamily:'Segoe UI, Arial, sans-serif',color:ink}}>
 <Html5Audio src={staticFile('mezcla-sin-voz.wav')}/>
 <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:'absolute'}}>
 <Defs/>
 <rect width="1080" height="1920" fill="url(#warm)"/>
 <path d="M 60 180 H 980" stroke="#d1d4c5" strokeWidth="2"/>
 <rect x="60" y="64" width="68" height="68" rx="19" fill={ink}/>
 <path d="M 78 110 L 94 83 L 111 110 M 84 102 H 105" stroke={cream} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
 <text x="146" y="113" fontSize="44" fontWeight="800" fill={ink}>AL GRANO</text>
 <text x="980" y="92" textAnchor="end" fontSize="27" fontWeight="700" fill={ink}>30 NOV 2026</text>
 <text x="980" y="131" textAnchor="end" fontSize="23" fill="#69776c">CORTE 15:23 · UTC−7</text>
 <g transform={'translate(0 '+(14*(1-enter(elapsed,0,.35)))+')'} opacity={enter(elapsed,0,.25)}>
 <text x="64" y="237" fontSize="26" fontWeight="700" letterSpacing="3" fill={section===0?coral:'#527a6a'}>{names[section]}</text>
 {titles[section].map((line,i)=><text key={line} x="60" y={313+i*73} fontSize={section===3?64:72} fontWeight="800" letterSpacing="-2" fill={ink}>{line}</text>)}
 </g>
 <g transform="translate(0 402)">{section===0?<Mexico t={t}/>:section===1?<Climate t={t}/>:section===2?<Shopping t={t}/>:<Closing t={t}/>}</g>
 <circle cx="72" cy="1478" r="6" fill="#6b977d"/><text x="94" y="1487" fontSize={section===3?22:25} fill="#566d5e">{source}</text>
 <text x="60" y="1811" fontSize="23" fill="#647263">PILOTO 001 · ILUSTRACIÓN EDITORIAL</text>
 <text x="980" y="1811" fontSize="23" fill="#647263" textAnchor="end">{Math.floor(t).toString().padStart(2,'0')} / 80 s</text>
 <rect x="60" y="1842" width="920" height="5" rx="2.5" fill="#d7d9cb"/>
 <rect x="60" y="1842" width={920*t/80} height="5" rx="2.5" fill={ink}/>
 </svg>
 <div style={{position:'absolute',left:60,top:1540,width:920,height:182,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:24,background:'#fffcf5',border:'1px solid #d8dbcd',boxShadow:'0 9px 25px #293b3410',boxSizing:'border-box',padding:'15px 23px'}}>
 <div style={{fontSize:42,lineHeight:1.35,fontWeight:600,textAlign:'center',whiteSpace:'pre-line',letterSpacing:'-.5px'}}>{cue?.text}</div>
 </div>
 </AbsoluteFill>;
};