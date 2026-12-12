import React from 'react';
import world from '../../public/world.geo.json';
import {Pose} from './actuacion';
import {ivory} from './Materiales';
type Geo={type:string;coordinates:unknown};
const map=(world.features as {geometry:Geo}[]).map(f=>{
 const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 return (polygons as number[][][][]).map(poly=>poly.map(r=>r.map((v,i)=>(i?'L':'M')+[(v[0]+180)*2,(90-v[1])*2].join(' ')).join(' ')+'Z').join(' ')).join(' ');
}).join(' ');
export const Escenario:React.FC<{p:Pose}>=({p})=>{
 if(p.style==='recortes')return <g>
 <rect x="-600" y="-400" width="2400" height="2800" fill="#1556bd"/>
 <rect x="-600" y="-400" width="2400" height="2800" fill="url(#paperFibers)"/>
 <path d="M -200 -100 L 330 -100 L 715 1490 L -200 1710 Z" fill="#00a8b6" filter="url(#relief)"/>
 <path d="M -200 -100 L 330 -100 L 715 1490 L -200 1710 Z" fill="url(#paperFibers)"/>
 <path d="M 972 -200 L 1150 -200 L 1030 1650 L 878 1610 Z" fill="#ef6049" filter="url(#relief)"/>
 <path d="M 972 -200 L 1150 -200 L 1030 1650 L 878 1610 Z" fill="url(#paperFibers)"/>
 <path d="M -600 1500 Q 400 1420 1800 1510 L 1800 2400 H -600 Z" fill="#ffca40" stroke="#f7da82" strokeWidth="5" filter="url(#relief)"/>
 <path d="M -600 1500 Q 400 1420 1800 1510 L 1800 2400 H -600 Z" fill="url(#paperFibers)"/>
 <g opacity=".16"><path d="M -100 1740 L 1180 1640" stroke="#dc9b2d" strokeWidth="8"/><path d="M 112 1502 L -180 1990 M 817 1502 L 1160 1990" stroke="#dc9b2d" strokeWidth="3"/></g>
 </g>;
 return <g>
 <rect x="-600" y="-400" width="2400" height="2800" fill="url(#ambient)"/>
 <g><rect x="-40" y="-300" width="154" height="1900" rx="50" fill="#b57934"/><rect x="8" y="-300" width="49" height="1900" rx="23" fill="#ebaf50"/><rect x="87" y="-300" width="19" height="1900" rx="9" fill="#68492d"/></g>
 <g><defs><clipPath id="studioArch"><rect x="460" y="250" width="750" height="1080" rx="375"/></clipPath></defs><rect x="460" y="250" width="750" height="1080" rx="375" fill="#123f50" stroke="#c65b42" strokeWidth="17"/><g clipPath="url(#studioArch)" opacity=".42"><circle cx="822" cy="661" r="326" fill="#347c80"/><g transform="translate(488 468) scale(1.04)"><path d={map} fill="#abcbb1"/></g><path d="M 470 725 H 1210 M 470 620 H 1210" stroke="#c4d7bb" strokeWidth="2" opacity=".25"/></g></g>
 <path d="M -300 220 Q 200 50 1370 155" fill="none" stroke="#e26b4d" strokeWidth="55"/>
 <g transform="translate(970 270) rotate(-12)"><path d="M -58 -125 H 58 L 89 0 H -89 Z" fill="#343539"/><ellipse cy="2" rx="89" ry="20" fill="#ffcc78"/><path d="M 0 -125 V -450" stroke="#273b3c" strokeWidth="12"/><ellipse cy="17" rx="47" ry="9" fill="#fff1b5"/></g>
 <rect x="-500" y="1330" width="2200" height="1100" fill="#0b3038"/>
 <path d="M -400 1325 Q 480 1175 1530 1316 L 1530 1370 Q 470 1270 -400 1395 Z" fill="#f18b67" stroke="#a64837" strokeWidth="6"/>
 </g>;
};
export const FrenteMesa:React.FC<{p:Pose}>=({p})=>p.style==='marioneta'?<g>
 <path d="M -400 1360 Q 480 1258 1530 1350 V 2310 H -400 Z" fill="url(#deskVolume)" stroke="#a74938" strokeWidth="6"/>
 <path d="M -400 1360 Q 480 1258 1530 1350 V 2310 H -400 Z" fill="url(#paperFibers)" opacity=".45"/>
 <path d="M -200 1426 Q 420 1339 1310 1411" stroke="#74382f" opacity=".28" strokeWidth="28" fill="none"/>
 <rect x="100" y="1515" width="880" height="230" rx="110" fill="#c4503b" opacity=".65"/>
 <text x="540" y="1660" textAnchor="middle" fontFamily="Segoe UI,Arial" fontWeight="800" fontSize="58" letterSpacing="6" fill={ivory} opacity=".72">AL GRANO</text>
 </g>:null;