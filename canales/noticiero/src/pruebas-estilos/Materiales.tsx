import React from 'react';
import {staticFile} from 'remotion';
import {Style} from './actuacion';
export const ink='#21363c';
export const ivory='#fff2d4';
export const Materiales:React.FC<{style:Style}>=({style})=><defs>
 <pattern id="feltCharcoal" patternUnits="userSpaceOnUse" width="60" height="60" overflow="hidden"><image href={staticFile('pruebas-estilos/referencia-fieltro.png')} x="-135" y="-320" width="1672" height="941"/></pattern>
 <pattern id="feltAmber" patternUnits="userSpaceOnUse" width="30" height="30" overflow="hidden"><image href={staticFile('pruebas-estilos/referencia-fieltro.png')} x="-170" y="-600" width="1672" height="941"/></pattern>
 <pattern id="paperFibers" patternUnits="userSpaceOnUse" width="97" height="83"><path d="M 4 7 l 5 -1 M 17 43 l 1 4 M 65 29 l 8 1 M 40 71 l 3 1 M 85 61 l 2 -3 M 32 18 l 2 1 M 79 6 l 5 -1 M 7 76 l 6 -2 M 58 56 l 3 1 M 24 63 l 2 -1" stroke="#fff7e3" opacity=".16" strokeWidth="1"/><path d="M 15 20 l 4 1 M 57 7 l 2 -1 M 75 77 l 4 -1 M 39 48 l 1 4 M 91 39 l 3 -2" stroke="#233844" opacity=".12" strokeWidth="1"/></pattern>
 <radialGradient id="headVolume" cx=".29" cy=".22" r=".86"><stop stopColor="#9fb4ae" stopOpacity=".22"/><stop offset=".6" stopColor="#15282c" stopOpacity="0"/><stop offset="1" stopColor="#051a20" stopOpacity=".55"/></radialGradient>
 <linearGradient id="bodyVolume" x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#ffe4a1" stopOpacity=".28"/><stop offset=".38" stopColor="#e8a839" stopOpacity="0"/><stop offset="1" stopColor="#80541e" stopOpacity=".35"/></linearGradient>
 <linearGradient id="deskVolume" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f0714b"/><stop offset="1" stopColor="#a13c34"/></linearGradient>
 <radialGradient id="ambient"><stop stopColor="#1e6970"/><stop offset="1" stopColor="#062c36"/></radialGradient>
 <linearGradient id="boxFront" x1="0" y1="0" x2="1" y2=".6"><stop stopColor="#ddb67b"/><stop offset="1" stopColor="#b88549"/></linearGradient>
 <filter id="relief" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx={style==='marioneta'?7:6} dy={style==='marioneta'?13:7} stdDeviation={style==='marioneta'?9:2.5} floodColor="#051f2b" floodOpacity={style==='marioneta'?.3:.26}/></filter>
 <filter id="smallRelief" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="2" dy="3" stdDeviation={style==='marioneta'?2:1} floodColor="#071d24" floodOpacity=".34"/></filter>
 <filter id="paperShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="4" dy="9" stdDeviation="5" floodColor="#072b34" floodOpacity=".3"/></filter>
 <clipPath id="mouthClip"><ellipse cx="0" cy="110" rx="32" ry="42"/></clipPath>
</defs>;
export const fabric=(s:Style)=>s==='marioneta'?'url(#feltCharcoal)':'#24373f';
export const shirt=(s:Style)=>s==='marioneta'?'url(#feltAmber)':'#ffc641';