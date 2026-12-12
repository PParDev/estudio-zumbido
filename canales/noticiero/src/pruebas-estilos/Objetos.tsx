import React from 'react';
import {Pose,tailPath} from './actuacion';
import {ivory,ink} from './Materiales';
import {ease} from '../movimiento';
export const Oferta:React.FC<{p:Pose}>=({p})=><g transform={'translate('+p.tag.x+' '+p.tag.y+') rotate('+p.tagAngle+') scale(.88) translate(-20 0)'} filter="url(#paperShadow)">
 <path d="M -30 -45 L 74 -105 H 330 V 105 H 74 L -30 45 Z" fill="#ee6248" stroke="#ffd593" strokeWidth="4"/>
 <path d="M -30 -45 L 74 -105 H 330 V 105 H 74 L -30 45 Z" fill="url(#paperFibers)"/>
 <circle cx="20" cy="0" r="12" fill={p.style==='marioneta'?'#d5d1ad':'#153d65'}/>
 <text x="191" y="19" textAnchor="middle" fontSize="51" fontFamily="Segoe UI,Arial" fontWeight="800" fill={ivory}>OFERTA</text>
 </g>;
export const Caja:React.FC<{p:Pose}>=({p})=>{
 const x=635,y=p.boxTop,flap=ease((p.t-2.7)/.45);
 return <g transform={'translate('+x+' '+y+')'} filter="url(#relief)">
 <path d="M 0 0 L 48 -50 H 368 L 320 0 Z" fill="#986738" stroke="#8b602f" strokeWidth="3"/>
 <path d="M 27 -6 L 62 -39 H 340 L 307 -6 Z" fill="#5a402c"/>
 <g transform={'translate(48 -50) rotate('+(-34*flap)+')'}><path d="M 0 0 H 320 L 340 -75 H 20 Z" fill="#d4aa6b" stroke="#ad8145" strokeWidth="3"/><path d="M 0 0 H 320 L 340 -75 H 20 Z" fill="url(#paperFibers)"/></g>
 <path d="M 0 0 H 320 V 210 H 0 Z" fill={p.style==='marioneta'?'url(#boxFront)':'#d8ad65'} stroke="#ab7c40" strokeWidth="4"/>
 <path d="M 320 0 L 368 -50 V 163 L 320 210 Z" fill="#aa7941"/>
 <path d="M 0 0 H 320 V 210 H 0 Z" fill="url(#paperFibers)"/>
 <path d="M 153 0 V 210" stroke="#edd1a0" strokeWidth="42" opacity=".8"/>
 <rect x="33" y="65" width="105" height="65" rx="4" fill={ivory} opacity=".85"/>
 <path d="M 45 83 H 122 M 45 98 H 100 M 45 112 H 122" stroke="#8b795e" strokeWidth="5" strokeLinecap="round"/>
 <g transform={'rotate('+(24*flap)+' 0 0)'}><path d="M 0 0 L -82 -51 L -28 -106 L 48 -50 Z" fill="#e3bd83" stroke="#ad8145" strokeWidth="3"/></g>
 </g>;
};
function receiptPoints(p:Pose){
 const top={x:p.right.x-42,y:p.right.y+8},bottom=p.slot;
 const reach=Math.hypot(top.x-bottom.x,top.y-bottom.y),amp=Math.min(36,reach*.095);
 return Array.from({length:7},(_,i)=>{const q=i/6;return {x:top.x+(bottom.x-top.x)*q+Math.sin(Math.PI*q)*(i%2?amp:-amp),y:top.y+(bottom.y-top.y)*q};});
}
export const Recibo:React.FC<{p:Pose}>=({p})=>{
 const points=receiptPoints(p),show=ease((p.t-3.08)/.14);
 if(p.t<3.08)return null;
 return <g opacity={show} filter="url(#paperShadow)">
 {points.slice(0,-1).map((a,i)=>{
 const b=points[i+1],angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI-90,center={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
 const d='M '+(a.x-57)+' '+a.y+' L '+(a.x+57)+' '+a.y+' L '+(b.x+57)+' '+b.y+' L '+(b.x-57)+' '+b.y+' Z';
 return <g key={i}><path d={d} fill={i%2?'#eadfc5':'#fff6df'} stroke="#e0d1b3" strokeWidth="1.5"/><path d={d} fill="url(#paperFibers)"/><g transform={'translate('+center.x+' '+center.y+') rotate('+angle+')'}>{i===2?<text y="7" textAnchor="middle" fontSize="24" fontFamily="Segoe UI,Arial" fontWeight="800" fill={ink}>ENVÍO</text>:<path d="M -34 -3 H 34 M -34 8 H 13" stroke="#a5a18c" strokeWidth="4" opacity=".75" strokeLinecap="round"/>}</g></g>;
 })}
 </g>;
};
export const PapelDesbordado:React.FC<{p:Pose}>=({p})=>{
 if(p.tailProgress<=0)return null;
 const d=tailPath(p),dash=p.tailProgress+' 2';
 return <g>
 <path d={d} pathLength="1" stroke="#082c39" strokeWidth="117" fill="none" strokeDasharray={dash} opacity=".15" transform="translate(5 9)"/>
 <path d={d} pathLength="1" stroke="#fff1d2" strokeWidth="109" fill="none" strokeDasharray={dash} strokeLinejoin="round"/>
 <path d={d} pathLength="1" stroke="#eadfc3" strokeWidth="2" fill="none" strokeDasharray={dash} transform="translate(-45 0)" opacity=".5"/>
 {[0,1,2,3,4].map(i=><g key={i} opacity={ease((p.t-7.15-i*.12)/.18)} transform={'translate('+(225+i*53)+' '+(1430+i*23)+') rotate('+(-17+i*4)+')'}><path d="M -31 0 H 31 M -31 12 H 12" stroke="#aaa18a" strokeWidth="5" opacity=".6" strokeLinecap="round"/></g>)}
 </g>;
};
export const Total:React.FC<{p:Pose}>=({p})=>{
 if(p.card<=0)return null;
 return <g transform={'translate('+p.left.x+' '+p.left.y+') rotate('+p.cardAngle+') scale('+Math.max(.025,p.card)+' 1)'} filter="url(#paperShadow)">
 <path d="M -12 -110 H 308 V 66 H -12 Z" fill={ivory} stroke={p.style==='marioneta'?'#e8a256':'#ef6846'} strokeWidth="10"/>
 <rect x="4" y="-94" width="288" height="144" fill="url(#paperFibers)" stroke="#e7be83" strokeWidth="2"/>
 <text x="148" y="3" fontFamily="Segoe UI,Arial" fontSize="68" fontWeight="900" textAnchor="middle" fill="#173d4b">TOTAL</text>
 </g>;
};
export const Rayitas:React.FC<{p:Pose}>=({p})=>{
 const q=ease((p.t-6.58)/.08)*(1-ease((p.t-7.45)/.25));
 if(q<=0)return null;
 return <g transform={'translate('+(p.head.x+170)+' '+(p.head.y-170)+') scale('+q+')'} fill="#ffd260">
 <path d="M 0 4 L 13 -61 L 38 -51 L 18 8 Z"/><path d="M 36 19 L 92 -24 L 106 -3 L 50 37 Z"/><path d="M 57 48 L 121 44 L 120 67 L 62 65 Z"/>
 </g>;
};