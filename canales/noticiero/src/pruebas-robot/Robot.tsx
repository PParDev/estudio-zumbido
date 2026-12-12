import React from 'react';
import {staticFile} from 'remotion';
import type {PoseRobot} from './actuacion-robot';

export const Robot:React.FC<{pose:PoseRobot;prefijo:string}>=({pose,prefijo})=>{
 const u=(id:string)=>'url(#'+prefijo+id+')';
 const source='#'+prefijo+'imagen';
 const brazo='M 650 731 L 735 751 L 775 700 L 865 617 L 1086 612 L 1086 830 L 940 850 L 902 950 L 814 994 L 705 985 Q 669 972 654 948 Q 634 889 650 830 Z';
 const antebrazo='M 777 712 L 865 617 L 1086 612 L 1086 832 L 911 860 L 817 807 Z';
 const ceja='M 210 278 Q 201 273 204 254 L 218 184 Q 220 173 237 169 L 533 95 Q 553 89 564 100 L 582 145 L 585 156 C 598 169 590 190 574 198 L 547 208 L 218 278 Z';
 const mandibula='M 122 475 L 154 470 L 185 551 Q 505 586 801 507 L 829 528 L 826 582 L 808 647 L 270 704 L 174 655 L 129 618 Z';
 const angulo=-4.2*(1-pose.boca),desplazamiento=-36*(1-pose.boca);
 const punto=(x:number,y:number)=>{
  const a=angulo*Math.PI/180;
  return [150+(x-150)*Math.cos(a)-(y-528)*Math.sin(a),528+(x-150)*Math.sin(a)+(y-528)*Math.cos(a)+desplazamiento].join(' ');
 };
 const boca='M 133 485 L 849 428 L '+punto(820,545)+' L '+punto(268,603)+' L '+punto(149,560)+' Z';
 return <g transform={'translate('+pose.x+' '+pose.altura+') rotate('+pose.cuerpo+' 452 1140)'}>
 <defs>
 <image id={prefijo+'imagen'} href={staticFile('propuestas-personajes/10-robot-ferreteria.png')} width="1086" height="1448"/>
 <clipPath id={prefijo+'cuerpo'}><path d="M 0 650 H 142 L 175 660 L 272 707 L 808 650 H 1086 V 1448 H 0 Z"/></clipPath>
 <clipPath id={prefijo+'cuello'}><path d="M 264 639 L 560 639 L 582 734 L 251 735 Z"/></clipPath>
 <clipPath id={prefijo+'hombro'}><path d="M 644 730 L 690 743 L 715 952 L 650 959 Z"/></clipPath>
 <mask id={prefijo+'sinBrazo'} maskUnits="userSpaceOnUse" x="0" y="0" width="1086" height="1448"><rect width="1086" height="1448" fill="white"/><path d={brazo} fill="black"/></mask>
 <clipPath id={prefijo+'brazo'}><path d={brazo}/></clipPath>
 <clipPath id={prefijo+'antebrazo'}><path d={antebrazo}/></clipPath>
 <mask id={prefijo+'sinAntebrazo'} maskUnits="userSpaceOnUse" x="0" y="0" width="1086" height="1448"><rect width="1086" height="1448" fill="white"/><path d={antebrazo} fill="black"/></mask>
 <clipPath id={prefijo+'cabeza'}><path d="M 0 0 H 900 V 430 L 850 438 Q 514 489 177 516 L 134 532 L 101 538 L 0 570 Z"/></clipPath>
 <clipPath id={prefijo+'mandibula'}><path d={mandibula}/></clipPath>
 <clipPath id={prefijo+'boca'}><path d={boca}/></clipPath>
 <clipPath id={prefijo+'bocaOriginal'}><path d="M 142 516 L 838 438 L 821 520 Q 501 580 206 588 L 157 552 Z"/></clipPath>
 <clipPath id={prefijo+'ceja'}><path d={ceja}/></clipPath>
 <filter id={prefijo+'sombraCeja'} x="-20%" y="-30%" width="140%" height="180%"><feDropShadow dx="-2" dy="11" stdDeviation="5" floodColor="#20190d" floodOpacity=".58"/></filter>
 <filter id={prefijo+'suavizarParche'} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
 <mask id={prefijo+'parcheCeja'} maskUnits="userSpaceOnUse" x="160" y="50" width="480" height="300"><path d={ceja} fill="white" stroke="white" strokeWidth="24" strokeLinejoin="round" filter={u('suavizarParche')}/></mask>
 <clipPath id={prefijo+'ojoIzq'}><path d="M 287 290 L 524 258 Q 554 253 562 279 L 568 324 Q 569 353 537 365 L 304 387 Q 272 394 263 363 L 260 335 Q 260 306 287 290 Z"/></clipPath>
 <clipPath id={prefijo+'ojoDer'}><ellipse cx="725" cy="277" rx="88" ry="104" transform="rotate(6 725 277)"/></clipPath>
 </defs>
 <g clipPath={u('hombro')}><use href={source}/></g>
 <g transform={'rotate('+pose.brazo+' 653 776)'}>
 <g clipPath={u('brazo')} mask={u('sinAntebrazo')}><use href={source}/></g>
 <g transform={'rotate('+pose.mano+' 845 767)'} clipPath={u('antebrazo')}><use href={source}/></g>
 </g>
 <g clipPath={u('cuello')}>
 <svg x="250" y="635" width="340" height="110" viewBox="330 1250 200 160" preserveAspectRatio="none"><use href={source}/></svg>
 </g>
 <g clipPath={u('cuerpo')} mask={u('sinBrazo')}><use href={source}/></g>
 <g transform={'translate(0 '+pose.y+') rotate('+pose.cabeza+' 462 681)'}>
 <g clipPath={u('boca')}>
 <svg x="136" y="434" width="705" height="185" viewBox="330 515 180 34" preserveAspectRatio="none"><use href={source}/></svg>
 <g clipPath={u('bocaOriginal')}><use href={source}/></g>
 </g>
 <g transform={'translate(0 '+desplazamiento+') rotate('+angulo+' 150 528)'} clipPath={u('mandibula')}><use href={source}/></g>
 <g clipPath={u('cabeza')}><use href={source}/></g>
 <g mask={u('parcheCeja')}>
 <use href={source} transform="translate(190 80) scale(1.8 4.4) translate(-260 -44)"/>
 </g>
 <g clipPath={u('ojoIzq')}><use href={source} transform={'translate('+(410+pose.miradaX)+' '+(322+pose.miradaY)+') scale(1.23 1.18) translate(-410 -322)'}/></g>
 <g clipPath={u('ojoDer')}><use href={source} transform={'translate('+(725+pose.miradaX*.65)+' '+(277+pose.miradaY)+') scale(1.23) translate(-725 -277)'}/></g>
 <g transform={'rotate('+pose.ceja+' 566 174)'} filter={u('sombraCeja')}><g clipPath={u('ceja')}><use href={source}/></g></g>
 </g>
 </g>;
};
