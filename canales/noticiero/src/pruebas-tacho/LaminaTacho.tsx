import React from 'react';
import {AbsoluteFill,Composition,Img,staticFile} from 'remotion';
import {Materiales,ivory} from '../pruebas-estilos/Materiales';
import {Escenario} from '../pruebas-estilos/Escenario';
import {pose} from '../pruebas-estilos/actuacion';
import {TachoDefs,TachoMano} from './TachoMano';
export const LaminaTacho:React.FC=()=> {
 const p=pose(0,'marioneta');
 return <AbsoluteFill style={{background:'#f3ecdd',fontFamily:'Segoe UI,Arial'}}>
 <Img src={staticFile('pruebas-estilos/referencia-fieltro.png')} style={{position:'absolute',width:1,height:1,opacity:0}}/>
 <svg width="1920" height="1280" viewBox="0 0 1920 1280">
 <Materiales style="marioneta"/><TachoDefs/><defs><g id="tachoSharedSet"><Escenario p={p}/></g></defs>
 <g transform="translate(58 49)"><rect width="66" height="66" rx="17" fill="#1a434a"/><path d="M 17 48 L 33 18 L 49 48 M 24 38 H 43" fill="none" stroke={ivory} strokeWidth="5" strokeLinecap="round"/><text x="85" y="47" fill="#1a434a" fontSize="45" fontWeight="800">AL GRANO</text></g>
 <text x="1860" y="91" textAnchor="end" fill="#193f47" fontSize="48" fontWeight="750">TACHO · TÍTERE DE MANO</text>
 <text x="61" y="151" fill="#61726b" fontSize="26">Cuerpo de manga · Ojos saltones · Hocico articulado</text>
 {[false,true].map((talking,i)=>{
 const x=48+i*936,y=184,w=888,h=1000;
 return <g key={i}>
 <defs><clipPath id={'panelTacho'+i}><rect x={x} y={y} width={w} height={h} rx="27"/></clipPath></defs>
 <g clipPath={'url(#panelTacho'+i+')'}>
 <rect x={x} y={y} width={w} height={h} fill="#113e47"/>
 <g transform={'translate('+x+' '+y+')'}>
 <use href="#tachoSharedSet" transform="translate(-28 -103) scale(.83)"/>
 <rect x="29" y="28" width={talking?263:330} height="51" rx="25" fill={ivory}/>
 <text x="49" y="63" fill="#18414a" fontSize="24" fontWeight="750">{talking?'02 · HABLANDO':'01 · BOCA CERRADA'}</text>
 <g transform="translate(421 390) scale(.91)"><TachoMano talking={talking}/></g>
 <path d="M -20 955 Q 442 920 920 957 V 1040 H -20 Z" fill="#d86c50"/>
 <path d="M -20 955 Q 442 920 920 957" fill="none" stroke="#f6a27a" strokeWidth="7"/>
 </g>
 </g>
 <rect x={x} y={y} width={w} height={h} rx="27" fill="none" stroke="#d8d5c6" strokeWidth="2"/>
 </g>;
 })}
 <text x="59" y="1235" fill="#69796d" fontSize="24" fontWeight="600" letterSpacing="1">RENDER REAL DE REMOTION · DOS POSES DEL MISMO PERSONAJE</text>
 </svg>
 </AbsoluteFill>;
};
export const TachoImagenRoot:React.FC=()=> <Composition id="TachoTitereManoImagen" component={LaminaTacho} width={1920} height={1280} fps={30} durationInFrames={1}/>;